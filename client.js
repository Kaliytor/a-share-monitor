window.__ModuleLoader__.load({
  id: 'dsh-plugin-a-share-monitor',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'a-share-monitor'
    const PANEL_ID = 'a-share-monitor'
    const API = '/a-share-monitor/api'
    const MAX_FLOAT = 12

    const MESSAGES = {
      zh: {
        panel: 'A股盯盘',
        panelShort: 'A股盯盘',
        kicker: 'A 股实时盯盘',
        subtitle: '免费公开行情 · 东方财富',
        add: '添加品种',
        refresh: '刷新',
        openFloat: '打开悬浮窗',
        closeFloat: '关闭悬浮窗',
        updated: '更新于 {time}',
        loading: '正在加载行情…',
        errorTitle: '行情加载失败',
        retry: '重试',
        dataError: '行情源暂时不可用，当前显示缓存数据。',
        offline: '连接已断开，显示上次数据。',
        'market.open': '交易中',
        'market.break': '午间休市',
        'market.closed': '已收盘',
        'market.weekend': '周末休市',
        'market.pre': '未开盘',
        'market.unknown': '行情状态未知',
        floatingTitle: '桌面悬浮窗',
        floatingRunning: '运行中',
        floatingStopped: '未开启',
        floatingDesc: '极简全局悬浮窗。拖动任意位置移动，拖拽边缘调整大小，双击任意位置关闭。',
        pin: '置顶',
        appearance: '外观',
        light: '浅色',
        dark: '深色',
        opacity: '不透明度',
        refreshInterval: '刷新间隔',
        refreshSeconds: '{n} 秒',
        sparkline: '当日走势',
        openOnStart: '随 DSH 启动',
        visibleSymbols: '显示品种',
        floatingHint: '双击悬浮窗任意位置即可关闭。',
        windowsOnly: '桌面悬浮窗目前仅支持 Windows。',
        watchlist: '自选行情',
        symbolsCount: '{n} 个品种',
        name: '名称',
        price: '最新价',
        change: '涨跌幅',
        turnover: '成交额',
        actions: '操作',
        empty: '还没有自选品种',
        emptyHint: '添加指数、股票或 ETF 开始盯盘。',
        showFloat: '在悬浮窗显示',
        hideFloat: '从悬浮窗隐藏',
        moveUp: '上移',
        moveDown: '下移',
        remove: '移除',
        detail: '行情详情',
        minute: '分时',
        day: '日K',
        open: '今开',
        high: '最高',
        low: '最低',
        prevClose: '昨收',
        amplitude: '振幅',
        turnoverRate: '换手率',
        volumeRatio: '量比',
        chartLoading: '正在加载图表…',
        chartEmpty: '暂无图表数据',
        selectHint: '点击左侧品种查看详情',
        detailFloat: '在悬浮窗显示',
        sourceNote: '数据来自东方财富公开行情接口，仅供参考，不构成投资建议。',
        tradeDate: '交易日 {date}',
        addTitle: '添加自选',
        addSubtitle: '搜索 A 股股票、ETF 或指数，也可以直接输入代码。',
        searchPlaceholder: '输入代码、名称或拼音，例如 600519 / 贵州茅台 / 消费ETF',
        quickAdd: '快速添加',
        searching: '搜索中…',
        searchResults: '搜索结果',
        noResults: '没有找到匹配的 A 股品种',
        addAction: '添加',
        added: '已添加',
        searchError: '搜索失败',
        removeTitle: '移除自选',
        removeMessage: '确定从自选中移除“{name}”吗？这不会影响券商账户。',
        removeAction: '移除',
        cancel: '取消',
        close: '关闭',
        toastAdded: '已添加 {name}',
        toastAlready: '{name} 已在自选中',
        toastRemoved: '已移除 {name}',
        toastOpened: '悬浮窗已打开',
        toastClosed: '悬浮窗已关闭',
        toastRefreshed: '行情已刷新',
        toastFailed: '操作失败：{error}',
        maxFloat: '悬浮窗最多显示 12 个品种',
        source: '东方财富',
        noQuote: '暂无报价',
        floatSelect: '选择悬浮窗品种',
        auto: '自动刷新',
      },
      en: {
        panel: 'A-share monitor',
        panelShort: 'A-share',
        kicker: 'A-SHARE WATCH',
        subtitle: 'Free public quotes · Eastmoney',
        add: 'Add symbol',
        refresh: 'Refresh',
        openFloat: 'Open floating window',
        closeFloat: 'Close floating window',
        updated: 'Updated {time}',
        loading: 'Loading quotes…',
        errorTitle: 'Quotes failed to load',
        retry: 'Retry',
        dataError: 'The quote source is unavailable. Cached data is shown.',
        offline: 'Connection lost. Showing the last data.',
        'market.open': 'Market open',
        'market.break': 'Lunch break',
        'market.closed': 'Market closed',
        'market.weekend': 'Weekend',
        'market.pre': 'Pre-open',
        'market.unknown': 'Market status unknown',
        floatingTitle: 'Desktop floating window',
        floatingRunning: 'Running',
        floatingStopped: 'Off',
        floatingDesc: 'A minimal always-on-top ticker. Drag anywhere to move, drag an edge to resize, double-click anywhere to close.',
        pin: 'Always on top',
        appearance: 'Appearance',
        light: 'Light',
        dark: 'Dark',
        opacity: 'Opacity',
        refreshInterval: 'Refresh interval',
        refreshSeconds: '{n}s',
        sparkline: 'Intraday sparkline',
        openOnStart: 'Open with DSH',
        visibleSymbols: 'Visible symbols',
        floatingHint: 'Double-click anywhere in the floating window to close it.',
        windowsOnly: 'The desktop floating window is available on Windows only.',
        watchlist: 'Watchlist',
        symbolsCount: '{n} symbols',
        name: 'Symbol',
        price: 'Last',
        change: 'Change',
        turnover: 'Turnover',
        actions: 'Actions',
        empty: 'No symbols yet',
        emptyHint: 'Add an index, stock, or ETF to start watching.',
        showFloat: 'Show in floating window',
        hideFloat: 'Hide from floating window',
        moveUp: 'Move up',
        moveDown: 'Move down',
        remove: 'Remove',
        detail: 'Quote details',
        minute: 'Intraday',
        day: 'Daily',
        open: 'Open',
        high: 'High',
        low: 'Low',
        prevClose: 'Prev close',
        amplitude: 'Amplitude',
        turnoverRate: 'Turnover rate',
        volumeRatio: 'Volume ratio',
        chartLoading: 'Loading chart…',
        chartEmpty: 'No chart data',
        selectHint: 'Select a symbol on the left to see details.',
        detailFloat: 'Show in floating window',
        sourceNote: 'Data comes from Eastmoney public quote endpoints. For reference only; not investment advice.',
        tradeDate: 'Session {date}',
        addTitle: 'Add symbol',
        addSubtitle: 'Search A-share stocks, ETFs, or indices, or enter a code.',
        searchPlaceholder: 'Code, name, or pinyin, e.g. 600519 / 贵州茅台 / 消费ETF',
        quickAdd: 'Quick add',
        searching: 'Searching…',
        searchResults: 'Results',
        noResults: 'No matching A-share symbols',
        addAction: 'Add',
        added: 'Added',
        searchError: 'Search failed',
        removeTitle: 'Remove symbol',
        removeMessage: 'Remove “{name}” from the watchlist? This does not affect your brokerage account.',
        removeAction: 'Remove',
        cancel: 'Cancel',
        close: 'Close',
        toastAdded: 'Added {name}',
        toastAlready: '{name} is already in the watchlist',
        toastRemoved: 'Removed {name}',
        toastOpened: 'Floating window opened',
        toastClosed: 'Floating window closed',
        toastRefreshed: 'Quotes refreshed',
        toastFailed: 'Action failed: {error}',
        maxFloat: 'The floating window shows up to 12 symbols',
        source: 'Eastmoney',
        noQuote: 'No quote',
        floatSelect: 'Choose floating symbols',
        auto: 'Auto refresh',
      },
    }

    let t = (key) => key

    function tr(key, vars) {
      let text = String(t(key) ?? key)
      if (vars) {
        for (const name of Object.keys(vars)) text = text.split('{' + name + '}').join(String(vars[name]))
      }
      return text
    }

    function messageOf(error) {
      if (error === null || error === undefined) return 'Unknown error'
      return error instanceof Error ? error.message : String(error)
    }

    async function api(path, options) {
      const init = options ? { ...options } : {}
      const headers = { ...(init.headers || {}) }
      if (init.body !== undefined) headers['content-type'] = 'application/json'
      const response = await fetch(API + path, { ...init, headers })
      let payload = null
      try {
        payload = await response.json()
      } catch {
        payload = null
      }
      if (!response.ok || payload === null || payload.ok !== true) {
        throw new Error(payload?.error || `HTTP ${response.status}`)
      }
      return payload
    }

    function marketLabel(market) {
      if (market === null || market === undefined) return t('market.unknown')
      const key = 'market.' + String(market.status || 'unknown')
      return t(key)
    }

    function marketTone(market) {
      if (market === null || market === undefined) return 'idle'
      return market.tone === 'live' ? 'live' : market.tone === 'warn' ? 'warn' : 'idle'
    }

    function pctClass(value) {
      if (value === null || value === undefined) return 'is-flat'
      if (Number(value) > 0) return 'is-up'
      if (Number(value) < 0) return 'is-down'
      return 'is-flat'
    }

    const numberFormatters = new Map()

    function numberText(value, digits) {
      if (value === null || value === undefined || Number.isNaN(Number(value))) return '--'
      const key = String(digits)
      let formatter = numberFormatters.get(key)
      if (formatter === undefined) {
        formatter = new Intl.NumberFormat('zh-CN', {
          minimumFractionDigits: digits,
          maximumFractionDigits: digits,
        })
        numberFormatters.set(key, formatter)
      }
      return formatter.format(Number(value))
    }

    function priceText(quote) {
      if (quote === null || quote === undefined) return '--'
      return numberText(quote.price, quote.decimals === 3 ? 3 : 2)
    }

    function pctText(value) {
      if (value === null || value === undefined) return '--'
      const number = Number(value)
      const sign = number > 0 ? '+' : ''
      return sign + number.toFixed(2) + '%'
    }

    function changeText(value, decimals) {
      if (value === null || value === undefined) return '--'
      const number = Number(value)
      const sign = number > 0 ? '+' : ''
      return sign + numberText(value, decimals === 3 ? 3 : 2)
    }

    function amountText(value) {
      if (value === null || value === undefined) return '--'
      const number = Number(value)
      if (Math.abs(number) >= 100000000) return (number / 100000000).toFixed(2) + '亿'
      if (Math.abs(number) >= 10000) return (number / 10000).toFixed(0) + '万'
      return number.toFixed(0)
    }

    function timeText(iso) {
      if (!iso) return '--:--:--'
      try {
        return new Date(iso).toLocaleTimeString('zh-CN', { hour12: false })
      } catch {
        return '--:--:--'
      }
    }

    function dateText(value) {
      if (!value) return '--'
      return String(value).replaceAll('-', '/').slice(5)
    }

    function useSnapshot() {
      const [snapshot, setSnapshot] = React.useState(null)
      const [error, setError] = React.useState('')
      const [loading, setLoading] = React.useState(true)
      const mounted = React.useRef(true)
      const load = React.useCallback(async (quiet) => {
        if (!quiet) setLoading(true)
        try {
          const data = await api('/snapshot')
          if (!mounted.current) return
          setSnapshot(data)
          setError('')
        } catch (reason) {
          if (mounted.current) setError(messageOf(reason))
        } finally {
          if (mounted.current) setLoading(false)
        }
      }, [])
      const refreshSeconds = Number(snapshot?.settings?.refreshSeconds) || 5
      const refreshMs = Math.min(Math.max(refreshSeconds, 3), 60) * 1000
      React.useEffect(() => {
        mounted.current = true
        load(false)
        return () => {
          mounted.current = false
        }
      }, [load])
      React.useEffect(() => {
        const timer = window.setInterval(() => {
          if (document.visibilityState === 'visible') load(true)
        }, refreshMs)
        return () => window.clearInterval(timer)
      }, [load, refreshMs])
      return { snapshot, setSnapshot, error, loading, reload: load }
    }

    function Icon({ name, size = 16, className }) {
      const paths = {
        plus: [h('path', { key: 'a', d: 'M12 5v14M5 12h14' })],
        refresh: [
          h('path', { key: 'a', d: 'M20 11a8 8 0 1 0-2.34 5.66' }),
          h('path', { key: 'b', d: 'M20 4v7h-7' }),
        ],
        monitor: [
          h('rect', { key: 'a', x: 3, y: 4, width: 18, height: 13, rx: 2 }),
          h('path', { key: 'b', d: 'M8 21h8M12 17v4' }),
          h('path', { key: 'c', d: 'M7 12l3-3 3 2 4-5' }),
        ],
        pin: [
          h('path', { key: 'a', d: 'M9 3h6l-1 6 4 4H6l4-4-1-6z' }),
          h('path', { key: 'b', d: 'M12 13v8' }),
        ],
        eye: [
          h('path', { key: 'a', d: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z' }),
          h('circle', { key: 'b', cx: 12, cy: 12, r: 3 }),
        ],
        eyeOff: [
          h('path', { key: 'a', d: 'M3 3l18 18' }),
          h('path', { key: 'b', d: 'M10.6 6.1A10.9 10.9 0 0 1 12 6c6 0 9.5 6 9.5 6a17.4 17.4 0 0 1-3.2 3.9' }),
          h('path', { key: 'c', d: 'M6.1 6.8A17.7 17.7 0 0 0 2.5 12S6 18 12 18c1.7 0 3.2-.4 4.5-1.1' }),
        ],
        trash: [
          h('path', { key: 'a', d: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13' }),
          h('path', { key: 'b', d: 'M10 11v5M14 11v5' }),
        ],
        up: [h('path', { key: 'a', d: 'M12 19V5M6 11l6-6 6 6' })],
        down: [h('path', { key: 'a', d: 'M12 5v14M6 13l6 6 6-6' })],
        close: [h('path', { key: 'a', d: 'M6 6l12 12M18 6L6 18' })],
        search: [
          h('circle', { key: 'a', cx: 11, cy: 11, r: 6.5 }),
          h('path', { key: 'b', d: 'M16 16l5 5' }),
        ],
        check: [h('path', { key: 'a', d: 'M5 12.5l4 4L19 7' })],
        chart: [
          h('path', { key: 'a', d: 'M4 19V5M4 19h16' }),
          h('path', { key: 'b', d: 'M7 15l4-5 3 2 5-7' }),
        ],
        info: [
          h('circle', { key: 'a', cx: 12, cy: 12, r: 9 }),
          h('path', { key: 'b', d: 'M12 11v5M12 8h.01' }),
        ],
      }
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.7,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          className: className,
          'aria-hidden': true,
          style: { display: 'block', flex: '0 0 auto' },
        },
        paths[name] || null,
      )
    }

    function SidebarIcon({ size = 18, active = false }) {
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: active ? 1.9 : 1.6,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': true,
          style: { display: 'block' },
        },
        h('path', { d: 'M4 19V5' }),
        h('path', { d: 'M4 19h16' }),
        h('path', { d: 'M7 15l4-5 3 2 4-6' }),
        h('circle', { cx: 18, cy: 6, r: 1.6, fill: 'currentColor', stroke: 'none' }),
      )
    }

    function Switch({ checked, onChange, label, disabled }) {
      return h(
        'button',
        {
          type: 'button',
          role: 'switch',
          'aria-checked': Boolean(checked),
          'aria-label': label,
          title: label,
          disabled: Boolean(disabled),
          className: 'asm-switch' + (checked ? ' is-on' : ''),
          onClick: () => onChange(!checked),
        },
        h('span', { className: 'asm-switchThumb' }),
      )
    }

    function StatusPill({ market }) {
      return h(
        'span',
        { className: 'asm-status asm-status--' + marketTone(market) },
        h('span', { className: 'asm-statusDot' }),
        marketLabel(market),
      )
    }

    function EmptyChart({ label }) {
      return h(
        'div',
        { className: 'asm-chartEmpty' },
        h(Icon, { name: 'chart', size: 26 }),
        h('span', null, label),
      )
    }

    function IntradayChart({ detail, quote }) {
      const uid = React.useId().replaceAll(':', '')
      const [hover, setHover] = React.useState(null)
      const points = detail && Array.isArray(detail.points) ? detail.points : []
      const geometry = React.useMemo(() => {
        if (points.length < 2) return null
        const W = 640
        const H = 300
        const left = 10
        const right = 58
        const top = 20
        const bottom = 34
        const plotW = W - left - right
        const plotH = H - top - bottom
        const values = points.map((point) => Number(point.p)).filter(Number.isFinite)
        const prev = Number(detail?.prevClose)
        if (Number.isFinite(prev)) values.push(prev)
        if (values.length === 0) return null
        let min = Math.min(...values)
        let max = Math.max(...values)
        if (min === max) {
          min -= 1
          max += 1
        }
        const pad = (max - min) * 0.06
        min -= pad
        max += pad
        const xAt = (index) => left + (plotW * index) / Math.max(1, points.length - 1)
        const yAt = (value) => top + (plotH * (max - value)) / (max - min)
        let line = ''
        for (let index = 0; index < points.length; index += 1) {
          const value = Number(points[index].p)
          if (!Number.isFinite(value)) continue
          line += (line ? ' L' : 'M') + xAt(index).toFixed(2) + ' ' + yAt(value).toFixed(2)
        }
        const baseY = yAt(Number.isFinite(prev) ? prev : Number(points[0].p))
        const area = line + ' L' + xAt(points.length - 1).toFixed(2) + ' ' + (H - bottom) + ' L' + left + ' ' + (H - bottom) + ' Z'
        const labels = []
        const positions = [0, Math.round((points.length - 1) * 0.25), Math.round((points.length - 1) * 0.5), Math.round((points.length - 1) * 0.75), points.length - 1]
        for (const position of positions) {
          const anchor = position === 0 ? 'start' : position === points.length - 1 ? 'end' : 'middle'
          labels.push({ x: xAt(position), text: points[position].t, anchor })
        }
        return { W, H, left, right, top, bottom, plotW, plotH, min, max, xAt, yAt, line, area, baseY, labels, prev }
      }, [points, detail?.prevClose])

      if (geometry === null) return h(EmptyChart, { label: tr('chartEmpty') })
      const hoverPoint = hover === null ? null : points[hover]

      function onMove(event) {
        const rect = event.currentTarget.getBoundingClientRect()
        if (rect.width === 0) return
        const x = ((event.clientX - rect.left) / rect.width) * geometry.W
        if (x < geometry.left || x > geometry.W - geometry.right) {
          setHover(null)
          return
        }
        const index = Math.round(((x - geometry.left) / geometry.plotW) * (points.length - 1))
        setHover(Math.max(0, Math.min(points.length - 1, index)))
      }

      const tone = pctClass(quote?.pct)
      return h(
        'div',
        { className: 'asm-chartWrap asm-chart ' + tone },
        h(
          'svg',
          {
            viewBox: '0 0 ' + geometry.W + ' ' + geometry.H,
            className: 'asm-chartSvg',
            role: 'img',
            'aria-label': (quote?.name || '') + ' ' + tr('minute'),
            onMouseMove: onMove,
            onMouseLeave: () => setHover(null),
          },
          h(
            'defs',
            null,
            h(
              'linearGradient',
              { id: uid + 'area', x1: 0, y1: 0, x2: 0, y2: 1 },
              h('stop', { offset: '0%', stopColor: 'currentColor', stopOpacity: 0.22 }),
              h('stop', { offset: '100%', stopColor: 'currentColor', stopOpacity: 0 }),
            ),
          ),
          h('line', { x1: geometry.left, x2: geometry.W - geometry.right, y1: geometry.top, y2: geometry.top, className: 'asm-gridLine' }),
          h('line', { x1: geometry.left, x2: geometry.W - geometry.right, y1: geometry.top + geometry.plotH / 2, y2: geometry.top + geometry.plotH / 2, className: 'asm-gridLine' }),
          h('line', { x1: geometry.left, x2: geometry.W - geometry.right, y1: geometry.H - geometry.bottom, y2: geometry.H - geometry.bottom, className: 'asm-gridLine' }),
          h('path', { d: geometry.area, fill: 'url(#' + uid + 'area)', className: 'asm-chartArea' }),
          h('path', { d: geometry.line, className: 'asm-chartLine' }),
          h('line', { x1: geometry.left, x2: geometry.W - geometry.right, y1: geometry.baseY, y2: geometry.baseY, className: 'asm-baseline' }),
          h('text', { x: geometry.W - geometry.right + 6, y: geometry.baseY + 4, className: 'asm-axisText' }, tr('prevClose')),
          h('text', { x: geometry.W - geometry.right + 6, y: geometry.top + 5, className: 'asm-axisText' }, numberText(geometry.max, 2)),
          h('text', { x: geometry.W - geometry.right + 6, y: geometry.H - geometry.bottom, className: 'asm-axisText' }, numberText(geometry.min, 2)),
          ...geometry.labels.map((label, index) =>
            h('text', { key: 'label' + index, x: label.x, y: geometry.H - 8, textAnchor: label.anchor, className: 'asm-axisText' }, label.text),
          ),
          hoverPoint
            ? h(
                'g',
                { pointerEvents: 'none' },
                h('line', {
                  x1: geometry.xAt(hover),
                  x2: geometry.xAt(hover),
                  y1: geometry.top,
                  y2: geometry.H - geometry.bottom,
                  className: 'asm-crosshair',
                }),
                h('circle', {
                  cx: geometry.xAt(hover),
                  cy: geometry.yAt(Number(hoverPoint.p)),
                  r: 3.4,
                  className: 'asm-hoverDot',
                }),
                h(
                  'g',
                  { transform: 'translate(' + Math.min(geometry.W - geometry.right - 130, Math.max(geometry.left, geometry.xAt(hover) - 62)) + ',' + (geometry.top + 4) + ')' },
                  h('rect', { width: 124, height: 42, rx: 7, className: 'asm-tooltipBox' }),
                  h('text', { x: 9, y: 17, className: 'asm-tooltipTitle' }, hoverPoint.t),
                  h('text', { x: 9, y: 33, className: 'asm-tooltipValue' }, numberText(hoverPoint.p, quote?.decimals === 3 ? 3 : 2)),
                ),
              )
            : null,
        ),
      )
    }

    const CandleLayer = React.memo(function CandleLayer({ candles, geometry }) {
      return h(
        React.Fragment,
        null,
        ...candles.map((candle, index) => {
          const x = geometry.xAt(index)
          const up = candle.close >= candle.open
          const openY = geometry.yAt(candle.open)
          const closeY = geometry.yAt(candle.close)
          const bodyY = Math.min(openY, closeY)
          const bodyH = Math.max(1.4, Math.abs(closeY - openY))
          const volumeH = Math.max(1, ((candle.volume || 0) / geometry.volumeMax) * (geometry.volumeBottom - geometry.volumeTop))
          return h(
            'g',
            { key: candle.date, className: up ? 'asm-candleUp' : 'asm-candleDown' },
            h('line', { x1: x, x2: x, y1: geometry.yAt(candle.high), y2: geometry.yAt(candle.low), className: 'asm-wick' }),
            h('rect', { x: x - geometry.body / 2, y: bodyY, width: geometry.body, height: bodyH, rx: 0.8, className: 'asm-candleBody' }),
            h('rect', { x: x - geometry.body / 2, y: geometry.volumeBottom - volumeH, width: geometry.body, height: volumeH, className: 'asm-volumeBar' }),
          )
        }),
      )
    })

    function CandleChart({ detail, quote }) {
      const [hover, setHover] = React.useState(null)
      const candles = detail && Array.isArray(detail.candles) ? detail.candles : []
      const geometry = React.useMemo(() => {
        if (candles.length < 2) return null
        const W = 640
        const H = 340
        const left = 10
        const right = 58
        const top = 16
        const priceBottom = 248
        const volumeTop = 266
        const volumeBottom = 318
        const plotW = W - left - right
        const plotH = priceBottom - top
        let min = Math.min(...candles.map((candle) => candle.low))
        let max = Math.max(...candles.map((candle) => candle.high))
        if (min === max) {
          min -= 1
          max += 1
        }
        const pad = (max - min) * 0.06
        min -= pad
        max += pad
        const slot = plotW / candles.length
        const body = Math.max(2, slot * 0.62)
        const xAt = (index) => left + slot * (index + 0.5)
        const yAt = (value) => top + (plotH * (max - value)) / (max - min)
        const volumeMax = Math.max(...candles.map((candle) => candle.volume || 0), 1)
        const xLabels = [0, Math.floor((candles.length - 1) / 2), candles.length - 1].map((index) => ({
          x: xAt(index),
          text: dateText(candles[index].date),
          anchor: index === 0 ? 'start' : index === candles.length - 1 ? 'end' : 'middle',
        }))
        return { W, H, left, right, top, priceBottom, volumeTop, volumeBottom, plotW, plotH, min, max, slot, body, xAt, yAt, volumeMax, xLabels }
      }, [candles])

      if (geometry === null) return h(EmptyChart, { label: tr('chartEmpty') })
      const selected = hover === null ? null : candles[hover]

      function onMove(event) {
        const rect = event.currentTarget.getBoundingClientRect()
        if (rect.width === 0) return
        const x = ((event.clientX - rect.left) / rect.width) * geometry.W
        if (x < geometry.left || x > geometry.W - geometry.right) {
          setHover(null)
          return
        }
        const index = Math.floor((x - geometry.left) / geometry.slot)
        setHover(Math.max(0, Math.min(candles.length - 1, index)))
      }

      return h(
        'div',
        { className: 'asm-chartWrap asm-chart is-candle' },
        h(
          'svg',
          {
            viewBox: '0 0 ' + geometry.W + ' ' + geometry.H,
            className: 'asm-chartSvg',
            role: 'img',
            'aria-label': (quote?.name || '') + ' ' + tr('day'),
            onMouseMove: onMove,
            onMouseLeave: () => setHover(null),
          },
          h('line', { x1: geometry.left, x2: geometry.W - geometry.right, y1: geometry.top, y2: geometry.top, className: 'asm-gridLine' }),
          h('line', { x1: geometry.left, x2: geometry.W - geometry.right, y1: geometry.volumeBottom, y2: geometry.volumeBottom, className: 'asm-gridLine' }),
          h(CandleLayer, { candles, geometry }),
          h('text', { x: geometry.W - geometry.right + 6, y: geometry.top + 5, className: 'asm-axisText' }, numberText(geometry.max, 2)),
          h('text', { x: geometry.W - geometry.right + 6, y: geometry.priceBottom, className: 'asm-axisText' }, numberText(geometry.min, 2)),
          ...geometry.xLabels.map((label, index) =>
            h('text', { key: 'x' + index, x: label.x, y: geometry.H - 6, textAnchor: label.anchor, className: 'asm-axisText' }, label.text),
          ),
          selected
            ? h(
                'g',
                { pointerEvents: 'none' },
                h('line', {
                  x1: geometry.xAt(hover),
                  x2: geometry.xAt(hover),
                  y1: geometry.top,
                  y2: geometry.priceBottom,
                  className: 'asm-crosshair',
                }),
                h(
                  'g',
                  { transform: 'translate(' + Math.min(geometry.W - geometry.right - 152, Math.max(geometry.left, geometry.xAt(hover) - 70)) + ',' + (geometry.top + 3) + ')' },
                  h('rect', { width: 146, height: 84, rx: 7, className: 'asm-tooltipBox' }),
                  h('text', { x: 9, y: 17, className: 'asm-tooltipTitle' }, selected.date),
                  h('text', { x: 9, y: 33, className: 'asm-tooltipValue' }, '开 ' + numberText(selected.open, 2) + '  高 ' + numberText(selected.high, 2)),
                  h('text', { x: 9, y: 49, className: 'asm-tooltipValue' }, '低 ' + numberText(selected.low, 2) + '  收 ' + numberText(selected.close, 2)),
                  h('text', { x: 9, y: 67, className: 'asm-tooltipValue ' + pctClass(selected.pct) }, pctText(selected.pct)),
                ),
              )
            : null,
        ),
      )
    }

    function Stat({ label, value, tone }) {
      return h(
        'div',
        { className: 'asm-stat' },
        h('span', { className: 'asm-statLabel' }, label),
        h('span', { className: 'asm-statValue' + (tone ? ' ' + tone : '') }, value),
      )
    }

    function DetailPanel({ quote, detail, loading, error, tab, onTab, onToggleFloat }) {
      if (quote === null || quote === undefined) {
        return h(
          'section',
          { className: 'asm-card asm-detailCard' },
          h('div', { className: 'asm-cardHead' }, h('h2', { className: 'asm-cardTitle' }, tr('detail'))),
          h(
            'div',
            { className: 'asm-detailEmpty' },
            h(Icon, { name: 'chart', size: 28 }),
            h('span', null, tr('selectHint')),
          ),
        )
      }
      const decimals = quote.decimals === 3 ? 3 : 2
      return h(
        'section',
        { className: 'asm-card asm-detailCard' },
        h(
          'div',
          { className: 'asm-cardHead asm-detailHead' },
          h(
            'div',
            { className: 'asm-detailIdentity' },
            h('div', { className: 'asm-detailNameRow' }, h('h2', { className: 'asm-cardTitle' }, quote.name), h('span', { className: 'asm-typeTag' }, quote.type)),
            h('span', { className: 'asm-symbolMeta' }, quote.code + ' · ' + tr('source')),
          ),
          h(
            'div',
            { className: 'asm-detailPrice' },
            h('span', { className: 'asm-bigPrice' }, priceText(quote)),
            h('span', { className: 'asm-bigChange ' + pctClass(quote.pct) }, pctText(quote.pct)),
          ),
        ),
        h(
          'div',
          { className: 'asm-detailToolbar' },
          h(
            'div',
            { className: 'asm-tabs' },
            h('button', { type: 'button', className: 'asm-tab' + (tab === 'minute' ? ' is-active' : ''), onClick: () => onTab('minute') }, tr('minute')),
            h('button', { type: 'button', className: 'asm-tab' + (tab === 'day' ? ' is-active' : ''), onClick: () => onTab('day') }, tr('day')),
          ),
          h(
            'label',
            { className: 'asm-inlineToggle' },
            h('span', null, tr('detailFloat')),
            h(Switch, { checked: Boolean(quote.selected), onChange: onToggleFloat, label: tr('detailFloat') }),
          ),
        ),
        h(
          'div',
          { className: 'asm-chartSection' },
          loading && !detail
            ? h(
                'div',
                { className: 'asm-chartLoading' },
                h('span', { className: 'asm-spinner' }),
                h('span', null, tr('chartLoading')),
              )
            : error
              ? h(
                  'div',
                  { className: 'asm-chartLoading' },
                  h(Icon, { name: 'info', size: 22 }),
                  h('span', null, error),
                )
              : tab === 'minute'
                ? h(IntradayChart, { detail, quote })
                : h(CandleChart, { detail, quote }),
          detail?.date ? h('div', { className: 'asm-chartCaption' }, tr('tradeDate', { date: detail.date })) : null,
        ),
        h(
          'div',
          { className: 'asm-stats' },
          h(Stat, { label: tr('open'), value: priceText({ price: quote.open, decimals }) }),
          h(Stat, { label: tr('prevClose'), value: priceText({ price: quote.prevClose, decimals }) }),
          h(Stat, { label: tr('high'), value: priceText({ price: quote.high, decimals }), tone: 'is-up' }),
          h(Stat, { label: tr('low'), value: priceText({ price: quote.low, decimals }), tone: 'is-down' }),
          h(Stat, { label: tr('turnover'), value: amountText(quote.amount) }),
          h(Stat, { label: tr('amplitude'), value: quote.amplitude == null ? '--' : numberText(quote.amplitude, 2) + '%' }),
          h(Stat, { label: tr('turnoverRate'), value: quote.turnover == null ? '--' : numberText(quote.turnover, 2) + '%' }),
          h(Stat, { label: tr('volumeRatio'), value: quote.volumeRatio == null ? '--' : numberText(quote.volumeRatio, 2) }),
        ),
        h(
          'div',
          { className: 'asm-sourceNote' },
          h(Icon, { name: 'info', size: 13 }),
          h('span', null, tr('sourceNote')),
        ),
      )
    }

    function Watchlist({ quotes, selectedSecid, onSelect, onAdd, onToggleFloat, onMove, onRemove, floatingSelected }) {
      return h(
        'section',
        { className: 'asm-card asm-tableCard' },
        h(
          'div',
          { className: 'asm-cardHead' },
          h(
            'div',
            { className: 'asm-cardTitleRow' },
            h('h2', { className: 'asm-cardTitle' }, tr('watchlist')),
            h('span', { className: 'asm-count' }, tr('symbolsCount', { n: quotes.length })),
          ),
          h(
            'button',
            { type: 'button', className: 'asm-btn asm-btn--ghost asm-btn--small', onClick: onAdd },
            h(Icon, { name: 'plus', size: 14 }),
            tr('add'),
          ),
        ),
        quotes.length === 0
          ? h(
              'div',
              { className: 'asm-empty' },
              h('div', { className: 'asm-emptyIcon' }, h(Icon, { name: 'chart', size: 24 })),
              h('strong', null, tr('empty')),
              h('span', null, tr('emptyHint')),
              h('button', { type: 'button', className: 'asm-btn asm-btn--primary', onClick: onAdd }, h(Icon, { name: 'plus', size: 15 }), tr('add')),
            )
          : h(
              'div',
              { className: 'asm-table', role: 'table' },
              h(
                'div',
                { className: 'asm-tableHead', role: 'row' },
                h('span', { role: 'columnheader' }, tr('name')),
                h('span', { role: 'columnheader', className: 'asm-alignRight' }, tr('price')),
                h('span', { role: 'columnheader', className: 'asm-alignRight' }, tr('change')),
                h('span', { role: 'columnheader', className: 'asm-alignRight asm-colAmount' }, tr('turnover')),
                h('span', { role: 'columnheader', className: 'asm-alignRight' }, tr('actions')),
              ),
              quotes.map((quote, index) => {
                const isFloating = floatingSelected.includes(quote.secid)
                return h(
                  'div',
                  {
                    key: quote.secid,
                    role: 'row',
                    tabIndex: 0,
                    className: 'asm-row' + (quote.secid === selectedSecid ? ' is-selected' : ''),
                    onClick: () => onSelect(quote.secid),
                    onKeyDown: (event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        onSelect(quote.secid)
                      }
                    },
                  },
                  h(
                    'div',
                    { className: 'asm-symbolCell', role: 'cell' },
                    h('span', { className: 'asm-symbolName' }, quote.name),
                    h('span', { className: 'asm-symbolMeta' }, quote.code + ' · ' + quote.type),
                  ),
                  h('div', { className: 'asm-num', role: 'cell' }, priceText(quote)),
                  h(
                    'div',
                    { className: 'asm-changeCell ' + pctClass(quote.pct), role: 'cell' },
                    h('span', { className: 'asm-changeBadge' }, pctText(quote.pct)),
                    h('span', { className: 'asm-changeAbs' }, changeText(quote.change, quote.decimals)),
                  ),
                  h('div', { className: 'asm-num asm-colAmount', role: 'cell' }, amountText(quote.amount)),
                  h(
                    'div',
                    { className: 'asm-rowActions', role: 'cell' },
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'asm-iconBtn' + (isFloating ? ' is-active' : ''),
                        title: isFloating ? tr('hideFloat') : tr('showFloat'),
                        'aria-label': isFloating ? tr('hideFloat') : tr('showFloat'),
                        'aria-pressed': Boolean(isFloating),
                        onClick: (event) => {
                          event.stopPropagation()
                          onToggleFloat(quote.secid)
                        },
                      },
                      h(Icon, { name: isFloating ? 'eye' : 'eyeOff', size: 15 }),
                    ),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'asm-iconBtn asm-move',
                        title: tr('moveUp'),
                        'aria-label': tr('moveUp'),
                        disabled: index === 0,
                        onClick: (event) => {
                          event.stopPropagation()
                          onMove(quote.secid, -1)
                        },
                      },
                      h(Icon, { name: 'up', size: 14 }),
                    ),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'asm-iconBtn asm-move',
                        title: tr('moveDown'),
                        'aria-label': tr('moveDown'),
                        disabled: index === quotes.length - 1,
                        onClick: (event) => {
                          event.stopPropagation()
                          onMove(quote.secid, 1)
                        },
                      },
                      h(Icon, { name: 'down', size: 14 }),
                    ),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'asm-iconBtn asm-danger',
                        title: tr('remove'),
                        'aria-label': tr('remove'),
                        onClick: (event) => {
                          event.stopPropagation()
                          onRemove(quote)
                        },
                      },
                      h(Icon, { name: 'trash', size: 14 }),
                    ),
                  ),
                )
              }),
            ),
      )
    }

    function FloatingCard({ snapshot, busy, onToggle, onPatch, onRefresh, onToggleSymbol }) {
      const floating = snapshot.floating || {}
      const selected = Array.isArray(floating.selected) ? floating.selected : []
      const running = Boolean(floating.running)
      const supported = floating.supported !== false
      const refreshSeconds = Number(snapshot.settings?.refreshSeconds) || 5
      return h(
        'section',
        { className: 'asm-card asm-floatCard' },
        h(
          'div',
          { className: 'asm-floatTop' },
          h('div', { className: 'asm-floatIcon' }, h(Icon, { name: 'monitor', size: 22 })),
          h(
            'div',
            { className: 'asm-floatCopy' },
            h(
              'div',
              { className: 'asm-floatTitleRow' },
              h('h2', { className: 'asm-cardTitle' }, tr('floatingTitle')),
              h('span', { className: 'asm-tag ' + (running ? 'asm-tag--live' : 'asm-tag--idle') }, running ? tr('floatingRunning') : tr('floatingStopped')),
            ),
            h('p', { className: 'asm-floatDesc' }, supported ? tr('floatingDesc') : tr('windowsOnly')),
          ),
          h(
            'div',
            { className: 'asm-floatAction' },
            h('span', { className: 'asm-floatActionLabel' }, running ? tr('closeFloat') : tr('openFloat')),
            h(Switch, { checked: running, onChange: onToggle, label: running ? tr('closeFloat') : tr('openFloat'), disabled: !supported || busy === 'floating' }),
          ),
        ),
        h(
          'div',
          { className: 'asm-floatControls' },
          h(
            'div',
            { className: 'asm-control' },
            h('span', { className: 'asm-controlLabel' }, tr('pin')),
            h(Switch, { checked: Boolean(floating.alwaysOnTop), onChange: (value) => onPatch({ alwaysOnTop: value }), label: tr('pin') }),
          ),
          h(
            'div',
            { className: 'asm-control' },
            h('span', { className: 'asm-controlLabel' }, tr('appearance')),
            h(
              'select',
              {
                className: 'asm-select',
                value: floating.theme === 'dark' ? 'dark' : 'light',
                onChange: (event) => onPatch({ theme: event.target.value }),
              },
              h('option', { value: 'light' }, tr('light')),
              h('option', { value: 'dark' }, tr('dark')),
            ),
          ),
          h(
            'label',
            { className: 'asm-control asm-control--select' },
            h('span', { className: 'asm-controlLabel' }, tr('opacity')),
            h(
              'select',
              {
                className: 'asm-select',
                value: String(Math.round((floating.opacity ?? 1) * 100)),
                onChange: (event) => onPatch({ opacity: Number(event.target.value) / 100 }),
              },
              h('option', { value: '100' }, '100%'),
              h('option', { value: '90' }, '90%'),
              h('option', { value: '80' }, '80%'),
              h('option', { value: '70' }, '70%'),
              h('option', { value: '60' }, '60%'),
              h('option', { value: '50' }, '50%'),
              h('option', { value: '40' }, '40%'),
              h('option', { value: '30' }, '30%'),
            ),
          ),
          h(
            'label',
            { className: 'asm-control asm-control--select' },
            h('span', { className: 'asm-controlLabel' }, tr('refreshInterval')),
            h(
              'select',
              {
                className: 'asm-select',
                value: String(refreshSeconds),
                onChange: (event) => onRefresh(Number(event.target.value)),
              },
              [3, 5, 10, 30].map((seconds) =>
                h('option', { key: seconds, value: String(seconds) }, tr('refreshSeconds', { n: seconds })),
              ),
            ),
          ),
          h(
            'div',
            { className: 'asm-control' },
            h('span', { className: 'asm-controlLabel' }, tr('sparkline')),
            h(Switch, {
              checked: floating.sparkline !== false,
              onChange: (value) => onPatch({ sparkline: value }),
              label: tr('sparkline'),
            }),
          ),
          h(
            'div',
            { className: 'asm-control' },
            h('span', { className: 'asm-controlLabel' }, tr('openOnStart')),
            h(Switch, { checked: Boolean(floating.openOnStart), onChange: (value) => onPatch({ openOnStart: value }), label: tr('openOnStart') }),
          ),
        ),
        h(
          'div',
          { className: 'asm-floatSymbols' },
          h(
            'div',
            { className: 'asm-floatSymbolsHead' },
            h('span', { className: 'asm-controlLabel' }, tr('visibleSymbols')),
            h('span', { className: 'asm-mutedHint' }, tr('floatingHint')),
          ),
          h(
            'div',
            { className: 'asm-chips' },
            (snapshot.quotes || []).map((quote) => {
              const on = selected.includes(quote.secid)
              return h(
                'button',
                {
                  key: quote.secid,
                  type: 'button',
                  className: 'asm-chip' + (on ? ' is-on' : ''),
                  'aria-pressed': on,
                  onClick: () => onToggleSymbol(quote.secid),
                },
                h(Icon, { name: on ? 'check' : 'plus', size: 12 }),
                quote.name,
              )
            }),
          ),
        ),
      )
    }

    function AddDialog({ open, onClose, existing, onAdd }) {
      const [query, setQuery] = React.useState('')
      const [results, setResults] = React.useState([])
      const [searching, setSearching] = React.useState(false)
      const [searchError, setSearchError] = React.useState('')
      const [adding, setAdding] = React.useState('')
      const inputRef = React.useRef(null)

      React.useEffect(() => {
        if (!open) return
        setQuery('')
        setResults([])
        setSearchError('')
        const timer = window.setTimeout(() => {
          if (inputRef.current) inputRef.current.focus()
        }, 30)
        return () => window.clearTimeout(timer)
      }, [open])

      React.useEffect(() => {
        if (!open) return
        const controller = new AbortController()
        let alive = true
        const timer = window.setTimeout(async () => {
          setSearching(true)
          setSearchError('')
          try {
            const data = await api('/search?q=' + encodeURIComponent(query.trim()), { signal: controller.signal })
            if (alive) setResults(Array.isArray(data.results) ? data.results : [])
          } catch (reason) {
            if (alive && reason?.name !== 'AbortError') {
              setResults([])
              setSearchError(messageOf(reason))
            }
          } finally {
            if (alive) setSearching(false)
          }
        }, query.trim() ? 260 : 0)
        return () => {
          alive = false
          window.clearTimeout(timer)
          controller.abort()
        }
      }, [open, query])

      React.useEffect(() => {
        if (!open) return
        const onKey = (event) => {
          if (event.key === 'Escape') onClose()
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [open, onClose])

      if (!open) return null

      async function add(item) {
        setAdding(item.secid)
        setSearchError('')
        try {
          await onAdd(item)
        } catch (reason) {
          setSearchError(messageOf(reason))
        } finally {
          setAdding('')
        }
      }

      return h(
        'div',
        {
          className: 'asm-overlay',
          onMouseDown: (event) => {
            if (event.target === event.currentTarget) onClose()
          },
        },
        h(
          'div',
          { className: 'asm-modal asm-addModal', role: 'dialog', 'aria-modal': 'true', 'aria-label': tr('addTitle') },
          h(
            'div',
            { className: 'asm-modalHead' },
            h(
              'div',
              null,
              h('h2', { className: 'asm-modalTitle' }, tr('addTitle')),
              h('p', { className: 'asm-modalSubtitle' }, tr('addSubtitle')),
            ),
            h(
              'button',
              { type: 'button', className: 'asm-iconBtn', onClick: onClose, title: tr('close'), 'aria-label': tr('close') },
              h(Icon, { name: 'close', size: 16 }),
            ),
          ),
          h(
            'div',
            { className: 'asm-searchBox' },
            h(Icon, { name: 'search', size: 16, className: 'asm-searchIcon' }),
            h('input', {
              ref: inputRef,
              className: 'asm-searchInput',
              value: query,
              onChange: (event) => setQuery(event.target.value),
              placeholder: tr('searchPlaceholder'),
              'aria-label': tr('searchPlaceholder'),
              spellCheck: false,
            }),
            searching ? h('span', { className: 'asm-spinner asm-spinner--small' }) : null,
          ),
          h(
            'div',
            { className: 'asm-searchMeta' },
            h('span', null, query.trim() ? (searching ? tr('searching') : tr('searchResults')) : tr('quickAdd')),
            searchError ? h('span', { className: 'asm-errorText' }, tr('searchError') + '：' + searchError) : null,
          ),
          h(
            'div',
            { className: 'asm-searchResults' },
            results.length === 0 && !searching && !searchError
              ? h('div', { className: 'asm-noResults' }, tr('noResults'))
              : results.map((item) =>
                  h(
                    'div',
                    { key: item.secid, className: 'asm-resultRow' },
                    h(
                      'div',
                      { className: 'asm-resultMain' },
                      h('span', { className: 'asm-resultName' }, item.name),
                      h('span', { className: 'asm-symbolMeta' }, item.code + ' · ' + item.type),
                    ),
                    existing.has(item.secid)
                      ? h('span', { className: 'asm-addedTag' }, h(Icon, { name: 'check', size: 12 }), tr('added'))
                      : h(
                          'button',
                          {
                            type: 'button',
                            className: 'asm-btn asm-btn--ghost asm-btn--small',
                            disabled: adding === item.secid,
                            onClick: () => add(item),
                          },
                          h(Icon, { name: 'plus', size: 13 }),
                          tr('addAction'),
                        ),
                  ),
                ),
          ),
          h('div', { className: 'asm-modalHint' }, tr('sourceNote')),
        ),
      )
    }

    function ConfirmDialog({ title, message, confirmLabel, onConfirm, onClose, busy }) {
      React.useEffect(() => {
        const onKey = (event) => {
          if (event.key === 'Escape') onClose()
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [onClose])
      return h(
        'div',
        {
          className: 'asm-overlay',
          onMouseDown: (event) => {
            if (event.target === event.currentTarget) onClose()
          },
        },
        h(
          'div',
          { className: 'asm-modal asm-confirmModal', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
          h('h2', { className: 'asm-modalTitle' }, title),
          h('p', { className: 'asm-confirmText' }, message),
          h(
            'div',
            { className: 'asm-modalActions' },
            h('button', { type: 'button', className: 'asm-btn asm-btn--ghost', onClick: onClose, disabled: busy }, tr('cancel')),
            h('button', { type: 'button', className: 'asm-btn asm-btn--danger', onClick: onConfirm, disabled: busy }, confirmLabel),
          ),
        ),
      )
    }

    function LoadingCard() {
      return h(
        'div',
        { className: 'asm-loadingCard' },
        h('span', { className: 'asm-spinner' }),
        h('span', null, tr('loading')),
      )
    }

    function MonitorPage() {
      const { snapshot, setSnapshot, error, loading, reload } = useSnapshot()
      const [selectedSecid, setSelectedSecid] = React.useState(null)
      const [addOpen, setAddOpen] = React.useState(false)
      const [removeTarget, setRemoveTarget] = React.useState(null)
      const [detailTab, setDetailTab] = React.useState('minute')
      const [detail, setDetail] = React.useState(null)
      const [detailLoading, setDetailLoading] = React.useState(false)
      const [detailError, setDetailError] = React.useState('')
      const [busy, setBusy] = React.useState('')
      const [toast, setToast] = React.useState(null)

      const quotes = snapshot?.quotes || []
      const selectedQuote = quotes.find((quote) => quote.secid === selectedSecid) || null
      const existing = new Set((snapshot?.instruments || []).map((item) => item.secid))
      const floatingSelected = Array.isArray(snapshot?.floating?.selected) ? snapshot.floating.selected : []

      React.useEffect(() => {
        if (!toast) return undefined
        const timer = window.setTimeout(() => setToast(null), 3600)
        return () => window.clearTimeout(timer)
      }, [toast])

      React.useEffect(() => {
        if (!snapshot) return
        if (quotes.length === 0) {
          if (selectedSecid !== null) setSelectedSecid(null)
          return
        }
        if (!quotes.some((quote) => quote.secid === selectedSecid)) setSelectedSecid(quotes[0].secid)
      }, [snapshot, quotes, selectedSecid])

      React.useEffect(() => {
        if (!selectedSecid) {
          setDetail(null)
          setDetailError('')
          return undefined
        }
        let alive = true
        const controller = new AbortController()
        const run = async (first) => {
          if (first) setDetailLoading(true)
          setDetailError('')
          try {
            const data = await api('/detail?secid=' + encodeURIComponent(selectedSecid) + '&range=' + detailTab, { signal: controller.signal })
            if (alive) setDetail(data.detail)
          } catch (reason) {
            if (alive && reason?.name !== 'AbortError') {
              setDetailError(messageOf(reason))
              if (first) setDetail(null)
            }
          } finally {
            if (alive && first) setDetailLoading(false)
          }
        }
        setDetail(null)
        run(true)
        const timer = window.setInterval(() => run(false), 30000)
        return () => {
          alive = false
          controller.abort()
          window.clearInterval(timer)
        }
      }, [selectedSecid, detailTab])

      const patchFloating = React.useCallback(
        (patch) => {
          setSnapshot((previous) => {
            if (!previous) return previous
            return {
              ...previous,
              floating: { ...(previous.floating || {}), ...patch },
              settings: {
                ...(previous.settings || {}),
                floating: { ...(previous.settings?.floating || {}), ...patch },
              },
            }
          })
        },
        [setSnapshot],
      )

      function showFailure(reason) {
        setToast(tr('toastFailed', { error: messageOf(reason) }))
      }

      async function toggleFloating() {
        if (!snapshot || busy === 'floating') return
        setBusy('floating')
        const running = Boolean(snapshot.floating?.running)
        try {
          const data = await api(running ? '/floating/stop' : '/floating/start', { method: 'POST', body: '{}' })
          patchFloating({ running: Boolean(data.running) })
          setToast(running ? tr('toastClosed') : tr('toastOpened'))
          reload(true)
        } catch (reason) {
          showFailure(reason)
        } finally {
          setBusy('')
        }
      }

      async function saveFloating(patch) {
        patchFloating(patch)
        try {
          await api('/settings', { method: 'POST', body: JSON.stringify({ floating: patch }) })
        } catch (reason) {
          showFailure(reason)
          reload(true)
        }
      }

      async function saveRefresh(seconds) {
        const value = Math.min(Math.max(Number(seconds) || 5, 3), 60)
        setSnapshot((previous) =>
          previous
            ? { ...previous, settings: { ...(previous.settings || {}), refreshSeconds: value } }
            : previous,
        )
        try {
          await api('/settings', { method: 'POST', body: JSON.stringify({ refreshSeconds: value }) })
        } catch (reason) {
          showFailure(reason)
          reload(true)
        }
      }

      async function toggleSymbol(secid) {
        if (!snapshot) return
        const selected = Array.isArray(snapshot.floating?.selected) ? snapshot.floating.selected : []
        if (selected.includes(secid)) {
          await saveFloating({ selected: selected.filter((item) => item !== secid) })
          return
        }
        if (selected.length >= MAX_FLOAT) {
          setToast(tr('maxFloat'))
          return
        }
        await saveFloating({ selected: selected.concat(secid) })
      }

      async function addInstrument(item) {
        const data = await api('/instruments/add', { method: 'POST', body: JSON.stringify(item) })
        await reload(true)
        setSelectedSecid(item.secid)
        setToast(data.already ? tr('toastAlready', { name: item.name }) : tr('toastAdded', { name: item.name }))
      }

      async function removeInstrument() {
        if (!removeTarget) return
        setBusy('remove')
        try {
          await api('/instruments/remove', { method: 'POST', body: JSON.stringify({ secid: removeTarget.secid }) })
          setToast(tr('toastRemoved', { name: removeTarget.name }))
          if (selectedSecid === removeTarget.secid) setSelectedSecid(null)
          setRemoveTarget(null)
          await reload(true)
        } catch (reason) {
          showFailure(reason)
        } finally {
          setBusy('')
        }
      }

      async function moveInstrument(secid, direction) {
        try {
          await api('/instruments/reorder', { method: 'POST', body: JSON.stringify({ secid, direction }) })
          await reload(true)
        } catch (reason) {
          showFailure(reason)
        }
      }

      async function refreshQuotes() {
        if (busy === 'refresh') return
        setBusy('refresh')
        try {
          await api('/refresh', { method: 'POST', body: '{}' })
          await reload(true)
          setToast(tr('toastRefreshed'))
        } catch (reason) {
          showFailure(reason)
        } finally {
          setBusy('')
        }
      }

      const tone = marketTone(snapshot?.market)
      const updated = snapshot?.updatedAt ? timeText(snapshot.updatedAt) : '--:--:--'
      const banner = error ? (snapshot ? tr('offline') : tr('errorTitle') + '：' + error) : snapshot?.dataError ? tr('dataError') : ''
      const disabled = loading || !snapshot

      return h(
        'div',
        { className: 'asm-page' },
        h('style', null, CSS),
        h(
          'div',
          { className: 'asm-wrap' },
          h(
            'header',
            { className: 'asm-header' },
            h(
              'div',
              { className: 'asm-headerMain' },
              h('span', { className: 'asm-kicker' }, tr('kicker')),
              h(
                'div',
                { className: 'asm-titleRow' },
                h('h1', { className: 'asm-title' }, tr('panel')),
                snapshot ? h(StatusPill, { market: snapshot.market }) : null,
              ),
              h(
                'p',
                { className: 'asm-subtitle' },
                tr('subtitle'),
                snapshot ? h('span', { className: 'asm-subtitleSep' }, '·') : null,
                snapshot ? h('span', null, tr('updated', { time: updated })) : null,
              ),
            ),
            h(
              'div',
              { className: 'asm-actions' },
              h(
                'button',
                {
                  type: 'button',
                  className: 'asm-btn asm-btn--ghost',
                  onClick: refreshQuotes,
                  disabled: disabled || busy === 'refresh',
                  title: tr('refresh'),
                },
                h(Icon, { name: 'refresh', size: 15, className: busy === 'refresh' ? 'asm-spin' : undefined }),
                tr('refresh'),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'asm-btn asm-btn--primary',
                  onClick: () => setAddOpen(true),
                },
                h(Icon, { name: 'plus', size: 15 }),
                tr('add'),
              ),
            ),
          ),
          banner
            ? h(
                'div',
                { className: 'asm-banner ' + (snapshot?.dataError ? 'is-warn' : 'is-error') },
                h(Icon, { name: 'info', size: 16 }),
                h('span', null, banner),
                h('button', { type: 'button', className: 'asm-linkBtn', onClick: () => reload(false) }, tr('retry')),
              )
            : null,
          !snapshot
            ? loading
              ? h(LoadingCard)
              : h(
                  'div',
                  { className: 'asm-errorCard' },
                  h(Icon, { name: 'info', size: 26 }),
                  h('strong', null, tr('errorTitle')),
                  h('span', null, error),
                  h('button', { type: 'button', className: 'asm-btn asm-btn--primary', onClick: () => reload(false) }, tr('retry')),
                )
            : h(
                React.Fragment,
                null,
                h(FloatingCard, {
                  snapshot,
                  busy,
                  onToggle: toggleFloating,
                  onPatch: saveFloating,
                  onRefresh: saveRefresh,
                  onToggleSymbol: toggleSymbol,
                }),
                h(
                  'div',
                  { className: 'asm-grid' },
                  h(Watchlist, {
                    quotes,
                    selectedSecid,
                    onSelect: setSelectedSecid,
                    onAdd: () => setAddOpen(true),
                    onToggleFloat: toggleSymbol,
                    onMove: moveInstrument,
                    onRemove: (quote) => setRemoveTarget(quote),
                    floatingSelected,
                  }),
                  h(DetailPanel, {
                    quote: selectedQuote,
                    detail,
                    loading: detailLoading,
                    error: detailError,
                    tab: detailTab,
                    onTab: setDetailTab,
                    onToggleFloat: () => {
                      if (selectedQuote) toggleSymbol(selectedQuote.secid)
                    },
                  }),
                ),
              ),
        ),
        h(AddDialog, {
          open: addOpen,
          onClose: () => setAddOpen(false),
          existing,
          onAdd: addInstrument,
        }),
        removeTarget
          ? h(ConfirmDialog, {
              title: tr('removeTitle'),
              message: tr('removeMessage', { name: removeTarget.name }),
              confirmLabel: tr('removeAction'),
              busy: busy === 'remove',
              onConfirm: removeInstrument,
              onClose: () => setRemoveTarget(null),
            })
          : null,
        toast ? h('div', { className: 'asm-toast', role: 'status' }, toast) : null,
        tone === 'live' ? h('span', { className: 'asm-liveAura', 'aria-hidden': true }) : null,
      )
    }

    const CSS = `
.asm-page {
  position: relative;
  height: 100%;
  min-height: 100%;
  overflow-x: hidden;
  overflow-y: auto;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
}
.asm-page * { box-sizing: border-box; }
.asm-page button, .asm-page input, .asm-page select { font-family: inherit; }
.asm-wrap {
  width: 100%;
  max-width: 1240px;
  min-width: 0;
  margin: 0 auto;
  padding: 28px 32px 64px;
}
.asm-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  padding-bottom: 22px;
  margin-bottom: 18px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}
.asm-headerMain { min-width: 0; }
.asm-kicker {
  display: block;
  margin-bottom: 7px;
  color: var(--dsw-alias-brand-primary);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: .16em;
  text-transform: uppercase;
}
.asm-titleRow { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; }
.asm-title {
  margin: 0;
  font-size: 28px;
  line-height: 1.2;
  font-weight: 700;
  letter-spacing: -.02em;
}
.asm-subtitle {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin: 9px 0 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
.asm-subtitleSep { color: var(--dsw-alias-border-l2); }
.asm-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.asm-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 9px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 999px;
  color: var(--dsw-alias-label-secondary);
  background: var(--dsw-alias-bg-layer-1);
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}
.asm-statusDot { width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-idle-primary); }
.asm-status--live { color: var(--dsw-alias-state-error-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 33%, transparent); }
.asm-status--live .asm-statusDot { background: var(--dsw-alias-state-error-primary); box-shadow: 0 0 0 4px color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent); }
.asm-status--warn { color: var(--dsw-alias-state-warn-primary); }
.asm-status--warn .asm-statusDot { background: var(--dsw-alias-state-warn-primary); }
.asm-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 34px;
  padding: 0 13px;
  border: 1px solid transparent;
  border-radius: 9px;
  font-size: 12px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
  background: transparent;
  cursor: pointer;
  white-space: nowrap;
  transition: background .16s ease, border-color .16s ease, opacity .16s ease, transform .16s ease;
}
.asm-btn:hover { background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent); }
.asm-btn:active { transform: translateY(1px); }
.asm-btn:disabled { opacity: .5; cursor: default; transform: none; }
.asm-btn:focus-visible, .asm-iconBtn:focus-visible, .asm-chip:focus-visible, .asm-switch:focus-visible, .asm-tab:focus-visible, .asm-row:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.asm-btn--primary { color: #fff; background: var(--dsw-alias-brand-primary); border-color: var(--dsw-alias-brand-primary); }
.asm-btn--primary:hover { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 86%, var(--dsw-alias-label-primary)); }
.asm-btn--ghost { border-color: var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
.asm-btn--ghost:hover { border-color: var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-2); }
.asm-btn--danger { color: var(--dsw-alias-state-error-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, transparent); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, transparent); }
.asm-btn--small { min-height: 29px; padding: 0 10px; font-size: 11px; border-radius: 8px; }
.asm-card {
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 15px;
  background: var(--dsw-alias-bg-layer-1);
}
.asm-cardHead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  min-height: 58px;
  padding: 14px 18px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}
.asm-cardTitleRow { display: flex; align-items: baseline; gap: 9px; min-width: 0; }
.asm-cardTitle { margin: 0; font-size: 14px; line-height: 1.4; font-weight: 700; color: var(--dsw-alias-label-primary); }
.asm-count { color: var(--dsw-alias-label-secondary); font-size: 11px; }
.asm-alert { display: flex; align-items: center; gap: 10px; }
.asm-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
  padding: 11px 14px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 35%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, transparent);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
.asm-banner.is-error { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 35%, transparent); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, transparent); }
.asm-banner span { flex: 1; min-width: 0; }
.asm-linkBtn { padding: 0; border: 0; background: transparent; color: var(--dsw-alias-brand-primary); font-size: 12px; font-weight: 600; cursor: pointer; }
.asm-floatCard { padding: 18px; margin-bottom: 16px; }
.asm-floatTop { display: flex; align-items: center; gap: 14px; }
.asm-floatIcon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 28%, transparent);
  border-radius: 12px;
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, transparent);
  flex: 0 0 auto;
}
.asm-floatCopy { min-width: 0; flex: 1; }
.asm-floatTitleRow { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; }
.asm-tag { padding: 2px 7px; border-radius: 999px; font-size: 10px; font-weight: 600; }
.asm-tag--live { color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent); }
.asm-tag--idle { color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-2); }
.asm-floatDesc { margin: 5px 0 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.55; }
.asm-floatAction { display: flex; align-items: center; gap: 10px; flex: 0 0 auto; }
.asm-floatActionLabel { color: var(--dsw-alias-label-secondary); font-size: 11px; }
.asm-floatControls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px 16px;
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--dsw-alias-border-l1);
}
.asm-control { display: flex; align-items: center; gap: 9px; min-height: 24px; }
.asm-control--select { gap: 7px; }
.asm-controlLabel { color: var(--dsw-alias-label-secondary); font-size: 11px; font-weight: 500; }
.asm-select {
  height: 28px;
  padding: 0 24px 0 8px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 7px;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-layer-2);
  font-size: 11px;
  cursor: pointer;
}
.asm-floatSymbols { margin-top: 15px; padding-top: 14px; border-top: 1px solid var(--dsw-alias-border-l1); }
.asm-floatSymbolsHead { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 9px; }
.asm-mutedHint { color: var(--dsw-alias-label-secondary); font-size: 10px; }
.asm-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.asm-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 27px;
  padding: 0 9px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 999px;
  color: var(--dsw-alias-label-secondary);
  background: var(--dsw-alias-bg-layer-2);
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
}
.asm-chip:hover { color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-border-l2); }
.asm-chip.is-on {
  color: var(--dsw-alias-brand-primary);
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 40%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent);
}
.asm-switch {
  position: relative;
  width: 34px;
  height: 19px;
  padding: 0;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 16%, var(--dsw-alias-bg-base));
  cursor: pointer;
  flex: 0 0 auto;
  transition: background .17s ease, border-color .17s ease;
}
.asm-switch.is-on { border-color: var(--dsw-alias-brand-primary); background: var(--dsw-alias-brand-primary); }
.asm-switch:disabled { opacity: .45; cursor: default; }
.asm-switchThumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: var(--dsw-alias-bg-layer-1);
  transition: transform .17s ease, background .17s ease;
}
.asm-switch.is-on .asm-switchThumb { transform: translateX(15px); background: var(--dsw-alias-bg-base); }
.asm-grid { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(330px, 1fr); gap: 16px; align-items: start; min-width: 0; }
.asm-tableCard { min-width: 0; max-width: 100%; overflow: hidden; }
.asm-table { width: 100%; min-width: 0; }
.asm-tableHead, .asm-row {
  display: grid;
  grid-template-columns: minmax(140px, 1.5fr) minmax(82px, 0.7fr) minmax(86px, 0.75fr) minmax(88px, 0.7fr) 96px;
  align-items: center;
  gap: 8px;
}
.asm-tableHead {
  padding: 8px 18px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  color: var(--dsw-alias-label-secondary);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: .04em;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 45%, transparent);
}
.asm-row {
  position: relative;
  min-height: 60px;
  padding: 6px 18px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  cursor: pointer;
  transition: background .15s ease;
}
.asm-row:last-child { border-bottom: 0; }
.asm-row:hover { background: color-mix(in srgb, var(--dsw-alias-label-primary) 4%, transparent); }
.asm-row.is-selected { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, transparent); }
.asm-row.is-selected::before {
  content: '';
  position: absolute;
  left: 0;
  top: 10px;
  bottom: 10px;
  width: 2px;
  border-radius: 2px;
  background: var(--dsw-alias-brand-primary);
}
.asm-symbolCell { min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.asm-symbolName { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; font-weight: 600; color: var(--dsw-alias-label-primary); }
.asm-symbolMeta { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-secondary); font-size: 10px; }
.asm-typeTag { padding: 1px 6px; border-radius: 5px; color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-2); font-size: 10px; font-weight: 500; white-space: nowrap; }
.asm-num { min-width: 0; overflow: hidden; text-align: right; text-overflow: ellipsis; white-space: nowrap; font-variant-numeric: tabular-nums; font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-primary); }
.asm-alignRight { text-align: right; }
.asm-changeCell { display: flex; flex-direction: column; align-items: flex-end; gap: 3px; font-variant-numeric: tabular-nums; }
.asm-changeBadge { display: inline-block; min-width: 58px; padding: 3px 7px; border-radius: 6px; text-align: center; font-size: 11px; font-weight: 700; background: var(--dsw-alias-bg-layer-2); }
.asm-changeAbs { color: var(--dsw-alias-label-secondary); font-size: 9px; }
.asm-changeCell.is-up .asm-changeBadge, .asm-up { color: var(--dsw-alias-state-error-primary); }
.asm-changeCell.is-up .asm-changeBadge { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 11%, transparent); }
.asm-changeCell.is-down .asm-changeBadge, .asm-down { color: var(--dsw-alias-state-success-primary); }
.asm-changeCell.is-down .asm-changeBadge { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 11%, transparent); }
.asm-changeCell.is-flat .asm-changeBadge { color: var(--dsw-alias-label-secondary); }
.asm-rowActions { display: flex; align-items: center; justify-content: flex-end; gap: 1px; opacity: .45; transition: opacity .15s ease; }
.asm-row:hover .asm-rowActions, .asm-row:focus-within .asm-rowActions { opacity: 1; }
.asm-iconBtn {
  display: inline-grid;
  place-items: center;
  width: 23px;
  height: 23px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  color: var(--dsw-alias-label-secondary);
  background: transparent;
  cursor: pointer;
}
.asm-iconBtn:hover { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2); }
.asm-iconBtn.is-active { color: var(--dsw-alias-brand-primary); }
.asm-iconBtn:disabled { opacity: .28; cursor: default; }
.asm-iconBtn.asm-danger:hover { color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); }
.asm-empty, .asm-detailEmpty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 220px;
  padding: 32px;
  text-align: center;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
.asm-emptyIcon { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 12px; color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent); }
.asm-empty strong { color: var(--dsw-alias-label-primary); font-size: 13px; }
.asm-empty .asm-btn { margin-top: 8px; }
.asm-detailCard { min-width: 0; max-width: 100%; overflow: hidden; }
.asm-detailHead { align-items: flex-start; }
.asm-detailIdentity { min-width: 0; }
.asm-detailNameRow { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.asm-detailPrice { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; flex: 0 0 auto; }
.asm-bigPrice { font-size: 25px; line-height: 1.1; font-weight: 700; font-variant-numeric: tabular-nums; letter-spacing: -.02em; }
.asm-bigChange { font-size: 12px; font-weight: 700; font-variant-numeric: tabular-nums; }
.asm-bigChange.is-up { color: var(--dsw-alias-state-error-primary); }
.asm-bigChange.is-down { color: var(--dsw-alias-state-success-primary); }
.asm-bigChange.is-flat { color: var(--dsw-alias-label-secondary); }
.asm-detailToolbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 18px 0; flex-wrap: wrap; }
.asm-tabs { display: inline-flex; gap: 2px; padding: 2px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-2); }
.asm-tab { min-height: 25px; padding: 0 10px; border: 0; border-radius: 6px; color: var(--dsw-alias-label-secondary); background: transparent; font-size: 11px; font-weight: 600; cursor: pointer; }
.asm-tab.is-active { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-1); }
.asm-inlineToggle { display: inline-flex; align-items: center; gap: 8px; color: var(--dsw-alias-label-secondary); font-size: 10px; }
.asm-chartSection { padding: 12px 18px 0; }
.asm-chartWrap { position: relative; overflow: hidden; border: 1px solid var(--dsw-alias-border-l1); border-radius: 11px; background: var(--dsw-alias-bg-layer-2); }
.asm-chartSvg { display: block; width: 100%; height: auto; min-height: 210px; color: var(--dsw-alias-brand-primary); }
.asm-chart.is-up .asm-chartSvg { color: var(--dsw-alias-state-error-primary); }
.asm-chart.is-down .asm-chartSvg { color: var(--dsw-alias-state-success-primary); }
.asm-chartLine { fill: none; stroke: currentColor; stroke-width: 1.7; vector-effect: non-scaling-stroke; }
.asm-chartArea { fill: currentColor; opacity: .10; }
.asm-gridLine { stroke: var(--dsw-alias-border-l1); stroke-width: 1; stroke-dasharray: 3 5; }
.asm-baseline { stroke: var(--dsw-alias-border-l2); stroke-width: 1; stroke-dasharray: 4 4; opacity: .7; }
.asm-crosshair { stroke: var(--dsw-alias-label-secondary); stroke-width: 1; stroke-dasharray: 3 3; opacity: .65; }
.asm-hoverDot { fill: currentColor; stroke: var(--dsw-alias-bg-layer-1); stroke-width: 1.5; }
.asm-axisText { fill: var(--dsw-alias-label-secondary); font-size: 12px; font-variant-numeric: tabular-nums; }
.asm-tooltipBox { fill: var(--dsw-alias-bg-overlay); stroke: var(--dsw-alias-border-l2); stroke-width: 1; }
.asm-tooltipTitle { fill: var(--dsw-alias-label-secondary); font-size: 11px; }
.asm-tooltipValue { fill: var(--dsw-alias-label-primary); font-size: 13px; font-weight: 600; font-variant-numeric: tabular-nums; }
.asm-chartEmpty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; min-height: 200px; color: var(--dsw-alias-label-secondary); font-size: 11px; }
.asm-chartLoading { display: flex; align-items: center; justify-content: center; gap: 10px; min-height: 200px; color: var(--dsw-alias-label-secondary); font-size: 11px; }
.asm-chartCaption { margin-top: 6px; color: var(--dsw-alias-label-secondary); font-size: 9px; text-align: right; }
.asm-candleUp { color: var(--dsw-alias-state-error-primary); }
.asm-candleDown { color: var(--dsw-alias-state-success-primary); }
.asm-wick { stroke: currentColor; stroke-width: 1; opacity: .8; }
.asm-candleBody { fill: currentColor; opacity: .9; }
.asm-volumeBar { fill: currentColor; opacity: .25; }
.asm-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1px; margin: 14px 18px 0; overflow: hidden; border: 1px solid var(--dsw-alias-border-l1); border-radius: 9px; background: var(--dsw-alias-border-l1); }
.asm-stat { display: flex; flex-direction: column; gap: 4px; min-width: 0; padding: 9px 11px; background: var(--dsw-alias-bg-layer-1); }
.asm-statLabel { color: var(--dsw-alias-label-secondary); font-size: 9px; }
.asm-statValue { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-primary); font-size: 12px; font-weight: 600; font-variant-numeric: tabular-nums; }
.asm-sourceNote { display: flex; align-items: flex-start; gap: 6px; padding: 13px 18px 16px; color: var(--dsw-alias-label-secondary); font-size: 9px; line-height: 1.5; }
.asm-sourceNote svg { margin-top: 1px; }
.asm-spinner {
  display: inline-block;
  width: 17px;
  height: 17px;
  border: 2px solid color-mix(in srgb, var(--dsw-alias-label-secondary) 25%, transparent);
  border-top-color: var(--dsw-alias-brand-primary);
  border-radius: 50%;
  animation: asm-spin .8s linear infinite;
  flex: 0 0 auto;
}
.asm-spinner--small { width: 13px; height: 13px; border-width: 1.5px; }
.asm-spin { animation: asm-spin .8s linear infinite; }
@keyframes asm-spin { to { transform: rotate(360deg); } }
.asm-liveAura {
  position: absolute;
  top: -80px;
  right: -80px;
  width: 240px;
  height: 240px;
  border-radius: 50%;
  background: radial-gradient(circle, color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent), transparent 68%);
  pointer-events: none;
  z-index: 0;
}
.asm-wrap { position: relative; z-index: 1; }
.asm-loadingCard { display: flex; align-items: center; justify-content: center; gap: 10px; min-height: 260px; border: 1px dashed var(--dsw-alias-border-l2); border-radius: 14px; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.asm-errorCard { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; min-height: 260px; padding: 32px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 14px; color: var(--dsw-alias-label-secondary); text-align: center; }
.asm-errorCard strong { color: var(--dsw-alias-label-primary); font-size: 14px; }
.asm-overlay {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: grid;
  place-items: center;
  padding: 24px;
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 72%, transparent);
  backdrop-filter: blur(5px);
}
.asm-modal {
  width: min(560px, 100%);
  max-height: min(720px, 82vh);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 15px;
  background: var(--dsw-alias-bg-overlay);
  color: var(--dsw-alias-label-primary);
}
.asm-modalHead { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 18px 20px 12px; }
.asm-modalTitle { margin: 0; font-size: 16px; line-height: 1.4; font-weight: 700; }
.asm-modalSubtitle { margin: 5px 0 0; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.55; }
.asm-searchBox { display: flex; align-items: center; gap: 8px; margin: 2px 20px 0; padding: 0 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 9px; background: var(--dsw-alias-bg-layer-1); }
.asm-searchBox:focus-within { border-color: var(--dsw-alias-brand-primary); outline: 2px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, transparent); }
.asm-searchIcon { color: var(--dsw-alias-label-secondary); }
.asm-searchInput { width: 100%; height: 38px; border: 0; outline: 0; color: var(--dsw-alias-label-primary); background: transparent; font-size: 12px; }
.asm-searchInput::placeholder { color: var(--dsw-alias-label-secondary); opacity: .75; }
.asm-searchMeta { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 20px 7px; color: var(--dsw-alias-label-secondary); font-size: 10px; }
.asm-errorText { color: var(--dsw-alias-state-error-primary); }
.asm-searchResults { min-height: 90px; max-height: 360px; overflow-y: auto; padding: 0 12px 8px; }
.asm-resultRow { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 48px; padding: 7px 8px; border-radius: 8px; }
.asm-resultRow:hover { background: var(--dsw-alias-bg-layer-1); }
.asm-resultMain { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.asm-resultName { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 600; }
.asm-addedTag { display: inline-flex; align-items: center; gap: 4px; color: var(--dsw-alias-state-success-primary); font-size: 10px; white-space: nowrap; }
.asm-noResults { padding: 30px 12px; text-align: center; color: var(--dsw-alias-label-secondary); font-size: 11px; }
.asm-modalHint { padding: 10px 20px 15px; border-top: 1px solid var(--dsw-alias-border-l1); color: var(--dsw-alias-label-secondary); font-size: 9px; line-height: 1.5; }
.asm-confirmModal { width: min(400px, 100%); padding: 20px; gap: 10px; }
.asm-confirmText { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.65; }
.asm-modalActions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 8px; }
.asm-toast {
  position: fixed;
  left: 50%;
  bottom: 26px;
  z-index: 90;
  transform: translateX(-50%);
  max-width: min(560px, calc(100vw - 40px));
  padding: 9px 15px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 9px;
  background: var(--dsw-alias-bg-overlay);
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
  line-height: 1.5;
  text-align: center;
  box-shadow: 0 8px 28px color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent);
}
@media (max-width: 1080px) {
  .asm-grid { grid-template-columns: minmax(0, 1fr); }
  .asm-wrap { padding: 24px 22px 52px; }
}
@media (max-width: 760px) {
  .asm-wrap { padding: 18px 14px 44px; }
  .asm-header { align-items: flex-start; flex-direction: column; gap: 14px; }
  .asm-title { font-size: 23px; }
  .asm-actions { width: 100%; }
  .asm-actions .asm-btn { flex: 1; }
  .asm-floatTop { align-items: flex-start; flex-wrap: wrap; }
  .asm-floatAction { margin-left: 56px; }
  .asm-tableHead, .asm-row { grid-template-columns: minmax(120px, 1fr) 82px 86px 88px; }
  .asm-colAmount { display: none; }
  .asm-row { padding: 6px 12px; }
  .asm-tableHead { padding: 8px 12px; }
  .asm-rowActions { gap: 0; }
  .asm-move { display: none; }
  .asm-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .asm-detailHead { flex-direction: column; }
  .asm-detailPrice { align-items: flex-start; }
  .asm-detailToolbar { align-items: flex-start; }
}
@media (max-width: 560px) {
  .asm-tableHead, .asm-row { grid-template-columns: minmax(90px, 1fr) 70px 76px 40px; gap: 4px; }
  .asm-row { padding: 5px 9px; min-height: 54px; }
  .asm-tableHead { padding: 7px 9px; }
  .asm-num { font-size: 11px; }
  .asm-changeBadge { min-width: 50px; padding: 2px 4px; font-size: 10px; }
  .asm-changeAbs { display: none; }
  .asm-rowActions .asm-iconBtn { width: 18px; }
  .asm-symbolName { font-size: 12px; }
}
@media (max-width: 470px) {
  .asm-tableHead, .asm-row { grid-template-columns: minmax(88px, 1fr) 68px 74px 38px; gap: 4px; }
  .asm-rowActions .asm-iconBtn { width: 18px; }
  .asm-floatControls { gap: 10px 14px; }
  .asm-overlay { padding: 10px; }
}
`

    function apply(ctx) {
      const disposeLocale = ctx.locale.register(NS, MESSAGES)
      t = ctx.locale.bind(NS)
      ctx.effect(() => () => disposeLocale())
      ctx.effect(() =>
        ctx.slots.inject('main', () =>
          ctx.slots.register(
            {
              name: 'main',
              key: PANEL_ID,
              locale: NS,
            },
            MonitorPage,
          ),
        ),
      )
      ctx.effect(() =>
        ctx.slots.inject('sidebar.panellist', () =>
          ctx.slots.register(
            {
              name: 'sidebar.panellist',
              id: PANEL_ID,
              order: 5,
              locale: NS,
              label: () => t('panelShort'),
            },
            SidebarIcon,
          ),
        ),
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply,
    }
  },
})
