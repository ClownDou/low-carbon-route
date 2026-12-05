# 低碳出行路线规划网页 —— 部署与运维指南

> 适用项目：`low-carbon-route`（单文件静态网页）
> 线上站点：**https://ClownDou.github.io/low-carbon-route/**
> 仓库：https://github.com/ClownDou/low-carbon-route
> 更新日期：2026-12-05

---

## 一、项目结构速览

| 文件 | 作用 | 进仓库 |
|---|---|---|
| `index.html` | 网页全部代码（高德地图 + ECharts + 碳核算） | ✅ |
| `inject-env.js` | 构建期把 `AMAP_KEY` / `AMAP_SECURITY_CODE` 注入占位符 | ✅ |
| `.github/workflows/pages.yml` | GitHub Pages 自动部署流水线 | ✅ |
| `build-deploy.js` | 生成自包含的 `deploy/index.html`（含真实 Key，供 Cloudflare/OSS 手动上传） | ✅ |
| `local-config.js` | 本地开发用的高德 Key（**含真实 Key**） | ❌ 已忽略 |
| `deploy/` | `build-deploy.js` 生成的产物目录 | ❌ 已忽略 |
| `.tmp/` | 测试脚本临时目录 | ❌ 已忽略 |

---

## 二、Key 的安全管理（重要）

网页用的是高德 **Web端(JS API)** Key，它天生运行在浏览器里，任何人看源码都能拿到——
所以"保密"的重点不是藏 Key，而是**别把 Key 提交进仓库** + 加域名白名单防刷。

三层处理：

1. **本地开发**：`index.html` 优先读同目录 `local-config.js` 的
   `window.LOCAL_AMAP_KEY` / `window.LOCAL_AMAP_SECURITY_CODE`，该文件被 `.gitignore` 忽略；
2. **仓库源码**：只有占位符 `YOUR_AMAP_KEY_HERE` / `YOUR_SECURITY_CODE_HERE`；
3. **线上构建**：流水线里用仓库 Variables / Secrets 注入（见下节），构建产物里才是真实 Key。

`.gitignore` 已包含：`local-config.js`、`deploy/`、`*.exe`、`node_modules/`、`*.log` 等。

---

## 三、线上部署是怎么跑起来的（GitHub Pages）

### 3.1 一次性开通（已完成）

1. 仓库建立并推送；
2. 开通 Pages（`POST /repos/ClownDou/low-carbon-route/pages`，`build_type: workflow`），
   访问地址固定为 `https://ClownDou.github.io/low-carbon-route/`；
3. 仓库 → **Settings → Secrets and variables → Actions**：
   - **Variables**（推荐，明文即可）：`AMAP_KEY`、`AMAP_SECURITY_CODE`
   - 或 **Secrets**：同名两项
   - 流水线写法是 `${{ vars.AMAP_KEY || secrets.AMAP_KEY }}`，两边放哪边都行。

### 3.2 流水线做什么（`.github/workflows/pages.yml`）

```
push 到 main
  → checkout
  → node inject-env.js dist/index.html      # 把环境变量写进占位符
  → （可选）node build-deploy.js            # 生成 deploy/ 自包含包
  → upload-pages-artifact（dist）
  → deploy-pages
```

### 3.3 日常更新

```bash
git add -A
git commit -m "更新说明"
git push                # 自动触发构建，约 1 分钟上线
```

查看运行：仓库 → **Actions** → 最新一次 `Deploy to GitHub Pages`。

> 注意：Pages 站点首次部署、或改了自定义域名后，生效可能有 1–2 分钟延迟；
> 强制刷新（Ctrl+F5）再看。

---

## 四、高德控制台必做设置

1. console.amap.com → 应用管理 → 我的应用 → Key 详情；
2. **安全域名白名单**里加上：
   - `clowndou.github.io`（线上）
   - `localhost`、`127.0.0.1`（本地调试）
3. 如果页面报 `INVALID_USER_KEY`：Key 不对或没注入；
   报 `10008` / 域名受限：白名单没加当前域名；
   报 `INVALID_USER_SCODE`：安全密钥缺失。

---

## 五、本地开发

```bash
# 项目根目录新建 local-config.js（已被忽略，不会提交）
# window.LOCAL_AMAP_KEY = '你的 Key';
# window.LOCAL_AMAP_SECURITY_CODE = '安全密钥';

python -m http.server 8000        # 打开 http://localhost:8000
# 或直接双击 index.html（高德 JS API 支持 file://）
```

---

## 六、部署链路排障（本项目真实踩过的坑）

| 现象 | 原因 | 处理 |
|---|---|---|
| `git push` 报 `couldn't create signal pipe, Win32 error 5` | 便携版 Git 的 MSYS ssh 在 cmd/PowerShell 下被系统拦截 | 用 Windows 自带 ssh：`GIT_SSH_COMMAND="C:/Windows/System32/OpenSSH/ssh.exe" git push`，或 `git config --global core.sshCommand "C:/Windows/System32/OpenSSH/ssh.exe"` |
| `Permission denied (publickey)` | 公钥未加到 GitHub | Settings → SSH and GPG keys → New SSH key，粘贴 `~/.ssh/id_ed25519.pub` |
| 22 端口超时 | 网络封 SSH | `~/.ssh/config` 里 `Host github.com` → `Hostname ssh.github.com`、`Port 443` |
| Actions 在 "Setup Pages" 失败：`Resource not accessible by integration` | configure-pages 的自动开通需要 PAT/App 权限，`GITHUB_TOKEN` 不行 | 已改为提前用 API 开通 Pages，工作流不再带 `enablement: true` |
| Actions 成功但页面仍是旧内容 | CDN 缓存 / 部署延迟 | 等 1 分钟 + Ctrl+F5；Actions 里看 `deploy-pages` 是否绿 |
| 页面能开但地图白屏、控制台 404 `local-config.js` | 线上不需要本地配置引用 | 流水线已用 `sed` 删除该 `<script>` 标签 |
| 国内访问 `*.github.io` 慢 | 国内到 GitHub Pages 线路不稳 | 换网络/手机流量验证；长期方案：Cloudflare Pages、阿里云 OSS + CDN（需备案域名） |

---

## 七、备用部署途径

- **Cloudflare Pages（手动上传）**：`node build-deploy.js` → 上传 `deploy/`；
  该目录里的 `index.html` 已包含真实 Key，**不要提交**（已忽略）。
- **Vercel**：仓库自带 `vercel.json`（`node inject-env.js` + 输出 `.`），导入仓库并配好
  `AMAP_KEY` / `AMAP_SECURITY_CODE` 环境变量即可；`*.vercel.app` 国内不稳定。

---

## 八、一句话总结

> 推送 `main` 自动上线，Key 走 Variables 注入 + 域名白名单；
> 打不开先分清是「构建失败（看 Actions）」还是「网络问题（换网络试试）」。
