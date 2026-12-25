// 凌霄中枢后端客户端：从自建导航站拉取天气 / 节点探活 / 短波频率表 / 导航链接。
// 基址可用环境变量 LINGXIAO_BASE_URL 覆盖，默认线上站点。
// 每个端点独立容错：某一类失败不拖垮其余面板区块。

const DEFAULT_BASE = 'https://629.pw0769.site'
const TIMEOUT_MS = 12_000

/** 去掉基址尾部斜杠，保证拼接路径不出现双斜杠。 */
export function resolveBase(base) {
  const raw = (base ?? process.env.LINGXIAO_BASE_URL ?? DEFAULT_BASE).trim()
  return raw.replace(/\/+$/, '')
}

const str = (v) => (typeof v === 'string' ? v.trim() : v == null ? '' : String(v))
const num = (v) => {
  if (typeof v === 'number' && Number.isFinite(v)) return v
  if (typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v))) return Number(v)
  return null
}

async function getJson(base, path, fetchImpl, signal) {
  const timeout = AbortSignal.timeout(TIMEOUT_MS)
  const res = await fetchImpl(`${base}${path}`, {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

/** 归一化导航链接分组。 */
function normalizeSite(json) {
  const groups = Array.isArray(json?.site?.groups) ? json.site.groups : []
  return groups.map((g) => ({
    icon: str(g?.icon),
    title: str(g?.title),
    links: (Array.isArray(g?.links) ? g.links : [])
      .map((l) => ({
        icon: str(l?.icon),
        name: str(l?.name),
        url: str(l?.url),
        desc: str(l?.desc),
      }))
      .filter((l) => l.name && l.url),
  })).filter((g) => g.title || g.links.length > 0)
}

/** 归一化节点探活。 */
function normalizeNodes(json) {
  const nodes = Array.isArray(json?.nodes) ? json.nodes : []
  return nodes.map((n) => ({
    name: str(n?.name),
    up: n?.up === true,
    ms: num(n?.ms),
    note: str(n?.note),
  })).filter((n) => n.name)
}

/** 归一化短波频率表：授时台 / 广播波段 / 特种通信 / 备注。 */
function normalizeSwfreq(json) {
  const beacons = (Array.isArray(json?.beacons) ? json.beacons : []).map((b) => ({
    call: str(b?.call),
    location: str(b?.location),
    freq: str(b?.freq),
    voice: str(b?.voice),
    schedule: str(b?.schedule),
    stopped: b?.status === 'stopped',
    note: str(b?.note),
  })).filter((b) => b.call)
  const bands = (Array.isArray(json?.bands) ? json.bands : []).map((b) => ({
    band: str(b?.band),
    range: str(b?.range),
    use: str(b?.use),
  })).filter((b) => b.band)
  const special = (Array.isArray(json?.special) ? json.special : []).map((s) => ({
    call: str(s?.call),
    location: str(s?.location),
    freq: str(s?.freq),
    voice: str(s?.voice),
    schedule: str(s?.schedule),
    note: str(s?.note),
  })).filter((s) => s.call)
  const notes = (Array.isArray(json?.notes) ? json.notes : []).map(str).filter(Boolean)
  return { beacons, bands, special, notes }
}

/** 归一化天气实况与未来几天。 */
function normalizeWeather(json) {
  if (!json || json.ok === false) throw new Error('weather not ok')
  const daily = (Array.isArray(json?.daily) ? json.daily : []).map((d) => ({
    date: str(d?.date),
    textDay: str(d?.textDay),
    textNight: str(d?.textNight),
    tempMax: num(d?.tempMax),
    tempMin: num(d?.tempMin),
    windDir: str(d?.windDir),
    windScale: str(d?.windScale),
    humidity: str(d?.humidity),
  })).filter((d) => d.date)
  return {
    text: str(json?.text),
    temp: num(json?.temp),
    feelsLike: num(json?.feelsLike),
    humidity: str(json?.humidity),
    windDir: str(json?.windDir),
    windScale: str(json?.windScale),
    vis: str(json?.vis),
    obsTime: str(json?.obsTime),
    daily,
  }
}

/**
 * 拉取全部四类数据。任一端点失败只记进 errors，不影响其余区块。
 * @param {{ fetch?: typeof fetch, signal?: AbortSignal, base?: string }} [options]
 */
export async function loadAll(options = {}) {
  const fetchImpl = options.fetch ?? globalThis.fetch
  const base = resolveBase(options.base)
  const signal = options.signal

  const settled = await Promise.allSettled([
    getJson(base, '/api/site', fetchImpl, signal),
    getJson(base, '/api/nodes', fetchImpl, signal),
    getJson(base, '/api/swfreq', fetchImpl, signal),
    getJson(base, '/api/weather', fetchImpl, signal),
  ])
  const [site, nodes, swfreq, weather] = settled

  const errors = {}
  const data = {}

  if (site.status === 'fulfilled') data.site = normalizeSite(site.value)
  else errors.site = site.reason?.message ?? 'failed'

  if (nodes.status === 'fulfilled') data.nodes = normalizeNodes(nodes.value)
  else errors.nodes = nodes.reason?.message ?? 'failed'

  if (swfreq.status === 'fulfilled') data.swfreq = normalizeSwfreq(swfreq.value)
  else errors.swfreq = swfreq.reason?.message ?? 'failed'

  if (weather.status === 'fulfilled') data.weather = normalizeWeather(weather.value)
  else errors.weather = weather.reason?.message ?? 'failed'

  return { data, errors, base }
}
