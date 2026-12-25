// 纯函数视图：把后端归一化后的状态渲染成 dsh-go 面板组件树。不做 I/O。
import { words, timeLabel } from './words.js'

const LINKS_PER_GROUP = 6
const BAND_LIMIT = 8

const dash = (v) => (v ? String(v) : '—')
const join = (parts) => parts.filter(Boolean).join(' · ')

/** 天气区块。 */
function weatherBlock(w, t) {
  if (!w) return null
  const temp = w.temp != null ? `${w.temp}°` : '—'
  const feels = w.feelsLike != null ? `${w.feelsLike}°` : '—'
  const humidity = w.humidity ? `${w.humidity}%` : '—'
  const wind = join([w.windDir, w.windScale ? `${w.windScale} 级` : ''])
  return {
    type: 'stack',
    style: { gap: 'M' },
    children: [
      { type: 'text', text: `🌤 ${t.weather} · ${dash(w.text)}` },
      {
        type: 'row',
        children: [
          { type: 'metric', label: t.weather, value: temp },
          { type: 'metric', label: t.feelsLike, value: feels },
          { type: 'metric', label: t.humidity, value: humidity },
        ],
      },
      { type: 'keyValue', items: [[t.wind, dash(wind)], [t.vis, dash(w.vis)]] },
    ],
  }
}

/** 节点探活区块。 */
function nodesBlock(nodes, t) {
  if (!nodes || nodes.length === 0) return null
  const items = nodes.map((n) => ({
    title: n.name,
    subtitle: n.note || undefined,
    trailing: n.up ? `${t.online}${n.ms != null ? ` · ${n.ms}ms` : ''}` : t.offline,
    tone: n.up ? 'good' : 'bad',
  }))
  return {
    type: 'stack',
    style: { gap: 'M' },
    children: [
      { type: 'text', text: `🖥 ${t.nodes}` },
      { type: 'list', items },
    ],
  }
}

/** 短波频率区块。 */
function swfreqBlock(s, t) {
  if (!s) return null
  const children = [{ type: 'text', text: `📻 ${t.swfreq}` }]

  if (s.beacons.length > 0) {
    children.push({ type: 'text', text: `📡 ${t.beacons}` })
    children.push({
      type: 'list',
      items: s.beacons.map((b) => ({
        title: b.call,
        subtitle: join([b.location, b.freq]),
        trailing: b.stopped ? t.stopped : b.schedule,
        tone: b.stopped ? 'bad' : undefined,
      })),
    })
  }

  if (s.bands.length > 0) {
    children.push({ type: 'text', text: `📻 ${t.bands}` })
    children.push({
      type: 'list',
      items: s.bands.slice(0, BAND_LIMIT).map((b) => ({
        title: b.band,
        subtitle: b.range,
        trailing: b.use,
      })),
    })
  }

  if (s.special.length > 0) {
    children.push({ type: 'text', text: `📞 ${t.special}` })
    children.push({
      type: 'list',
      items: s.special.map((x) => ({
        title: x.call,
        subtitle: join([x.freq, x.note]),
        trailing: x.schedule,
      })),
    })
  }

  if (s.notes.length > 0) {
    children.push({ type: 'callout', tone: 'info', text: s.notes.join('；') })
  }

  if (children.length === 0) return null
  return { type: 'stack', style: { gap: 'M' }, children }
}

/** 导航链接区块。 */
function linksBlock(groups, t) {
  if (!groups || groups.length === 0) return null
  const children = groups.map((g) => {
    const items = g.links.slice(0, LINKS_PER_GROUP).map((l) => ({
      title: l.name,
      subtitle: l.desc || undefined,
      trailing: l.icon || undefined,
      action: { id: 'copy-link', args: { url: l.url, name: l.name } },
    }))
    return {
      type: 'stack',
      style: { gap: 'S' },
      children: [
        { type: 'text', text: `${g.icon || '🔗'} ${g.title}` },
        { type: 'list', items },
      ],
    }
  })
  return { type: 'stack', style: { gap: 'M' }, children: [{ type: 'text', text: `🔗 ${t.links}` }, ...children] }
}

/**
 * 面板视图。
 * @param {{ status: 'loading'|'ready'|'error', data: any, errors: object, updatedAt: number|null }} state
 * @param {{ locale?: string }} caps
 */
export function lingxiaoView(state, caps = {}) {
  const t = words(caps?.locale)
  const refreshAction = { type: 'actions', items: [{ label: t.refresh, action: 'refresh', icon: 'refresh' }] }

  if (state.status === 'loading') {
    return {
      v: 2, accent: 'app', type: 'stack', style: { gap: 'L' },
      children: [
        refreshAction,
        { type: 'emptyState', icon: 'globe', title: t.loading, message: t.loadingSub },
      ],
    }
  }

  const d = state.data ?? {}
  const blocks = [
    weatherBlock(d.weather, t),
    nodesBlock(d.nodes, t),
    swfreqBlock(d.swfreq, t),
    linksBlock(d.site, t),
  ].filter(Boolean)

  if (blocks.length === 0) {
    return {
      v: 2, accent: 'app', type: 'stack', style: { gap: 'L' },
      children: [
        refreshAction,
        { type: 'emptyState', icon: 'warning', title: t.failed, message: t.failedSub },
      ],
    }
  }

  const footer = [
    { type: 'text', text: state.updatedAt ? `${t.source} · ${t.updatedAt} ${timeLabel(state.updatedAt)}` : t.source, tone: 'muted' },
  ]

  return { v: 2, accent: 'app', type: 'stack', style: { gap: 'L' }, children: [refreshAction, ...blocks, ...footer] }
}
