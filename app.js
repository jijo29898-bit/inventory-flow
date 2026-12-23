'use strict';
const $ = id => document.getElementById(id);
const key = 'inventory-flow-v1';
let state = {items: [], movements: []};
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved && Array.isArray(saved.items) && Array.isArray(saved.movements)) state = saved;
} catch { message('Saved data could not be loaded.', true); }
function message(text, error = false) { $('status').textContent = text; $('status').className = error ? 'error' : ''; }
function save(next) {
  localStorage.setItem(key, JSON.stringify(next));
  state = next;
  render();
}
function row(body, values) {
  const tr = document.createElement('tr');
  for (const value of values) {
    const td = document.createElement('td');
    td.textContent = value;
    if (value === 'Reorder' || value === 'In stock') td.className = value === 'Reorder' ? 'low' : 'ok';
    tr.append(td);
  }
  body.append(tr);
}
function empty(body, text, span) {
  const tr=document.createElement('tr'), td=document.createElement('td');
  td.colSpan=span;td.textContent=text;tr.append(td);body.append(tr);
}
function renderItems() {
  const body=$('items'); body.replaceChildren();
  const q=$('filter').value.toLowerCase();
  const items=state.items.filter(i=>(i.sku+' '+i.name).toLowerCase().includes(q));
  items.forEach(i=>row(body,[i.sku,i.name,i.quantity,i.reorder,i.quantity<=i.reorder?'Reorder':'In stock']));
  if(!items.length) empty(body,'No matching products.',5);
}
function render() {
  const m=Inventory.metrics(state);
  $('metrics').replaceChildren();
  for(const [label,value] of [['Active SKUs',m.skus],['Units in stock',m.units],['Reorder alerts',m.low],['Stock movements',m.movements]]) {
    const div=document.createElement('div'), span=document.createElement('span'), strong=document.createElement('strong');
    div.className='metric';span.textContent=label;strong.textContent=value;div.append(span,strong);$('metrics').append(div);
  }
  const products=$('products'), current=products.value;
  products.replaceChildren();state.items.forEach(i=>products.add(new Option(i.sku+' · '+i.name,i.sku)));
  if(state.items.some(i=>i.sku===current)) products.value=current;
  $('move-button').disabled=!state.items.length;
  renderItems();
  const body=$('history');body.replaceChildren();
  [...state.movements].reverse().forEach(m=>row(body,[new Date(m.date).toLocaleString(),m.sku,m.type,m.quantity,m.balance]));
  if(!state.movements.length) empty(body,'No movements yet.',5);
}
$('add').addEventListener('submit',e=>{e.preventDefault();try{save(Inventory.addItem(state,Object.fromEntries(new FormData(e.target))));e.target.reset();message('Product added.');}catch(err){message(err.message,true);}});
$('move').addEventListener('submit',e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));try{save(Inventory.move(state,f.sku,f.type,f.quantity));e.target.elements.quantity.value='';message('Stock movement recorded.');}catch(err){message(err.message,true);}});
$('filter').addEventListener('input',renderItems);
function download(name,data){const url=URL.createObjectURL(new Blob([data],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('export').onclick=()=>download('inventory.csv',Inventory.csv(state.items,['sku','name','quantity','reorder']));
$('export-movements').onclick=()=>download('movements.csv',Inventory.csv(state.movements,['date','sku','type','quantity','balance']));
render();
