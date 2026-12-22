// Подбор вакансий: берёт объявления из списка на странице и показывает подходящие
(() => {
  const form = document.querySelector('.picker'), out = form?.querySelector('.found'), kk = document.documentElement.lang === 'kk', t = (a, b) => kk ? b : a
  const show = () => {
    const slug = form.city.value, mode = form.mode.value, row = document.querySelector('.joblist .row[data-city="' + slug + '"]')
    if (!row) return
    const all = [...row.querySelectorAll('.links a')], fit = all.filter(a => !mode || /any/.test(a.dataset.modes) || a.dataset.modes.split(' ').includes(mode))
    const links = document.createElement('span')
    links.className = 'links'
    links.append(...(fit.length ? fit : all).map(a => a.cloneNode(true)))
    out.replaceChildren(links)
    if (!fit.length) {
      const p = document.createElement('p')
      p.textContent = t('Для этого способа отдельного объявления нет. Вот все вакансии города.', 'Бұл тәсілге бөлек хабарландыру жоқ. Қаланың барлық бос орындары:')
      out.prepend(p)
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
  const main = document.querySelector('.hero .go, .plain .go'), end = document.querySelector('.end .go'), bar = document.createElement('div')
  bar.className = 'stick'
  const copy = main.cloneNode(true)
  copy.classList.add('copy')
  bar.append(copy)
  document.body.append(bar)
  bar.inert = true
  const seen = new Set([main]), io = new IntersectionObserver(list => {
    for (const e of list) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)
    bar.classList.toggle('on', !seen.size)
    bar.inert = seen.size > 0
  })
  io.observe(main)
  io.observe(end)
})()
