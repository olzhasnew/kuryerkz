// Яндекс Метрика 115273996. Цели: form (анкета), vacancy (вакансии), book (книга)
window.ym = window.ym || function () { (ym.a = ym.a || []).push(arguments) }
ym.l = Date.now()
const tag = document.createElement('script')
tag.async = true
tag.src = 'https://mc.yandex.ru/metrika/tag.js'
document.head.append(tag)
ym(115273996, 'init', { clickmap: false, trackLinks: true, accurateTrackBounce: true, webvisor: false })
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]')
  if (!a) return
  const goal = a.hostname === 'reg.eda.yandex.kz' ? 'form'
    : /(^|\.)hh\.kz$|^jumys\.kaspi\.kz$/.test(a.hostname) ? 'vacancy'
    : a.pathname === '/kuryerkz.pdf' ? 'book' : ''
  if (goal) ym(115273996, 'reachGoal', goal)
})
