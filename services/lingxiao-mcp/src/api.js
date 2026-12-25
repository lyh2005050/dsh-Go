// 凌霄中枢后端客户端（MCP server 独立版）：超时、容错、字段归一化。
const DEFAULT_BASE = 'https://629.pw0769.site'
const TIMEOUT_MS = 12_000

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

export async function fetchWeather(options = {}) {
  const fetchImpl = options.fetch ?? globalThis.fetch
  const base = resolveBase(options.base)
  const json = await getJson(base, '/api/weather', fetchImpl, options.signal)
  if (!json || json.ok === false) throw new Error('weather not ok')
  return {
    text: str(json.text),
    temp: num(json.temp),
    feelsLike: num(json.feelsLike),
    humidity: str(json.humidity),
    windDir: str(json.windDir),
    windScale: str(json.windScale),
    vis: str(json.vis),
    obsTime: str(json.obsTime),
    daily: (Array.isArray(json.daily) ? json.daily : []).map((d) => ({
      date: str(d.date),
      textDay: str(d.textDay),
      textNight: str(d.textNight),
      tempMax: num(d.tempMax),
      tempMin: num(d.tempMin),
      windDir: str(d.windDir),
      windScale: str(d.windScale),
      humidity: str(d.humidity),
    })).filter((d) => d.date),
  }
}

export async function fetchNodes(options = {}) {
  const fetchImpl = options.fetch ?? globalThis.fetch
  const base = resolveBase(options.base)
  const json = await getJson(base, '/api/nodes', fetchImpl, options.signal)
  return (Array.isArray(json?.nodes) ? json.nodes : []).map((n) => ({
    name: str(n.name),
    up: n.up === true,
    ms: num(n.ms),
    note: str(n.note),
  })).filter((n) => n.name)
}

export async function fetchSwfreq(options = {}) {
  const fetchImpl = options.fetch ?? globalThis.fetch
  const base = resolveBase(options.base)
  const json = await getJson(base, '/api/swfreq', fetchImpl, options.signal)
  return {
    beacons: (Array.isArray(json?.beacons) ? json.beacons : []).map((b) => ({
      call: str(b.call), location: str(b.location), freq: str(b.freq),
      voice: str(b.voice), schedule: str(b.schedule),
      stopped: b.status === 'stopped', note: str(b.note),
    })).filter((b) => b.call),
    bands: (Array.isArray(json?.bands) ? json.bands : []).map((b) => ({
      band: str(b.band), range: str(b.range), use: str(b.use),
    })).filter((b) => b.band),
    special: (Array.isArray(json?.special) ? json.special : []).map((s) => ({
      call: str(s.call), location: str(s.location), freq: str(s.freq),
      voice: str(s.voice), schedule: str(s.schedule), note: str(s.note),
    })).filter((s) => s.call),
    notes: (Array.isArray(json?.notes) ? json.notes : []).map(str).filter(Boolean),
  }
}

export async function fetchSite(options = {}) {
  const fetchImpl = options.fetch ?? globalThis.fetch
  const base = resolveBase(options.base)
  const json = await getJson(base, '/api/site', fetchImpl, options.signal)
  const groups = Array.isArray(json?.site?.groups) ? json.site.groups : []
  return groups.map((g) => ({
    icon: str(g.icon),
    title: str(g.title),
    links: (Array.isArray(g.links) ? g.links : []).map((l) => ({
      icon: str(l.icon), name: str(l.name), url: str(l.url), desc: str(l.desc),
    })).filter((l) => l.name && l.url),
  })).filter((g) => g.title || g.links.length > 0)
}
