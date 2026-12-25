// Страницы по способу доставки, описания и карта сайта. Основа — готовая главная страница.
const f = require('fs'), jobs = require('../jobs.json'), income = require('../income.json')
const way = { 'peshiy-kurer': 0, 'kurer-na-mopede': 2, avtokurer: 3 }, money = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0')
const rows = f.readFileSync('courier.cjs', 'utf8').split('const rows=`')[1].split('`')[0].split('\n').map(x => x.split('|'))
const base = 'https://kuryerkz.com', icon = n => '<i class="ic ic-' + n + '" aria-hidden="true"></i>'
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
const has = { 'peshiy-kurer': ['Пешком', 'Курьер'], 'kurer-na-mopede': ['Мопед', 'Курьер'], avtokurer: ['Курьер'] }
const text = {
  'peshiy-kurer': [{
    h: 'Работа пешим курьером', title: 'Пеший курьер: вакансии в 13 городах Казахстана',
    d: 'Вакансии пешего курьера в 13 городах Казахстана. Транспорт не нужен, можно и на велосипеде. С 18 лет, слоты выбираете сами.',
    lead: 'Транспорт не нужен: в объявлениях разрешают ходить пешком, ездить на велосипеде или на общественном транспорте. Доступные слоты покажет приложение.',
    list: 'Где ищут пеших курьеров', h2: 'Как подготовиться к первой смене',
    steps: ['Выберите район, который знаете. Дворы и входы вы найдёте быстрее, чем по карте.', 'Проверьте расстояние от точки выдачи до клиента: пешком важен каждый лишний километр.', 'Зарядите телефон и возьмите внешний аккумулятор. Карта и приложение быстро расходуют заряд.', 'Оденьтесь по погоде и выберите удобную обувь.'],
    qa: [['Нужны ли водительские права?', 'Для пешей доставки права не нужны. Понадобятся документ, удостоверяющий личность, и смартфон с интернетом.'], ['Можно ли пешему курьеру взять велосипед?', 'Да, в объявлениях для пеших курьеров велосипед разрешён. Если берёте его в аренду, вычтите её стоимость из дохода.'], ['На сколько часов можно выходить?', 'В объявлениях для пеших курьеров указаны смены от 2–3 часов. Доступные слоты в вашем районе покажет приложение.']]
  }, {
    h: 'Жаяу курьер болып жұмыс істеу', title: 'Жаяу курьер: Қазақстанның 13 қаласындағы бос орындар',
    d: 'Қазақстанның 13 қаласындағы жаяу курьерге арналған бос орындар. Көлік қажет емес, велосипедпен де болады. 18 жастан бастап.',
    lead: 'Көлік қажет емес: хабарландыруларда жаяу жүруге, велосипед немесе қоғамдық көлік пайдалануға рұқсат етілген. Бос слоттарды қосымшадан көресіз.',
    list: 'Жаяу курьер керек қалалар', h2: 'Алғашқы ауысымға қалай дайындалу керек',
    steps: ['Өзіңіз жақсы білетін ауданды таңдаңыз. Аулалар мен кіреберістерді тезірек табасыз.', 'Тапсырысты алатын жерден клиентке дейінгі қашықтықты тексеріңіз.', 'Телефонды қуаттап, сыртқы аккумулятор алыңыз. Карта мен қосымша қуатты тез тауысады.', 'Ауа райына сай киініп, ыңғайлы аяқкиім таңдаңыз.'],
    qa: [['Жүргізуші куәлігі қажет пе?', 'Жаяу жеткізу үшін қажет емес. Жеке басты куәландыратын құжат пен интернеті бар смартфон керек.'], ['Жаяу курьер велосипед пайдалана ала ма?', 'Иә, жаяу курьерлерге арналған хабарландыруларда велосипедке рұқсат берілген. Жалға алсаңыз, оның құнын табыстан шегеріңіз.'], ['Қанша сағатқа шығуға болады?', 'Жаяу курьерлерге арналған хабарландыруларда 2–3 сағаттық ауысымдар көрсетілген. Бос слоттарды қосымшадан көресіз.']]
  }],
  'kurer-na-mopede': [{
    h: 'Работа курьером на мопеде', title: 'Курьер на мопеде: вакансии в городах Казахстана',
    d: 'Вакансии курьера на мопеде, скутере, электробайке и мотоцикле в городах Казахстана. Свой или арендованный транспорт, с 18 лет.',
    lead: 'Подойдёт мопед, скутер, электровелосипед или мотоцикл, свой или арендованный. Главное, чтобы он был исправен.',
    list: 'Где ищут курьеров на мопеде', h2: 'Что проверить до регистрации',
    steps: ['Проверьте документы. Мопед или электробайк мощнее 250 Вт и быстрее 25 км/ч нужно поставить на учёт: понадобятся номер, техпаспорт, страховой полис и водительские права.', 'Проверьте тормоза, свет и шины.', 'Если берёте транспорт в аренду, посчитайте её стоимость за смену и вычтите из дохода.', 'Для электробайка заранее найдите место, где будете заряжать батарею.'],
    qa: [['Нужны ли права на мопед?', 'Да, если мопед или электробайк мощнее 250 Вт и едет быстрее 25 км/ч. Нужна категория A1; по разъяснению полиции, подходит и категория B. За езду без номера в 2026 году штраф 43 250 ₸.'], ['Можно ли работать на арендованном мопеде?', 'Да, в объявлениях разрешён и свой, и арендованный транспорт в рабочем состоянии.'], ['Подойдёт ли электровелосипед?', 'Да, электровелосипед указан в тех же объявлениях вместе с мопедом и скутером.']]
  }, {
    h: 'Мопедпен курьер болып жұмыс істеу', title: 'Мопедпен курьер: Қазақстан қалаларындағы бос орындар',
    d: 'Мопед, скутер, электробайк және мотоциклмен жеткізетін курьерге арналған бос орындар. Өз көлігіңіз немесе жалға алынған, 18 жастан.',
    lead: 'Мопед, скутер, электровелосипед немесе мотоцикл жарайды. Өзіңіздікі де, жалға алынғаны да болады, бастысы жарамды болуы керек.',
    list: 'Мопедпен курьер керек қалалар', h2: 'Тіркелмес бұрын нені тексеру керек',
    steps: ['Құжаттарды тексеріңіз. Қуаты 250 Вт-тан, жылдамдығы 25 км/сағ-тан жоғары мопед пен электробайкты есепке қою керек: нөмір, техпаспорт, сақтандыру полисі және жүргізуші куәлігі қажет.', 'Тежегішті, шамды және дөңгелектерді тексеріңіз.', 'Жалға алсаңыз, бір ауысымдағы құнын есептеп, табыстан шегеріңіз.', 'Электробайктың батареясын қуаттайтын жерді алдын ала табыңыз.'],
    qa: [['Мопедке куәлік керек пе?', 'Иә, егер мопедтің не электробайктың қуаты 250 Вт-тан, жылдамдығы 25 км/сағ-тан жоғары болса. A1 санаты керек; полицияның түсіндіруінше, B санаты да жарайды. 2026 жылы нөмірсіз жүргенге айыппұл 43 250 ₸.'], ['Жалға алынған мопедпен жұмыс істеуге бола ма?', 'Иә, хабарландыруларда өз көлігіңізге де, жалға алынған жарамды көлікке де рұқсат берілген.'], ['Электровелосипед жарай ма?', 'Иә, электровелосипед мопед және скутермен бірге көрсетілген.']]
  }],
  avtokurer: [{
    h: 'Работа автокурьером', title: 'Автокурьер на личном авто: вакансии в Казахстане',
    d: 'Вакансии автокурьера на личном авто в городах Казахстана. Посчитайте расход бензина на смену и сравните объявления по городам.',
    lead: 'Развозите заказы на своей машине: слоты от 2–3 часов, выплаты каждую неделю. Расходы на бензин посчитайте заранее.',
    list: 'Где в объявлении указан личный автомобиль', h2: 'Что учесть автокурьеру',
    steps: ['Подготовьте водительское удостоверение и документы на машину.', 'Считайте весь пробег: дорогу до первой точки, поездки между заказами и путь домой.', 'Добавьте парковку, мойку и обслуживание. В калькулятор топлива они не входят.', 'Сверяйте место остановки заранее: у ресторана и у подъезда не всегда можно встать.'],
    qa: [['С какого возраста берут автокурьеров?', 'Регистрация с 18 лет. Для автокурьеров могут действовать дополнительные требования, уточните их в анкете.'], ['Как посчитать расходы на бензин?', 'Умножьте пробег на расход на 100 км, разделите на 100 и умножьте на цену литра. Калькулятор на этой странице делает это сам.'], ['Что делать, если моего города нет в списке?', 'Откройте страницу своего города. Там могут быть вакансии на hh.kz, где транспорт не указан: спросите о машине в отклике.']]
  }, {
    h: 'Автокурьер болып жұмыс істеу', title: 'Жеке көлікпен автокурьер: Қазақстандағы бос орындар',
    d: 'Қазақстан қалаларында жеке көлігі бар автокурьерге арналған бос орындар. Жанармай шығынын есептеп, хабарландыруларды салыстырыңыз.',
    lead: 'Тапсырыстарды өз көлігіңізбен жеткізіңіз: слоттар 2–3 сағаттан, төлем апта сайын. Жанармай шығынын алдын ала есептеңіз.',
    list: 'Жеке көлік көрсетілген хабарландырулар', h2: 'Автокурьер нені ескеруі керек',
    steps: ['Жүргізуші куәлігі мен көлік құжаттарын дайындаңыз.', 'Бүкіл жолды есептеңіз: алғашқы нүктеге дейін, тапсырыстар арасында және үйге қайту.', 'Тұрақ, жуу және күтім шығынын қосыңыз. Олар жанармай есебіне кірмейді.', 'Тоқтайтын жерді алдын ала қараңыз: мейрамхана мен кіреберіс жанында әрдайым орын бола бермейді.'],
    qa: [['Автокурьерді неше жастан алады?', 'Тіркелу 18 жастан бастап. Автокурьерлерге қосымша талаптар болуы мүмкін, сауалнамадан нақтылаңыз.'], ['Жанармай шығынын қалай есептеймін?', 'Жолды 100 км-ге кететін шығынға көбейтіп, 100-ге бөліңіз, содан кейін литр бағасына көбейтіңіз. Осы беттегі калькулятор мұны өзі есептейді.'], ['Менің қалам тізімде болмаса ше?', 'Қалаңыздың бетін ашыңыз. hh.kz сайтындағы бос орында көлік түрі көрсетілмеуі мүмкін, оны сұраңыз.']]
  }]
}
const org = { '@type': 'Organization', '@id': base + '/#org', name: 'KuryerKZ', url: base + '/', logo: base + '/icon-192.png' }
const crumb = (k, name, url, blog) => ({ '@type': 'BreadcrumbList', itemListElement: [['KuryerKZ', base + (k ? '/kk/' : '/')], ...(blog ? [['Блог', base + blog]] : []), [name, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) })
function head(s, k, o) {
  const url = base + o.path, ru = base + o.path.replace(/^\/kk\//, '/'), kk = base + '/kk/' + o.path.replace(/^\/(kk\/)?/, '')
  const graph = [{ '@type': 'WebPage', '@id': url, url, name: o.title, description: o.d, inLanguage: k ? 'kk-KZ' : 'ru-KZ', isPartOf: { '@id': base + '/#site' }, publisher: { '@id': base + '/#org' } }, org]
  if (o.name) graph.push(crumb(k, o.name, url, o.blog)); else graph.push({ '@type': 'WebSite', '@id': base + '/#site', name: 'KuryerKZ', url: base + '/', inLanguage: ['ru-KZ', 'kk-KZ'], publisher: { '@id': base + '/#org' } })
  if (o.post) graph.push({ '@type': 'BlogPosting', headline: o.title, description: o.d, datePublished: o.post.date, dateModified: o.post.updated || o.post.date, inLanguage: k ? 'kk-KZ' : 'ru-KZ', image: base + '/ride.jpg', mainEntityOfPage: { '@id': url }, author: { '@id': base + '/#org' }, publisher: { '@id': base + '/#org' } })
  const tags = '<title>' + esc(o.title) + ' | KuryerKZ</title><meta name="description" content="' + esc(o.d) + '"><link rel="canonical" href="' + url + '"><link rel="alternate" hreflang="ru-KZ" href="' + ru + '"><link rel="alternate" hreflang="kk-KZ" href="' + kk + '"><link rel="alternate" hreflang="x-default" href="' + ru + '">' +
    '<meta property="og:site_name" content="KuryerKZ"><meta property="og:type" content="' + (o.post ? 'article' : 'website') + '"><meta property="og:locale" content="' + (k ? 'kk_KZ' : 'ru_KZ') + '"><meta property="og:title" content="' + esc(o.title) + '"><meta property="og:description" content="' + esc(o.d) + '"><meta property="og:url" content="' + url + '"><meta property="og:image" content="' + base + '/ride.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="800"><meta name="twitter:card" content="summary_large_image">' +
    '<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/mark.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">'
  return s.replace(/<title>.*?<\/title>|<meta name="description"[^>]*>|<link rel="(canonical|alternate|icon)"[^>]*>|<meta property="og:[^>]*>|<script type="application\/ld\+json">.*?<\/script>/gs, '')
    .replace(/(<meta name="viewport"[^>]*>)/, (m) => m + tags + '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c') + '</script>')
}
const urls = []
for (const k of [0, 1]) {
  const t = (a, b) => k ? b : a, root = k ? '/kk/' : '/', homeFile = 'courier' + root + 'index.html', home = f.readFileSync(homeFile, 'utf8')
  const go = home.match(/<div class="acts">.*?<\/div>/s)[0], note = home.match(/<small>.*?<\/small>/s)[0]
  const rowsHtml = Object.fromEntries([...home.matchAll(/<div class="row" data-city="([^"]+)">.*?<\/span><\/div>/gs)].map(m => [m[1], m[0]]))
  for (const [slug, both] of Object.entries(text)) {
    const x = both[k], path = root + slug + '/', name = x.title.split(':')[0]
    const cities = rows.filter(c => jobs.some(j => j[0] === c[1] && has[slug].includes(j[2])))
    // В строке города оставляем только объявления, где этот способ назван прямо
    const list = cities.map(c => { const own = jobs.filter(j => j[0] === c[1]), html = rowsHtml[c[0]], links = [...html.matchAll(/<a rel="sponsored noopener".*?<\/a>/gs)].map(m => m[0]); const n = income.hour[c[1]][way[slug]]; return html.replace('</b>', (n ? '<small>≈ ' + money(Math.round(n / 100) * 100) + t(' ₸ в час', ' ₸ сағатына') + '</small>' : '') + '</b>').replace(/<span class="links">.*$/s, '<span class="links">' + links.filter((_, i) => has[slug].includes(own[i][2])).join('') + '</span></div>') }).join('')
    const cost = slug === 'avtokurer' ? home.match(/<section id="cost">.*?<\/section>/s)[0] : ''
    const main = '<main><section class="plain hero-plain"><nav class="crumbs" aria-label="' + t('Путь', 'Жол') + '"><a href="' + root + '">KuryerKZ</a> / <span>' + name + '</span></nav><h1>' + x.h + '</h1><p>' + x.lead + '</p>' + go + note + '</section>' + cost.replace('<section id="cost">', '<section id="cost" class="after">') +
      '<section id="jobs"><h2>' + x.list + '</h2>' + home.match(/<section class="income".*?<\/h2>(<p>.*?<\/p>)/s)[1] + '<div class="joblist">' + list + '</div></section>' +
      home.match(/<section class="perks">.*?<\/section>/s)[0] + home.match(/<section class="start">.*?<\/section>/s)[0] + '<section><h2>' + x.h2 + '</h2><ul class="steps">' + x.steps.map(s => '<li>' + s + '</li>').join('') + '</ul></section>' +
      '<section id="faq"><div><h2>' + t('Вопросы', 'Сұрақтар') + '</h2><p><a href="' + root + '#faq">' + t('Все вопросы: документы, выплаты, страховка', 'Барлық сұрақтар: құжаттар, төлемдер, сақтандыру') + '</a></p></div><div class="list">' + x.qa.map(([q, a]) => '<details><summary>' + q + icon('chevron') + '</summary><p>' + a + '</p></details>').join('') + '</div></section>' +
      home.match(/<section class="kinds">.*?<\/section>/s)[0].replace(new RegExp('<a href="' + path + '">.*?</a>', 's'), '') + home.match(/<section class="end">.*?<\/section>/s)[0] + '</main>'
    let s = home.replace(/<main>.*<\/main>/s, () => main).replace(/href="#(video|cost)"/g, (m, id) => id === 'cost' && cost ? m : 'href="' + root + '#' + id + '"')
      .replace(/(<a class="lang" href=")[^"]*/, '$1' + (k ? '/' : '/kk/') + slug + '/').replace(/<meta name="(google-site|yandex)-verification"[^>]*>/g, '')
    f.mkdirSync('courier' + path, { recursive: true })
    f.writeFileSync('courier' + path + 'index.html', head(s, k, { path, title: x.title, d: x.d, name }))
  }
  for (const c of [null, ...rows]) {
    const path = root + (c ? c[0] + '/' : ''), file = 'courier' + path + 'index.html', n = c ? jobs.filter(j => j[0] === c[1]).length : jobs.length
    const loc = c ? t('в ' + c[2], c[4]) : t('в Казахстане', 'Қазақстанда'), ads = n === 1 ? '1 вакансия' : n < 5 ? n + ' вакансии' : n + ' вакансий'
    const own = c ? jobs.filter(j => j[0] === c[1]).map(j => j[2]) : [], any = own.includes('Курьер')
    const ways = c ? any ? t('пешком, на велосипеде, мопеде или авто', 'жаяу, велосипед, мопед немесе көлікпен') : own.includes('Мопед') ? t('пешком, на велосипеде или мопеде', 'жаяу, велосипед немесе мопедпен') : t('пешком или на велосипеде', 'жаяу немесе велосипедпен') : ''
    const title = t('Работа курьером ' + loc + ' — ' + ads + ' Яндекс Еды', loc + ' курьер жұмысы — Яндекс Еда, ' + n + ' бос орын')
    const d = c ? t('Работа курьером ' + loc + ': ' + ads + ' на ' + (n > 1 && jobs.some(j => j[0] === c[1] && j[1] === 'hh.kz') ? 'Kaspi и hh.kz' : 'Kaspi') + ', доставка ' + ways + '. Советы по маршрутам и анкета Яндекса. С 18 лет.', loc + ' курьерге ' + n + ' бос орын: ' + ways + ' жеткізу. Бағыт бойынша кеңестер және Яндекс сауалнамасы. 18 жастан.')
      : t('29 вакансий курьера Яндекс Еды в 13 городах Казахстана: пешком, на велосипеде, мопеде или авто. Выберите город и заполните анкету. С 18 лет.'.replace('29', n), 'Қазақстанның 13 қаласында Яндекс Еда курьеріне ' + n + ' бос орын: жаяу, велосипед, мопед немесе көлікпен. Қалаңызды таңдаңыз. 18 жастан.')
    f.writeFileSync(file, head(f.readFileSync(file, 'utf8'), k, { path, title, d, name: c && c[k ? 3 : 1] }))
  }
}
const all = ['', ...rows.map(c => c[0] + '/'), ...Object.keys(text).map(s => s + '/'), 'blog/', ...require('./posts.cjs').map(p => 'blog/' + p.slug + '/')], day = require('../lastmod.json')
f.writeFileSync('courier/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + ['/', '/kk/'].flatMap(r => all.map(p => '<url><loc>' + base + r + p + '</loc><lastmod>' + day + '</lastmod><xhtml:link rel="alternate" hreflang="ru-KZ" href="' + base + '/' + p + '"/><xhtml:link rel="alternate" hreflang="kk-KZ" href="' + base + '/kk/' + p + '"/></url>')).join('\n') + '\n</urlset>\n')
f.writeFileSync('courier/404.html', '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Страница не найдена | KuryerKZ</title><link rel="stylesheet" href="/site.css"></head><body><main><section class="plain"><h1>Такой страницы нет</h1><p>Возможно, адрес изменился. Выберите город на главной.<br><span lang="kk">Мұндай бет жоқ. Қаланы басты беттен таңдаңыз.</span></p><a class="go" href="/">На главную</a> <a class="go" href="/kk/" lang="kk">Басты бет</a></section></main></body></html>')
module.exports = { head, base }
