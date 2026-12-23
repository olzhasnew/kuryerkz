// Посетителям из рекламы подставляем ссылку той же кампании из кабинета партнёра.
// Новую метку сначала создайте в partners-app.yandex.kz, затем добавьте сюда.
const campaigns = ['kuryerkz_direct_almaty']
let campaign = new URLSearchParams(location.search).get('utm_campaign')
try {
  if (campaigns.includes(campaign)) sessionStorage.campaign = campaign
  else campaign = sessionStorage.campaign
} catch {}
if (campaigns.includes(campaign)) for (const a of document.querySelectorAll('a[href^="https://reg.eda.yandex.kz/"]')) {
  const url = new URL(a.href)
  url.searchParams.set('utm_campaign', campaign)
  a.href = url
}

// Яндекс Метрика 115273996. Цели: form (анкета), vacancy (вакансии), book (книга), whatsapp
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
    : a.hostname === 'wa.me' ? 'whatsapp'
    : a.pathname === '/kuryerkz.pdf' ? 'book' : ''
  if (goal) ym(115273996, 'reachGoal', goal, { place: a.closest('section,form,.stick,#helpK,footer')?.className || 'other' })
})
