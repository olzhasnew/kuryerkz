// Полная сборка сайта: порядок шагов важен
process.chdir(__dirname)
for (const s of ['book', 'commute', 'seo', 'links']) require('./build/' + s + '.cjs')
