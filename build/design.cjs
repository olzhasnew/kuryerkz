// Оформление страниц. Последний шаг: собирает готовые блоки предыдущих шагов в новую вёрстку.
const f = require('fs'), jobs = require('../jobs.json'), area = require('../area.json'), income = require('../income.json')
const money = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0')
// На сайте суммы примерные: в час до сотен, в месяц до десятков тысяч
const near = n => n && Math.round(n / 100) * 100
const paid = [['footprints', 'Пешком', 'Жаяу'], ['bike', 'Велосипед', 'Велосипед'], ['motorbike', 'Мотоцикл', 'Мотоцикл'], ['car', 'Авто', 'Көлік']]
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
// Условия, которые повторяются в объявлениях работодателя на Kaspi Работа (сверено 23.12.2026). Суммы дохода не пишем: в объявлениях они разные
const perks = [
  ['Выплаты каждую неделю', 'Чаевые целиком ваши. К ним добавляются бонусы за заказы и за цели в приложении.', 'Төлем апта сайын', 'Шайпұл толығымен сізге қалады. Оған тапсырыстар мен қосымшадағы мақсаттар үшін бонустар қосылады.'],
  ['Слоты от 2–3 часов', 'Район и время выбираете сами. Можно совмещать с учёбой или основной работой.', 'Слоттар 2–3 сағаттан', 'Аудан мен уақытты өзіңіз таңдайсыз. Оқумен немесе негізгі жұмыспен қатар алып жүруге болады.'],
  ['Опыт не нужен', 'Перед первой сменой проводят бесплатный инструктаж на 30–40 минут.', 'Тәжірибе қажет емес', 'Алғашқы ауысым алдында 30–40 минуттық тегін нұсқама өткізіледі.'],
  ['Термосумка по акции или в рассрочку', 'Цена и условия зависят от города и текущих акций. Уточните их при оформлении или в WhatsApp.', 'Термосөмке акциямен немесе бөліп төлеуге', 'Бағасы мен шарттары қала мен қазіргі акцияларға байланысты. Тіркелу кезінде немесе WhatsApp арқылы біліңіз.']
]
const start = [
  ['Заполните анкету', 'Она открывается на сайте Яндекса. Укажите город и способ доставки.', 'Сауалнаманы толтырыңыз', 'Ол Яндекс сайтында ашылады. Қала мен жеткізу тәсілін көрсетіңіз.'],
  ['Оформитесь', 'Подготовьте паспорт и реквизиты своей дебетовой карты. Если пригласят в центр, там проверят документы и объяснят условия на термосумку.', 'Тіркеліңіз', 'Паспорт пен жеке дебеттік картаңыздың деректемелерін дайындаңыз. Орталыққа шақырса, онда құжаттарды тексеріп, термосөмке шарттарын түсіндіреді.'],
  ['Выберите слот', 'Свободное время и район покажет приложение Яндекс Про. Дальше первая доставка.', 'Слот таңдаңыз', 'Бос уақыт пен ауданды Яндекс Про қосымшасы көрсетеді. Содан кейін алғашқы жеткізу.']
]
for (const k of [0, 1]) for (const city of [null, ...rows]) {
  const t = (a, b) => k ? b : a, root = k ? '/kk/' : '/', file = 'courier' + root + (city ? city[0] + '/' : '') + 'index.html'
  let s = f.readFileSync(file, 'utf8').replace(/(<a class="go (?!light)[^>]*>)(?:Открыть анкету Яндекса|Яндекс сауалнамасын ашу)/g, '$1' + t('Заполнить анкету', 'Сауалнаманы толтыру'))
    .replace(/(<summary>(?:Сколько можно заработать\?|Қанша табыс табуға болады\?).*?<p>).*?<\/p>/s, (m, a) => a + t('Доход складывается из выполненных заказов, чаевых и бонусов. Выплаты приходят каждую неделю. Сумма зависит от города, времени и способа доставки, поэтому сверьтесь с условиями своего города в Яндекс Про и вычтите расходы на дорогу. <a href="/#income">Средний доход по городам</a>', 'Табыс орындалған тапсырыстардан, шайпұл мен бонустардан құралады. Төлем апта сайын түседі. Сома қалаға, уақытқа және жеткізу тәсіліне байланысты. Сондықтан Яндекс Про қосымшасынан өз қалаңыздың шарттарын тексеріп, жол шығынын шегеріңіз. <a href="/kk/#income">Қалалар бойынша орташа табыс</a>') + '</p>')
  const need = (re, name) => { const m = s.match(re); if (!m) throw new Error(name + ': ' + file); return m }
  const block = id => need(new RegExp('<section id="' + id + '">.*?</section>', 's'), id)[0]
  const clean = x => x.replace(/\s*<span aria-hidden="true">↗<\/span>/g, icon('arrow')).replace(/\s*↗(?=<\/a>)/g, icon('arrow')).replace(' ↓ PDF</a>', ' (PDF)' + icon('download') + '</a>')
  const name = c => c[k ? 3 : 1], loc = city ? (k ? city[4] : 'в ' + city[2]) : t('в Казахстане', 'Қазақстанда')

  const hero = need(/<section class="hero">.*?<\/section>/s, 'hero')[0]
  const h1 = hero.match(/<h1>(.*?)<\/h1>/s)[1].replace(/<\/?em>/g, ''), go = clean(hero.match(/<a class="go .*?<\/a>/s)[0]), note = '<small><b>18+</b> ' + t('ИП SP500 — официальный партнёр сервиса «Яндекс Еда». Анкета на сайте Яндекса, ссылка партнёрская: автор сайта может получить вознаграждение.', 'SP500 ЖК — «Яндекс Еда» сервисінің ресми серіктесі. Сауалнама Яндекс сайтында, сілтеме серіктестік: сайт авторы сыйақы алуы мүмкін.') + '</small>', img = hero.match(/<img[^>]*>/)[0]

  // WhatsApp работодателя. Город подставляется в текст сообщения
  const wa = '<a class="wa" rel="noopener" target="_blank" href="https://wa.me/77000851025?text=' + encodeURIComponent(t('Здравствуйте! Хочу стать курьером. Мой город: ', 'Сәлеметсіз бе! Курьер болғым келеді. Қалам: ') + (city ? name(city) : '')) + '">' + icon('message') + t('Спросить в WhatsApp', 'WhatsApp-та сұрау') + '</a>'
  const row = c => '<div class="row" data-city="' + c[0] + '"><b>' + (c === city ? name(c) : '<a class="town" href="' + root + c[0] + '/">' + name(c) + '</a>') + '</b><span class="links">' +
    jobs.filter(j => j[0] === c[1]).map(([, site, type, url]) => '<a rel="sponsored noopener" data-modes="' + types[type][0] + '" href="' + url + '"><strong>' + t(site, site.replace('Работа', 'Жұмыс')) + '</strong> <span>' + types[type][k ? 2 : 1] + '</span>' + icon('arrow') + '</a>').join('') + '</span></div>'

  const intro = block('jobs').match(/<p>.*?<\/p>/s)[0]
  // Доход крупно: на странице города по нему, на главной разброс по всем городам
  const rates = (city ? [city] : rows).flatMap(c => income.hour[c[1]]).filter(Boolean).map(near)
  const picker = '<form class="picker" data-month="' + income.month[k] + '">' +
    '<label class="city">' + t('Город', 'Қала') + '<select name="city"><option value="">' + t('Все города', 'Барлық қала') + '</option>' + rows.map(c => '<option value="' + c[0] + '" data-pay="' + income.hour[c[1]].map(n => near(n) || '').join() + '"' + (c === city ? ' selected' : '') + '>' + name(c) + '</option>').join('') + '</select></label>' +
    '<fieldset><legend>' + t('Как будете доставлять', 'Қалай жеткізесіз') + '</legend><div class="modes">' + modes.map(([v, i, ru, kk]) => '<label><input type="radio" name="mode" value="' + v + '"><span>' + icon(i) + t(ru, kk) + '</span></label>').join('') + '</div></fieldset>' +
    '<p class="pay" aria-live="polite"><b>≈ ' + money(Math.min(...rates)) + '–' + money(Math.max(...rates)) + ' ₸</b><span>' + t('в час в среднем, ', 'сағатына орташа, ') + income.month[k] + '</span></p>' +
    '<div class="acts">' + go + wa + '</div></form>'
  const ads = city
    ? '<section class="ads" id="jobs"><h2>' + t('Вакансии курьеров ' + loc, loc + ' курьерлерге арналған бос жұмыс орындары') + '</h2><div class="found">' + row(city).match(/<span class="links">.*<\/span>/s)[0] + '</div>' + intro.replace('<p>', '<p class="who">') + '</section>'
    : '<section class="ads" hidden><h2></h2><div class="found"></div></section>'

  const others = rows.filter(c => c !== city)
  // На странице города его вакансии уже в подборе, строка нужна только скриптам
  const list = city
    ? '<section class="joblist"><details class="others"><summary>' + t('Вакансии в других городах', 'Басқа қалалардағы бос орындар') + icon('chevron') + '</summary>' + row(city).replace('class="row"', 'class="row" hidden') + others.map(row).join('') + '</details></section>'
    : '<section class="joblist" id="jobs"><details class="others"><summary>' + t('Все ' + jobs.length + ' вакансий по городам', 'Қалалар бойынша барлық ' + jobs.length + ' бос орын') + icon('chevron') + '</summary>' + intro + rows.map(row).join('') + '</details></section>'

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
  const why = '<section class="perks"><div><h2>' + t('Что вы получаете', 'Сізге не беріледі') + '</h2><p>' + t('По объявлениям партнёра и действующим акциям. Условия своего города проверьте при оформлении.', 'Серіктестің хабарландырулары мен қазіргі акциялар бойынша. Тіркелу кезінде өз қалаңыздың шарттарын тексеріңіз.') + '</p></div><dl>' + perks.map(x => '<div><dt>' + x[k ? 2 : 0] + '</dt><dd>' + x[k ? 3 : 1] + '</dd></div>').join('') + '</dl></section>'
  const facts = '<p>' + t('Примерный средний доход в час за ' + income.month[0] + ' по данным партнёра сервиса, при выполнении заказов. Это не гарантия: сумма зависит от заказов, времени и района и меняется каждый месяц. Расходы на транспорт считайте отдельно.', 'Серіктес деректері бойынша ' + income.month[1] + ' айындағы сағаттық шамамен алынған орташа табыс, тапсырыс орындаған кезде. Бұл кепілдік емес: сома тапсырысқа, уақыт пен ауданға байланысты және ай сайын өзгереді. Көлік шығынын бөлек есептеңіз.') + '</p>'
  const sum = (n, h) => n ? money(Math.round(n * h / 10000) * 10000) : '—'
  const earn = '<section class="income" id="income"><div class="head"><h2>' + (city ? t('Сколько зарабатывают курьеры ' + loc, loc + ' курьерлер қанша табады') : t('Сколько зарабатывают курьеры', 'Курьерлер қанша табады')) + '</h2>' + facts + '</div>' + (city
    ? '<table><thead><tr><th scope="col">' + t('Способ', 'Тәсіл') + '</th><th scope="col">' + t('₸ в час', '₸ сағатына') + '</th><th scope="col">' + t('4 часа, 20 дней', '4 сағат, 20 күн') + '</th><th scope="col">' + t('10 часов, 25 дней', '10 сағат, 25 күн') + '</th></tr></thead><tbody>' + income.hour[city[1]].map((n, i) => '<tr><th scope="row">' + icon(paid[i][0]) + paid[i][k + 1] + '</th><td><b>' + (n ? money(near(n)) : '—') + '</b></td><td>' + sum(n, 80) + '</td><td>' + sum(n, 250) + '</td></tr>').join('') + '</tbody></table>'
    : '<div class="wide">' + [rows.slice(0, 7), rows.slice(7)].map(part => '<table><thead><tr><th scope="col">' + t('₸ в час', '₸ сағатына') + '</th>' + paid.map(x => '<th scope="col">' + icon(x[0]) + '<span>' + x[k + 1] + '</span></th>').join('') + '</tr></thead><tbody>' + part.map(c => '<tr data-city="' + c[0] + '"><th scope="row"><a href="' + root + c[0] + '/#income">' + name(c) + '</a></th>' + income.hour[c[1]].map(n => '<td>' + (n ? money(near(n)) : '—') + '</td>').join('') + '</tr>').join('') + '</tbody></table>').join('') + '</div>') + '</section>'
  const how = '<section class="start"><h2>' + t('Как начать', 'Қалай бастау керек') + '</h2><ol>' + start.map(x => '<li><h3>' + x[k ? 2 : 0] + '</h3><p>' + x[k ? 3 : 1] + '</p></li>').join('') + '</ol><div class="acts">' + go + wa + '</div></section>'
  let faq = city ? own : clean(block('faq')).replace('<section id="faq">', '<section id="faq"><div>').replace('</h2>', '</h2><p>' + t('Не нашли ответ? Спросите помощника в углу экрана.', 'Жауап таппадыңыз ба? Экран бұрышындағы көмекшіден сұраңыз.') + '</p></div><div class="list">').replace('</section>', '</div></section>').replace(/<\/summary>/g, icon('chevron') + '</summary>')
  if (!city) {
    const strip = x => x.replace(/<i class="ic[^>]*><\/i>/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim()
    const items = [...block('faq').matchAll(/<summary>(.*?)<\/summary><p>(.*?)<\/p>/gs)].map(([, q, a]) => { const l = a.match(/<a href="([^"]+)">(.*?)<\/a>/s); return { q: strip(q), a: strip(a.replace(/<a .*?<\/a>/s, '')), link: l ? [strip(l[2]).replace(' ↗', ''), l[1].replace(/&amp;/g, '&')] : null } })
    const towns = rows.map(c => ({ name: name(c), pay: income.hour[c[1]].map((n, i) => n && paid[i][k + 1].toLowerCase() + ' ' + money(near(n)) + ' ₸').filter(Boolean).join(', '), links: jobs.filter(j => j[0] === c[1]).map(j => [t(j[1], j[1].replace('Работа', 'Жұмыс')) + ': ' + types[j[2]][k ? 2 : 1], j[3]]) }))
    f.writeFileSync('courier/helper-' + (k ? 'kk' : 'ru') + '.json', JSON.stringify({ faq: items, towns }))
  }
  if (!city) {
    // Сначала то, что спрашивают до анкеты, остальное под одной кнопкой. Порядок в JSON помощника не меняется
    const all = faq.match(/<details[^>]*>.*?<\/details>/gs), top = [1, 6, 0, 4, 16, 10]
    faq = faq.replace(/<div class="list">.*<\/div>/s, () => '<div class="list">' + top.map(i => all[i]).join('') + '<details class="rest"><summary>' + t('Ещё ' + (all.length - top.length) + ' вопросов', 'Тағы ' + (all.length - top.length) + ' сұрақ') + icon('chevron') + '</summary>' + all.filter((_, i) => !top.includes(i)).join('') + '</details></div>')
  }
  const cost = clean(block('cost')), video = clean(block('video'))
  const end = clean(need(/<section class="end">.*?<\/section>/s, 'end')[0]).replace(/<a class="go .*?<\/a>/s, m => '<div class="acts">' + m + wa + '</div>')
  const footer = need(/<footer>(.*?)<\/footer>/s, 'footer')[1]

  const main = '<main><section class="hero"><div class="lead">' + (city ? '<nav class="crumbs" aria-label="' + t('Путь', 'Жол') + '"><a href="' + root + '">KuryerKZ</a> / <span>' + name(city) + '</span></nav>' : '') + '<h1>' + h1 + '</h1><p>' + t('Выплаты каждую неделю, слоты от 2–3 часов, опыт не нужен.', 'Төлем апта сайын, слоттар 2–3 сағаттан, тәжірибе қажет емес.') + '</p>' + picker + note + '</div>' + img + '</section>' +
    ads + earn + why + how + (city ? list + local : '') + (city ? '<section class="kit"><h2>' + t('Перед первой сменой', 'Алғашқы ауысым алдында') + '</h2><p>' + t('В книге на 17 страницах собраны документы, правила доставки и учёт расходов.', '17 беттік кітапта құжаттар, жеткізу ережелері және шығын есебі бар.') + '</p><p class="links"><a href="/kuryerkz.pdf" download><strong>' + t('Скачать книгу', 'Кітапты жүктеу') + '</strong> <span>PDF</span>' + icon('download') + '</a>' + kinds.map(x => '<a href="' + root + x[0] + '/"><strong>' + t(x[1], x[2]) + '</strong></a>').join('') + '</p></section>' : faq + list + kindsBlock(k, root) + video + cost) + (city ? faq : '') + end + '</main>'
  const home = city ? root : ''
  const nav = '<nav><a href="#jobs">' + t('Вакансии', 'Бос орындар') + '</a><a href="' + home + '#video">' + t('Книга', 'Кітап') + '</a><a href="' + home + '#cost">' + t('Калькулятор', 'Калькулятор') + '</a><a href="#faq">' + t('Вопросы', 'Сұрақтар') + '</a><a href="' + root + 'blog/">' + t('Блог', 'Блог') + '</a></nav>'
  const towns = '<nav class="towns" id="cities" aria-label="' + t('Города', 'Қалалар') + '">' + rows.map(c => '<a href="' + root + c[0] + '/"' + (c === city ? ' aria-current="page"' : '') + '>' + name(c) + '</a>').join('') + '</nav>'

  const partners = '<section class="partners" aria-labelledby="partners"><h2 id="partners">' + t('Партнёрские сайты', 'Серіктес сайттар') + '</h2><ul>' + [
    ['https://scoreverge.com/ru/english-course', 'ScoreVerge', t('Бесплатные курсы английского для начинающих, без регистрации', 'Ағылшын тілін бастаушыларға арналған тегін курстар, тіркеусіз. Сайт орыс тілінде')],
    ['https://jolbil.com/' + (k ? 'kk/' : ''), 'JolBil', t('Тесты по ПДД Казахстана, первые 10 вопросов без регистрации', 'Қазақстанның жол қозғалысы ережелері бойынша тесттер, алғашқы 10 сұрақ тіркеусіз')]
  ].map(x => '<li><a href="' + x[0] + '" target="_blank" rel="noopener">' + x[1] + icon('arrow') + '</a><span>' + x[2] + '</span></li>').join('') + '</ul></section>'

  s = s.replace(/<nav>.*?<\/nav>/s, () => nav)
    .replace(/<main>.*<\/main>/s, () => main.replace(/(\d)–(\d+) (час|минут|сағат)/g, '$1\u2060–\u2060$2\u00a0$3'))
    .replace(/<footer>.*<\/footer>/s, () => '<footer>' + towns + partners + '<p><a href="' + root + 'blog/">' + t('Блог: как стать курьером', 'Блог: қалай курьер болуға болады') + '</a></p><p>' + t('Вопросы о работе: ', 'Жұмыс туралы сұрақтар: ') + '<a href="https://wa.me/77000851025" target="_blank" rel="noopener">WhatsApp +7 700 085 10 25</a></p><p>' + footer + '</p></footer>')
    .replace(/<link rel="stylesheet" href="\/(book|helper)\.css">/g, '')
    .replace('<link rel="stylesheet" href="/site.css">', '<meta name="theme-color" content="#0f3d30"><link rel="preload" href="/fonts/golos-text-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/helper.css">')
    .replace('<script defer src="/metrika.js">', '<script defer src="/picker.js"></script><script defer src="/metrika.js">')
  f.writeFileSync(file, s)
}
