# KuryerKZ

Исходный код https://kuryerkz.com (русский и казахский, 36 страниц).

- `courier/` — готовый сайт, который публикуется
- `courier.cjs`, `build/`, `jobs.json`, `area.json` — исходники страниц
- Сборка: `node build.cjs`. Не запускайте отдельно `courier.cjs`: он сотрёт вакансии и книгу
- Книга: `python3 book/build.py`
- Внешний вид: `build/design.cjs` (вёрстка), `courier/site.css`, `courier/helper.css`; подбор вакансий: `courier/picker.js`; иконки: Lucide, лицензия ISC
- Номер WhatsApp: `build/design.cjs` (`wa.me`, два места) и `courier/helper.js`
- Условия для кандидатов (выплаты, слоты, сумка) и шаги «Как начать»: списки `perks` и `start` в `build/design.cjs`. Они взяты из объявлений на Kaspi Работа. Изменились объявления — обновите и здесь. Суммы дохода не публикуем
- Поиск: `build/kinds.cjs` (страницы по транспорту, заголовки, описания, разметка, sitemap, 404). После заметных правок текста обновите дату в `lastmod.json`
- `wrangler.jsonc` — настройки Cloudflare Worker `kuryerkz-guide`


Публикация: `npx wrangler deploy`
