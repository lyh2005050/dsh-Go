import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { loadAll } from '../lib/api.js'
import { lingxiaoView } from '../lib/view.js'
import { checkView } from '../../../../sdk/plugin-kit/lib/check.js'

const here = dirname(fileURLToPath(import.meta.url))
const fixtures = join(here, 'fixtures')

const sample = (name) => JSON.parse(readFileSync(join(fixtures, `${name}.json`), 'utf8'))

/** 按 URL 路径返回对应 fixtures，模拟后端。 */
function fakeFetch() {
  return async (url) => {
    const u = new URL(url)
    const map = {
      '/api/site': 'site',
      '/api/nodes': 'nodes',
      '/api/swfreq': 'swfreq',
      '/api/weather': 'weather',
    }
    const name = map[u.pathname]
    if (!name) throw new Error(`unexpected path ${u.pathname}`)
    return Response.json(sample(name))
  }
}

const isLosslessJson = (v) => JSON.stringify(JSON.parse(JSON.stringify(v))) === JSON.stringify(v)

test('归一化四类数据字段', async () => {
  const { data, errors } = await loadAll({ fetch: fakeFetch() })
  assert.deepEqual(errors, {})

  assert.ok(data.site.length > 0)
  const link = data.site[0].links[0]
  assert.ok(link.name && link.url)

  assert.ok(data.nodes.length > 0)
  assert.equal(typeof data.nodes[0].up, 'boolean')

  assert.ok(data.swfreq.beacons.length > 0)
  assert.ok(Array.isArray(data.swfreq.bands))
  assert.ok(Array.isArray(data.swfreq.special))

  assert.equal(typeof data.weather.temp, 'number')
  assert.ok(data.weather.daily.length > 0)
})

test('失败端点记入 errors，其余仍可用', async () => {
  const broken = async (url) => {
    if (url.includes('/api/weather')) return Response.json({ ok: false }, { status: 500 })
    return fakeFetch()(url)
  }
  const { data, errors } = await loadAll({ fetch: broken })
  assert.ok(errors.weather)
  assert.ok(data.site && data.nodes && data.swfreq)
  assert.equal(data.weather, undefined)
})

test('ready 视图：无损 JSON、区块齐全、组件合规', async () => {
  const { data } = await loadAll({ fetch: fakeFetch() })
  const state = { status: 'ready', data, errors: {}, updatedAt: Date.now() }
  const view = lingxiaoView(state, { locale: 'zh' })

  assert.ok(isLosslessJson(view), '视图必须是无损 JSON')
  const report = checkView(view, { budget: 'panel' })
  assert.deepEqual(report.issues.filter((i) => i.kind === 'error'), [], JSON.stringify(report, null, 2))

  const texts = JSON.stringify(view)
  assert.match(texts, /天气/)
  assert.match(texts, /节点探活/)
  assert.match(texts, /短波频率/)
  assert.match(texts, /导航链接/)
})

test('英文视图切换文案', async () => {
  const { data } = await loadAll({ fetch: fakeFetch() })
  const view = lingxiaoView({ status: 'ready', data, errors: {}, updatedAt: null }, { locale: 'en' })
  const report = checkView(view, { budget: 'panel' })
  assert.deepEqual(report.issues.filter((i) => i.kind === 'error'), [])
  assert.match(JSON.stringify(view), /Weather/)
})

test('加载态与全失败空态', () => {
  const loading = lingxiaoView({ status: 'loading', data: null, errors: {}, updatedAt: null }, {})
  assert.equal(loading.children[1].type, 'emptyState')

  const failed = lingxiaoView({ status: 'error', data: {}, errors: { global: 'x' }, updatedAt: null }, {})
  assert.equal(failed.children[1].type, 'emptyState')
})
