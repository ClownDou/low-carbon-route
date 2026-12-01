/**
 * 构建期环境变量注入脚本（供 Vercel / Cloudflare Pages 使用）
 * ------------------------------------------------------------
 * 作用：在平台构建时读取环境变量 AMAP_KEY / AMAP_SECURITY_CODE，
 *       替换 index.html 中的占位符 YOUR_AMAP_KEY_HERE / YOUR_SECURITY_CODE_HERE。
 *       仓库里始终只保留占位符，Key 不硬编码、不进 Git。
 *
 * 平台配置：
 *   - 构建命令（Build Command）：node inject-env.js
 *   - 输出目录（Output Directory）：.（即项目根目录）
 *
 * 本地也可以手动执行：set AMAP_KEY=xxx && node inject-env.js
 *
 * 注意：高德 Web端(JS API) 的 Key 与安全密钥本质上在浏览器端运行，
 *       部署后仍会出现在页面源码中，这是高德的官方机制；
 *       本脚本解决的是"不写死在代码仓库里"的问题。
 */
'use strict';

const fs = require('fs');
const path = require('path');

const target = process.argv[2] || path.join(__dirname, 'index.html');

if (!fs.existsSync(target)) {
  console.error('[inject-env] 找不到文件：' + target);
  process.exit(1);
}

let html = fs.readFileSync(target, 'utf8');

const VARS = [
  ['AMAP_KEY', 'YOUR_AMAP_KEY_HERE'],
  ['AMAP_SECURITY_CODE', 'YOUR_SECURITY_CODE_HERE'],
];

let injected = 0;
for (const [name, placeholder] of VARS) {
  const value = (process.env[name] || '').trim();
  if (!value || value === placeholder) {
    console.log('[inject-env] ' + name + '：环境变量未设置，保留占位符');
    continue;
  }
  const count = html.split(placeholder).length - 1;
  if (count > 0) {
    html = html.split(placeholder).join(value);
    injected += count;
    console.log('[inject-env] ' + name + '：已注入（替换 ' + count + ' 处）');
  }
}

if (injected > 0) {
  fs.writeFileSync(target, html, 'utf8');
  console.log('[inject-env] 完成，共注入 ' + injected + ' 处');
} else {
  console.warn('[inject-env] 未注入任何值。若 Key 仍是占位符，页面将显示配置指引卡片。');
}
