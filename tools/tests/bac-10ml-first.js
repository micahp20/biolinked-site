/* Unit tests for BAC 10 mL first-choice / 3 mL backup offer.
   Simulates catalog stock; does not read or write inventory. */
'use strict';
function isBac10ml(n){return /^BAC Water - 10ml$/i.test(String(n||''));}
function isBac3ml(n){return /^BAC Water - 3ml$/i.test(String(n||''));}
function isSellable(p){var s=(typeof p.sale==='string')?parseFloat(p.sale):p.sale;if(typeof s!=='number'||isNaN(s)||(s<5&&!isBac10ml(p.name)))return false;return true;}
function bac10InStock(list){for(var i=0;i<(list||[]).length;i++){if(isBac10ml(list[i].name)&&list[i].inStock)return true;}return false;}
function hideBackupBac(list){return bac10InStock(list)?(list||[]).filter(function(p){return !isBac3ml(p.name);}):list;}

var failed=0;
function eq(name, got, want){
  var gs=JSON.stringify(got), ws=JSON.stringify(want);
  if(gs!==ws){failed++; console.error('FAIL', name, 'got', gs, 'want', ws);}
  else console.log('PASS', name);
}

eq('10ml at 4.99 is sellable', isSellable({name:'BAC Water - 10ml', sale:4.99}), true);
eq('random item under $5 is not sellable', isSellable({name:'Sample Peptide', sale:4.99}), false);
eq('3ml at $5 is sellable', isSellable({name:'BAC Water - 3ml', sale:5}), true);
eq('30ml at $10 is sellable', isSellable({name:'BAC Water · 30mL', sale:10}), true);

var tenUp=[
  {name:'BAC Water - 10ml', inStock:true},
  {name:'BAC Water - 3ml', inStock:true},
  {name:'BAC Water · 30mL', inStock:true},
  {name:'Retatrutide - 30mg', inStock:true}
];
eq('hide 3ml when 10ml in stock', hideBackupBac(tenUp).map(function(p){return p.name;}),
   ['BAC Water - 10ml','BAC Water · 30mL','Retatrutide - 30mg']);

var tenOut=[
  {name:'BAC Water - 10ml', inStock:false},
  {name:'BAC Water - 3ml', inStock:true},
  {name:'BAC Water · 30mL', inStock:true}
];
eq('show 3ml when 10ml is out of stock', hideBackupBac(tenOut).map(function(p){return p.name;}),
   ['BAC Water - 10ml','BAC Water - 3ml','BAC Water · 30mL']);

var noTen=[
  {name:'BAC Water - 3ml', inStock:true},
  {name:'BAC Water · 30mL', inStock:true}
];
eq('show 3ml if 10ml is missing from catalog', hideBackupBac(noTen).map(function(p){return p.name;}),
   ['BAC Water - 3ml','BAC Water · 30mL']);

if(failed){console.error(failed+' failed'); process.exit(1);}
console.log('all tests passed');
