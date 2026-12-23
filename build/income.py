"""Обновляет income.json из файла партнёра: python3 -I build/income.py файл.docx "январь 2027 года" "2027 жылғы қаңтар"
Берём только средний доход в час. Месячные суммы сайт считает сам."""
import json, pathlib, re, sys, zipfile
src, ru, kk = sys.argv[1:4]
root = pathlib.Path(__file__).resolve().parent.parent
x = zipfile.ZipFile(src).read('word/document.xml').decode('utf8')
x = re.sub(r'<[^>]+>', '', re.sub(r'</w:p>|<w:br/>', '\n', x)).replace('\xa0', ' ')
ways, hour = ['пешком', 'на велосипеде', 'на мотоцикле', 'на автомобиле'], {}
for part in re.split(r'\n(?=[А-Я][а-я]+(?:-[А-Я][а-я]+)?:\s*\n)', x)[1:]:
    city, rate, month = part.split(':')[0].strip(), {}, {}
    for top, n, way in re.findall(r'— (до )?([\d ]+?) ?₸ ?(' + '|'.join(ways) + ')', part):
        (month if top else rate)[way] = int(n.replace(' ', ''))
    if not rate: continue
    hour[city] = [rate.get(w) for w in ways]
    for w, n in rate.items():
        if month.get(w) not in (None, n * 250): print(f'Проверьте в файле: {city} {w}, {n} x 250 = {n * 250}, указано {month[w]}')
        if not 500 <= n <= 10000: sys.exit(f'Странная сумма: {city} {w} {n}')
need = [l.split('|')[1] for l in (root / 'courier.cjs').read_text('utf8').split('const rows=`')[1].split('`')[0].split('\n')]
if lost := [c for c in need if c not in hour]: sys.exit('Нет городов: ' + ', '.join(lost))
(root / 'income.json').write_text('{\n  "month": ' + json.dumps([ru, kk], ensure_ascii=False) + ',\n  "hour": {\n' + ',\n'.join('    ' + json.dumps(c, ensure_ascii=False) + ': ' + json.dumps(hour[c]) for c in need) + '\n  }\n}\n', 'utf8')
print('Готово:', len(need), 'городов,', ru)
