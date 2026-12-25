// 凌霄中枢面板插件：在 dsh-go 原生面板里浏览自建后端的天气、节点探活、
// 短波频率表和导航链接。数据后台拉取，面板只读；点链接只复制地址，不自动打开。
import { loadAll } from './api.js'
import { lingxiaoView } from './view.js'
import { words } from './words.js'

export const name = 'lingxiao-panel'

/** 本地缓存有效期：五分钟内重复打开面板不重新请求。 */
const TTL_MS = 5 * 60 * 1000

/** @param {import('dsh-go').Context} ctx */
export function apply(ctx) {
  const state = { status: 'loading', data: null, errors: {}, updatedAt: null }
  let inflight = null

  const cacheFresh = () =>
    state.status === 'ready' && state.updatedAt != null && Date.now() - state.updatedAt < TTL_MS

  async function load(force = false) {
    if (inflight) return inflight
    if (cacheFresh() && !force) return state
    inflight = (async () => {
      try {
        const { data, errors } = await loadAll()
        state.data = data
        state.errors = errors
        state.updatedAt = Date.now()
        state.status = Object.keys(data).length > 0 ? 'ready' : 'error'
      } catch (err) {
        state.status = 'error'
        state.errors = { global: String(err?.message ?? err) }
      } finally {
        inflight = null
      }
      return state
    })()
    return inflight
  }

  ctx.inject(['dshGo'], (ctx) => {
    ctx.dshGo.panel('lingxiao', {
      view: (scope, caps) => lingxiaoView(state, caps),
      data: (scope, emit) => {
        let alive = true
        void load().then(() => {
          if (alive) emit({ ...state })
        })
        return () => { alive = false }
      },
      actions: {
        // 手动刷新：后台重拉，完成后让面板重取视图。
        refresh: () => {
          void load(true).then(() => {
            try { ctx.dshGo.refresh('lingxiao') } catch { /* 旧宿主忽略 */ }
          })
          return [{ type: 'toast', text: words()?.refresh ?? 'refresh' }]
        },
        // 复制导航链接地址（不自动打开外部页面）。
        'copy-link': (scope, event) => {
          const url = event?.value?.url
          if (!url) return []
          const t = words(event?.locale)
          return [
            { type: 'copy', text: url },
            { type: 'toast', text: t.copied },
          ]
        },
      },
    })
  })
}
