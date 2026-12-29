// Build: salin situs statis dari src/ ke dist/ dan tulis version.json.
import { cpSync, rmSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const required = ['src/index.html', 'src/app.js', 'src/subnet.js'];
for (const file of required) {
  if (!existsSync(file)) {
    console.error(`Build gagal: ${file} tidak ditemukan`);
    process.exit(1);
  }
}

// Pemeriksaan sintaks JavaScript (gagal jika ada kesalahan kompilasi).
for (const file of ['src/app.js', 'src/subnet.js']) {
  execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
}

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
cpSync('src', 'dist', { recursive: true });

const commit = process.env.GITHUB_SHA || 'dev';
writeFileSync('dist/version.json', JSON.stringify({ commit, builtAt: new Date().toISOString() }) + '\n');
console.log(`Build selesai: dist/ (commit ${commit})`);
