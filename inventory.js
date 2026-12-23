(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Inventory = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  function integer(value, label, min = 0) {
    if (value === '' || !Number.isSafeInteger(Number(value)) || Number(value) < min)
      throw new Error(label + ' must be a whole number of at least ' + min + '.');
    return Number(value);
  }
  function addItem(state, details) {
    const sku = String(details.sku || '').trim().toUpperCase();
    const name = String(details.name || '').trim();
    if (!sku || !name) throw new Error('SKU and product name are required.');
    if (state.items.some(i => i.sku === sku)) throw new Error('SKU already exists.');
    const quantity = integer(details.quantity, 'Opening stock');
    const reorder = integer(details.reorder, 'Reorder point');
    return {...state, items: [...state.items, {sku, name, quantity, reorder}],
      movements: [...state.movements, {sku, type: 'OPENING', quantity, balance: quantity, date: new Date().toISOString()}]};
  }
  function move(state, sku, type, rawQty, date = new Date().toISOString()) {
    if (!['IN', 'OUT'].includes(type)) throw new Error('Invalid movement type.');
    const quantity = integer(rawQty, 'Quantity', 1);
    const item = state.items.find(i => i.sku === sku);
    if (!item) throw new Error('Unknown SKU.');
    const balance = item.quantity + (type === 'IN' ? quantity : -quantity);
    if (balance < 0) throw new Error('Insufficient stock.');
    if (!Number.isSafeInteger(balance)) throw new Error('Stock exceeds supported range.');
    return {items: state.items.map(i => i.sku === sku ? {...i, quantity: balance} : i),
      movements: [...state.movements, {sku, type, quantity, balance, date}]};
  }
  function metrics(state) {
    return {skus: state.items.length, units: state.items.reduce((s,i)=>s+i.quantity,0),
      low: state.items.filter(i=>i.quantity <= i.reorder).length, movements: state.movements.length};
  }
  function csv(rows, columns) {
    function cell(value) {
      let v = String(value ?? '');
      if (/^[=+\-@\t\r]/.test(v)) v = "'" + v;
      return '"' + v.replace(/"/g, '""') + '"';
    }
    return [columns.join(','), ...rows.map(row=>columns.map(c=>cell(row[c])).join(','))].join('\r\n');
  }
  return {addItem, move, metrics, csv};
});
