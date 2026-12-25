// Блог: список статей и страницы статей. Тексты в build/posts.cjs. Последний шаг сборки
const f = require('fs'), posts = require('./posts.cjs'), { head, base } = require('./kinds.cjs')
const months = [['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан']]
const tidy = s => s.replace(/(\d)–(\d+) (час|минут|сағат|км)/g, '$1\u2060–\u2060$2\u00a0$3')
for (const k of [0, 1]) {
  const t = (a, b) => k ? b : a, root = t('/', '/kk/'), blog = root + 'blog/', lang = t('ru', 'kk'), home = f.readFileSync('courier' + root + 'index.html', 'utf8')
  const go = home.match(/<div class="acts">.*?<\/div>/s)[0], note = home.match(/<small>.*?<\/small>/s)[0], end = home.match(/<section class="end">.*?<\/section>/s)[0], kinds = home.match(/<section class="kinds">.*?<\/section>/s)[0]
  const day = p => { const [y, m, d] = p.date.split('-'); return '<time datetime="' + p.date + '">' + t(+d + ' ' + months[0][m - 1] + ' ' + y, y + ' жылғы ' + +d + ' ' + months[1][m - 1]) + '</time>' }
  const save = (path, main, o) => {
    const s = home.replace(/<main>.*<\/main>/s, () => '<main>' + tidy(main) + '</main>').replace(/<header>.*?<\/header>/s, h => h.replace(/href="#/g, 'href="' + root + '#').replace(/(<a class="lang" href=")[^"]*/, '$1' + t('/kk', '') + path.replace(/^\/kk/, '')))
      .replace(/<meta name="(google-site|yandex)-verification"[^>]*>/g, '')
    f.mkdirSync('courier' + path, { recursive: true })
    f.writeFileSync('courier' + path + 'index.html', head(s, k, { path, ...o }))
  }
  save(blog, '<section class="plain hero-plain"><nav class="crumbs" aria-label="' + t('Путь', 'Жол') + '"><a href="' + root + '">KuryerKZ</a> / <span>' + t('Блог', 'Блог') + '</span></nav><h1>' + t('Блог курьера', 'Курьер блогы') + '</h1><p>' + t('Как начать доставлять, что подготовить и как считать доход.', 'Жеткізуді қалай бастау, нені дайындау және табысты қалай есептеу керек.') + '</p>' + go + note + '</section>' +
    '<section class="posts">' + posts.map(p => '<article><h2><a href="' + blog + p.slug + '/">' + p[lang].title + '</a></h2><p>' + p[lang].d + '</p><p class="when">' + day(p) + '</p></article>').join('') + '</section>' + kinds + end,
    { title: t('Блог курьера: как начать работать в доставке', 'Курьер блогы: жеткізу жұмысын қалай бастауға болады'), d: t('Статьи для тех, кто хочет стать курьером в Казахстане: шаги до первой доставки, документы, транспорт, доход и расходы.', 'Қазақстанда курьер болғысы келетіндерге арналған мақалалар: алғашқы жеткізуге дейінгі қадамдар, құжаттар, көлік, табыс пен шығын.'), name: t('Блог', 'Блог') })
  for (const p of posts) {
    const x = p[lang], path = blog + p.slug + '/'
    save(path, '<section class="plain hero-plain"><nav class="crumbs" aria-label="' + t('Путь', 'Жол') + '"><a href="' + root + '">KuryerKZ</a> / <a href="' + blog + '">' + t('Блог', 'Блог') + '</a> / <span>' + x.name + '</span></nav><h1>' + x.title + '</h1><p>' + x.lead + '</p>' + go + note + '</section>' +
      '<article class="post"><p class="when">' + day(p) + '</p><ol class="way">' + x.steps.map(([h, b]) => '<li><div><h2>' + h + '</h2>' + b.replace('{go}', () => go) + '</div></li>').join('') + '</ol><h2>' + x.noh + '</h2><ul>' + x.no.map(i => '<li>' + i + '</li>').join('') + '</ul></article>' + kinds + end,
      { title: x.title, d: x.d, name: x.name, blog, post: p })
  }
}
// Ссылка на статью после шагов «Как начать» на главной
for (const k of [0, 1]) {
  const file = 'courier/' + (k ? 'kk/' : '') + 'index.html', p = posts.find(p => p.slug === 'kak-stat-kurerom'), s = f.readFileSync(file, 'utf8')
  const out = s.replace(/(<section class="start">.*?<\/ol>)/s, (m) => m + '<p><a href="' + (k ? '/kk/' : '/') + 'blog/' + p.slug + '/">' + (k ? 'Толық нұсқаулық: алғашқы жеткізуге дейінгі сегіз қадам' : 'Подробная инструкция: восемь шагов до первой доставки') + '</a></p>')
  if (out === s) throw new Error('Нет блока start: ' + file)
  f.writeFileSync(file, out)
}
