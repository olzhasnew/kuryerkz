// Подбор вакансий: берёт объявления из списка на странице и показывает подходящие
(() => {
  const form = document.querySelector('.picker'), out = form?.querySelector('.found'), kk = document.documentElement.lang === 'kk', t = (a, b) => kk ? b : a
  const main = document.querySelector('.hero .go, .plain .go')
  const show = () => {
    const slug = form.city.value, mode = form.mode.value, row = document.querySelector('.joblist .row[data-city="' + slug + '"]')
    if (!row) return
    const all = [...row.querySelectorAll('.links a')], fit = all.filter(a => !mode || /any/.test(a.dataset.modes) || a.dataset.modes.split(' ').includes(mode))
    const links = document.createElement('span')
    links.className = 'links'
    links.append(...(fit.length ? fit : all).map(a => a.cloneNode(true)))
    const apply = main.cloneNode(true), or = document.createElement('p')
    or.textContent = t('Или откликнитесь на вакансию:', 'Немесе хабарландыруға жауап беріңіз:')
    const rate = form.city.selectedOptions[0].dataset.pay.split(',').map(Number), way = ['foot', 'bike', 'moped', 'car'].indexOf(mode), known = rate.filter(Boolean)
    const pay = document.createElement('p'), sum = document.createElement('b'), n = x => x.toLocaleString('ru-RU') + ' ₸', one = way >= 0 && rate[way]
    pay.className = 'pay'
    sum.textContent = t('Около ', 'Шамамен ') + (one ? n(one) : Math.min(...known).toLocaleString('ru-RU') + '–' + n(Math.max(...known)))
    pay.append(sum, t(' в час в среднем', ' сағатына орташа есеппен') + (one ? [t(' пешком', ', жаяу'), t(' на велосипеде', ', велосипедпен'), t(' на мотоцикле', ', мотоциклмен'), t(' на машине', ', көлікпен')][way] : '') + ', ' + form.dataset.month)
    out.replaceChildren(pay, apply, or, links)
    if (!fit.length) {
      const p = document.createElement('p')
      p.textContent = t('Для этого способа отдельного объявления нет. Можно заполнить анкету или посмотреть все вакансии города:', 'Бұл тәсілге бөлек хабарландыру жоқ. Сауалнаманы толтырыңыз немесе қаланың барлық бос орындарын қараңыз:')
      or.replaceWith(p)
    }
    const page = (kk ? '/kk/' : '/') + slug + '/'
    if (location.pathname !== page) {
      const a = document.createElement('a')
      a.href = page
      a.className = 'more'
      a.textContent = t('Подробнее о работе: ', 'Жұмыс туралы толығырақ: ') + form.city.selectedOptions[0].text
      out.append(a)
    }
  }
  if (form) {
    form.addEventListener('change', show)
    form.addEventListener('submit', e => e.preventDefault())
    show()
  }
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
