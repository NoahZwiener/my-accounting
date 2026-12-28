# 构建说明（铁拳账本 v1.3.6）

- 包名 `com.noah.tiequanzhangben`（1.3.4 起；旧版 `com.noah.myaccounting` 可并存，数据经 JSON 导出/导入迁移），WebView 原生壳 + `project/assets/` 单页应用，数据存 localStorage（key `myacct_v1`）。
- 构建：`bash build.sh`（需 JDK 17 + Android SDK build-tools 34 / platform android-34；手工 javac/d8/aapt2/zipalign/apksigner，无 Gradle）。
- 签名：自备 keystore（环境变量 `KEYSTORE` / `KEYSTORE_PASS`），勿提交到仓库；versionCode 每版递增、同一 keystore 才能覆盖升级。
- 种子数据：公开版 `project/assets/seed.js` 为空占位；全新安装为空账本，升级只做字段迁移、不重载种子。
- 推荐更新检测：app 启动拉取 `main` 分支根目录 `update.json`；默认静默迭代不提升推荐版本，只有明确发布推荐更新时才改清单（见 README 发布流程）。
- 版本对应：v1=1.0-demo(1)，v2=1.1-demo(2)，v3=1.2-demo(3)，v4=1.3-demo(4)，1.3.1=1.3.1-demo(5，未建分支)，v1.3.2=1.3.2-demo(6)，v1.3.3=1.3.3-demo(9)，1.3.4=1.3.4-demo(10，未建分支)，v1.3.5=1.3.5(11)，v1.3.6=1.3.6(12，推荐更新版，PWA 同步 main/docs）。
