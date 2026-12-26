# 构建说明（账房先生 v1.3.2 / 1.3.2-demo）

- 包名 `com.noah.myaccounting`（更名前后不变，保证覆盖升级），WebView 原生壳 + `project/assets/` 单页应用，数据存 localStorage（key `myacct_v1`）。
- 构建：`bash build.sh`（需 JDK 17 + Android SDK build-tools 34 / platform android-34；手工 javac/d8/aapt2/zipalign/apksigner，无 Gradle）。
- 签名：自备 keystore（环境变量 `KEYSTORE` / `KEYSTORE_PASS`），勿提交到仓库；versionCode 每版递增、同一 keystore 才能覆盖升级。
- 种子数据：公开版 `project/assets/seed.js` 为空占位；全新安装载入种子，升级只做字段迁移、不重载种子。
- 版本对应：v1=1.0-demo(1)，v2=1.1-demo(2)，v3=1.2-demo(3)，v4=1.3-demo(4)，1.3.1=1.3.1-demo(5，未建分支)，v1.3.2=1.3.2-demo(6)。INTERNET 权限 v4 起（实时汇率），POST_NOTIFICATIONS 1.3.1 起（订阅系统提醒）。
