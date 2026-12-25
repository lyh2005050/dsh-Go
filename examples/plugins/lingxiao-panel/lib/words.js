// 中英文案。按 caps.locale 取：en 开头用英文，其余用中文。

const zh = {
  weather: '天气',
  nodes: '节点探活',
  swfreq: '短波频率',
  links: '导航链接',
  beacons: '授时台 / 信标',
  bands: '广播波段',
  special: '特种通信',
  online: '在线',
  offline: '离线',
  stopped: '已停播',
  refresh: '刷新',
  loading: '正在拉取凌霄中枢数据…',
  loadingSub: '首次打开可能需要几秒',
  failed: '数据加载失败',
  failedSub: '检查网络后点下方刷新重试',
  source: '来源：凌霄中枢后端',
  updatedAt: '更新于',
  copyLink: '复制链接',
  copied: '链接已复制',
  humidity: '湿度',
  feelsLike: '体感',
  wind: '风',
  vis: '能见度',
  noLinks: '暂无可展示的链接',
}

const en = {
  weather: 'Weather',
  nodes: 'Nodes',
  swfreq: 'SW Frequencies',
  links: 'Links',
  beacons: 'Beacons',
  bands: 'Broadcast bands',
  special: 'Special comms',
  online: 'Up',
  offline: 'Down',
  stopped: 'Stopped',
  refresh: 'Refresh',
  loading: 'Loading Lingxiao Hub data…',
  loadingSub: 'First open may take a few seconds',
  failed: 'Failed to load',
  failedSub: 'Check network, then refresh below',
  source: 'Source: Lingxiao Hub backend',
  updatedAt: 'Updated',
  copyLink: 'Copy link',
  copied: 'Link copied',
  humidity: 'Humidity',
  feelsLike: 'Feels',
  wind: 'Wind',
  vis: 'Visibility',
  noLinks: 'No links to show',
}

export const words = (locale) =>
  typeof locale === 'string' && locale.toLowerCase().startsWith('en') ? en : zh

const pad = (n) => String(n).padStart(2, '0')

/** HH:MM 本地时间。 */
export function timeLabel(ts) {
  if (!Number.isFinite(ts)) return ''
  const d = new Date(ts)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}
