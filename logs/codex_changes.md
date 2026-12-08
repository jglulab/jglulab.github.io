
## 2026-12-08 五版本 Pages 部署
新增 .github/workflows 自动触发。main 的 scripts/assemble-pages.py 合并根站与 academic、mit、sjtu、spacelab 子目录，检查双语入口和静态链接，成功后统一发布。Academic 调整 _config.yml 和补齐 _rfs.scss，SpaceLab 的 scripts/check-branch.mjs 跟随新分支名。独立副本 Jekyll、Astro 构建和五站静态检查通过，远端部署待验证。
