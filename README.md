# KuryerKZ

Исходный код https://kuryerkz.com (русский и казахский, 30 страниц).

- `courier/` — готовый сайт, который публикуется
- `courier.cjs`, `build/`, `jobs.json`, `area.json` — исходники страниц
- Сборка: `node build.cjs`. Не запускайте отдельно `courier.cjs`: он сотрёт вакансии и книгу
- Книга: `python3 book/build.py`
- Внешний вид: `build/design.cjs` (вёрстка), `courier/site.css`, `courier/helper.css`; подбор вакансий: `courier/picker.js`; иконки: Lucide, лицензия ISC
- `wrangler.jsonc` — настройки Cloudflare Worker `kuryerkz-guide`


Публикация: `npx wrangler deploy`
