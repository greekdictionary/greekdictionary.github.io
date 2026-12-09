// Adds the Arabic meanings (src/lexicon-ar.txt) to the Bible Lexicon in _site/lexicon.js
const fs = require('fs');
const dir = process.argv[2] || '_site';
global.window = {};
eval(fs.readFileSync(dir + '/words.js', 'utf8'));
eval(fs.readFileSync(dir + '/lexicon.js', 'utf8'));
const W = window.WORDS, L = window.LEX;
const MARKS = /[\u0300-\u036f\u0342-\u0345\u1fbd\u1fbf\u1fc0\u1fc1\u1fcd-\u1fcf\u1fdd-\u1fdf\u1fed-\u1fef\u1ffd\u1ffe\u0384\u0385\u0387\u00b7\u02bc]/g;
const lo = s => s.normalize('NFD').replace(MARKS, '').toLowerCase().replace(/ς/g, 'σ').trim();
const heads = new Set(W.map(w => lo(w[0].split(/[,=]/)[0])));
const miss = [];
L.forEach((r, i) => { if (!heads.has(lo(r[1].split(/,\s*/)[0]))) miss.push(i); });
const ar = fs.readFileSync(__dirname + '/lexicon-ar.txt', 'utf8').split('\n').filter((x, i, a) => i < a.length - 1 || x);
if (ar.length !== miss.length) { console.error('Arabic lines ' + ar.length + ' but missing words ' + miss.length); process.exit(1); }
const fixpos = p => p.includes('+') ? 'phrase' : p === 'c' ? 'conjunction' : p.startsWith('cond') ? 'conditional' : p;
L.forEach(r => { r[3] = fixpos(r[3]); r.length = 6; r.push(''); });
miss.forEach((i, k) => { L[i][6] = ar[k]; });
fs.writeFileSync(dir + '/lexicon.js', 'window.LEX=' + JSON.stringify(L) + ';');
console.log('Arabic added to ' + miss.length + ' lexicon words');
