# SKIP — HarmonyOS (ohos) 原生壳（本 fork 已跳过）

本 fork 只构建 **Android（APK）**。本目录是从上游保留的 HarmonyOS 原生壳（ArkTS/ArkUI 工程、entry、AppScope、hvigor 构建），**不参与本 fork 的 CI 构建、测试与出包**，仅作上游参考留存。

- 平台：HarmonyOS（ohos, API 26+, hap）
- 状态：已跳过（SKIPPED）——不编译、不打包、不进 CI 产物
- 对应出包脚本：`tooling/ohos/`（同样在本 fork 跳过）
- 说明：本目录内的改动不会被 Android 出包链路读取；如后续需要彻底移除，可删除本目录及其对应 `tooling/ohos/` 脚本。
