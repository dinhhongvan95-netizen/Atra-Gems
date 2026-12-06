// Gom file vào dist/ và tạo config.js từ biến môi trường (Vercel > Settings > Environment Variables)
import { cpSync, mkdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
const clean = (v) => String(v || '').trim().replace(/^["']|["']$/g, '');
let url = clean(process.env.SUPABASE_URL); const key = clean(process.env.SUPABASE_ANON_KEY);
try { if (url) url = new URL(url).origin; } catch (e) { console.warn('CẢNH BÁO: SUPABASE_URL không đúng dạng https://xxxx.supabase.co'); }
if (!url || !key) console.warn('CẢNH BÁO: thiếu SUPABASE_URL hoặc SUPABASE_ANON_KEY, web sẽ chạy bằng dữ liệu mẫu.');
rmSync('dist', { recursive: true, force: true }); mkdirSync('dist/vendor', { recursive: true });
for (const f of ['index.html', 'app.js', 'products.json', 'admin.html', 'cable-reference.png']) cpSync(f, 'dist/' + f);
writeFileSync('dist/config.js', 'window.ATRA_CONFIG = ' + JSON.stringify({ supabaseUrl: url, supabaseAnonKey: key }) + ';\n');
const lib = 'node_modules/@supabase/supabase-js/dist/umd/supabase.js';
if (!existsSync(lib)) throw new Error('Thiếu ' + lib + ' (chạy npm install trước)');
cpSync(lib, 'dist/vendor/supabase.js');
