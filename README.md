# Kalkulator Subnet IPv4: CI/CD ke GitHub Pages

Situs statis (HTML + JavaScript) untuk menghitung subnet IPv4 dari notasi CIDR.

## Menjalankan lokal
```
npm ci
npm test
npm run build
npx serve dist      # buka alamat yang ditampilkan (jangan buka index.html langsung dari file)
```

## Pipeline
File `.github/workflows/ci-cd.yml`: Checkout -> Build -> Testing -> Deploy.
Job `deploy` memakai `needs: build-and-test`, jadi otomatis skipped jika build atau
test gagal. Deploy hanya berjalan pada push ke `main`.

## Pengaturan sekali saja
Repository harus **public**. Buka Settings > Pages > Build and deployment >
Source: **GitHub Actions**.

## Kredensial
Deploy ke GitHub Pages memakai token OIDC sementara dari GitHub (`id-token: write`),
jadi tidak ada password, SSH key, atau token yang ditulis di kode atau repository.

## Pengujian kedua (deploy tertahan)
1. Di `src/subnet.js`, ubah `usable = total - 2;` menjadi `usable = total - 1;`.
2. Commit dan push: Build OK, Testing Failed, Deploy Skipped.
3. Kembalikan ke `total - 2`, commit dan push: semua hijau dan situs ter-deploy.
