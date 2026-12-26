# SKIP — HarmonyOS (ohos) 出包工具链（本 fork 已跳过）

本 fork 只构建 **Android（APK）**。本目录是从上游保留的 HarmonyOS 出包与配套工具链——HAP 构建/分发/门禁、ArkTS 校验、设备签名、原生资产、框架补丁、HMS 桩与 TinyEMU 研究代码等，**不参与本 fork 的 CI 构建、测试与出包**，仅作上游参考留存。

- 平台：HarmonyOS（ohos, API 26+, hap）
- 状态：已跳过（SKIPPED）——不编译、不打包、不进 CI 产物
- 对应原生壳：`app/ohos/`（同目录下另有 SKIP.md）

## 必须保留的两个部分（不要随目录一并删除）

- `bundle-companion-pack.py`：被安卓桌宠打包脚本 `tooling/companion_pack.py` 动态加载，复用其凭证校验逻辑；删除会打断 Android release 桌宠打包。
- `tests/`：runtime CI 引用其中的 host 生命周期/后台任务/通道测试（`lifecycle-host`、`transient-task`、`background-task-submodes`、`runtime-channel` 及配套 fixture、`runtime-zip-zlib.cc`）。fork 上 runtime job 默认跳过，但源码引用仍在。

## 说明

其余 hap 出包、分发、门禁、设备、桩、补丁与研究代码均为 ohos 专用；后续若要彻底移除，需先剥离上述两处保留项，并同步清理 core 文档链接。
