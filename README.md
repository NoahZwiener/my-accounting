# 账房先生 (Zhangfang Xiansheng)

个人记账 Android app「账房先生」：WebView 原生壳 + `project/assets/` 单页应用（原生 JS/CSS，无框架、无 Gradle），数据存 localStorage。支持收支/转账/攒一笔/退款、两级分类与备注自动识别、账户与多币种、攒钱目标、统计与图表配色、日历、订阅自动扣费与系统提醒、AI 记账（用户自备 OpenAI 兼容 API）、键盘/图标样式与主按钮动作自定义、导入导出等（功能随版本递增，见各分支）。

> 项目原名「我的记账」，1.3.2 起更名为「账房先生」；包名 `com.noah.myaccounting` 保持不变，以便覆盖升级不丢数据。

## 分支说明

每个版本一个分支：

- `v1` — 1.0-demo (versionCode 1)：首版，暖米色界面、历史账单导入、分类体系、买车目标卡。
- `v2` — 1.1-demo (versionCode 2)：类苹果磨砂玻璃 UI、目标管理、记一笔重做（四则运算键盘）、统计三分页、资产模块（借入借出/报销/投资/定期）。
- `v3` — 1.2-demo (versionCode 3)：修复选择器通病、备注前置、返回键双击退出、退款自动匹配与净额统计。
- `v4` — 1.3-demo (versionCode 4)：退款子条目、日历滑动+农历节气、多币种子账户、分类增删改与自动排序、滚轮日期、外币换算确认、实时汇率、订阅管理。
- `v1.3.2` — 1.3.2-demo (versionCode 6)：更名账房先生；攒钱目标最小化 + 记一笔「攒一笔」标记；账户头像按平台/银行/其他分组重绘（搜索+自定义）；图表配色、键盘样式、图标样式、主按钮动作设置；分类管理可视化。包含 1.3.1 的订阅自动扣费/系统提醒、设置与数据管理拆分、AI 接入、隐藏账户下拉、账单长按复制删除等（1.3.1 未单独建分支）。
- `v1.3.3` — 1.3.3-demo (versionCode 9)：合并环境配置与 P0/P1 修复 PR；账户图标按参考图精细重绘；自定义图标支持上传图片（本地压缩存储）；攒一笔在账户行标注目标金额与占余额百分比细进度条；资产页右上角实时汇率与归档/隐藏图标入口。
- `main` — 与 `v1.3.2` 相同，为最新版。

当前分支：**v1.3.2（1.3.2-demo）**。本分支为完整工程（seed.js 与默认账户余额为公开版脱敏替换，见下）。

## 构建

需要 JDK 17 与 Android SDK（build-tools 34.0.0、platform android-34），手工 javac/d8/aapt2/zipalign/apksigner 打包，无 Gradle：

```bash
ANDROID_SDK=/path/to/android-sdk KEYSTORE_PASS=your-password bash build.sh
```

产物为仓库根目录 `zhangfangxiansheng.apk`。签名 keystore 默认生成在 `./myaccounting.keystore`，**请自行备份且不要提交到仓库**；后续覆盖升级必须使用同一 keystore 与同一包名。

## 隐私说明（公开版脱敏）

- `project/assets/seed.js` 为占位文件：作者的真实历史账单种子数据**未包含**在本仓库中，本地构建时可自行放入（格式见该文件注释）。
- 默认账户余额、信用额度与示例目标均为脱敏后的零值/示例值。
- 签名 keystore 未包含，需自备（见上）。
- app 数据保存在手机 localStorage，卸载会清除，建议定期在 app 内导出 JSON 备份。
