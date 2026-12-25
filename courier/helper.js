(()=>{
const k=document.documentElement.lang==='kk',t=(a,b)=>k?b:a,$=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const title=t('Помощник','Көмекші'),box=document.createElement('div')
box.id='helpK'
box.innerHTML='<button class="ask" aria-haspopup="dialog"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 4h18v13H10l-6 4v-4H3Z" stroke-linejoin="round"/><path d="M7 9h10M7 13h6"/></svg><span>'+title+'</span></button><dialog aria-labelledby="helpName"><div class="shell"><div class="bar"><strong id="helpName">KuryerKZ / '+title+'</strong><button aria-label="'+t('Закрыть','Жабу')+'">×</button></div><div class="talk" role="log" aria-live="polite"></div><form><input maxlength="280" autocomplete="off" aria-label="'+t('Ваш вопрос','Сұрағыңыз')+'" placeholder="'+t('Напишите вопрос…','Сұрақ қойыңыз…')+'"><button aria-label="'+t('Отправить','Жіберу')+'">↑</button></form><small>'+t('Не вводите данные документов и карт.','Құжат пен карта деректерін енгізбеңіз.')+'</small></div></dialog>'
document.body.append(box)
const D=$('#helpK dialog'),L=$('#helpK .talk'),I=$('#helpK input'),F=$('#helpK form'),root=k?'/kk/':'/',at=h=>document.querySelector(h)?h:root+h,norm=x=>x.toLowerCase().replace(/[ё]/g,'е').replace(/[\s-]+/g,' ')
let faq=[],jobs=[];const ready=fetch('/helper-'+(k?'kk':'ru')+'.json').then(r=>r.json()).then(x=>{faq=x.faq;jobs=x.towns}).catch(()=>{})
function add(p,tag,v){let e=document.createElement(tag);e.textContent=v;p.append(e);return e}
function reply(v,links=[],mine=false){
let m=add(L,'div',v);m.className=mine?'mine':'bot'
for(let [label,url] of links){let a=add(m,url?'a':'button',label)
if(!url)a.onclick=()=>send(label)
else {a.href=url;if(url.startsWith('#'))a.onclick=()=>D.close();else if(url.startsWith('/')&&!url.endsWith('.pdf'));else {a.rel='noopener sponsored';if(!url.endsWith('.pdf'))a.target='_blank';else a.download='KuryerKZ.pdf'}}}
L.scrollTop=m.offsetHeight>L.clientHeight?m.offsetTop-L.firstChild.offsetTop:L.scrollHeight
}
const home=()=>reply(t('Здравствуйте! Я автоматический помощник сайта. Напишите город или выберите тему.','Сәлеметсіз бе! Мен сайттың автоматты көмекшісімін. Қаланы жазыңыз немесе тақырыпты таңдаңыз.'),[t('Вакансии','Бос орындар'),t('Регистрация','Тіркелу'),t('Доход','Табыс'),t('Документы','Құжаттар'),t('Книга','Кітап'),t('Все вопросы','Барлық сұрақтар')].map(x=>[x]))
const rules=[/пеш|жаяу|без авто|көліксіз|вело|мопед|самокат|автокур/,/доход|зарплат|заработ|табыс|қанша|ақша|оплат|сколько|выплат|жалақы/,/данн|дерек/,/центр|орталық|оформ/,/документ|құжат|паспорт|граждан|азамат/,/фото|селфи|сурет/,/слот|график|совмещ|учеб|смен|кесте|оқу|уақыт/,/спросить|серіктес|партнер/,/услов|шарт|подключ/,/бонус|акци|доплат/,/миним|нет заказ|без заказ|заказов нет|тапсырыс болма|ең төмен/,/страх|сақтан/,/сумк|сөмке|первый заказ|правил|ереже|алғашқы|экипир|форму/,/конфликт|клиент|кешік|опозд/,/качеств|сапа|отчет|есепті/]
function answer(i){let x=faq[i];reply(x.a,x.link?[x.link]:[])}
function send(v){
v=v.trim();if(!v)return;I.value='';reply(v,[],true)
let q=norm(v),idx=faq.findIndex(e=>norm(e.q)===q)
if(idx>=0)return answer(idx)
if(/возраст|скольк[иоа]х? (мне )?лет|со скольки|совершеннолет|(^|\D)1[4-8]\+?( лет| год| жас|$)|неше жас|қанша жас|жас шегі|жасым/.test(q))return answer(16)
if(/поддерж|не приш|задерж|мой заказ|блокир|қолдау|түспеді|код не|ошибка/.test(q))return reply(t('Я не вижу ваш аккаунт и заказы. Откройте поддержку в Яндекс Про и укажите, с каким заказом или выплатой нужна помощь.','Мен аккаунтыңыз бен тапсырыстарыңызды көрмеймін. Яндекс Про қолдау қызметіне жазып, тапсырыс немесе төлем туралы мәселені түсіндіріңіз.'))
if(/whats|ватс|вотс|уатс|вацап|телефон|позвон|номер|связ|оператор|человек|байланыс|хабарлас/.test(q))return reply(t('Напишите в WhatsApp: +7 700 085 10 25. Укажите город и способ доставки.','WhatsApp-қа жазыңыз: +7 700 085 10 25. Қала мен жеткізу тәсілін көрсетіңіз.'),[['WhatsApp','https://wa.me/77000851025']])
if(/сумк|сөмке|термос|рассроч|бөліп төле/.test(q))return reply(t('Термосумку могут выдать в рассрочку или по акции. Цена и условия зависят от города и периода, уточните их при оформлении или в WhatsApp.','Термосөмке бөліп төлеуге немесе акция бойынша берілуі мүмкін. Бағасы мен шарттары қала мен кезеңге байланысты. Тіркелу кезінде немесе WhatsApp арқылы біліңіз.'),[['WhatsApp','https://wa.me/77000851025']])
if(/книг|кітап|pdf|скача|жүкте|видео|бейне/.test(q))return reply(t('Книга на двух языках доступна бесплатно.','Екі тілдегі кітапты тегін жүктей аласыз.'),[[t('Скачать PDF','PDF жүктеу'),'/kuryerkz.pdf'],[t('Смотреть видео','Бейнелерді көру'),at('#video')]])
if(/расход|топлив|кальк|бензин|шығын|жанармай/.test(q))return reply(t('Введите пробег за день, расход на 100 км и цену литра. Учтите дорогу домой.','Күндік жолды, 100 км шығынын және литр бағасын енгізіңіз. Қайтар жолды да ескеріңіз.'),[[t('Калькулятор','Калькулятор'),at('#cost')]])
if(/все вопросы|барлық сұрақ/.test(q))return reply(title,faq.map(e=>[e.q]))
let id=[5,9,10,11,13,14,12,4,6,3,7,0,1,2,8].find(i=>rules[i].test(q))
if(id!=null&&id!==0)return answer(id)
if(/регистр|анкет|начать|стать курьер|тіркел|бастау|курьер бол/.test(q))return reply(t('Откройте анкету Яндекса, выберите город и способ доставки. Регистрация с 18 лет. Это партнёрская ссылка.','Яндекс сауалнамасын ашып, қала мен жеткізу тәсілін таңдаңыз. Тіркелу 18 жастан бастап. Бұл серіктестік сілтеме.'),[[t('Открыть анкету','Сауалнаманы ашу'),$('a.go').href]])
let match=[["Алматы","Алматы","Талгар","Талғар","Есик","Есік"],["Астана","Астана","Бозайгыр","Бозайғыр"],["Шымкент","Шымкент","Ленгер","Ленгір","Шубарсу","Шұбарсу"],["Актау","Ақтау","Акшукур","Ақшұқыр","Мангистау","Маңғыстау"],["Актобе","Ақтөбе","Жанаилек","Жаңаелек"],["Атырау","Атырау","Талкайран","Талқайраң"],["Караганда","Қарағанды","Темиртау","Теміртау","Сарань","Саран","Абай","Абай","Шахтинск","Шахтинск"],["Кокшетау","Көкшетау","Зеренда","Зеренді"],["Костанай","Қостанай","Рудный","Рудный"],["Павлодар","Павлодар","Аксу","Ақсу"],["Семей","Семей","Приречное","Приречное"],["Тараз","Тараз","Сарыкемер","Сарыкемер"],["Усть-Каменогорск","Өскемен","Глубокое","Глубокое","Белоусовка","Белоусовка"]].find(row=>row.some(x=>q.includes(norm(x))))
let j=match&&jobs.find(e=>e.name===match[+k])
if(j)return reply(j.name+t('. В среднем в час около: ','. Сағатына орташа шамамен: ')+j.pay+t('. Это не гарантия, условия проверьте в объявлениях.','. Бұл кепілдік емес, шарттарды хабарландырудан қараңыз.'),j.links)
if(/доставк|самокат|жеткізу|яндекс еда/.test(q))return answer(15)
if(id===0)return answer(0)
if(/город|работ|ваканс|қала|жұмыс|бос орын|кас пи|kaspi|каспи|hh/.test(q)){reply(t('Выберите город работы','Жұмыс істейтін қаланы таңдаңыз'),jobs.map(e=>[e.name]));L.lastChild.scrollIntoView({block:'start'});return}
if(/привет|здравств|сәлем|меню/.test(q))return home()
reply(t('Точного ответа в справке сайта нет. Спросите человека в WhatsApp или выберите вопрос из списка.','Сайт анықтамасында нақты жауап жоқ. WhatsApp арқылы сұраңыз немесе тізімнен сұрақ таңдаңыз.'),[['WhatsApp','https://wa.me/77000851025'],[t('Все вопросы','Барлық сұрақтар')],[t('Поддержка','Қолдау')]])
}
$('#helpK .ask').onclick=async()=>{await ready;D.showModal();if(!L.children.length)home();I.focus()}
$('#helpK .bar button').onclick=()=>D.close()
F.onsubmit=e=>{e.preventDefault();send(I.value)}
})()

