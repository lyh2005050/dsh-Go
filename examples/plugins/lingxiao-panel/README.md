# lingxiao-panel

凌霄中枢 dsh-go 原生面板插件：在 App 面板里浏览自建导航站后端的**天气实况、节点探活、短波频率表、导航链接**。

## 数据来源

实时拉取自建后端（默认 `https://629.pw0769.site`），每个端点独立容错：

| 区块 | 端点 |
|---|---|
| 天气实况 | `/api/weather` |
| 节点探活 | `/api/nodes` |
| 短波频率表 | `/api/swfreq` |
| 导航链接分组 | `/api/site` |

基址可用环境变量覆盖：`LINGXIAO_BASE_URL=https://example.site`。

## 安装

```bash
dsh plugin --profile web add /绝对路径/lingxiao-panel
```

装上后在「全部功能 / 聊天页面板」里找到「凌霄中枢」。面板打开时后台拉取一次数据，五分钟缓存；点「刷新」强制重拉。导航链接点按只复制地址，不自动打开外部页面。

## 目录

```
lib/
  index.js   面板注册、后台加载、刷新与复制链接动作
  api.js     后端客户端：超时、容错、四类数据归一化
  view.js    纯函数面板视图（天气/节点/频率/链接）
  words.js   中英文案
test/        单元测试 + fixtures 样本
```

## 开发

```bash
npm test        # node --test
npm run check   # SDK 清单 + 视图校验
```

## 许可

MIT（本插件自有代码）。所依赖的 dsh-go 宿主协议与 SDK 以仓库上游许可为准。
