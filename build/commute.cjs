const f=require('fs'),area=require('../area.json'),rows=[['Город','Откуда приезжают','Км по прямой','Текст для группы RU','Текст для группы KK']],read=p=>f.readFileSync(p,'utf8')
for(const row of read('courier.cjs').split('const rows=`')[1].split('`')[0].split('\n')){
 const [slug,city,where,kz,kw]=row.split('|')
 const places=area[city]
 for(const k of [false,true]){
 const path='courier/'+(k?'kk/':'')+slug+'/index.html',s=read(path)
 const title=k?kw+' курьер болып жұмыс істегіңіз келе ме?':'Ищете работу курьером в '+where+'?'
 const body=k?'Жақын елді мекенде тұрсаңыз, қаладағы бос орындарды салыстырыңыз. Жұмыс кестесін таңдағанда жолға кететін уақыт пен қайту шығынын ескеріңіз.':'Если живёте за городом, сравните вакансии в '+where+'. При выборе графика учтите время в пути и стоимость поездки домой.'
 f.writeFileSync(path,s.replace(/<aside class="near">.*?<a href="#cost">/,'<aside class="near"><h3>'+title+'</h3><p>'+body+'</p><p>'+(k?'Қалаға дейінгі шамамен алынған түзу қашықтық':'Примерное расстояние до города по прямой')+'<br>'+places.map(p=>p[+k]+' — '+p[2]+' км').join(', ')+'</p><a href="#cost">'))
 }
 for(let [i,[r,h,d]] of [[city,kz,0],...places].entries()){
 let link=k=>'https://kuryerkz.com/'+(k?'kk/':'')+slug+'/?utm_source=local_group&utm_medium=social&utm_campaign='+slug+'&utm_content='+i+(k?'kk':'ru')+'#jobs'
 rows.push([city,r,d,r+' | Ищете работу курьером в '+where+'? Посмотрите объявления и условия работы в городе. '+(i?'Если приезжаете из другого населённого пункта, посчитайте расходы на дорогу. ':'')+'На сайте есть бесплатная книга курьера и партнёрская ссылка для регистрации. '+link(false),h+' | '+kw+' курьер болып жұмыс істегіңіз келе ме? Қаладағы бос жұмыс орындары мен жұмыс шарттарын қараңыз. '+(i?'Қалаға қатынап жұмыс істесеңіз, жол шығынын есептеңіз. ':'')+'Сайтта тегін кітап пен тіркелуге арналған серіктестік сілтеме бар. '+link(true)])
 }
}

