const fields=[...document.querySelectorAll('.calc input')]
function cost(){
const [km,rate,price]=fields.map(e=>e.valueAsNumber)
document.querySelector('output').textContent=fields.every(e=>e.value!==''&&e.validity.valid)?(km*rate*price/100).toLocaleString('ru-KZ',{maximumFractionDigits:2})+' ₸':'—'
}
if(fields.length)fields.forEach(e=>e.addEventListener('input',cost));if(fields.length)cost()
