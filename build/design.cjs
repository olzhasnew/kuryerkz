// Оформление страниц. Последний шаг: собирает готовые блоки предыдущих шагов в новую вёрстку.
const f = require('fs'), jobs = require('../jobs.json'), area = require('../area.json')
const rows = f.readFileSync('courier.cjs', 'utf8').split('const rows=`')[1].split('`')[0].split('\n').map(x => x.split('|'))
const icon = n => '<i class="ic ic-' + n + '" aria-hidden="true"></i>'
const modes = [['foot', 'footprints', 'Пешком', 'Жаяу'], ['bike', 'bike', 'Велосипед', 'Велосипед'], ['moped', 'motorbike', 'Мопед', 'Мопед'], ['car', 'car', 'Авто', 'Автокөлік']]
const types = {
  'Пешком': ['foot bike', 'пешком или на велосипеде', 'жаяу немесе велосипедпен'], 'Мопед': ['moped', 'на мопеде или электробайке', 'мопедпен немесе электробайкпен'],
  'Курьер': ['foot bike moped car', 'любой транспорт', 'кез келген көлік'], 'Яндекс Еда': ['any', 'условия в объявлении', 'шарттары хабарландыруда']
}
// Страницы по способу доставки собирает build/kinds.cjs
const kinds = [['peshiy-kurer', 'Пеший курьер', 'Жаяу курьер', 'footprints'], ['kurer-na-mopede', 'Курьер на мопеде', 'Мопедпен курьер', 'motorbike'], ['avtokurer', 'Автокурьер', 'Автокурьер', 'car']]
const kindsBlock = (k, root) => '<section class="kinds"><h2>' + (k ? 'Жеткізу тәсілі бойынша жұмыс' : 'Работа по способу доставки') + '</h2><div class="links">' + kinds.map(x => '<a href="' + root + x[0] + '/">' + icon(x[3]) + '<strong>' + x[k ? 2 : 1] + '</strong></a>').join('') + '</div></section>'
for (const k of [0, 1]) for (const city of [null, ...rows]) {
  const t = (a, b) => k ? b : a, root = k ? '/kk/' : '/', file = 'courier' + root + (city ? city[0] + '/' : '') + 'index.html'
  let s = f.readFileSync(file, 'utf8')
  const need = (re, name) => { const m = s.match(re); if (!m) throw new Error(name + ': ' + file); return m }
  const block = id => need(new RegExp('<section id="' + id + '">.*?</section>', 's'), id)[0]
  const clean = x => x.replace(/\s*<span aria-hidden="true">↗<\/span>/g, icon('arrow')).replace(/\s*↗(?=<\/a>)/g, icon('arrow')).replace(' ↓ PDF</a>', ' (PDF)' + icon('download') + '</a>')
  const name = c => c[k ? 3 : 1], loc = city ? (k ? city[4] : 'в ' + city[2]) : t('в Казахстане', 'Қазақстанда')

  const hero = need(/<section class="hero">.*?<\/section>/s, 'hero')[0]
  const h1 = hero.match(/<h1>(.*?)<\/h1>/s)[1].replace(/<\/?em>/g, ''), go = clean(hero.match(/<a class="go .*?<\/a>/s)[0]), note = hero.match(/<small>.*?<\/small>/s)[0], img = hero.match(/<img[^>]*>/)[0]

  const row = c => '<div class="row" data-city="' + c[0] + '"><b>' + (c === city ? name(c) : '<a class="town" href="' + root + c[0] + '/">' + name(c) + '</a>') + '</b><span class="links">' +
    jobs.filter(j => j[0] === c[1]).map(([, site, type, url]) => '<a rel="sponsored noopener" data-modes="' + types[type][0] + '" href="' + url + '"><strong>' + t(site, site.replace('Работа', 'Жұмыс')) + '</strong> <span>' + types[type][k ? 2 : 1] + '</span>' + icon('arrow') + '</a>').join('') + '</span></div>'

  const intro = block('jobs').match(/<p>.*?<\/p>/s)[0]
  const picker = '<form class="picker"' + (city ? ' id="jobs"' : '') + '><h2>' + (city ? t('Вакансии курьеров ' + loc, loc + ' курьерлерге арналған бос жұмыс орындары') : t('Найдите вакансию в своём городе', 'Өз қалаңыздағы бос орынды табыңыз')) + '</h2>' +
    '<label class="city">' + t('Город', 'Қала') + '<select name="city"><option value="">' + t('Выберите город', 'Қаланы таңдаңыз') + '</option>' + rows.map(c => '<option value="' + c[0] + '"' + (c === city ? ' selected' : '') + '>' + name(c) + '</option>').join('') + '</select></label>' +
    '<fieldset><legend>' + t('Как будете доставлять', 'Қалай жеткізесіз') + '</legend><div class="modes">' + modes.map(([v, i, ru, kk]) => '<label><input type="radio" name="mode" value="' + v + '"><span>' + icon(i) + t(ru, kk) + '</span></label>').join('') + '</div></fieldset>' +
    '<div class="found" aria-live="polite">' + (city ? row(city).match(/<span class="links">.*<\/span>/s)[0] : '<p>' + t('Покажем объявления на Kaspi Работа и hh.kz.', 'Kaspi Жұмыс пен hh.kz хабарландыруларын көрсетеміз.') + '</p>') + '</div>' + (city ? intro.replace('<p>', '<p class="who">') : '') + '</form>'

  const others = rows.filter(c => c !== city)
  // На странице города его вакансии уже в подборе, строка нужна только скриптам
  const list = city
    ? '<section class="joblist"><details class="others"><summary>' + t('Вакансии в других городах', 'Басқа қалалардағы бос орындар') + icon('chevron') + '</summary>' + row(city).replace('class="row"', 'class="row" hidden') + others.map(row).join('') + '</details></section>'
    : '<section id="jobs"><h2>' + t('Вакансии курьеров ' + loc, loc + ' курьерлерге арналған бос жұмыс орындары') + '</h2>' + intro + '<div class="joblist">' + rows.map(row).join('') + '</div></section>'

  let local = '', own = ''
  if (city) {
    const has = m => jobs.filter(j => j[0] === city[1] && types[j[2]][0].split(' ').includes(m))
    const ads = jobs.filter(j => j[0] === city[1]), towns = area[city[1]], auto = has('car').length, foot = has('foot').length, hh = ads.some(j => j[1] === 'hh.kz')
    const kin = city[4], qa = (q, a) => '<details><summary>' + q + icon('chevron') + '</summary><p>' + a + '</p></details>'
    const km = towns.map(p => p[k ? 1 : 0] + ' — ' + p[2] + ' км').join(', '), far = Math.max(...towns.map(p => p[2])), farTown = towns.find(p => p[2] === far)[k ? 1 : 0]
    local = '<section class="local"><div><h2>' + t('Первый маршрут ' + loc, kin + ' алғашқы бағыт') + '</h2><p>' + city[k ? 6 : 5] + '</p>' + clean(need(/<section class="local">.*?(<a .*?<\/a>)<\/section>/s, 'map')[1]) + '</div>' +
      '<div><h2>' + t('Если едете из пригорода', 'Маңайдағы елді мекеннен келсеңіз') + '</h2><p>' + t('Расстояние по прямой: ', 'Түзу сызықпен қашықтық: ') + km + '. ' + t('По дороге получится больше. Заложите время на обратный путь после последнего заказа.', 'Жолмен жүргенде қашықтық ұзағырақ болады. Соңғы тапсырыстан кейін қайтатын уақытты ескеріңіз.') + '</p><small><a href="https://www.geonames.org/">GeoNames</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>)</small></div></section>'
    own = '<section id="faq"><div><h2>' + t('Вопросы о работе ' + loc, kin + ' жұмыс туралы сұрақтар') + '</h2><p><a href="' + root + '#faq">' + t('Все вопросы: документы, выплаты, страховка', 'Барлық сұрақтар: құжаттар, төлемдер, сақтандыру') + '</a></p></div><div class="list">' +
      qa(t('Сколько вакансий курьера ' + loc + '?', kin + ' курьерге неше бос орын бар?'), t('Здесь ' + (ads.length === 1 ? 'одно объявление' : ads.length + ' объявления') + ': ' + ads.map(j => j[1] + ' (' + types[j[2]][1] + ')').join(', ') + '.', 'Мұнда ' + ads.length + ' хабарландыру бар: ' + ads.map(j => j[1].replace('Работа', 'Жұмыс') + ' (' + types[j[2]][2] + ')').join(', ') + '.')) +
      qa(t('Можно ли работать ' + loc + ' без машины?', kin + ' көліксіз жұмыс істеуге бола ма?'), t(foot ? 'Да. Объявление на Kaspi Работа допускает доставку пешком и на велосипеде' + (auto ? ', а также на мопеде и на машине' : has('moped').length ? ', а для мопеда и электробайка есть отдельное' : '') + '.' : 'Уточните способ доставки в объявлении.', 'Иә. Kaspi Жұмыс хабарландыруы бойынша жаяу және велосипедпен' + (auto ? ', сондай-ақ мопедпен және көлікпен' : '') + ' жеткізуге болады.' + (!auto && has('moped').length ? ' Мопед пен электробайкке бөлек хабарландыру бар.' : ''))) +
      qa(t('Есть ли ' + loc + ' работа для автокурьера?', kin + ' автокурьерге жұмыс бар ма?'), auto ? t('Да, личный автомобиль указан среди способов доставки в объявлении на Kaspi Работа. ', 'Иә, Kaspi Жұмыс хабарландыруында жеке көлік көрсетілген. ') + '<a href="' + root + 'avtokurer/">' + t('Расходы и вакансии автокурьера', 'Автокурьердің шығыны мен бос орындары') + '</a>' : t('Отдельного объявления для машины здесь сейчас нет. ' + (hh ? 'В вакансии на hh.kz транспорт не указан, спросите о нём в отклике. ' : ''), 'Қазір мұнда көлікке арналған бөлек хабарландыру жоқ. ' + (hh ? 'hh.kz сайтындағы бос орында көлік түрі көрсетілмеген, оны сұраңыз. ' : '')) + '<a href="' + root + 'avtokurer/">' + t('Города с вакансиями автокурьера', 'Автокурьер керек қалалар') + '</a>') +
      qa(t('Удобно ли ездить на работу: ' + farTown + ' — ' + city[1] + '?', farTown + ' — ' + city[3] + ': жұмысқа қатынау ыңғайлы ма?'), t('Туда и обратно выйдет больше ' + 2 * far + ' км, если считать даже по прямой. Сравните эти расходы с доходом за смену, прежде чем выбирать короткий слот.', 'Түзу сызықпен есептегеннің өзінде барып-қайту ' + 2 * far + ' км-ден асады. Қысқа слот таңдамас бұрын жол шығынын ауысымдағы табыспен салыстырыңыз.')) +
      '</div></section>'
  }
  const faq = city ? own : clean(block('faq')).replace('<section id="faq">', '<section id="faq"><div>').replace('</h2>', '</h2><p>' + t('Не нашли ответ? Спросите помощника в углу экрана.', 'Жауап таппадыңыз ба? Экран бұрышындағы көмекшіден сұраңыз.') + '</p></div><div class="list">').replace('</section>', '</div></section>').replace(/<\/summary>/g, icon('chevron') + '</summary>')
  if (!city) {
    const strip = x => x.replace(/<i class="ic[^>]*><\/i>/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim()
    const items = [...block('faq').matchAll(/<summary>(.*?)<\/summary><p>(.*?)<\/p>/gs)].map(([, q, a]) => { const l = a.match(/<a href="([^"]+)">(.*?)<\/a>/s); return { q: strip(q), a: strip(a.replace(/<a .*?<\/a>/s, '')), link: l ? [strip(l[2]).replace(' ↗', ''), l[1].replace(/&amp;/g, '&')] : null } })
    const towns = rows.map(c => ({ name: name(c), links: jobs.filter(j => j[0] === c[1]).map(j => [t(j[1], j[1].replace('Работа', 'Жұмыс')) + ': ' + types[j[2]][k ? 2 : 1], j[3]]) }))
    f.writeFileSync('courier/helper-' + (k ? 'kk' : 'ru') + '.json', JSON.stringify({ faq: items, towns }))
  }
  const cost = clean(block('cost')), video = clean(block('video'))
  const end = clean(need(/<section class="end">.*?<\/section>/s, 'end')[0])
  const footer = need(/<footer>(.*?)<\/footer>/s, 'footer')[1]

  const main = '<main><section class="hero"><div class="lead">' + (city ? '<nav class="crumbs" aria-label="' + t('Путь', 'Жол') + '"><a href="' + root + '">KuryerKZ</a> / <span>' + name(city) + '</span></nav>' : '') + '<h1>' + h1 + '</h1><p>' + t('Доставляйте еду пешком, на велосипеде, мопеде или машине. Анкету заполняете на сайте Яндекса.', 'Тамақты жаяу, велосипедпен, мопедпен немесе көлікпен жеткізіңіз. Сауалнаманы Яндекс сайтында толтырасыз.') + '</p>' + go + note + '</div>' + img + '</section>' +
    picker + list + local + (city ? '<section class="kit"><h2>' + t('Перед первой сменой', 'Алғашқы ауысым алдында') + '</h2><p>' + t('В книге на 17 страницах собраны документы, правила доставки и учёт расходов.', '17 беттік кітапта құжаттар, жеткізу ережелері және шығын есебі бар.') + '</p><p class="links"><a href="/kuryerkz.pdf" download><strong>' + t('Скачать книгу', 'Кітапты жүктеу') + '</strong> <span>PDF</span>' + icon('download') + '</a>' + kinds.map(x => '<a href="' + root + x[0] + '/"><strong>' + t(x[1], x[2]) + '</strong></a>').join('') + '</p></section>' : kindsBlock(k, root) + video + cost) + faq + end + '</main>'
  const home = city ? root : ''
  const nav = '<nav><a href="#jobs">' + t('Вакансии', 'Бос орындар') + '</a><a href="' + home + '#video">' + t('Книга', 'Кітап') + '</a><a href="' + home + '#cost">' + t('Калькулятор', 'Калькулятор') + '</a><a href="#faq">' + t('Вопросы', 'Сұрақтар') + '</a></nav>'
  const towns = '<nav class="towns" id="cities" aria-label="' + t('Города', 'Қалалар') + '">' + rows.map(c => '<a href="' + root + c[0] + '/"' + (c === city ? ' aria-current="page"' : '') + '>' + name(c) + '</a>').join('') + '</nav>'

  const partners = '<section class="partners" aria-labelledby="partners"><h2 id="partners">' + t('Партнёрские сайты', 'Серіктес сайттар') + '</h2><ul>' + [
    ['https://scoreverge.com/ru/english-course', 'ScoreVerge', t('Бесплатные курсы английского для начинающих, без регистрации', 'Ағылшын тілін бастаушыларға арналған тегін курстар, тіркеусіз. Сайт орыс тілінде')],
    ['https://jolbil.com/' + (k ? 'kk/' : ''), 'JolBil', t('Тесты по ПДД Казахстана, первые 10 вопросов без регистрации', 'Қазақстанның жол қозғалысы ережелері бойынша тесттер, алғашқы 10 сұрақ тіркеусіз')]
  ].map(x => '<li><a href="' + x[0] + '" target="_blank" rel="noopener">' + x[1] + icon('arrow') + '</a><span>' + x[2] + '</span></li>').join('') + '</ul></section>'

  s = s.replace(/<nav>.*?<\/nav>/s, () => nav)
    .replace(/<main>.*<\/main>/s, () => main)
    .replace(/<footer>.*<\/footer>/s, () => '<footer>' + towns + partners + '<p>' + footer + '</p></footer>')
    .replace(/<link rel="stylesheet" href="\/(book|helper)\.css">/g, '')
    .replace('<link rel="stylesheet" href="/site.css">', '<meta name="theme-color" content="#0f3d30"><link rel="preload" href="/fonts/golos-text-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/helper.css">')
    .replace('<script defer src="/metrika.js">', '<script defer src="/picker.js"></script><script defer src="/metrika.js">')
  f.writeFileSync(file, s)
}
