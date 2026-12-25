// 把归一化数据格式化成给模型阅读的纯文本。

const dash = (v) => (v ? String(v) : '—')

export function formatWeather(w) {
  const lines = [
    `天气实况：${dash(w.text)}，气温 ${w.temp ?? '—'}°C，体感 ${w.feelsLike ?? '—'}°C，湿度 ${dash(w.humidity)}，风 ${dash(w.windDir)} ${dash(w.windScale)} 级，能见度 ${dash(w.vis)}。`,
  ]
  if (w.obsTime) lines.push(`观测时间：${w.obsTime}`)
  if (w.daily.length > 0) {
    lines.push('未来几天：')
    for (const d of w.daily) {
      lines.push(`- ${d.date} ${dash(d.textDay)}/${dash(d.textNight)}，${d.tempMin ?? '—'}° ~ ${d.tempMax ?? '—'}°，${dash(d.windDir)} ${dash(d.windScale)} 级`)
    }
  }
  return lines.join('\n')
}

export function formatNodes(nodes) {
  if (nodes.length === 0) return '暂无节点数据。'
  return nodes.map((n) =>
    `${n.up ? '在线' : '离线'}｜${n.name}${n.ms != null ? `（${n.ms}ms）` : ''}${n.note ? `｜${n.note}` : ''}`,
  ).join('\n')
}

export function formatSwfreq(s) {
  const out = []
  if (s.beacons.length > 0) {
    out.push('【授时台 / 信标】')
    for (const b of s.beacons) {
      out.push(`- ${b.call}｜${b.location}｜${b.freq}${b.stopped ? '｜已停播' : `｜${b.schedule}`}`)
    }
  }
  if (s.bands.length > 0) {
    out.push('【短波广播波段】')
    for (const b of s.bands) out.push(`- ${b.band}｜${b.range}｜${b.use}`)
  }
  if (s.special.length > 0) {
    out.push('【特种通信】')
    for (const x of s.special) out.push(`- ${x.call}｜${x.freq}｜${x.schedule}`)
  }
  if (s.notes.length > 0) out.push('备注：' + s.notes.join('；'))
  return out.length > 0 ? out.join('\n') : '暂无频率表数据。'
}

export function formatLinks(groups) {
  if (groups.length === 0) return '暂无导航链接。'
  const out = []
  for (const g of groups) {
    out.push(`【${g.icon} ${g.title}】`)
    for (const l of g.links) out.push(`- ${l.name}｜${l.url}${l.desc ? `｜${l.desc}` : ''}`)
  }
  return out.join('\n')
}
