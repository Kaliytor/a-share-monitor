import { createServer } from 'node:http'
import { spawn } from 'node:child_process'
import { closeSync, existsSync, openSync, appendFileSync } from 'node:fs'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { randomBytes } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import {
  DEFAULT_INSTRUMENTS,
  fetchKline,
  fetchQuotes,
  fetchTrend,
  isSecid,
  marketClock,
  normalizeInstrument,
  searchInstruments,
} from './market.js'

const PACKAGE_ROOT = dirname(fileURLToPath(import.meta.url))
const API_PREFIX = '/a-share-monitor/api'
const BROKER_PORT_START = 47_831
const BROKER_PORT_TRIES = 20
const QUOTE_TTL_MS = 2_500
const TREND_TTL_MS = 35_000
const DETAIL_TTL_MS = 30_000
const KLINE_TTL_MS = 5 * 60_000
const SPARK_POINTS = 52
const MAX_BODY_BYTES = 128 * 1024

/** The Host half needs the web carrier to mount the same-origin API. */
export const inject = ['webServer']

/** Public display metadata is read from locale resources; the row itself is UI-only. */
export function apply(ctx) {
  return activate(ctx)
}

/**
 * Boot the watchlist state, provider cache, local bridge, and native helper
 * lifecycle. All resources are owned by this plugin's effect, so disabling the
 * bundle removes the route and the helper together.
 */
async function activate(ctx) {
  await mkdir(stateRoot(), { recursive: true })
  const state = await loadState()
  const token = randomBytes(24).toString('hex')
  let saveChain = Promise.resolve()

  const quoteCache = { key: '', at: 0, data: null, inflight: null, error: null }
  const trendCache = new Map()
  const trendInflight = new Map()
  const klineCache = new Map()
  const klineInflight = new Map()
  const sparkQueue = []
  const sparkQueued = new Set()
  let sparkActive = 0
  let closing = false
  let refreshTimer = null

  function scheduleQuoteRefresh() {
    if (closing) return
    if (refreshTimer !== null) clearTimeout(refreshTimer)
    const delay = Math.max(state.settings.refreshSeconds, 3) * 1000
    refreshTimer = setTimeout(async () => {
      refreshTimer = null
      if (closing) return
      try {
        await loadQuotes(true)
      } catch {
        // A failed upstream poll keeps the previous cache and retries next interval.
      }
      if (!closing) scheduleQuoteRefresh()
    }, delay)
  }

  function persist() {
    const body = JSON.stringify(state, null, 2)
    const tmp = `${stateFile()}.tmp`
    saveChain = saveChain
      .then(async () => {
        await writeFile(tmp, body, 'utf8')
        await rename(tmp, stateFile())
      })
      .catch((error) => {
        console.error('[a-share-monitor] failed to save state:', error)
      })
    return saveChain
  }

  function stateSnapshot() {
    return JSON.parse(JSON.stringify(state))
  }

  function selectedSet() {
    return new Set(state.settings.floating.selected)
  }

  function setSelected(secids) {
    const known = new Set(state.instruments.map((item) => item.secid))
    const unique = []
    for (const secid of Array.isArray(secids) ? secids : []) {
      if (typeof secid === 'string' && known.has(secid) && !unique.includes(secid)) unique.push(secid)
    }
    state.settings.floating.selected = unique
  }

  function quoteKey() {
    return state.instruments.map((item) => item.secid).join(',')
  }

  /**
   * Return a fresh quote list, sharing one in-flight upstream request between
   * the sidebar poll and the native floating window poll.
   */
  async function loadQuotes(force = false) {
    const key = quoteKey()
    if (key === '') {
      quoteCache.key = ''
      quoteCache.data = []
      quoteCache.at = Date.now()
      return []
    }
    if (
      !force &&
      quoteCache.data !== null &&
      quoteCache.key === key &&
      Date.now() - quoteCache.at < QUOTE_TTL_MS
    ) {
      return quoteCache.data
    }
    if (quoteCache.inflight !== null) return quoteCache.inflight
    quoteCache.inflight = (async () => {
      try {
        const data = await fetchQuotes(state.instruments)
        quoteCache.key = key
        quoteCache.data = data
        quoteCache.at = Date.now()
        quoteCache.error = null
        prefetchSparks()
        return data
      } catch (error) {
        quoteCache.error = error instanceof Error ? error.message : String(error)
        throw error
      } finally {
        quoteCache.inflight = null
      }
    })()
    return quoteCache.inflight
  }

  /** Read one intraday line with a short cache shared by charts and sparklines. */
  async function loadTrend(secid) {
    const cached = trendCache.get(secid)
    if (cached !== undefined && Date.now() - cached.at < TREND_TTL_MS) return cached.value
    if (trendInflight.has(secid)) return trendInflight.get(secid)
    const request = (async () => {
      try {
        const value = await fetchTrend(secid)
        trendCache.set(secid, { at: Date.now(), value })
        return value
      } finally {
        trendInflight.delete(secid)
      }
    })()
    trendInflight.set(secid, request)
    return request
  }

  async function loadKline(secid) {
    const cached = klineCache.get(secid)
    if (cached !== undefined && Date.now() - cached.at < KLINE_TTL_MS) return cached.value
    if (klineInflight.has(secid)) return klineInflight.get(secid)
    const request = (async () => {
      try {
        const value = await fetchKline(secid, 90)
        klineCache.set(secid, { at: Date.now(), value })
        return value
      } finally {
        klineInflight.delete(secid)
      }
    })()
    klineInflight.set(secid, request)
    return request
  }

  function queueSpark(secid) {
    if (sparkQueued.has(secid)) return
    sparkQueued.add(secid)
    sparkQueue.push(secid)
    drainSparkQueue()
  }

  function drainSparkQueue() {
    while (sparkActive < 3 && sparkQueue.length > 0) {
      const secid = sparkQueue.shift()
      sparkQueued.delete(secid)
      sparkActive += 1
      loadTrend(secid)
        .catch(() => {})
        .finally(() => {
          sparkActive -= 1
          drainSparkQueue()
        })
    }
  }

  function prefetchSparks() {
    const selected = selectedSet()
    for (const instrument of state.instruments) {
      if (!selected.has(instrument.secid)) continue
      const cached = trendCache.get(instrument.secid)
      if (cached === undefined || Date.now() - cached.at >= TREND_TTL_MS) queueSpark(instrument.secid)
    }
  }

  /** Reduce a full intraday line to a compact array for row sparklines. */
  function sparkFor(secid) {
    const cached = trendCache.get(secid)
    if (cached === undefined) return []
    const points = cached.value.points
    if (points.length <= SPARK_POINTS) return points.map((point) => point.p)
    const values = []
    const step = (points.length - 1) / (SPARK_POINTS - 1)
    for (let index = 0; index < SPARK_POINTS; index += 1) {
      values.push(points[Math.round(index * step)].p)
    }
    return values
  }

  function floatingState() {
    return {
      running: isFloatingRunning(),
      supported: process.platform === 'win32',
      lastError: floatingError,
      alwaysOnTop: state.settings.floating.alwaysOnTop,
      opacity: state.settings.floating.opacity,
      theme: state.settings.floating.theme,
      sparkline: state.settings.floating.sparkline,
      openOnStart: state.settings.floating.openOnStart,
      width: state.settings.floating.width,
      height: state.settings.floating.height,
      x: state.settings.floating.x,
      y: state.settings.floating.y,
      selected: [...state.settings.floating.selected],
    }
  }

  /** Build the one stable payload both the sidebar and the native window consume. */
  async function snapshot(cachedOnly = false) {
    let quotes = []
    let dataError = null
    if (cachedOnly && quoteCache.data !== null && quoteCache.key === quoteKey()) {
      quotes = quoteCache.data
      dataError = quoteCache.error
    } else {
      try {
        quotes = await loadQuotes()
      } catch (error) {
        dataError = error instanceof Error ? error.message : String(error)
        if (quoteCache.data !== null && quoteCache.key === quoteKey()) {
          quotes = quoteCache.data
        }
      }
    }
    prefetchSparks()
    const selected = selectedSet()
    return {
      instruments: stateSnapshot().instruments,
      quotes: quotes.map((quote) => ({
        ...quote,
        selected: selected.has(quote.secid),
        spark: sparkFor(quote.secid),
      })),
      settings: stateSnapshot().settings,
      floating: floatingState(),
      market: marketClock(),
      provider: {
        name: '东方财富',
        home: 'https://quote.eastmoney.com/',
        note: '免费公开行情接口，无需 API Key；实时性以数据源和交易所为准。',
      },
      updatedAt: quoteCache.at > 0 ? new Date(quoteCache.at).toISOString() : null,
      serverTime: new Date().toISOString(),
      dataError,
    }
  }

  function findInstrument(secid) {
    return state.instruments.find((item) => item.secid === secid)
  }

  function addInstrument(input) {
    const instrument = normalizeInstrument(input)
    if (instrument === undefined) throw httpError('无法识别该证券代码', 400)
    if (findInstrument(instrument.secid) !== undefined) {
      return { already: true, instrument: findInstrument(instrument.secid) }
    }
    state.instruments.push(instrument)
    quoteCache.key = ''
    queueSpark(instrument.secid)
    return { already: false, instrument }
  }

  function removeInstrument(secid) {
    if (!isSecid(secid)) throw httpError('无效的证券代码', 400)
    const index = state.instruments.findIndex((item) => item.secid === secid)
    if (index < 0) throw httpError('该品种不在自选列表中', 404)
    const [removed] = state.instruments.splice(index, 1)
    setSelected(state.settings.floating.selected.filter((item) => item !== secid))
    trendCache.delete(secid)
    klineCache.delete(secid)
    quoteCache.key = ''
    return removed
  }

  function reorderInstrument(secid, direction) {
    const index = state.instruments.findIndex((item) => item.secid === secid)
    if (index < 0) throw httpError('该品种不在自选列表中', 404)
    const target = index + (direction < 0 ? -1 : 1)
    if (target < 0 || target >= state.instruments.length) return
    const [item] = state.instruments.splice(index, 1)
    state.instruments.splice(target, 0, item)
  }

  function updateSettings(body) {
    if (body === null || typeof body !== 'object') throw httpError('请求内容无效', 400)
    if (body.refreshSeconds !== undefined) {
      const value = Number(body.refreshSeconds)
      if (!Number.isFinite(value)) throw httpError('刷新间隔无效', 400)
      state.settings.refreshSeconds = Math.min(Math.max(Math.round(value), 3), 60)
      scheduleQuoteRefresh()
    }
    const floating = body.floating
    if (floating !== undefined) {
      if (floating === null || typeof floating !== 'object') throw httpError('悬浮窗设置无效', 400)
      if (floating.alwaysOnTop !== undefined) {
        state.settings.floating.alwaysOnTop = Boolean(floating.alwaysOnTop)
      }
      if (floating.openOnStart !== undefined) {
        state.settings.floating.openOnStart = Boolean(floating.openOnStart)
      }
      if (floating.opacity !== undefined) {
        const value = Number(floating.opacity)
        if (!Number.isFinite(value)) throw httpError('透明度无效', 400)
        state.settings.floating.opacity = Math.min(Math.max(value, 0.3), 1)
      }
      if (floating.theme !== undefined) {
        state.settings.floating.theme = floating.theme === 'dark' ? 'dark' : 'light'
      }
      if (floating.sparkline !== undefined) {
        state.settings.floating.sparkline = Boolean(floating.sparkline)
      }
      if (floating.selected !== undefined) setSelected(floating.selected)
      if (floating.width !== undefined) {
        state.settings.floating.width = clampNumber(floating.width, 260, 321, '宽度无效')
      }
      if (floating.height !== undefined) {
        state.settings.floating.height = clampNumber(floating.height, 48, 120, '高度无效')
      }
      if (floating.x !== undefined) {
        state.settings.floating.x = floating.x === null ? null : clampNumber(floating.x, -20_000, 20_000, '位置无效')
      }
      if (floating.y !== undefined) {
        state.settings.floating.y = floating.y === null ? null : clampNumber(floating.y, -20_000, 20_000, '位置无效')
      }
    }
  }

  function clampNumber(value, min, max, message) {
    const number = Number(value)
    if (!Number.isFinite(number)) throw httpError(message, 400)
    return Math.min(Math.max(Math.round(number), min), max)
  }

  /**
   * Dispatch one API operation. Both transports use this function so the
   * native window and the sidebar can never drift onto different logic.
   */
  async function dispatch(method, path, query, body) {
    if (method === 'GET' && path === '/snapshot') return snapshot(query.get('cached') === '1')
    if (method === 'GET' && path === '/search') {
      const q = query.get('q') ?? ''
      return { results: await searchInstruments(q) }
    }
    if (method === 'GET' && path === '/detail') {
      const secid = query.get('secid') ?? ''
      const range = query.get('range') === 'day' ? 'day' : 'minute'
      if (!isSecid(secid)) throw httpError('无效的证券代码', 400)
      if (findInstrument(secid) === undefined) throw httpError('该品种不在自选列表中', 404)
      if (range === 'day') {
        const value = await loadKline(secid)
        return { detail: { secid, range, candles: value.candles } }
      }
      const value = await loadTrend(secid)
      return { detail: { secid, range, ...value } }
    }
    if (method !== 'POST') throw httpError('不支持的请求方法', 405)
    if (path === '/instruments/add') {
      const result = addInstrument(body)
      if (!result.already) await persist()
      return { instrument: result.instrument, already: result.already }
    }
    if (path === '/instruments/remove') {
      const removed = removeInstrument(body?.secid)
      await persist()
      return { removed }
    }
    if (path === '/instruments/reorder') {
      reorderInstrument(body?.secid, Number(body?.direction) < 0 ? -1 : 1)
      await persist()
      return {}
    }
    if (path === '/settings') {
      updateSettings(body)
      await persist()
      return {}
    }
    if (path === '/floating/start') {
      startFloating()
      return { running: isFloatingRunning() }
    }
    if (path === '/floating/stop') {
      stopFloating()
      return { running: false }
    }
    if (path === '/floating/config') {
      updateSettings({ floating: body })
      await persist()
      return {}
    }
    if (path === '/floating/closed') {
      await persist()
      return {}
    }
    if (path === '/refresh') {
      await loadQuotes(true)
      return { refreshed: true }
    }
    throw httpError('未知的接口', 404)
  }

  function powershellPath() {
    const root = process.env.SystemRoot
    if (root) {
      const candidate = join(root, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe')
      if (existsSync(candidate)) return candidate
    }
    return 'powershell.exe'
  }

  function isFloatingRunning() {
    return floatingChild !== null && floatingChild.exitCode === null && !floatingChild.killed
  }

  function startFloating() {
    if (process.platform !== 'win32') {
      throw httpError('桌面悬浮窗目前仅支持 Windows', 501)
    }
    if (isFloatingRunning()) return
    const script = join(PACKAGE_ROOT, 'floating.ps1')
    if (!existsSync(script)) throw httpError('悬浮窗程序缺失，请重新安装插件', 500)
    const log = join(stateRoot(), 'floating.log')
    const separator = `\n\n===== ${new Date().toISOString()} start =====\n`
    appendFileSync(log, separator, 'utf8')
    const out = openSync(log, 'a')
    floatingError = null
    try {
      const child = spawn(
        powershellPath(),
        [
          '-NoProfile',
          '-STA',
          '-ExecutionPolicy',
          'Bypass',
          '-File',
          script,
          '-Port',
          String(brokerPort),
          '-Token',
          token,
          '-StateDir',
          stateRoot(),
        ],
        {
          cwd: stateRoot(),
          windowsHide: true,
          stdio: ['ignore', out, out],
        },
      )
      floatingChild = child
      child.on('error', (error) => {
        floatingError = error instanceof Error ? error.message : String(error)
        if (floatingChild === child) floatingChild = null
      })
      child.on('exit', () => {
        if (floatingChild === child) floatingChild = null
      })
    } catch (error) {
      floatingError = error instanceof Error ? error.message : String(error)
      throw httpError(`悬浮窗启动失败：${floatingError}`, 500)
    } finally {
      closeSync(out)
    }
  }

  function stopFloating() {
    const child = floatingChild
    floatingChild = null
    if (child !== null && child.exitCode === null) {
      try {
        child.kill()
      } catch {
        // The helper may already have exited; closing the plugin must not fail.
      }
    }
  }

  let floatingChild = null
  let floatingError = null

  // ----- local bridge used only by the native floating window -----
  const broker = createServer(async (request, response) => {
    try {
      const url = new URL(request.url ?? '/', 'http://127.0.0.1')
      if (url.pathname === '/health') {
        sendJson(response, 200, { ok: true, app: 'a-share-monitor', version: 1 })
        return
      }
      if (request.headers['x-ashare-token'] !== token) {
        sendJson(response, 403, { ok: false, error: 'Forbidden' })
        return
      }
      if (!url.pathname.startsWith('/api/')) {
        sendJson(response, 404, { ok: false, error: 'Not found' })
        return
      }
      const path = url.pathname.slice('/api'.length)
      const body = request.method === 'POST' ? await readNodeBody(request) : null
      const result = await dispatch(request.method ?? 'GET', path, url.searchParams, body)
      sendJson(response, 200, { ok: true, ...result })
    } catch (error) {
      sendJson(response, error.status ?? 500, {
        ok: false,
        error: error instanceof Error ? error.message : '请求失败',
      })
    }
  })

  const brokerPort = await listenOnFreePort(broker)
  const disposeRoute = ctx.webServer.register({
    kind: 'prefix',
    path: API_PREFIX,
    auth: 'required',
    handler: async (request, response) => {
      try {
        const origin = request.headers.origin
        if (origin !== undefined && origin !== ctx.webServer.getOrigin() && !isLoopbackOrigin(origin)) {
          sendJson(response, 403, { ok: false, error: 'Forbidden' })
          return
        }
        const url = new URL(request.url ?? '/', 'http://127.0.0.1')
        const path = url.pathname.slice(API_PREFIX.length) || '/'
        const body = request.method === 'POST' ? await readNodeBody(request) : null
        const result = await dispatch(request.method ?? 'GET', path, url.searchParams, body)
        sendJson(response, 200, { ok: true, ...result })
      } catch (error) {
        sendJson(response, error.status ?? 500, {
          ok: false,
          error: error instanceof Error ? error.message : '请求失败',
        })
      }
    },
  })

  ctx.effect(() => () => {
    closing = true
    if (refreshTimer !== null) {
      clearTimeout(refreshTimer)
      refreshTimer = null
    }
    disposeRoute()
    stopFloating()
    broker.close()
    return saveChain
  })

  // Kick off the first quote and sparkline request before the first user poll.
  void loadQuotes().catch(() => {})
  prefetchSparks()
  scheduleQuoteRefresh()

  if (state.settings.floating.openOnStart) {
    const timer = setTimeout(() => {
      try {
        startFloating()
      } catch (error) {
        floatingError = error instanceof Error ? error.message : String(error)
      }
    }, 600)
    ctx.effect(() => () => clearTimeout(timer))
  }

}

function stateRoot() {
  const home = process.env.DSH_HOME || join(homedir(), '.dsh')
  return join(home, 'a-share-monitor')
}

function stateFile() {
  return join(stateRoot(), 'state.json')
}

function defaultState() {
  const selected = ['1.000001', '1.000688', '0.159928']
  return {
    version: 1,
    instruments: DEFAULT_INSTRUMENTS.map((item) => ({ ...item })),
    settings: {
      refreshSeconds: 5,
      floating: {
        selected,
        alwaysOnTop: true,
        opacity: 1,
        theme: 'light',
        sparkline: true,
        openOnStart: false,
        width: 310,
        height: 120,
        x: null,
        y: null,
      },
    },
  }
}

async function loadState() {
  try {
    const raw = await readFile(stateFile(), 'utf8')
    return normalizeState(JSON.parse(raw))
  } catch {
    return defaultState()
  }
}

/** Accept old or hand-edited state without letting it break the plugin. */
function normalizeState(input) {
  const fallback = defaultState()
  if (input === null || typeof input !== 'object') return fallback
  const instruments = []
  const seen = new Set()
  for (const item of Array.isArray(input.instruments) ? input.instruments : []) {
    const instrument = normalizeInstrument(item)
    if (instrument === undefined || seen.has(instrument.secid)) continue
    seen.add(instrument.secid)
    instruments.push(instrument)
  }
  const source = input.settings && typeof input.settings === 'object' ? input.settings : {}
  const sourceFloating =
    source.floating && typeof source.floating === 'object' ? source.floating : {}
  const selected = Array.isArray(sourceFloating.selected)
    ? sourceFloating.selected.filter((secid) => seen.has(secid))
    : fallback.settings.floating.selected.filter((secid) => seen.has(secid))
  const hasTheme = sourceFloating.theme === 'light' || sourceFloating.theme === 'dark'
  return {
    version: 1,
    instruments: instruments.length > 0 ? instruments : fallback.instruments,
    settings: {
      refreshSeconds: clampInt(source.refreshSeconds, 3, 60, 5),
      floating: {
        selected,
        alwaysOnTop: sourceFloating.alwaysOnTop !== false,
        opacity: clampFloat(sourceFloating.opacity, 0.3, 1, 1),
        theme: sourceFloating.theme === 'dark' ? 'dark' : 'light',
        sparkline: sourceFloating.sparkline !== false,
        openOnStart: sourceFloating.openOnStart === true,
        width: hasTheme ? clampInt(sourceFloating.width, 260, 321, 310) : 310,
        height: hasTheme ? clampInt(sourceFloating.height, 48, 120, 120) : 120,
        x: Number.isFinite(sourceFloating.x) ? Math.round(sourceFloating.x) : null,
        y: Number.isFinite(sourceFloating.y) ? Math.round(sourceFloating.y) : null,
      },
    },
  }
}

function clampInt(value, min, max, fallback) {
  const number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.min(Math.max(Math.round(number), min), max)
}

function clampFloat(value, min, max, fallback) {
  const number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.min(Math.max(number, min), max)
}

function httpError(message, status) {
  const error = new Error(message)
  error.status = status
  return error
}

function isLoopbackOrigin(origin) {
  try {
    const url = new URL(origin)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return false
    return url.hostname === '127.0.0.1' || url.hostname === 'localhost' || url.hostname === '[::1]'
  } catch {
    return false
  }
}

function listenOnFreePort(server) {
  return new Promise((resolve, reject) => {
    let attempt = 0
    const tryPort = () => {
      const port = BROKER_PORT_START + attempt
      const onError = (error) => {
        server.removeListener('listening', onListening)
        if (error.code === 'EADDRINUSE' && attempt < BROKER_PORT_TRIES - 1) {
          attempt += 1
          tryPort()
          return
        }
        reject(error)
      }
      const onListening = () => {
        server.removeListener('error', onError)
        resolve(port)
      }
      server.once('error', onError)
      server.once('listening', onListening)
      server.listen(port, '127.0.0.1')
    }
    tryPort()
  })
}

function sendJson(response, status, payload) {
  const body = JSON.stringify(payload)
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(body),
  })
  response.end(body)
}

async function readNodeBody(request) {
  const chunks = []
  let size = 0
  for await (const chunk of request) {
    size += chunk.length
    if (size > MAX_BODY_BYTES) throw httpError('请求内容过大', 413)
    chunks.push(chunk)
  }
  if (chunks.length === 0) return null
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    throw httpError('请求内容不是有效 JSON', 400)
  }
}
