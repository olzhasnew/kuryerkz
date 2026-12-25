# Все страницы из sitemap на пяти ширинах: ошибки, прокрутка вбок, заголовки, кнопки. Запуск из корня: python3 test/pages.py
import threading,http.server,functools,re
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
  def log_message(s,*a):pass
  def end_headers(s):
    s.send_header('Content-Security-Policy',CSP);super().end_headers()
import subprocess
CSP=re.search(r'Content-Security-Policy: (.*)',open('courier/_headers').read()).group(1)
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='courier'));threading.Thread(target=s.serve_forever,daemon=True).start()
B=f'http://127.0.0.1:{s.server_port}'
pages=[re.sub('https://kuryerkz.com','',u) for u in re.findall('<loc>(.*?)</loc>',open('courier/sitemap.xml').read())]
CON="""()=>{const L=c=>{c=c.match(/[\\d.]+/g).map(Number);const f=v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4;return[.2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2]),c[3]??1]};const bad=[];
for(const e of document.querySelectorAll('body *')){if(![...e.childNodes].some(n=>n.nodeType==3&&n.data.trim())||!e.offsetParent||e.closest('.stick'))continue;let b=e,bg;while(b&&!(L(bg=getComputedStyle(b).backgroundColor)[1]>.9))b=b.parentElement;const x=L(getComputedStyle(e).color)[0],y=b?L(bg)[0]:1,r=(Math.max(x,y)+.05)/(Math.min(x,y)+.05);if(r<4.5)bad.push([e.tagName+'.'+e.className,e.textContent.trim().slice(0,25),r.toFixed(2)])}return bad}"""
with sync_playwright() as p:
  b=p.chromium.launch();bad=0
  for u in pages:
    g=b.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)));g.on('console',lambda m:e.append(m.text) if m.type=='error' and 'mc.yandex' not in m.text else 0);g.route('**/mc.yandex.*/**',lambda r:r.abort())
    g.goto(B+u)
    cnt=(g.locator('.joblist .row a:not(.town)').count(),g.locator('main .go').count(),g.locator('#faq details').count(),g.locator('h1').count())
    ov=[]
    for w in (1366,1000,768,390,320):
      g.set_viewport_size({'width':w,'height':800})
      if g.evaluate('document.documentElement.scrollWidth>innerWidth || [...document.querySelectorAll("h1,h2,.go,.modes span,.links a")].some(e=>e.scrollWidth>e.clientWidth+1&&e.offsetParent)'): ov.append(w)
    e=[x for x in e if 'ERR_FAILED' not in x]
    if cnt[3]!=1 or cnt[1]<2 or e or ov: bad+=1;print(u,cnt,e[:3],ov)
    if u in('/','/almaty/','/kk/almaty/','/avtokurer/','/kk/peshiy-kurer/'): print(u,'контраст<4.5:',g.evaluate(CON))
    g.close()
  print('страниц',len(pages),'с проблемами',bad)
  import sys;sys.exit(1 if bad else 0)
