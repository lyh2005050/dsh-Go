// 凌霄中枢 MCP server（标准 MCP stdio，零依赖）。
// 每行一条 JSON-RPC 2.0 请求；响应写到 stdout 同样每行一条 JSON。
import { createInterface } from 'node:readline'
import * as api from './api.js'
import * as fmt from './format.js'

const SERVER_INFO = { name: 'lingxiao-mcp', version: '0.1.0' }

/** 工具注册表：取数函数 + 文本格式化函数。 */
const TOOLS = [
  {
    name: 'lingxiao_weather',
    description: '查询凌霄中枢后端的天气实况与未来几天预报（温度、体感、湿度、风力）。',
    fetch: api.fetchWeather,
    format: fmt.formatWeather,
  },
  {
    name: 'lingxiao_nodes',
    description: '查询各台机节点探活状态：在线/离线与延迟、备注。',
    fetch: api.fetchNodes,
    format: fmt.formatNodes,
  },
  {
    name: 'lingxiao_swfreq',
    description: '查询短波频率表：授时台/信标、广播波段划分、特种通信电台与备注。',
    fetch: api.fetchSwfreq,
    format: fmt.formatSwfreq,
  },
  {
    name: 'lingxiao_links',
    description: '查询凌霄中枢导航站的分组链接清单（无线电/SDR、运维、工具等）。',
    fetch: api.fetchSite,
    format: fmt.formatLinks,
  },
]

const TOOL_BY_NAME = new Map(TOOLS.map((t) => [t.name, t]))

function toolListItem(tool) {
  return {
    name: tool.name,
    description: tool.description,
    inputSchema: {
      type: 'object',
      properties: {
        language: { type: 'string', enum: ['zh', 'en'], description: '返回文案语言，默认 zh。' },
      },
      required: [],
    },
  }
}

/**
 * 处理一条 JSON-RPC 消息。返回要回写的响应对象；通知（无 id）返回 null。
 * 可注入 fetch 便于测试。
 */
export async function handleMessage(message, options = {}) {
  if (message?.id === undefined) return null // 通知，不回复

  const reply = (result) => ({ jsonrpc: '2.0', id: message.id, result })
  const replyError = (code, messageText) => ({ jsonrpc: '2.0', id: message.id, error: { code, message: messageText } })

  switch (message.method) {
    case 'initialize':
      return reply({
        protocolVersion: message.params?.protocolVersion ?? '2024-11-05',
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
      })

    case 'tools/list':
      return reply({ tools: TOOLS.map(toolListItem) })

    case 'tools/call': {
      const params = message.params ?? {}
      const tool = TOOL_BY_NAME.get(params.name)
      if (!tool) return replyError(-32601, `未知工具：${params.name}`)
      try {
        const data = await tool.fetch({ fetch: options.fetch, base: options.base })
        const text = tool.format(data)
        return reply({ content: [{ type: 'text', text }] })
      } catch (err) {
        return reply({
          isError: true,
          content: [{ type: 'text', text: `查询失败：${err?.message ?? err}` }],
        })
      }
    }

    case 'ping':
      return reply({})

    default:
      return replyError(-32601, `不支持的方法：${message.method}`)
  }
}

/** 主循环：从 stdin 逐行读 JSON-RPC，响应写 stdout。 */
export function main() {
  const rl = createInterface({ input: process.stdin })
  rl.on('line', async (line) => {
    const trimmed = line.trim()
    if (!trimmed) return
    let message
    try {
      message = JSON.parse(trimmed)
    } catch {
      process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: '无效的 JSON' } }) + '\n')
      return
    }
    try {
      const response = await handleMessage(message)
      if (response) process.stdout.write(JSON.stringify(response) + '\n')
    } catch (err) {
      process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: message.id ?? null, error: { code: -32603, message: String(err?.message ?? err) } }) + '\n')
    }
  })
}

if (import.meta.url === `file://${process.argv[1]}`) main()
