// Ссылки на страницы городов в списке вакансий; метатеги проверки — только на главной
const f = require('fs')
const rows = f.readFileSync('courier.cjs', 'utf8').split('const rows=`')[1].split('`')[0].split('\n').map(x => x.split('|'))
for (const k of [0, 1]) for (const row of [null, ...rows]) {
  const root = k ? '/kk/' : '/', file = 'courier' + root + (row ? row[0] + '/' : '') + 'index.html'
  let s = f.readFileSync(file, 'utf8')
  for (const c of rows) if (c !== row) s = s.replace('<div><b>' + c[k ? 3 : 1] + '</b>', '<div><b><a class="town" href="' + root + c[0] + '/">' + c[k ? 3 : 1] + '</a></b>')
  if (k || row) s = s.replace(/<meta name="(google-site|yandex)-verification"[^>]*>/g, '')
  f.writeFileSync(file, s)
}
