// Блог: список статей и страницы статей. Тексты в build/posts.cjs. Последний шаг сборки
const f = require('fs'), posts = require('./posts.cjs'), { head, base } = require('./kinds.cjs')
const months = [['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан']]
const tidy = s => s.replace(/(\d)–(\d+) (час|минут|сағат|км)/g, '$1\u2060–\u2060$2\u00a0$3').replace(/(\d) (?=\d{3}\b)/g, '$1\u00a0').replace(/(\d) (?=₸|миллион)/g, '$1\u00a0')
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
  // Три статьи по кругу, чтобы на каждую вели ссылки
  const more = p => { const i = posts.indexOf(p), l = [1, 2, 3].map(j => posts[(i + j) % posts.length]).filter((q, j, z) => q !== p && z.indexOf(q) === j); return '<h2>' + t('Читайте также', 'Тағы оқыңыз') + '</h2><ul>' + l.map(q => '<li><a href="' + blog + q.slug + '/">' + q[lang].title + '</a></li>').join('') + '</ul>' }
  for (const p of posts) {
    const x = p[lang], path = blog + p.slug + '/'
    save(path, '<section class="plain hero-plain"><nav class="crumbs" aria-label="' + t('Путь', 'Жол') + '"><a href="' + root + '">KuryerKZ</a> / <a href="' + blog + '">' + t('Блог', 'Блог') + '</a> / <span>' + x.name + '</span></nav><h1>' + x.title + '</h1><p>' + x.lead + '</p>' + go + note + '</section>' +
      '<article class="post"><p class="when">' + day(p) + '</p>' + (x.steps ? '<ol class="way">' + x.steps.map(([h, b]) => '<li><div><h2>' + h + '</h2>' + b.replace('{go}', () => go) + '</div></li>').join('') + '</ol>' : '') +
      (x.sections || []).map(([h, b]) => '<section><h2>' + h + '</h2>' + b.replace('{go}', () => go) + '</section>').join('') + (x.no ? '<h2>' + x.noh + '</h2><ul>' + x.no.map(i => '<li>' + i + '</li>').join('') + '</ul>' : '') + more(p) + '</article>' + kinds + end,
      { title: x.title, d: x.d, name: x.name, blog, post: p })
  }
}
// Ссылки на статьи с главной: после шагов «Как начать» и после таблицы дохода
const links = [[/<section class="start">.*?<\/ol>/s, 'kak-stat-kurerom', 'Подробная инструкция: восемь шагов до первой доставки', 'Толық нұсқаулық: алғашқы жеткізуге дейінгі сегіз қадам'],
  [/<section class="income".*?(?=<\/section>)/s, 'zarabotok-kurera-million', 'Правда ли, что курьеры зарабатывают больше миллиона тенге?', 'Курьерлер миллион теңгеден көп табатыны рас па?']]
for (const k of [0, 1]) {
  const file = 'courier/' + (k ? 'kk/' : '') + 'index.html'
  let s = f.readFileSync(file, 'utf8')
  for (const [re, slug, ru, kk] of links) {
    if (!re.test(s) || !posts.some(p => p.slug === slug)) throw new Error('Нет места для ссылки: ' + slug + ' ' + file)
    s = s.replace(re, m => m + '<p class="read"><a href="' + (k ? '/kk/' : '/') + 'blog/' + slug + '/">' + (k ? kk : ru) + '</a></p>')
  }
  f.writeFileSync(file, s)
}
