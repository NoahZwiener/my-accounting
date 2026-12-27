# 铁拳账本

个人记账 Android app「铁拳账本」：WebView 原生壳 + `project/assets/` 单页应用（原生 JS/CSS，无框架、无 Gradle），数据存 localStorage。支持收支/转账/攒一笔/退款、两级分类与备注自动识别、账户与多币种、攒钱目标、统计与图表配色、日历、订阅自动扣费与系统提醒、AI 记账（用户自备 OpenAI 兼容 API）、键盘/图标样式与主按钮动作自定义、导入导出（JSON/CSV/木木记账 Excel）等。

> 项目原名「我的记账」，1.3.2 起更名为「账房先生」，2026-12-27 起更名为「铁拳账本」。1.3.4 起改用新包名 `com.noah.tiequanzhangben`（旧版 `com.noah.myaccounting` 与新版可并存安装）；全新安装为空种子干净账本，从旧版迁移请先在旧版「我的 → 数据管理」导出 JSON 完整备份，再在新版同一入口导入全量恢复（导出不含 AI API Key，导入后需在设置里重新填写）。

## 推荐更新检测

app 每次启动后在后台拉取本仓库 `main` 分支根目录的 `update.json`，与当前 `versionCode` 比对：

- 清单 `versionCode` 大于当前版本 → 弹窗提醒更新，含版本号、更新说明、「去更新」（打开 `downloadUrl`）和「暂不更新」。
- 点「暂不更新」后，同一推荐版本 24 小时内不再自动弹；设置 →「检查更新」可手动检查（不受 24 小时限制），自动检查可在设置里关闭。
- 拉取失败（无网、清单不存在等）自动检查静默不打扰，手动检查才提示失败。

### 发布流程（重要）

- **默认静默迭代**：每次代码更新发布新版本时，**不要**修改 `update.json` 里的推荐版本，用户不会收到更新弹窗。
- **只有用户明确说明要发布推荐更新版本时**，才把 `update.json` 的 `versionCode` / `recommendedVersion` / `notes` / `downloadUrl` 提升到该版本，并推送到 `main` 分支；已装旧版的用户下次打开 app 就会收到弹窗。
- 版本号小步递增（1.3.3 → 1.3.4 …），`AndroidManifest.xml` 的 `versionName`/`versionCode` 与 `project/assets/app.js` 顶部的 `APP_VERSION_NAME`/`APP_VERSION_CODE` 必须同步修改。
- 迭代顺序：改代码 → 跑测试 → 生成网页预览确认 → 打包 APK / 推 GitHub。

## 构建

需要 JDK 17 与 Android SDK（build-tools 34.0.0、platform android-34），手工 javac/d8/aapt2/zipalign/apksigner 打包，无 Gradle：

```bash
bash build.sh
```

签名 keystore 在项目目录 `myaccounting.keystore`（**不要提交到仓库、不要删除**）；后续覆盖升级必须使用同一 keystore 与同一包名 `com.noah.tiequanzhangben`。

## 隐私说明（公开版脱敏）

- `project/assets/seed.js` 为空种子：不包含任何历史账单数据。
- 默认账户全部零余额、无预置目标，首次打开为干净账本并有导入引导。
- 签名 keystore 未包含在公开仓库中。
- app 数据保存在手机 localStorage，卸载会清除，建议定期在 app 内导出 JSON 备份。
