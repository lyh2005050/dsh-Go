# lingxiao-mcp

凌霄中枢 MCP server：标准 MCP **stdio** 传输，把自建后端的天气、节点探活、短波频率表、导航链接暴露成四个工具，供兼容 MCP 的 Agent 调用。

## 工具

| 工具 | 说明 |
|---|---|
| `lingxiao_weather` | 天气实况与未来几天预报 |
| `lingxiao_nodes` | 各台机在线/离线与延迟 |
| `lingxiao_swfreq` | 短波授时台、广播波段、特种通信频率表 |
| `lingxiao_links` | 导航站分组链接清单 |

## 配置

基址可用环境变量覆盖，默认 `https://629.pw0769.site`：

```bash
LINGXIAO_BASE_URL=https://example.site node src/server.js
```

在 dsh-go 的 MCP 配置里选 **stdio**：

- 命令（command）：`node`
- 参数（args）：`/绝对路径/lingxiao-mcp/src/server.js`
- 工作目录（cwd，可选）：本目录

> stdio 方式要求运行 MCP 客户端的主机本机有 Node 22+。桌面端自带 Node 22；手机端是否能拉起本地 Node 命令取决于宿主引擎。需要跨设备常驻时，可再包一层 streamable-http 部署到服务器。

## 开发

```bash
npm test   # node --test
```

## 许可

MIT（本 server 自有代码）。
