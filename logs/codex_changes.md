
## 2026-12-08 五版本 Pages 部署
新增 .github/workflows 自动触发。main 的 scripts/assemble-pages.py 合并根站与 academic、mit、sjtu、spacelab 子目录，检查双语入口和静态链接，成功后统一发布。Academic 调整 _config.yml 和补齐 _rfs.scss，SpaceLab 的 scripts/check-branch.mjs 跟随新分支名。独立副本 Jekyll、Astro 构建和五站静态检查通过，远端部署待验证。

## 2026-12-08 独立素材库接入
修改 assets/js/app.js，在组织域名加载 /asset/shared.js，由独立素材库的 manifest.json 将旧图片和封面映射到中文目录。新图加载成功后切换，保留原始文件支持本地预览与异常回退。五站合并检查通过，Chrome 模拟正常和 404 两组测试，五个首页各组共 24 个有来源的图片均可解码。线上待验证。

## 2026-12-08 素材规则同步
AGENTS.md 从旧 COS 约定更新为独立仓库、清单映射与本地回退机制，明确修改后须同步全部分支并核对 Git blob。五个版本使用同一规则来源。

## 2026-12-08 清理过时合照
删除 images 和各版本 legacy 目录中同内容的 team_photo、alumni_group_1、alumni_group_2 旧照。按引用位置更新页面、数据和生成源，团队用挑战杯合照1，清扫项目使用已有海报，旧新闻封面使用实验室标志。正式首页相册仅保留五张挑战杯照片。核对待提交树无旧图哈希及旧文件引用，线上待验收。

## 2026-12-08 五版本照片同步与 Academic 分支清理
所有卢俊国.jpg 使用用户指定的 600×600 新照片，保留原引用。正式站继续使用五张挑战杯相册，其余四版在首页首屏后加载 cup-gallery.js 和 cup-2026 本地备份，线上优先使用共享素材，支持中英文与手动循环。AGENTS.md 同步五分支清单。已移除独立 Academic 构建和分支，首次五站 Actions 48064888478 成功。头像与相册上线待验证。
