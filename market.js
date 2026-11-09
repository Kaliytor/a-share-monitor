/**
 * Eastmoney public quote adapter.
 *
 * The endpoints below are the public pages used by quote.eastmoney.com. They
 * need no account or API key. They are intentionally isolated here so the rest
 * of the plugin never depends on a provider response shape.
 */

const QUOTE_ENDPOINT = 'https://push2.eastmoney.com/api/qt/ulist.np/get'
const SEARCH_ENDPOINT = 'https://searchapi.eastmoney.com/api/suggest/get'
const TREND_ENDPOINT = 'https://push2his.eastmoney.com/api/qt/stock/trends2/get'
const KLINE_ENDPOINT = 'https://push2his.eastmoney.com/api/qt/stock/kline/get'
const SEARCH_TOKEN = 'D43BF722C8E33BDC906FB84D85E326E8'
const REQUEST_HEADERS = {
  'user-agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
  referer: 'https://quote.eastmoney.com/',
  accept: 'application/json, text/plain, */*',
}
const SECID_PATTERN = /^[01]\.\d{6}$/

/** Initial watchlist shown on a fresh install. */
export const DEFAULT_INSTRUMENTS = [
  { secid: '1.000001', code: '000001', market: 1, name: '上证指数', type: '指数' },
  { secid: '0.399001', code: '399001', market: 0, name: '深证成指', type: '指数' },
  { secid: '0.399006', code: '399006', market: 0, name: '创业板指', type: '指数' },
  { secid: '1.000688', code: '000688', market: 1, name: '科创50', type: '指数' },
  { secid: '1.000300', code: '000300', market: 1, name: '沪深300', type: '指数' },
  { secid: '0.159928', code: '159928', market: 0, name: '消费ETF', type: '基金' },
]

/** Convenient additions offered before the user types a search. */
export const QUICK_ADD = [
  { secid: '1.000905', code: '000905', market: 1, name: '中证500', type: '指数' },
  { secid: '1.000852', code: '000852', market: 1, name: '中证1000', type: '指数' },
  { secid: '1.000016', code: '000016', market: 1, name: '上证50', type: '指数' },
  { secid: '1.000688', code: '000688', market: 1, name: '科创50', type: '指数' },
  { secid: '0.159915', code: '159915', market: 0, name: '创业板ETF', type: '基金' },
  { secid: '1.510300', code: '510300', market: 1, name: '沪深300ETF', type: '基金' },
  { secid: '1.588000', code: '588000', market: 1, name: '科创50ETF', type: '基金' },
  { secid: '0.159928', code: '159928', market: 0, name: '消费ETF', type: '基金' },
  { secid: '1.512000', code: '512000', market: 1, name: '券商ETF', type: '基金' },
  { secid: '1.512480', code: '512480', market: 1, name: '半导体ETF', type: '基金' },
  { secid: '1.518880', code: '518880', market: 1, name: '黄金ETF', type: '基金' },
  { secid: '1.600519', code: '600519', market: 1, name: '贵州茅台', type: '股票' },
  { secid: '0.300750', code: '300750', market: 0, name: '宁德时代', type: '股票' },
  { secid: '1.601318', code: '601318', market: 1, name: '中国平安', type: '股票' },
]

/** Whether a string is an Eastmoney security id for a Shanghai/Shenzhen quote. */
export function isSecid(value) {
  return typeof value === 'string' && SECID_PATTERN.test(value)
}

/** Normalize one watchlist entry, accepting only A-share quote ids. */
export function normalizeInstrument(input) {
  if (input === null || typeof input !== 'object') return undefined
  const secid = typeof input.secid === 'string' ? input.secid.trim() : ''
  if (!isSecid(secid)) return undefined
  const [market, code] = secid.split('.')
  const name = typeof input.name === 'string' && input.name.trim() ? input.name.trim().slice(0, 40) : code
  const type = typeof input.type === 'string' && input.type.trim() ? input.type.trim().slice(0, 8) : '股票'
  return { secid, code, market: Number(market), name, type }
}

/** A finite number from an upstream field, or null for a missing/suspended value. */
function number(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

/** Fetch JSON with a bounded request and the headers public quote endpoints expect. */
async function getJson(url, signal) {
  const timeout = AbortSignal.timeout(9_000)
  const combined = signal === undefined ? timeout : AbortSignal.any([timeout, signal])
  const response = await fetch(url, { headers: REQUEST_HEADERS, signal: combined })
  if (!response.ok) throw new Error(`行情服务返回 HTTP ${response.status}`)
  return response.json()
}

/** Fetch realtime quotes for the given instruments, preserving watchlist order. */
export async function fetchQuotes(instruments, signal) {
  if (instruments.length === 0) return []
  const url = new URL(QUOTE_ENDPOINT)
  url.searchParams.set('fltt', '2')
  url.searchParams.set('invt', '2')
  url.searchParams.set('fields', 'f1,f2,f3,f4,f5,f6,f7,f8,f9,f10,f12,f13,f14,f15,f16,f17,f18')
  url.searchParams.set('secids', instruments.map((item) => item.secid).join(','))
  const payload = await getJson(url, signal)
  const rows = payload?.data?.diff
  if (!Array.isArray(rows)) throw new Error('行情服务没有返回报价数据')
  const bySecid = new Map()
  for (const row of rows) {
    const secid = `${row.f13}.${row.f12}`
    bySecid.set(secid, row)
  }
  return instruments.map((instrument) => quoteFromRow(instrument, bySecid.get(instrument.secid)))
}

/** Map one Eastmoney quote row to the plugin's stable quote shape. */
export function quoteFromRow(instrument, row) {
  const source = row === undefined || row === null ? {} : row
  return {
    secid: instrument.secid,
    code: instrument.code,
    market: instrument.market,
    name: typeof source.f14 === 'string' && source.f14 ? source.f14 : instrument.name,
    type: instrument.type,
    decimals: source.f1 === 3 ? 3 : 2,
    price: number(source.f2),
    pct: number(source.f3),
    change: number(source.f4),
    volume: number(source.f5),
    amount: number(source.f6),
    amplitude: number(source.f7),
    turnover: number(source.f8),
    pe: number(source.f9),
    volumeRatio: number(source.f10),
    high: number(source.f15),
    low: number(source.f16),
    open: number(source.f17),
    prevClose: number(source.f18),
  }
}

/** Search A-share stocks, ETFs, and indices by code, name, or pinyin. */
export async function searchInstruments(query, signal) {
  const text = String(query ?? '').trim().slice(0, 40)
  if (!text) return QUICK_ADD
  const url = new URL(SEARCH_ENDPOINT)
  url.searchParams.set('input', text)
  url.searchParams.set('type', '14')
  url.searchParams.set('token', SEARCH_TOKEN)
  url.searchParams.set('count', '20')
  let payload
  try {
    payload = await getJson(url, signal)
  } catch (error) {
    if (signal?.aborted) throw error
    const needle = text.toLowerCase()
    return QUICK_ADD.filter(
      (item) =>
        item.code.includes(needle) ||
        item.name.toLowerCase().includes(needle) ||
        item.name.includes(text),
    )
  }
  const rows = payload?.QuotationCodeTable?.Data
  if (!Array.isArray(rows)) return []
  const seen = new Set()
  const result = []
  for (const row of rows) {
    const secid = typeof row.QuoteID === 'string' ? row.QuoteID : ''
    if (!isSecid(secid) || seen.has(secid)) continue
    const type = normalizeType(row.SecurityTypeName, row.Classify)
    if (!type) continue
    const [market, code] = secid.split('.')
    const name = typeof row.Name === 'string' ? row.Name.trim() : code
    if (!name) continue
    seen.add(secid)
    result.push({ secid, code, market: Number(market), name, type })
    if (result.length >= 20) break
  }
  return result
}

/** Keep only the A-share security classes this plugin can quote and chart. */
function normalizeType(rawType, classify) {
  const text = `${rawType ?? ''} ${classify ?? ''}`
  if (/指数|Index/i.test(text)) return '指数'
  if (/基金|ETF|Fund/i.test(text)) return '基金'
  if (/股票|A股|AStock|Stock/i.test(text) && !/港股|美股|B股/i.test(text)) return '股票'
  return undefined
}

/** Fetch one instrument's intraday line and intraday average. */
export async function fetchTrend(secid, signal) {
  if (!isSecid(secid)) throw new Error('无效的证券代码')
  const url = new URL(TREND_ENDPOINT)
  url.searchParams.set('secid', secid)
  url.searchParams.set('fields1', 'f1,f2,f3,f4,f5,f6,f7,f8')
  url.searchParams.set('fields2', 'f51,f52,f53,f54,f55,f56,f57,f58')
  url.searchParams.set('ndays', '1')
  url.searchParams.set('iscr', '0')
  const payload = await getJson(url, signal)
  const data = payload?.data
  if (!data || !Array.isArray(data.trends) || data.trends.length === 0) {
    throw new Error('行情服务没有返回分时数据')
  }
  let date = ''
  const points = []
  for (const line of data.trends) {
    const fields = String(line).split(',')
    if (fields.length < 3) continue
    const price = Number(fields[2])
    if (!Number.isFinite(price)) continue
    if (!date) date = fields[0].slice(0, 10)
    points.push({
      t: fields[0].slice(11, 16),
      p: price,
      avg: Number.isFinite(Number(fields[7])) ? Number(fields[7]) : null,
    })
  }
  return {
    secid,
    date,
    prevClose: number(data.preClose),
    points,
  }
}

/** Fetch daily candles for one instrument. */
export async function fetchKline(secid, limit = 90, signal) {
  if (!isSecid(secid)) throw new Error('无效的证券代码')
  const url = new URL(KLINE_ENDPOINT)
  url.searchParams.set('secid', secid)
  url.searchParams.set('klt', '101')
  url.searchParams.set('fqt', '1')
  url.searchParams.set('lmt', String(Math.min(Math.max(limit, 20), 180)))
  url.searchParams.set('end', '20500101')
  url.searchParams.set('fields1', 'f1,f2,f3,f4,f5,f6')
  url.searchParams.set('fields2', 'f51,f52,f53,f54,f55,f56,f57,f58,f59,f60,f61')
  const payload = await getJson(url, signal)
  const data = payload?.data
  if (!data || !Array.isArray(data.klines) || data.klines.length === 0) {
    throw new Error('行情服务没有返回日线数据')
  }
  const candles = []
  for (const line of data.klines) {
    const fields = String(line).split(',')
    if (fields.length < 11) continue
    const candle = {
      date: fields[0],
      open: Number(fields[1]),
      close: Number(fields[2]),
      high: Number(fields[3]),
      low: Number(fields[4]),
      volume: Number(fields[5]),
      amount: Number(fields[6]),
      pct: Number(fields[8]),
    }
    if (![candle.open, candle.close, candle.high, candle.low].every(Number.isFinite)) continue
    candles.push(candle)
  }
  return { secid, candles }
}

/** A-share session phase in Asia/Shanghai, without a holiday calendar. */
export function marketClock(date = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Shanghai',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
  const parts = {}
  for (const part of formatter.formatToParts(date)) parts[part.type] = part.value
  let hour = Number(parts.hour)
  if (hour === 24) hour = 0
  const minute = Number(parts.minute)
  const minutes = hour * 60 + minute
  const weekend = parts.weekday === 'Sat' || parts.weekday === 'Sun'
  if (weekend) {
    return { status: 'weekend', label: '周末休市', tone: 'idle', timeZone: 'Asia/Shanghai' }
  }
  if (minutes < 9 * 60 + 30) {
    return { status: 'pre', label: '未开盘', tone: 'idle', timeZone: 'Asia/Shanghai' }
  }
  if (minutes < 11 * 60 + 30) {
    return { status: 'open', label: '交易中', tone: 'live', timeZone: 'Asia/Shanghai' }
  }
  if (minutes < 13 * 60) {
    return { status: 'break', label: '午间休市', tone: 'warn', timeZone: 'Asia/Shanghai' }
  }
  if (minutes < 15 * 60) {
    return { status: 'open', label: '交易中', tone: 'live', timeZone: 'Asia/Shanghai' }
  }
  return { status: 'closed', label: '已收盘', tone: 'idle', timeZone: 'Asia/Shanghai' }
}
