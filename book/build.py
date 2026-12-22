"""Сборка книги: обложка и вакансии (cover.html) + главы (main.pdf) + вопросы (guide.html).
Запуск из корня проекта: python3 book/build.py   (нужны pymupdf и playwright)"""
import functools, http.server, threading
import pymupdf
from playwright.sync_api import sync_playwright

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args): pass

handler = functools.partial(Quiet, directory='.')
server = http.server.ThreadingHTTPServer(('127.0.0.1', 8137), handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
parts = {}
with sync_playwright() as p:
    page = p.chromium.launch().new_page()
    for name in ('cover', 'guide'):
        html = open(f'book/{name}.html', encoding='utf8').read()
        page.route('**/page', lambda route: route.fulfill(content_type='text/html; charset=utf-8', body=html))
        page.goto('http://127.0.0.1:8137/page')
        page.evaluate('document.fonts.ready')
        parts[name] = pymupdf.open('pdf', page.pdf(prefer_css_page_size=True, print_background=True))
        page.unroute('**/page')
book = pymupdf.open()
for part in (parts['cover'], pymupdf.open('book/main.pdf'), parts['guide']):
    book.insert_pdf(part)
assert len(book) == 17, len(book)
book.set_metadata({'title': 'KuryerKZ | Қазақстандағы курьер кітабы / Книга курьера в Казахстане', 'author': 'KuryerKZ'})
book.set_toc([[1, 'KuryerKZ', 1], [1, 'Бос орындар / Вакансии', 2], [1, 'Кітап / Книга', 3], [1, 'Вопросы и ответы', 14], [1, 'Сұрақтар мен жауаптар', 16]])
book.save('courier/kuryerkz.pdf', garbage=4, deflate=True)
print(len(book), 'страниц')
