// Проверка статей блога: node test/posts.cjs
const posts = require('../build/posts.cjs'), bad = [], seen = new Set()
const strip = s => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
for (const p of posts) {
  const e = m => bad.push(p.slug + ': ' + m)
  if (seen.has(p.slug)) e('slug повторяется'); seen.add(p.slug)
  if (!/^[a-z0-9-]{5,60}$/.test(p.slug)) e('плохой slug')
  if (!/^\d{4}-\d\d-\d\d$/.test(p.date)) e('плохая дата')
  for (const l of ['ru', 'kk']) {
    const x = p[l]; if (!x) { e('нет языка ' + l); continue }
    for (const k of ['title', 'name', 'd', 'lead']) if (!x[k]) e(l + ': нет ' + k)
    if (x.d && x.d.length > 180) e(l + ': описание длиннее 180 знаков')
    const parts = x.sections || x.steps || [], body = parts.map(s => s.join(' ')).join(' ')
    if (!body.includes('{go}')) e(l + ': нет кнопок {go}')
    if ((body.match(/\{go\}/g) || []).length > 1) e(l + ': кнопки {go} больше одного раза')
    if (/style=|<script|onclick/i.test(body)) e(l + ': встроенные стили или скрипты запрещены')
    if (l === 'kk' && /href="\/(?!kk\/)/.test(body)) e('kk: ссылка ведёт на русскую страницу')
    if (/уральск|\/uralsk/i.test(body)) e(l + ': Уральск убран с сайта')
    if (/гарантированн\S* (доход|заработ)|гарантируем/i.test(body)) e(l + ': нельзя обещать доход')
    for (const h of [...body.matchAll(/href="\/(?:kk\/)?blog\/([^/"]+)\//g)]) if (!posts.some(q => q.slug === h[1])) e(l + ': нет статьи ' + h[1])
    if (p.slug === 'kak-stat-kurerom') continue
    const src = (x.no || []).filter(s => /href="https:\/\//.test(s))
    if (src.length < 3) e(l + ': меньше трёх источников')
    if (!src.some(s => /pro\.yandex\.com|gov\.kz|adilet\.zan\.kz|who\.int|ilo\.org/.test(s))) e(l + ': нет официального источника')
    if (strip(body).length < 2500) e(l + ': статья короче 2500 знаков')
  }
  const n = s => (s.sections || s.steps || []).length
  if (p.ru && p.kk && n(p.ru) !== n(p.kk)) e('в RU и KK разное число разделов')
}
console.log('статей ' + posts.length + ', ошибок ' + bad.length); if (bad.length) { console.log(bad.join('\n')); process.exit(1) }
