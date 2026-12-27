// Đóng gói thành trang web tĩnh trong thư mục docs/. Chép cả thư mục đó lên GitHub Pages hoặc nơi chứa trang tĩnh khác là chạy.
import { build } from 'esbuild';
import { cpSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
rmSync('docs', { recursive: true, force: true }); cpSync('tinh', 'docs', { recursive: true });
await build({ entryPoints: ['src/giao-dien/main.js'], bundle: true, minify: true, format: 'esm', target: ['chrome109', 'safari16', 'firefox115'], charset: 'utf8', outfile: 'docs/app.js' });
const ban = createHash('sha256').update(readFileSync('docs/app.js')).update(readFileSync('docs/app.css')).digest('hex').slice(0, 10);
writeFileSync('docs/index.html', readFileSync('docs/index.html', 'utf8').replaceAll('__BAN__', ban));
console.log('Đã đóng gói bản', ban);
