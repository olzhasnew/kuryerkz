# KuryerKZ

Исходный код https://kuryerkz.com (русский и казахский, 30 страниц).

- `courier/` — готовый сайт, который публикуется
- `courier.cjs`, `build/`, `jobs.json`, `area.json` — исходники страниц
- Сборка: `node build.cjs`. Не запускайте отдельно `courier.cjs`: он сотрёт вакансии и книгу
- `wrangler.jsonc` — настройки Cloudflare Worker `kuryerkz-guide`


Публикация: `npx wrangler deploy`
