// Полная сборка сайта: порядок шагов важен
process.chdir(__dirname)
for (const s of ['book', 'commute', 'seo', 'links', 'age']) require('./build/' + s + '.cjs')
