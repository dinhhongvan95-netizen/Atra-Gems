// Gom file vào dist/ và tạo config.js từ biến môi trường (Vercel > Settings > Environment Variables)
import { cpSync, mkdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
const url = process.env.SUPABASE_URL || '', key = process.env.SUPABASE_ANON_KEY || '';
if (!url || !key) console.warn('CẢNH BÁO: thiếu SUPABASE_URL hoặc SUPABASE_ANON_KEY, web sẽ chạy bằng dữ liệu mẫu.');
rmSync('dist', { recursive: true, force: true }); mkdirSync('dist/vendor', { recursive: true });
for (const f of ['index.html', 'app.js', 'products.json']) cpSync(f, 'dist/' + f);
cpSync('assets', 'dist/assets', { recursive: true }); cpSync('admin', 'dist/admin', { recursive: true });
writeFileSync('dist/config.js', 'window.ATRA_CONFIG = ' + JSON.stringify({ supabaseUrl: url, supabaseAnonKey: key }) + ';\n');
const lib = 'node_modules/@supabase/supabase-js/dist/umd/supabase.js';
if (!existsSync(lib)) throw new Error('Thiếu ' + lib + ' (chạy npm install trước)');
cpSync(lib, 'dist/vendor/supabase.js');
