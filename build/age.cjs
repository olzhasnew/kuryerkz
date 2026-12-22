// Вопрос о возрасте — всегда последним: помощник обращается к вопросам по номеру (16)
const f = require('fs')
const urls = [...f.readFileSync('courier/sitemap.xml', 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => new URL(m[1]).pathname)
for (const path of urls) {
  const k = path.startsWith('/kk/'), file = 'courier' + path + 'index.html', s = f.readFileSync(file, 'utf8')
  const q = k ? 'Неше жастан курьер болуға болады?' : 'Со скольких лет можно стать курьером?'
  const a = k ? 'Тіркелу үшін 18 жасқа толуыңыз керек. Автокурьерлерге қосымша талаптар болуы мүмкін, оларды сауалнамадан немесе орталықтан нақтылаңыз.'
    : 'Для регистрации вам должно исполниться 18 лет. Для автокурьеров могут действовать дополнительные требования, уточните их в анкете или в центре.'
  const out = s.replace(/(<details id="transport">.*?<\/details>)/s, '$1<details id="age"><summary>' + q + '</summary><p>' + a + '</p></details>')
  if (out === s) throw new Error('Нет блока transport: ' + file)
  f.writeFileSync(file, out)
}
