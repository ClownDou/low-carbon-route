# 低碳出行路线规划网页

石家庄市低碳出行对比演示：在地图上同时规划 **驾车 / 公交 / 骑行** 三条路线，实时比较碳排放，并给出减排积分。

**在线演示：https://ClownDou.github.io/low-carbon-route/**

## 功能

- 高德地图 JS API 2.0：起点/终点地理编码、三种出行方式并行路线规划、三色折线绘制、悬停查看距离与耗时
- 碳核算：驾车 192 g/km、公交 82 g/km、骑行 0 g/km，碳排放 = 距离 × 因子，自驾为减排基准
- ECharts 碳排放对比图（按数值升序，颜色与路线一致）
- 碳积分：减排量（kg）× 10 分，可切换出行方式查看对应积分
- 响应式：桌面左右布局，≤768px 自动降级为「上地图 + 下可折叠面板」
- 容错：请求锁 + 代际令牌防竞态、规划/地址解析超时、数值净化、全局异常兜底

## 本地运行

```bash
# 方式一：直接双击 index.html
# 方式二（推荐，避免个别浏览器的本地文件限制）
python -m http.server 8000
# 浏览器打开 http://localhost:8000
```

本地运行时，在项目根目录新建 `local-config.js`（已被 `.gitignore` 忽略）：

```js
window.LOCAL_AMAP_KEY = '你的高德 Web端(JS API) Key';
window.LOCAL_AMAP_SECURITY_CODE = '对应的安全密钥';
```

## 部署

推送到 `main` 分支即自动构建并发布到 GitHub Pages（见 `.github/workflows/pages.yml`）。
线上 Key 由仓库 Variables/Secrets `AMAP_KEY`、`AMAP_SECURITY_CODE` 在构建期注入，仓库源码中只有占位符。

详细步骤与排错见 [deployment-guide.md](deployment-guide.md)。

## 目录

| 文件 | 说明 |
|---|---|
| `index.html` | 全部页面代码（HTML/CSS/JS 单文件） |
| `inject-env.js` | 构建期把环境变量注入 Key 占位符 |
| `build-deploy.js` | 生成自包含的 `deploy/index.html`（含 Key，用于 Cloudflare 手动上传） |
| `.github/workflows/pages.yml` | GitHub Pages 自动部署流水线 |
| `deployment-guide.md` | 部署与排错指南 |
