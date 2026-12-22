// Оформление страниц. Последний шаг: собирает готовые блоки предыдущих шагов в новую вёрстку.
const f = require('fs'), jobs = require('../jobs.json')
const rows = f.readFileSync('courier.cjs', 'utf8').split('const rows=`')[1].split('`')[0].split('\n').map(x => x.split('|'))
const icon = n => '<i class="ic ic-' + n + '" aria-hidden="true"></i>'
const modes = [['foot', 'footprints', 'Пешком', 'Жаяу'], ['bike', 'bike', 'Велосипед', 'Велосипед'], ['moped', 'motorbike', 'Мопед', 'Мопед'], ['car', 'car', 'Авто', 'Автокөлік']]
const types = {
  'Пешком': ['foot', 'пешком', 'жаяу'], 'Мопед': ['moped', 'на мопеде', 'мопедпен'],
  'Курьер': ['foot bike moped car', 'любой транспорт', 'кез келген көлік'], 'Яндекс Еда': ['any', 'условия в объявлении', 'шарттары хабарландыруда']
}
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

  let local = ''
  if (city) {
    const route = need(/<section class="local">(.*?)<\/section>/s, 'local')[1].replace(/h2>/g, 'h3>')
    const near = need(/<aside class="near">(.*?)<\/aside>/s, 'near')[1]
    const [text, credit] = near.split(' / ')
    if (!credit) throw new Error('GeoNames: ' + file)
    local = '<section class="local"><div>' + clean(route) + '</div><div>' + text + '<small>' + credit + '</small></div></section>'
  }
  const faq = clean(block('faq')).replace('<section id="faq">', '<section id="faq"><div>').replace('</h2>', '</h2><p>' + t('Не нашли ответ? Спросите помощника в углу экрана.', 'Жауап таппадыңыз ба? Экран бұрышындағы көмекшіден сұраңыз.') + '</p></div><div class="list">').replace('</section>', '</div></section>').replace(/<\/summary>/g, icon('chevron') + '</summary>')
  const cost = clean(block('cost')), video = clean(block('video'))
  const end = clean(need(/<section class="end">.*?<\/section>/s, 'end')[0])
  const footer = need(/<footer>(.*?)<\/footer>/s, 'footer')[1]

  const main = '<main><section class="hero"><div class="lead"><h1>' + h1 + '</h1><p>' + t('Доставляйте еду пешком, на велосипеде, мопеде или машине. Анкету заполняете на сайте Яндекса.', 'Тамақты жаяу, велосипедпен, мопедпен немесе көлікпен жеткізіңіз. Сауалнаманы Яндекс сайтында толтырасыз.') + '</p>' + go + note + '</div>' + img + '</section>' +
    picker + list + local + video + cost + faq + end + '</main>'
  const nav = '<nav><a href="#jobs">' + t('Вакансии', 'Бос орындар') + '</a><a href="#video">' + t('Книга', 'Кітап') + '</a><a href="#cost">' + t('Калькулятор', 'Калькулятор') + '</a><a href="#faq">' + t('Вопросы', 'Сұрақтар') + '</a></nav>'
  const towns = '<nav class="towns" id="cities" aria-label="' + t('Города', 'Қалалар') + '">' + rows.map(c => '<a href="' + root + c[0] + '/"' + (c === city ? ' aria-current="page"' : '') + '>' + name(c) + '</a>').join('') + '</nav>'

  s = s.replace(/<nav>.*?<\/nav>/s, () => nav)
    .replace(/<main>.*<\/main>/s, () => main)
    .replace(/<footer>.*<\/footer>/s, () => '<footer>' + towns + '<p>' + footer + '</p></footer>')
    .replace(/<link rel="stylesheet" href="\/(book|helper)\.css">/g, '')
    .replace('<link rel="stylesheet" href="/site.css">', '<meta name="theme-color" content="#0f3d30"><link rel="preload" href="/fonts/golos-text-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/helper.css">')
    .replace('<script defer src="/metrika.js">', '<script defer src="/picker.js"></script><script defer src="/metrika.js">')
  f.writeFileSync(file, s)
}
