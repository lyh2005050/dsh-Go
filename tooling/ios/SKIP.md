# SKIP — iOS 出包工具链（本 fork 已跳过）

本 fork 只构建 **Android（APK）**。本目录是从上游保留的 iOS 出包与配套工具链——引擎/guest 加载脚本、Phone Runner 自 Runner 打包、通道契约核对、UI 走查、真机操控与 guest 测试 fixture 等，**不参与本 fork 的 CI 构建、测试与出包**，仅作上游参考留存。

- 平台：iOS
- 状态：已跳过（SKIPPED）——不编译、不打包、不进 CI 产物
- 对应原生壳：`app/ios/`（同目录下另有 SKIP.md）
- 说明：本目录内脚本与测试不会被 Android 出包链路读取；后续若要彻底移除，需同步清理 core 文档中的 iOS 链接与目录内被 checks 收集的 `test_` 前缀测试。
