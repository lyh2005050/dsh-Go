# SKIP — 桌面出包工具链（本 fork 已跳过）

本 fork 只构建 **Android（APK）**。本目录及上层的 `tooling/build-desktop-linux.sh`、`tooling/build-desktop-macos.sh`、`tooling/build-desktop.ps1` 是从上游保留的桌面（Linux/macOS/Windows）出包工具链——安装包脚本、Inno Setup 配置、图标与插件打包脚本、macOS 原生探测脚本等，**不参与本 fork 的 CI 构建、测试与出包**，仅作上游参考留存。

- 平台：Linux 桌面 / macOS 桌面 / Windows 桌面
- 状态：已跳过（SKIPPED）——不编译、不打包、不进 CI 产物
- 对应原生壳：`app/linux/`、`app/macos/`、`app/windows/`（同目录下另有 SKIP.md）
- 说明：本目录内脚本不会被 Android 出包链路读取；`tooling/test_build_number.py` 中桌面脚本版本号测试为上游留存。后续若要彻底移除，需同步删除该测试类与 core 文档中的桌面链接。
