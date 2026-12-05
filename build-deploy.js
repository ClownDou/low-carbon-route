/**
 * 生成本地可直接上传的部署包（deploy/index.html）
 * 用法：node build-deploy.js
 *
 * 作用：把 local-config.js 里的本地 Key 注入一份 index.html 副本，
 *       输出到 deploy/ 目录（已被 .gitignore 忽略，不会提交）。
 * 上传方式：Cloudflare Pages / Netlify 直接上传整个 deploy 文件夹即可。
 */
'use strict';

const fs = require('fs');
const path = require('path');

const root = __dirname;
const cfgPath = path.join(root, 'local-config.js');
if (!fs.existsSync(cfgPath)) {
  console.error('[build-deploy] 缺少 local-config.js（本地 Key 配置），请先创建。');
  process.exit(1);
}

const cfg = fs.readFileSync(cfgPath, 'utf8');
const key = (cfg.match(/LOCAL_AMAP_KEY\s*=\s*'([^']+)'/) || [])[1];
const sc = (cfg.match(/LOCAL_AMAP_SECURITY_CODE\s*=\s*'([^']+)'/) || [])[1];
if (!key) {
  console.error('[build-deploy] local-config.js 中未找到 LOCAL_AMAP_KEY。');
  process.exit(1);
}

let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
// 部署包是自包含单文件，移除本地配置引用，避免 404
html = html.replace(/<script src="local-config\.js"><\/script>\s*\n?/, '');
html = html.split('YOUR_AMAP_KEY_HERE').join(key);
if (sc) html = html.split('YOUR_SECURITY_CODE_HERE').join(sc);

const outDir = path.join(root, 'deploy');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');

const left = (html.match(/YOUR_AMAP_KEY_HERE|YOUR_SECURITY_CODE_HERE/g) || []).length;
console.log('[build-deploy] 已生成 deploy/index.html');
console.log('[build-deploy] 残留占位符：' + left + (left ? '（请检查 local-config.js）' : '（正常）'));
