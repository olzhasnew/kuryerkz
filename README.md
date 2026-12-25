# KuryerKZ

Исходный код https://kuryerkz.com (русский и казахский, 40 страниц).

- `courier/` — готовый сайт, который публикуется
- `courier.cjs`, `build/`, `jobs.json`, `area.json` — исходники страниц
- Сборка: `node build.cjs`. Не запускайте отдельно `courier.cjs`: он сотрёт вакансии и книгу
- Книга: `python3 book/build.py`
- Первый экран: подбор города и транспорта с доходом (`picker` в `build/design.cjs`, логика в `courier/picker.js`)
- Внешний вид: `build/design.cjs` (вёрстка), `courier/site.css`, `courier/helper.css`; подбор вакансий: `courier/picker.js`; иконки: Lucide, лицензия ISC
- Средний доход: `income.json`, меняется каждый месяц. Обновить: `python3 -I build/income.py файл.docx "январь 2027 года" "2027 жылғы қаңтар"`, затем `node build.cjs`
- Номер WhatsApp: `build/design.cjs` (`wa.me`, два места) и `courier/helper.js`
- Условия для кандидатов (выплаты, слоты, сумка) и шаги «Как начать»: списки `perks` и `start` в `build/design.cjs`. Они взяты из объявлений на Kaspi Работа. Изменились объявления — обновите и здесь. Суммы дохода не публикуем
- Поиск: `build/kinds.cjs` (страницы по транспорту, заголовки, описания, разметка, sitemap, 404). После заметных правок текста обновите дату в `lastmod.json`
- Блог: тексты статей в `build/posts.cjs`, вёрстка в `build/blog.cjs`. Новая статья — новый объект в начале списка
- `wrangler.jsonc` — настройки Cloudflare Worker `kuryerkz-guide`


Публикация: `npx wrangler deploy`
