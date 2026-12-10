# Live kantoor (3D)

Bron van `www/kantoor/kantoor.js`, gebruikt door `www/live-office.html` (website, zonder werkdetails) en `www/beheer/kantoor.php` (portaal, met echte taken via `kantoor-api.php`).

Bouwen:

```bash
npm i three@0.170.0 esbuild
npx esbuild entry.js --bundle --minify --format=iife --target=es2020 --legal-comments=eof --outfile=../www/kantoor/kantoor.js
```
