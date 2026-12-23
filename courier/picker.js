// Подбор вакансий: берёт объявления из списка на странице и показывает подходящие
(() => {
  const form = document.querySelector('.picker'), kk = document.documentElement.lang === 'kk', t = (a, b) => kk ? b : a
  const ads = document.querySelector('.ads'), out = ads?.querySelector('.found'), main = document.querySelector('.hero .go, .plain .go')
  const ways = ['foot', 'bike', 'moped', 'car'], calm = matchMedia('(prefers-reduced-motion: reduce)')
  const n = x => String(x).replace(/\B(?=(\d{3})+$)/g, '\u00a0')
  const el = (tag, text, cls = '') => Object.assign(document.createElement(tag), { textContent: text, className: cls })

  // Доход: один город или все, один способ или разброс
  const pay = () => {
    const way = ways.indexOf(form.mode.value), box = form.querySelector('.pay'), sum = box.querySelector('b')
    const all = (form.city.value ? [form.city.selectedOptions[0]] : [...form.city.options].slice(1)).map(o => o.dataset.pay.split(',').map(Number))
    const some = all.flatMap(r => way < 0 ? r : r[way]).filter(Boolean), known = some.length ? some : all.flat().filter(Boolean)
    const low = Math.min(...known), top = Math.max(...known), text = '≈ ' + (low === top ? '' : n(low) + '–') + n(top) + ' ₸'
    const how = some.length && way >= 0 ? [t(' пешком', ', жаяу'), t(' на велосипеде', ', велосипедпен'), t(' на мотоцикле', ', мотоциклмен'), t(' на машине', ', көлікпен')][way] : ''
    box.querySelector('span').textContent = t('в час в среднем', 'сағатына орташа') + how + ', ' + form.dataset.month
    if (sum.textContent === text) return
    sum.textContent = text
    if (!calm.matches) sum.animate([{ opacity: 0, transform: 'translateY(.3em)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)' })
  }

  const jobs = () => {
    const slug = form.city.value, mode = form.mode.value, row = document.querySelector('.joblist .row[data-city="' + slug + '"]'), city = form.city.selectedOptions[0].text
    ads.hidden = !row
    if (!row) return
    const all = [...row.querySelectorAll('.links a')], fit = all.filter(a => !mode || /any/.test(a.dataset.modes) || a.dataset.modes.split(' ').includes(mode))
    const links = el('span', '', 'links'), page = (kk ? '/kk/' : '/') + slug + '/', here = location.pathname === page
    links.append(...(fit.length ? fit : all).map(a => a.cloneNode(true)))
    out.replaceChildren(links)
    if (!fit.length) out.prepend(el('p', t('Для этого способа отдельного объявления нет. Можно заполнить анкету или посмотреть все вакансии города:', 'Бұл тәсілге бөлек хабарландыру жоқ. Сауалнаманы толтырыңыз немесе қаланың барлық бос орындарын қараңыз:')))
    if (!here) out.append(Object.assign(el('a', t('Подробнее о работе: ', 'Жұмыс туралы толығырақ: ') + city, 'more'), { href: page }))
    ads.querySelector('h2').textContent = t('Вакансии: ', 'Бос орындар: ') + city
  }

  if (form) {
    const wa = form.querySelector('.wa'), base = wa.href.split('%3A%20')[0] + '%3A%20'
    form.addEventListener('change', () => {
      pay()
      jobs()
      wa.href = base + encodeURIComponent(form.city.value ? form.city.selectedOptions[0].text : '')
      for (const r of document.querySelectorAll('.income tr[data-city]')) r.classList.toggle('on', r.dataset.city === form.city.value)
    })
    form.addEventListener('submit', e => e.preventDefault())
  }
  // Пункт «Вакансии» сразу раскрывает список
  document.addEventListener('click', e => {
    if (e.target.closest('a[href="#jobs"]')) document.querySelector('#jobs details')?.setAttribute('open', '')
  })
  // На телефоне кнопка анкеты остаётся под рукой, когда главная кнопка ушла с экрана
  const end = document.querySelector('.end .go'), bar = document.createElement('div')
  bar.className = 'stick'
  const copy = main.cloneNode(true)
  copy.classList.add('copy')
  bar.append(copy)
  document.body.append(bar)
  bar.inert = true
  const seen = new Set([main]), forms = document.querySelectorAll('.start .go'), io = new IntersectionObserver(list => {
    for (const e of list) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)
    bar.classList.toggle('on', !seen.size)
    bar.inert = seen.size > 0
  })
  io.observe(main)
  io.observe(end)
  forms.forEach(a => io.observe(a))
})()
