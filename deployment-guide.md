# 低碳出行路线规划网页 —— Vercel 部署与网络访问指南

> 适用项目：`low-carbon-route`（单文件静态网页）
> 站点地址：https://low-carbon-route.vercel.app
> 更新日期：2026-12-04

---

## 一、项目结构速览

| 文件 | 作用 | 是否进 Git 仓库 |
|---|---|---|
| `index.html` | 网页全部代码（高德地图 + ECharts + 碳核算） | ✅ |
| `inject-env.js` | Vercel 构建期把环境变量注入 Key 占位符 | ✅ |
| `vercel.json` | Vercel 构建配置 | ✅ |
| `.gitignore` | 忽略规则 | ✅ |
| `local-config.js` | 本地开发用的高德 Key（**含真实 Key**） | ❌ 已忽略 |
| `节能减排(1).docx` | 调研报告原文 | ❌ 未提交 |

---

## 二、部署全过程（已完成的步骤，附说明）

### 第 1 步：本地 Git 仓库

```
git init -b main
git add index.html inject-env.js vercel.json .gitignore
git commit -m "低碳出行路线规划 MVP"
```

### 第 2 步：Key 的安全管理（重要）

高德 Key 绝不进仓库，做了三层处理：

1. **本地开发**：`index.html` 优先读取同目录 `local-config.js` 里的
   `window.LOCAL_AMAP_KEY` / `window.LOCAL_AMAP_SECURITY_CODE`，
   该文件被 `.gitignore` 忽略，永远不提交；
2. **Git 仓库**：`index.html` 里只有占位符 `YOUR_AMAP_KEY_HERE`；
3. **Vercel 线上**：构建命令 `node inject-env.js` 在构建期读取环境变量，
   把占位符替换成真实 Key（线上页面源码里能看到 Key 属正常现象，
   高德 JS API 的 Key 本来就是浏览器端使用的，可再加域名白名单防护）。

### 第 3 步：推送到 GitHub

```
git remote add origin https://github.com/ClownDou/low-carbon-route.git
git push -u origin main
```

- 首次推送会弹出浏览器授权窗口（Git Credential Manager），点授权即可；
- 备用方案：GitHub → Settings → Developer settings → Personal access tokens (classic)，
  勾选 `repo` 生成 Token，推送时密码处粘贴 Token。

### 第 4 步：Vercel 关联部署（方案 B：GitHub 自动关联）

1. 打开 https://vercel.com → 用 **GitHub 账号**登录；
2. **Add New → Project** → 在列表里找到并 Import `low-carbon-route` 仓库；
3. 配置页按下面填：

| 配置项 | 值 |
|---|---|
| Framework Preset | **Other** |
| Root Directory | `./` |
| Build Command | `node inject-env.js` |
| Output Directory | `.` |

4. 点 **Deploy**。

### 第 5 步：配置环境变量

Vercel 项目 → **Settings → Environment Variables**，添加两项
（勾选 Production ✅ 和 Preview ✅）：

| 名称 | 值 |
|---|---|
| `AMAP_KEY` | 你的高德 Web端(JS API) Key |
| `AMAP_SECURITY_CODE` | 对应的安全密钥 |

### 第 6 步：Redeploy（重新部署）

环境变量改动后必须重新部署才生效：
**Deployments → 最新一次部署右侧 ⋯ → Redeploy**。

构建日志出现 `[inject-env] AMAP_KEY：已注入` 即表示 Key 注入成功。

### 第 7 步：访问站点

- 默认域名：**https://low-carbon-route.vercel.app**（永久有效，只要项目不删）；
- 每次 `git push` 都会自动触发重新部署（这就是方案 B 的好处）；
- 想换更正式的域名：Vercel 项目 → Settings → Domains → 添加自定义域名。

---

## 三、网络代理与国内访问（重点）

### 3.1 为什么国内访问 Vercel 会失败

- `*.vercel.app` 域名在大陆**没有稳定线路**，时常被干扰或阻断，属正常现象；
- 表现：打不开 / `ERR_CONNECTION_TIMED_OUT` / `DNS_PROBE_FINISHED_NXDOMAIN` / 一直转圈；
- 这与代码无关，部署本身是成功的，换网络即可验证。

### 3.2 部署链路本身需要代理吗？

- **不需要**。`git push` 到 GitHub、Vercel 从 GitHub 拉代码、高德 API 调用，
  这一整条构建链路在国内通常都直连可用；
- 只有「**访问** Vercel 控制台 / 站点页面」这一步可能需要代理。

### 3.3 访问方法

**方法 1：代理工具（临时测试用）**
- 常见客户端：Clash Verge / v2rayN / Shadowrocket（手机），配好订阅后开启「规则模式」；
- 规则模式会自动让 `*.vercel.app` 走代理、国内网站直连；
- 注意：高德地图 API 必须走直连（国内服务），不要把 `webapi.amap.com` 设成代理，
  否则地图反而加载不出来。

**方法 2：换网络验证**
- 用手机流量（不开 WiFi）打开站点试一次，能打开就说明只是 WiFi/宽带线路问题。

**方法 3：自定义域名（长期方案）**
- 在 Vercel 项目 → Settings → Domains 绑定自己的域名：
  - 域名 DNS 加一条 CNAME：`主机记录` 填 `www`（或 `@`），`记录值` 填 `cname.vercel-dns.com`；
  - 或加 A 记录指向 `76.76.21.21`；
- 注意：域名未备案时国内访问仍可能受限，自定义域名主要是让 URL 更正式，
  彻底解决大陆访问需要换国内托管（见下）。

**方法 4：迁移到国内静态托管（彻底方案）**
- 阿里云 OSS 静态网站托管 / 腾讯云 COS + CDN：速度快、稳定，但**需要备案域名**；
- 部署方式相同：`node inject-env.js` 注入 Key 后，把整个目录上传即可。

---

## 四、常见报错排查对照表

| 现象 | 原因 | 解决办法 |
|---|---|---|
| 页面打不开、转圈、连接超时 | 国内网络访问不了 `*.vercel.app` | 见第三章：换代理/换网络/绑域名 |
| 403 / "You are not authorized to access this site" | ① Vercel 账号开启了「URL 授权保护」；② 项目不存在或被安全检测 | ① Vercel → Settings → URLs → 按提示添加/验证站点域名；② 确认项目没被删除 |
| 403 / "Invalid scopes"（部署或导入时） | GitHub 授权给 Vercel 的权限不足或过期 | Vercel 右上角头像 → Account Settings → Connections → 断开 GitHub 重新连接授权 |
| 地图不显示，控制台报 `INVALID_USER_KEY` | 线上 Key 没注入成功 | 检查环境变量是否配好 → Redeploy → 看日志有无「已注入」 |
| 地图报 `INVALID_USER_SCODE`（本地） | 安全密钥缺失 | 检查 `local-config.js` 里的 `LOCAL_AMAP_SECURITY_CODE` |
| 地图报 10008 / 域名白名单（本地运行 OK、线上不行） | 高德 Key 的域名白名单没加站点域名 | console.amap.com → Key 设置 → 白名单加 `low-carbon-route.vercel.app` |
| 404 NOT_FOUND | Vercel Output Directory 配错 | 应为 `.`（项目根目录） |
| 部署失败想看原因 | —— | Vercel → Deployments → 该次部署 → **View Logs** |
| 图表空白但地图正常 | ECharts CDN 被网络拦截 | 刷新重试；或把 ECharts 下载到本地随项目部署 |

---

## 五、常用命令速查

```bash
# 本地预览（在项目目录）
python -m http.server 8000        # 浏览器打开 http://localhost:8000
# （直接双击 index.html 也可以，高德 JS API 支持 file:// 协议）

# 提交并触发 Vercel 自动部署
git add -A
git commit -m "更新说明"
git push

# 查看远程仓库
git remote -v
```

---

## 六、一句话总结

> 部署靠 GitHub + Vercel 自动完成，Key 靠环境变量注入；访问不了站点
> 优先怀疑「网络代理/线路」而不是「部署失败」——先换网络验证，再看部署日志。
