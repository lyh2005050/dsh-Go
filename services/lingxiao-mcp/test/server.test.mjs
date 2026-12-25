import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { handleMessage } from '../src/server.js'

const here = dirname(fileURLToPath(import.meta.url))
const sample = (name) => JSON.parse(readFileSync(join(here, `${name}.json`), 'utf8'))

/** 按 URL 路径返回 fixtures，模拟后端。 */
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
    if (!name) throw new Error(`unexpected ${u.pathname}`)
    return Response.json(sample(name))
  }
}

const opts = { fetch: fakeFetch() }

test('initialize 握手返回协议与能力', async () => {
  const res = await handleMessage({ id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05' } }, opts)
  assert.equal(res.result.serverInfo.name, 'lingxiao-mcp')
  assert.ok(res.result.capabilities.tools)
})

test('tools/list 暴露四个工具', async () => {
  const res = await handleMessage({ id: 2, method: 'tools/list' }, opts)
  const names = res.result.tools.map((t) => t.name)
  assert.deepEqual(names, ['lingxiao_weather', 'lingxiao_nodes', 'lingxiao_swfreq', 'lingxiao_links'])
  for (const t of res.result.tools) {
    assert.equal(t.inputSchema.type, 'object')
  }
})

test('tools/call 天气返回实况文本', async () => {
  const res = await handleMessage({ id: 3, method: 'tools/call', params: { name: 'lingxiao_weather', arguments: {} } }, opts)
  const text = res.result.content[0].text
  assert.match(text, /气温/)
  assert.match(text, /未来几天/)
})

test('tools/call 节点在线状态', async () => {
  const res = await handleMessage({ id: 4, method: 'tools/call', params: { name: 'lingxiao_nodes', arguments: {} } }, opts)
  assert.match(res.result.content[0].text, /在线/)
})

test('tools/call 频率表与链接分组', async () => {
  const sw = await handleMessage({ id: 5, method: 'tools/call', params: { name: 'lingxiao_swfreq', arguments: {} } }, opts)
  assert.match(sw.result.content[0].text, /授时台|短波广播|特种通信/)

  const links = await handleMessage({ id: 6, method: 'tools/call', params: { name: 'lingxiao_links', arguments: {} } }, opts)
  assert.match(links.result.content[0].text, /http/)
})

test('未知工具返回 isError', async () => {
  const res = await handleMessage({ id: 7, method: 'tools/call', params: { name: 'nope' } }, opts)
  assert.equal(res.error.code, -32601)
})

test('后端失败时工具调用 isError', async () => {
  const broken = async () => Response.json({ ok: false }, { status: 500 })
  const res = await handleMessage(
    { id: 8, method: 'tools/call', params: { name: 'lingxiao_weather', arguments: {} } },
    { fetch: broken },
  )
  assert.equal(res.result.isError, true)
  assert.match(res.result.content[0].text, /查询失败/)
})

test('无 id 通知不回复', async () => {
  const res = await handleMessage({ method: 'notifications/initialized' }, opts)
  assert.equal(res, null)
})
