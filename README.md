# 我的记账 (My Accounting)

个人记账 Android app：WebView 原生壳 + `project/assets/` 单页应用（原生 JS/CSS，无框架、无 Gradle），数据存 localStorage。支持收支/转账/退款、两级分类与备注自动识别、账户与多币种、目标、统计、日历、订阅、导入导出等（功能随版本递增，见各分支）。

## 分支说明

每个版本一个分支：

- `v1` — 1.0-demo (versionCode 1)：首版，暖米色界面、历史账单导入、分类体系、买车目标卡。
- `v2` — 1.1-demo (versionCode 2)：类苹果磨砂玻璃 UI、目标管理、记一笔重做（四则运算键盘）、统计三分页、资产模块（借入借出/报销/投资/定期）。
- `v3` — 1.2-demo (versionCode 3)：修复选择器通病、备注前置、返回键双击退出、退款自动匹配与净额统计。
- `v4` — 1.3-demo (versionCode 4)：退款子条目、日历滑动+农历节气、多币种子账户、分类增删改与自动排序、滚轮日期、外币换算确认、实时汇率、订阅管理。
- `main` — 与 `v4` 相同，为最新版。

当前分支：**v1（1.0-demo）**。MainActivity.java 原快照未保留，以 v2 快照重构（壳逻辑与 v1 一致，返回键处理为 v2 形态）；AndroidManifest 按 v1 版本号重构。

## 构建

需要 JDK 17 与 Android SDK（build-tools 34.0.0、platform android-34），手工 javac/d8/aapt2/zipalign/apksigner 打包，无 Gradle：

```bash
ANDROID_SDK=/path/to/android-sdk KEYSTORE_PASS=your-password bash build.sh
```

产物为仓库根目录 `my-accounting.apk`。签名 keystore 默认生成在 `./myaccounting.keystore`，**请自行备份且不要提交到仓库**；后续覆盖升级必须使用同一 keystore。

## 隐私说明（公开版脱敏）

- `project/assets/seed.js` 为占位文件：作者的真实历史账单种子数据**未包含**在本仓库中，本地构建时可自行放入（格式见该文件注释）。
- 默认账户余额、信用额度与示例目标均为脱敏后的零值/示例值。
- 签名 keystore 未包含，需自备（见上）。
- app 数据保存在手机 localStorage，卸载会清除，建议定期在 app 内导出 JSON 备份。
