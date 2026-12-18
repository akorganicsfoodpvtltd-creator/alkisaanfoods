/* Al Kissan Foods Assistant: answers from the website's own information.
   Anything it does not know goes to the team on WhatsApp. */
(function () {
  'use strict';
  var me = document.currentScript;
  var STORES_URL = (me && me.dataset.stores) || 'stores.json';
  var LOGO = (me && me.dataset.logo) || 'img/logo.webp';
  var API = 'https://alkisaanfoods-production.up.railway.app';
  var WA = '923004809083';
  var PHONE = '0300-4809083';

  var MG = ['Wheat', 'Corn', 'Moringa', 'Quinoa', 'Flaxseed', 'Sorghum', 'Millet', 'Barley', 'Black Chickpeas'];
  var GFI = ['Rice', 'Corn', 'Moringa', 'Quinoa', 'Flaxseed', 'Sorghum', 'Millet', 'Black Chickpeas'];
  var P = {
    mg: { name: 'Multigrain Atta (Sugar Free Atta)', ur: 'ملٹی گرین آٹا', packs: [['5 KG', 2450], ['2.5 KG', 1450]], ing: MG,
      ben: ['Sugar control mein madad aur jism ko taqat', 'Wazan kam karne mein madad', 'Dil ki sehat ke liye acha', 'Blood pressure control mein madad', 'Fibre, Vitamin B, Vitamin E, iron, magnesium aur zinc se bharpoor'] },
    gf: { name: 'Gluten Free Atta (gandum aur jau ke baghair)', ur: 'گلوٹن فری آٹا', packs: [['2 KG', 1550]], ing: GFI,
      ben: ['Gandum ya gluten allergy walon ke liye behtareen', 'Gluten sensitivity aur celiac mein madadgar', 'Hazma behtar karta hai', 'Wazan kam karne mein madad', 'Sugar walon ke liye bhi munasib'] },
    barley: { name: 'Barley Atta (Jau ka Atta)', ur: 'جو کا آٹا', packs: [['1 KG', 650]], ing: ['Barley (Jau)'],
      ben: ['Wazan control mein madad', 'Sugar control par acha asar', 'Dil aur hazme ke liye acha', 'Qudrati tor par fibre se bharpoor', 'Der tak energy'] },
    corn: { name: 'Corn Atta (Makai ka Atta)', ur: 'مکئی کا آٹا', packs: [], soon: true, ing: ['Corn (Makai)'],
      ben: ['Qudrati tor par gluten free', 'Fibre se bharpoor', 'Narm makki di roti'] },
    chakki: { name: 'Chakki Atta', ur: 'چکی آٹا', packs: [], soon: true, ing: ['100% Whole Wheat'],
      ben: ['Asli patthar ki chakki par pisa hua', 'Fibre se bharpoor', 'Narm aur phooli hui rotiyan'] }
  };

  var stores = null;
  function loadStores() {
    if (stores) return Promise.resolve(stores);
    return fetch(STORES_URL).then(function (r) { return r.json(); }).then(function (d) { stores = d; return d; }).catch(function () { return []; });
  }
  function rs(n) { return 'Rs ' + n.toLocaleString('en-PK'); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function wa(text) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text); }
  function has(q, words) { for (var i = 0; i < words.length; i++) if (q.indexOf(words[i]) > -1) return true; return false; }

  /* ---------- styles ---------- */
  var css = '' +
    '.aka,.aka-btn,.ako{color-scheme:light only}.aka-btn{position:fixed;right:18px;bottom:90px;z-index:61;display:flex;align-items:center;gap:10px;padding:8px 18px 8px 8px;border:0;border-radius:999px;background:linear-gradient(135deg,#1b2a6b,#2b3f9a);color:#fff;font:700 14px Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 12px 30px rgba(27,42,107,.35)}' +
    '.aka-btn img{width:40px;height:40px;border-radius:50%;background:#fff;object-fit:contain;padding:3px}' +
    '.aka-btn .dot{position:absolute;left:38px;top:8px;width:11px;height:11px;border-radius:50%;background:#2ecc71;box-shadow:0 0 0 2px #1b2a6b}' +
    '.aka-btn:hover{transform:translateY(-2px)}' +
    '@media(max-width:600px){.aka-btn{padding:8px;right:20px}.aka-btn span{display:none}}' +
    '.aka{position:fixed;right:18px;bottom:90px;z-index:62;width:min(380px,calc(100vw - 24px));height:min(600px,calc(100svh - 120px));display:none;flex-direction:column;background:#fff;border-radius:22px;overflow:hidden;box-shadow:0 30px 80px rgba(16,26,72,.35);font:14px/1.5 Inter,system-ui,sans-serif;color:#1d2340}' +
    '.aka.open{display:flex;animation:akaIn .25s ease-out}' +
    '@keyframes akaIn{from{opacity:0;transform:translateY(16px) scale(.98)}to{opacity:1;transform:none}}' +
    '@media(max-width:600px){.aka{right:0;left:0;bottom:0;width:100%;height:100svh;border-radius:0}}' +
    '.aka-hd{display:flex;align-items:center;gap:12px;padding:14px 16px;background:linear-gradient(135deg,#16235f,#2b3f9a);color:#fff}' +
    '.aka-hd img{width:42px;height:42px;border-radius:50%;background:#fff;object-fit:contain;padding:3px}' +
    '.aka-hd b{display:block;font:800 16px Montserrat,Inter,sans-serif}.aka-hd small{opacity:.85}' +
    '.aka-hd button{margin-left:auto;width:36px;height:36px;border:0;border-radius:50%;background:rgba(255,255,255,.15);color:#fff;font-size:20px;cursor:pointer}' +
    '.aka-log{flex:1;overflow-y:auto;padding:16px;background:#f4f6fb;display:flex;flex-direction:column;gap:10px}' +
    '.aka-m{max-width:88%;padding:10px 14px;border-radius:16px;white-space:pre-line}' +
    '.aka-m.b{align-self:flex-start;background:#fff;border-bottom-left-radius:4px;box-shadow:0 2px 8px rgba(27,42,107,.08)}' +
    '.aka-m.u{align-self:flex-end;background:#1b2a6b;color:#fff;border-bottom-right-radius:4px}' +
    '.aka-m a{color:#c8102e;font-weight:700}' +
    '.aka-m.b ul{margin:6px 0 0;padding-left:18px;white-space:normal}' +
    '.aka-acts{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start;max-width:100%}' +
    '.aka-acts a,.aka-acts button{border:1px solid #d6dcef;background:#fff;color:#1b2a6b;border-radius:999px;padding:6px 12px;font:600 13px Inter,sans-serif;cursor:pointer;text-decoration:none}' +
    '.aka-acts .wa{background:#25d366;border-color:#25d366;color:#fff}' +
    '.aka-acts .rd{background:#c8102e;border-color:#c8102e;color:#fff}' +
    '.aka-typ{align-self:flex-start;background:#fff;border-radius:16px;padding:10px 14px;color:#8a90a8}' +
    '.aka-f{display:flex;gap:8px;padding:12px;border-top:1px solid #e6e9f2;background:#fff}' +
    '.aka-f input{flex:1;min-width:0;border:1px solid #d6dcef;border-radius:999px;padding:10px 14px;font:15px Inter,sans-serif;outline:none}' +
    '.aka-f input:focus{border-color:#1b2a6b}' +
    '.aka-f button{width:44px;height:44px;border:0;border-radius:50%;background:#c8102e;color:#fff;font-size:18px;cursor:pointer}' +
    '.aka-note{font-size:11px;color:#8a90a8;text-align:center;padding:0 12px 8px;background:#fff}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- markup ---------- */
  var btn = document.createElement('button');
  btn.className = 'aka-btn'; btn.type = 'button'; btn.setAttribute('aria-label', 'Ask the Al Kissan Foods Assistant');
  btn.innerHTML = '<img src="' + LOGO + '" alt=""><i class="dot"></i><span>Ask Al Kissan Foods<sup style="font-size:.55em;margin-left:1px">TM</sup></span>';
  var box = document.createElement('div');
  box.className = 'aka'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Al Kissan Foods Assistant');
  box.innerHTML = '<div class="aka-hd"><img src="' + LOGO + '" alt=""><div><b>Al Kissan Foods<sup style="font-size:.55em;margin-left:1px">TM</sup> Assistant</b><small>Urdu · English · Roman Urdu · Orders</small></div><button type="button" aria-label="Close">×</button></div>' +
    '<div class="aka-log" aria-live="polite"></div>' +
    '<form class="aka-f"><input type="text" placeholder="Sawal likhein… / Type here… / یہاں لکھیں" aria-label="Your question" autocomplete="off"><button type="submit" aria-label="Send">➤</button></form>' +
    '<div class="aka-note">Jis sawal ka jawab yahan na mile, hamari team WhatsApp par jawab degi.</div>';
  document.body.appendChild(btn); document.body.appendChild(box);
  var log = box.querySelector('.aka-log'), form = box.querySelector('form'), input = form.querySelector('input');
  var history = [];

  function scroll() { log.scrollTop = log.scrollHeight; }
  function say(html, who) {
    var d = document.createElement('div'); d.className = 'aka-m ' + (who || 'b'); d.innerHTML = html; log.appendChild(d); scroll();
    history.push((who === 'u' ? 'Customer: ' : 'Assistant: ') + d.textContent);
  }
  function acts(list) {
    var d = document.createElement('div'); d.className = 'aka-acts';
    list.forEach(function (a) {
      var el;
      if (a.href) { el = document.createElement('a'); el.href = a.href; if (/^https?:/.test(a.href)) { el.target = '_blank'; el.rel = 'noopener'; } }
      else { el = document.createElement('button'); el.type = 'button'; el.addEventListener('click', function () { if (a.ask) ask(a.ask); if (a.run) a.run(); }); }
      el.textContent = a.t; if (a.c) el.className = a.c; d.appendChild(el);
    });
    log.appendChild(d); scroll();
  }
  var MENU = [
    { t: '💰 Prices', ask: 'Prices' }, { t: '🩺 Sugar Patients', ask: 'Sugar ke mareez ke liye kaun sa atta?' },
    { t: '🌾 Gluten Free', ask: 'Gluten free atta' }, { t: '📍 Find A Store', ask: 'Store kahan hai?' },
    { t: '🚚 Delivery & Payment', ask: 'Delivery aur payment' }, { t: '🤝 Wholesale', ask: 'Wholesale rates' },
    { t: '🥗 Diet Plan', ask: 'Diet plan' }, { t: '🛒 Order Now', run: function () { startOrder(null, 'ro'); } }
  ];
  function orderBtn(label, text) { return { t: label, href: wa(text), c: 'wa' }; }

  function product(key) {
    var p = P[key];
    var h = '<b>' + esc(p.name) + '</b> · ' + p.ur + '\n';
    if (p.soon) h += '<b>Coming Soon</b>. Launch hote hi WhatsApp par bata diya jayega.\n';
    else h += p.packs.map(function (x) { return x[0] + ': <b>' + rs(x[1]) + '</b>'; }).join(' · ') + ' (free delivery)\n';
    h += '<b>Ajza:</b> ' + p.ing.join(', ') + '\n<b>Fayde:</b><ul>' + p.ben.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>';
    say(h);
    if (p.soon) acts([orderBtn('Notify Me On WhatsApp', 'Assalam-o-Alaikum, please tell me when Al Kissan ' + p.name + ' is available.'), { t: 'Other Flours', ask: 'Prices' }]);
    else acts(p.packs.map(function (x) { return orderBtn('Order ' + x[0], 'Assalam-o-Alaikum, I want to order Al Kissan ' + p.name + ' ' + x[0] + '.'); }).concat([{ t: 'Find A Store', ask: 'Store kahan hai?' }]));
  }

  function storesIn(city) {
    loadStores().then(function (d) {
      var c = city.toLowerCase();
      var list = d.filter(function (s) { return (s.c || '').toLowerCase() === c; });
      if (!list.length) list = d.filter(function (s) { return ((s.a || '') + ' ' + (s.n || '')).toLowerCase().indexOf(c) > -1; });
      if (!list.length) {
        say('Abhi <b>' + esc(city) + '</b> mein hamara koi partner store list mein nahi hai. Ghar par free delivery mangwa sakte hain (Cash On Delivery).');
        acts([orderBtn('Order On WhatsApp', 'Assalam-o-Alaikum, I am in ' + city + ' and want to order Al Kissan atta.'), { t: 'All Cities', ask: 'Store kahan hai?' }]);
        return;
      }
      var h = '<b>' + esc(list[0].c || city) + '</b> mein ' + list.length + ' partner store' + (list.length > 1 ? 's' : '') + ' Al Kissan atta bechte hain:<ul>' +
        list.slice(0, 8).map(function (s) { return '<li><b>' + esc(s.n) + '</b><br>' + esc(s.a || '') + (s.la ? ' · <a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=' + s.la + ',' + s.ln + '">Directions</a>' : '') + '</li>'; }).join('') + '</ul>' +
        (list.length > 8 ? '\n+' + (list.length - 8) + ' aur stores neeche "Find Nearest Store" mein.' : '');
      say(h);
      acts([{ t: 'Show On Page', run: function () { close(); location.hash = '#stores'; } }, orderBtn('Home Delivery Instead', 'Assalam-o-Alaikum, I want to order Al Kissan atta with free delivery.')]);
    });
  }
  function cityMenu() {
    loadStores().then(function (d) {
      var by = {}; d.forEach(function (s) { if (s.c) by[s.c] = (by[s.c] || 0) + 1; });
      var cs = Object.keys(by).sort(function (a, b) { return by[b] - by[a]; });
      say('Al Kissan atta <b>' + d.length + ' partner stores</b> par ' + cs.length + ' shehron mein milta hai. Apna shehar chunein ya likhein:');
      acts(cs.slice(0, 10).map(function (c) { return { t: c + ' (' + by[c] + ')', run: function () { say(esc(c), 'u'); storesIn(c); } }; })
        .concat([{ t: '📍 Near Me', c: 'rd', run: function () { close(); location.hash = '#stores'; var b = document.getElementById('locBtn'); if (b) setTimeout(function () { b.click(); }, 400); } }]));
    });
  }

  var hist = [], aiOn = false, flow = null;
  fetch(API + '/api/ai/status').then(function (r) { return r.json(); }).then(function (d) { aiOn = !!(d && d.enabled); }).catch(function () {});
  function lang(t) {
    if (/[\u0600-\u06FF]/.test(t)) return 'ur';
    var w = ' ' + t.toLowerCase().replace(/[^a-z ]/g, ' ') + ' ';
    var ro = (w.match(/ (hai|hain|kya|ka|ki|ke|mein|main|mujhe|aap|ap|kaise|kahan|chahiye|kitne|kitna|ko|se|nahi|haan|jee|ji|karna|karen|batao|bataen|acha|theek|kon|kaun|wala|wali) /g) || []).length;
    var en = (w.match(/ (the|is|are|what|how|where|which|do|does|you|your|i|my|want|need|price|can|please|for|of|and|to|with|have) /g) || []).length;
    return en > ro ? 'en' : 'ro';
  }
  function L(l, ro, en, ur) { return l === 'en' ? en : l === 'ur' ? ur : ro; }
  function aiAnswer(raw, l) {
    var t = document.createElement('div'); t.className = 'aka-typ'; t.textContent = L(l, 'soch raha hoon…', 'thinking…', 'سوچ رہا ہوں…'); log.appendChild(t); scroll();
    fetch(API + '/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: raw, history: hist.slice(-6) }) })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) {
        t.remove();
        say(esc(d.reply).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<b>$1</b>'));
        hist.push({ role: 'model', text: d.reply });
        acts([{ t: L(l, '🛒 Order Karein', '🛒 Order Now', '🛒 آرڈر کریں'), run: startOrder }, orderBtn(L(l, 'WhatsApp Par Baat', 'Chat On WhatsApp', 'واٹس ایپ پر بات'), 'Assalam-o-Alaikum, mera sawal hai: ' + raw)]);
      })
      .catch(function () { t.remove(); noAnswer(raw, l); });
  }
  function noAnswer(raw, l) {
    say(L(l, 'Main aap ko Al Kissan ke baare mein <b>sab kuch</b> bata sakta hoon: qeematein, har atte ke ajza aur fayde, 10 grains ki poori tafseel, certificates aur registration, qareebi store, delivery, wholesale aur order.\nNeeche se chunein ya chhota sa sawal likhein, maslan: <i>bajra ke fayde</i>, <i>sugar ke liye atta</i>, <i>2 bag 5kg chahiye</i>.',
      'I can tell you <b>everything</b> about Al Kissan: prices, what is in each atta and its benefits, full details of all 10 grains, certificates and registration, the nearest store, delivery, wholesale and ordering.\nChoose below or ask a short question, for example: <i>benefits of millet</i>, <i>atta for sugar</i>, <i>I want 2 bags of 5 kg</i>.',
      'میں آپ کو الکسان کے بارے میں <b>سب کچھ</b> بتا سکتا ہوں: قیمتیں، ہر آٹے کے اجزاء اور فائدے، 10 اناج کی مکمل تفصیل، سرٹیفکیٹ اور رجسٹریشن، قریبی سٹور، ڈیلیوری، ہول سیل اور آرڈر۔\nنیچے سے چنیں یا مختصر سوال لکھیں، مثلاً: <i>باجرے کے فائدے</i>، <i>شوگر کے لیے آٹا</i>، <i>2 بیگ 5 کلو چاہیے</i>۔'));
    acts(MENU.concat([{ t: L(l, '🌾 Saare Grains', '🌾 All Grains', '🌾 تمام اناج'), href: '/grains' }, orderBtn(L(l, 'WhatsApp Par Baat', 'Chat On WhatsApp', 'واٹس ایپ پر بات'), 'Assalam-o-Alaikum, mera sawal hai: ' + raw)]));
  }
  /* ---- order inside the chat: product → quantity → name → phone → city → address → WhatsApp ---- */
  var OPC = [['mg5', 'Multigrain Atta 5 KG', 2450], ['mg25', 'Multigrain Atta 2.5 KG', 1450], ['gf', 'Gluten Free Atta 2 KG', 1550], ['barley', 'Barley Atta 1 KG', 650]];
  function startOrder(pre, l) {
    l = l || 'ro';
    flow = { step: 'product', items: [], l: l };
    var p = pre && OPC.filter(function (o) { return o[0] === pre; })[0];
    if (p) { flow.cur = p; flow.step = 'qty'; return askQty(); }
    say(L(l, '🛒 Zaroor! Kaun sa Al Kissan atta chahiye?', '🛒 Sure! Which Al Kissan atta would you like?', '🛒 ضرور! کون سا الکسان آٹا چاہیے؟'));
    acts(OPC.map(function (o) { return { t: o[1] + ' · ' + rs(o[2]), run: function () { say(esc(o[1]), 'u'); flow.cur = o; flow.step = 'qty'; askQty(); } }; }));
  }
  function askQty() {
    var l = flow.l;
    say(L(l, '<b>' + flow.cur[1] + '</b>: kitne packet?', '<b>' + flow.cur[1] + '</b>: how many packs?', '<b>' + flow.cur[1] + '</b>: کتنے پیکٹ؟'));
    acts([1, 2, 3, 4, 5].map(function (n) { return { t: String(n), run: function () { say(String(n), 'u'); gotQty(n); } }; }));
  }
  function gotQty(n) {
    flow.items.push([flow.cur[1], n, flow.cur[2]]); flow.step = 'more';
    var l = flow.l;
    say(L(l, 'Theek hai. Aur koi atta add karna hai?', 'Done. Add another Al Kissan atta?', 'ٹھیک ہے۔ اور کوئی آٹا شامل کرنا ہے؟'));
    acts([{ t: L(l, '➕ Aur Add Karein', '➕ Add More', '➕ اور شامل کریں'), run: function () { flow.step = 'product'; startOrderKeep(); } },
          { t: L(l, '✅ Bas, Aage Chalein', '✅ That\'s All', '✅ بس، آگے چلیں'), c: 'rd', run: function () {
            var pf = profile();
            if (pf.n && pf.ph && pf.c && pf.a) { flow.name = pf.n; flow.phone = pf.ph; flow.city = pf.c; flow.addr = pf.a; say(L(l, 'Aap ki saved maloomat istemal kar raha hoon: ', 'Using your saved details: ', 'آپ کی محفوظ معلومات استعمال کر رہا ہوں: ') + esc(pf.n + ', ' + pf.ph + ', ' + pf.c)); return finishOrder(); }
            flow.step = 'name'; if (pf.n) { flow.name = pf.n; flow.step = 'phone'; say(L(l, 'Naam: ', 'Name: ', 'نام: ') + esc(pf.n) + '\n' + L(l, 'Phone / WhatsApp number:', 'Phone / WhatsApp number:', 'فون / واٹس ایپ نمبر:')); }
            else say(L(l, 'Apna naam likhein:', 'Your name please:', 'اپنا نام لکھیں:'));
            input.focus(); } }]);
  }
  function startOrderKeep() {
    var l = flow.l;
    acts(OPC.map(function (o) { return { t: o[1] + ' · ' + rs(o[2]), run: function () { say(esc(o[1]), 'u'); flow.cur = o; flow.step = 'qty'; askQty(); } }; }));
  }
  function orderStep(text) {
    var l = flow.l, v = text.trim();
    if (flow.step === 'qty') { var n = parseInt(v, 10); if (n > 0 && n < 500) return gotQty(n); say(L(l, 'Packet ki ginti number mein likhein (maslan 2).', 'Please type the number of packs (e.g. 2).', 'پیکٹ کی تعداد نمبر میں لکھیں (مثلاً 2)۔')); return; }
    if (flow.step === 'name') { flow.name = v; flow.step = 'phone'; say(L(l, 'Phone / WhatsApp number:', 'Phone / WhatsApp number:', 'فون / واٹس ایپ نمبر:')); return; }
    if (flow.step === 'phone') { if (v.replace(/\D/g, '').length < 10) { say(L(l, 'Sahi phone number likhein (03XX-XXXXXXX).', 'Please type a correct phone number (03XX-XXXXXXX).', 'درست فون نمبر لکھیں (03XX-XXXXXXX)۔')); return; } flow.phone = v; flow.step = 'city'; say(L(l, 'Shehar:', 'City:', 'شہر:')); return; }
    if (flow.step === 'city') { flow.city = v; flow.step = 'addr'; say(L(l, 'Poora pata (ghar / gali / area):', 'Full address (house / street / area):', 'مکمل پتہ (گھر / گلی / علاقہ):')); return; }
    if (flow.step === 'addr') { flow.addr = v; saveProfile({ n: flow.name, ph: flow.phone, c: flow.city, a: flow.addr }); return finishOrder(); }
    if (flow.step === 'product' || flow.step === 'more') { flow = null; return reply(text); }
  }
  function finishOrder() {
    var l = flow.l, tot = 0;
    var lines = flow.items.map(function (i) { tot += i[1] * i[2]; return '• ' + i[0] + ' × ' + i[1] + ' = ' + rs(i[1] * i[2]); }).join('\n');
    var d = new Date(Date.now() + 5 * 3600 * 1000);
    var id = 'AK-' + String(d.getUTCDate()).padStart(2, '0') + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + Math.floor(1000 + Math.random() * 9000);
    var msg = '*NEW ORDER ' + id + '* (alkissanfoods.com assistant)\n\n' + lines + '\n*Total: ' + rs(tot) + '* (free delivery, Cash On Delivery)\n\nName: ' + flow.name + '\nPhone: ' + flow.phone + '\nCity: ' + flow.city + '\nAddress: ' + flow.addr + '\n\nPlease confirm my order.';
    say(L(l, '<b>Aap ka order ' + id + '</b>\n', '<b>Your order ' + id + '</b>\n', '<b>آپ کا آرڈر ' + id + '</b>\n') + esc(lines) + '\n<b>Total: ' + rs(tot) + '</b> · Free delivery · Cash On Delivery\n' + esc(flow.name + ', ' + flow.phone + ', ' + flow.city + ', ' + flow.addr) + '\n\n' +
      L(l, 'Neeche button dabayein, WhatsApp khulega: wahan <b>Send</b> dabayein. Al Kissan ki team order confirm karegi.', 'Tap the button, WhatsApp opens: press <b>Send</b> there. The Al Kissan team will confirm your order.', 'نیچے بٹن دبائیں، واٹس ایپ کھلے گا: وہاں <b>Send</b> دبائیں۔ الکسان کی ٹیم آرڈر کنفرم کرے گی۔'));
    acts([{ t: L(l, '✅ Order WhatsApp Par Bhejein', '✅ Send Order On WhatsApp', '✅ آرڈر واٹس ایپ پر بھیجیں'), c: 'wa', run: function () {
      window.open(wa(msg), '_blank', 'noopener');
      try { if (window.fbq) fbq('track', 'Lead', { value: tot, currency: 'PKR' }); if (window.gtag) gtag('event', 'generate_lead', { value: tot, currency: 'PKR' }); } catch (e) {}
      say(L(l, 'Shukriya! 🌾 Al Kissan ka order WhatsApp par tayyar hai. Send dabana na bhoolein.', 'Thank you! 🌾 Your Al Kissan order is ready in WhatsApp. Don\'t forget to press Send.', 'شکریہ! 🌾 الکسان کا آرڈر واٹس ایپ پر تیار ہے۔ Send دبانا نہ بھولیں۔'));
    } }]);
    flow = null;
  }

  /* ---- Al Kissan knowledge: each entry answers when ALL its word groups match ---- */
  var MGW = ['multigrain', 'multi grain', 'malti', 'ملٹی', 'sugar free atta', 'شوگر فری'];
  var GFW = ['gluten free', 'gluten-free', 'glutin free', 'گلوٹن فری'];
  var KB = [
    { n: [MGW, ['gluten', 'گلوٹن']], x: GFW,
      ro: '<b>Multigrain Atta mein gluten hota hai</b>, kyun ke is mein gandum aur jau (barley) shamil hain. Gluten ya gandum ki allergy ho to <b>Al Kissan Gluten Free Atta</b> lein: is mein gandum aur jau nahi.',
      en: '<b>Multigrain Atta does contain gluten</b> because it has wheat and barley. For a gluten or wheat allergy, choose <b>Al Kissan Gluten Free Atta</b>: it has no wheat and no barley.',
      ur: '<b>ملٹی گرین آٹے میں گلوٹن ہوتا ہے</b> کیونکہ اس میں گندم اور جو شامل ہیں۔ گلوٹن یا گندم کی الرجی ہو تو <b>الکسان گلوٹن فری آٹا</b> لیں، اس میں گندم اور جو نہیں۔', a: ['gf'] },
    { n: [['sugar free', 'شوگر فری', 'sugarfree'], ['matlab', 'meaning', 'mean', 'kya hai', 'what is', 'cheeni', 'چینی', 'مطلب']],
      ro: '<b>Sugar Free Atta</b> ka matlab: is mein <b>alag se cheeni nahi</b> dali jati, aur is ke 9 ajza fibre se bharpoor hain jo khoon mein sugar ko aahista barhne dete hain. Yeh khuraak hai, dawai nahi: sugar ki dawai doctor ke mashware ke baghair band na karein.',
      en: '<b>Sugar Free Atta</b> means <b>no added sugar</b>, and its 9 fibre-rich grains help blood sugar rise more slowly. It is food, not medicine: do not stop diabetes medicine without your doctor.',
      ur: '<b>شوگر فری آٹے</b> کا مطلب: اس میں <b>الگ سے چینی نہیں</b> ڈالی جاتی، اور اس کے 9 اجزاء فائبر سے بھرپور ہیں جو خون میں شوگر کو آہستہ بڑھنے دیتے ہیں۔ یہ خوراک ہے، دوا نہیں: شوگر کی دوا ڈاکٹر کے مشورے کے بغیر بند نہ کریں۔', a: ['mg'] },
    { n: [['ilaj', 'ilaaj', 'cure', 'khatam', 'theek ho', 'thek ho', 'دوا', 'علاج', 'medicine', 'dawai', 'dawa ']],
      ro: 'Al Kissan atta <b>sehatmand khuraak</b> hai, kisi beemari ka ilaj ya dawai nahi. Sugar, BP ya kisi aur beemari mein apni dawai doctor ke mashware se hi lein. Khuraak ke liye hamari AI Nutritionist Dr. Saira se personal diet plan bhi banwa sakte hain.',
      en: 'Al Kissan atta is <b>healthy food</b>, not a cure or medicine. For sugar, BP or any illness, keep taking your medicine as your doctor advises. For your diet, our AI Nutritionist Dr. Saira can make a personal plan.',
      ur: 'الکسان آٹا <b>صحت مند خوراک</b> ہے، کسی بیماری کا علاج یا دوا نہیں۔ شوگر، بلڈ پریشر یا کسی اور بیماری میں اپنی دوا ڈاکٹر کے مشورے سے ہی لیں۔ خوراک کے لیے ہماری اے آئی نیوٹریشنسٹ ڈاکٹر سائرہ سے ذاتی ڈائٹ پلان بھی بنوا سکتے ہیں۔', a: ['diet'] },
    { n: [['roti', 'chapati', 'گوندھ', 'goondh', 'gundh', 'knead', 'dough', ' pani', 'روٹی', 'kaise pakay', 'how to make', 'how to use', 'istemal', 'استعمال']],
      ro: '<b>Roti banane ka tareeqa</b>: atta aam atte ki tarah <b>neem garam pani</b> se narm goondhein aur <b>15–20 minute dhak kar</b> rakh dein, phir roti banayein. Multigrain se roti, paratha aur puri sab ban jati hai.\n<b>Gluten Free Atta</b> mein khinchao kam hota hai: thora zyada neem garam pani lein, atta naram rakhein, aur roti haath se ya plastic sheet ke beech bel kar halki aanch par pakayein.',
      en: '<b>How to make roti</b>: knead it like normal atta with <b>lukewarm water</b> into a soft dough and <b>rest it covered for 15–20 minutes</b>. Multigrain makes roti, paratha and puri.\n<b>Gluten Free Atta</b> stretches less: use a little more lukewarm water, keep the dough soft, pat or roll it between plastic sheets and cook on medium heat.',
      ur: '<b>روٹی بنانے کا طریقہ</b>: آٹا عام آٹے کی طرح <b>نیم گرم پانی</b> سے نرم گوندھیں اور <b>15–20 منٹ ڈھک کر</b> رکھ دیں، پھر روٹی بنائیں۔ ملٹی گرین سے روٹی، پراٹھا اور پوری سب بن جاتی ہیں۔\n<b>گلوٹن فری آٹے</b> میں کھنچاؤ کم ہوتا ہے: تھوڑا زیادہ نیم گرم پانی لیں، آٹا نرم رکھیں، اور روٹی ہاتھ سے یا پلاسٹک شیٹ کے بیچ بیل کر ہلکی آنچ پر پکائیں۔' },
    { n: [['expiry', 'expire', 'shelf', 'kitne mahine', 'store kaise', 'rakhna', 'محفوظ', 'میعاد', 'expiry date']],
      ro: 'Har pack par <b>manufacturing aur expiry date</b> likhi hoti hai, wahi dekhein. Atta <b>thandi, khushk jagah</b> par, <b>band dabbe</b> mein rakhein, nami aur dhoop se bachayein. Pack khulne ke baad jaldi istemal kar lein.',
      en: 'Every pack shows its <b>manufacturing and expiry date</b>; please follow that. Keep the atta in a <b>cool, dry place</b> in an <b>airtight container</b>, away from moisture and sun, and use it soon after opening.',
      ur: 'ہر پیک پر <b>تیاری اور میعاد کی تاریخ</b> لکھی ہوتی ہے، وہی دیکھیں۔ آٹا <b>ٹھنڈی، خشک جگہ</b> پر <b>بند ڈبے</b> میں رکھیں، نمی اور دھوپ سے بچائیں۔ پیک کھلنے کے بعد جلدی استعمال کر لیں۔' },
    { n: [[' bach', 'kids', 'child', ' بچ', 'budh', ' old ', 'elder', 'buzurg', 'بزرگ', 'family', 'ghar wale', 'sab log', 'گھر']],
      ro: 'Haan, <b>Multigrain Atta poore ghar ke liye</b> hai: bachay, bare aur buzurg sab kha sakte hain. Gluten allergy wale <b>Gluten Free Atta</b> lein. Chhote bachon (1 saal se kam) ya kisi khaas beemari mein apne doctor se poochh lein.',
      en: 'Yes, <b>Multigrain Atta is for the whole family</b>: children, adults and elders. Anyone with a gluten allergy should take <b>Gluten Free Atta</b>. For babies under one year or a special illness, ask your doctor.',
      ur: 'جی ہاں، <b>ملٹی گرین آٹا پورے گھر کے لیے</b> ہے: بچے، بڑے اور بزرگ سب کھا سکتے ہیں۔ گلوٹن الرجی والے <b>گلوٹن فری آٹا</b> لیں۔ ایک سال سے چھوٹے بچوں یا کسی خاص بیماری میں اپنے ڈاکٹر سے پوچھ لیں۔' },
    { n: [['pregnan', 'hamla', 'حاملہ', 'feeding', 'doodh pila']],
      ro: 'Haamla ya doodh pilane wali maaon ke liye fibre wali khuraak achi hoti hai, magar apni khuraak <b>apni doctor ke mashware</b> se tay karein. Hamari AI Nutritionist Dr. Saira aap ke liye personal diet plan bana sakti hain.',
      en: 'Fibre-rich food is generally good during pregnancy and breastfeeding, but please plan your diet <b>with your own doctor</b>. Our AI Nutritionist Dr. Saira can also make a personal diet plan for you.',
      ur: 'حاملہ یا دودھ پلانے والی ماؤں کے لیے فائبر والی خوراک اچھی ہوتی ہے، مگر اپنی خوراک <b>اپنی ڈاکٹر کے مشورے</b> سے طے کریں۔ ہماری اے آئی نیوٹریشنسٹ ڈاکٹر سائرہ آپ کے لیے ذاتی ڈائٹ پلان بنا سکتی ہیں۔', a: ['diet'] },
    { n: [['bp', 'blood pressure', 'بلڈ پریشر', 'cholest', 'کولیسٹرول', 'heart', 'dil ', 'دل', 'thyroid', 'تھائیرائیڈ', 'uric', 'kidney', 'گردے']],
      ro: '<b>BP, cholesterol, dil ya thyroid</b> ka khayal rakhne walon ke liye <b>Multigrain Atta</b> (fibre, Vitamin B/E, magnesium) aur <b>Barley (Jau) Atta</b> achi khuraak hain. Dawai doctor ke mashware se hi chalayein. Apni beemari ke hisaab se khuraak ke liye <b>personal diet plan</b> banwa lein.',
      en: 'For <b>BP, cholesterol, heart or thyroid</b> care, <b>Multigrain Atta</b> (fibre, Vitamin B/E, magnesium) and <b>Barley Atta</b> are good foods. Keep your medicine as your doctor advises, and get a <b>personal diet plan</b> for your condition.',
      ur: '<b>بلڈ پریشر، کولیسٹرول، دل یا تھائیرائیڈ</b> کا خیال رکھنے والوں کے لیے <b>ملٹی گرین آٹا</b> (فائبر، وٹامن بی/ای، میگنیشیم) اور <b>جو کا آٹا</b> اچھی خوراک ہیں۔ دوا ڈاکٹر کے مشورے سے ہی لیں۔ اپنی بیماری کے حساب سے <b>ذاتی ڈائٹ پلان</b> بنوا لیں۔', a: ['mg', 'diet'] },
    { n: [['track', 'status', 'kab aye', 'kab ayega', 'kab milega', 'nahi aya', 'nahi mila', 'کب ملے', 'نہیں ملا']],
      ro: 'Apne order ka haal jaanne ke liye <b>order number (AK-…)</b> aur naam WhatsApp ' + '0300-4809083' + ' par bhej dein, team foran batayegi.',
      en: 'To check your order, send your <b>order number (AK-…)</b> and name on WhatsApp 0300-4809083 and the team will update you.',
      ur: 'اپنے آرڈر کا حال جاننے کے لیے <b>آرڈر نمبر (AK-…)</b> اور نام واٹس ایپ 0300-4809083 پر بھیج دیں، ٹیم فوراً بتائے گی۔', a: ['wa:Assalam-o-Alaikum, mera order number ___ hai, status bata dein.'] },
    { n: [['complain', 'shikayat', 'شکایت', 'kharab nikla', 'damage', 'phat', 'ٹوٹ', 'خراب']],
      ro: 'Maazrat! Masle ki <b>tasveer</b>, order number aur naam WhatsApp 0300-4809083 par bhej dein. Al Kissan par <b>14 din ki money back guarantee</b> hai: team masla hal karegi.',
      en: 'Sorry about that! Send a <b>photo</b> of the problem with your order number and name on WhatsApp 0300-4809083. Al Kissan has a <b>14-day money back guarantee</b>, and the team will sort it out.',
      ur: 'معذرت! مسئلے کی <b>تصویر</b>، آرڈر نمبر اور نام واٹس ایپ 0300-4809083 پر بھیج دیں۔ الکسان پر <b>14 دن کی منی بیک گارنٹی</b> ہے، ٹیم مسئلہ حل کرے گی۔', a: ['wa:Assalam-o-Alaikum, mujhe apne order mein masla hai.'] },
    { n: [['company', 'kaun ho', 'who are', 'about', 'malik', 'owner', 'kahan se', 'factory', 'banate', 'کمپنی', 'فیکٹری', 'ak organics']],
      ro: '<b>Al Kissan Foods</b> <b>AK Organics Food Pvt. Ltd<sup style="font-size:.6em">®</sup></b> ka brand hai, Lahore, Pakistan. Hum Pakistan ka pehla <b>Sugar Free Multigrain Atta</b>, Gluten Free Atta aur Barley Atta banate hain: Halal, ISO 22000, Punjab Food Authority licensed, PCSIR aur Qarshi lab tested.\nOffice: Office 305, Sector A2, Block 4, Haider Road, Township, Lahore.',
      en: '<b>Al Kissan Foods</b> is a brand of <b>AK Organics Food Pvt. Ltd<sup style="font-size:.6em">®</sup></b>, Lahore, Pakistan. We make Pakistan\'s first <b>Sugar Free Multigrain Atta</b>, plus Gluten Free and Barley Atta: Halal, ISO 22000, Punjab Food Authority licensed, PCSIR and Qarshi lab tested.\nOffice: Office 305, Sector A2, Block 4, Haider Road, Township, Lahore.',
      ur: '<b>الکسان فوڈز</b> <b>اے کے آرگینکس فوڈ پرائیویٹ لمیٹڈ</b> کا برانڈ ہے، لاہور، پاکستان۔ ہم پاکستان کا پہلا <b>شوگر فری ملٹی گرین آٹا</b>، گلوٹن فری آٹا اور جو کا آٹا بناتے ہیں: حلال، ISO 22000، پنجاب فوڈ اتھارٹی لائسنس یافتہ، PCSIR اور قرشی لیب ٹیسٹڈ۔\nدفتر: آفس 305، سیکٹر A2، بلاک 4، حیدر روڈ، ٹاؤن شپ، لاہور۔' },
    { n: [['preserv', 'chemical', 'کیمیکل', 'milawat', 'ملاوٹ', 'natural', 'organic', 'pure', 'khalis', 'خالص']],
      ro: 'Al Kissan atta <b>100% natural</b> ajza se bana hai, lab tested (PCSIR aur Qarshi) aur Punjab Food Authority licensed hai. Ajza pack par likhe hain.',
      en: 'Al Kissan atta is made from <b>100% natural</b> grains, lab tested (PCSIR and Qarshi) and licensed by the Punjab Food Authority. The ingredients are printed on every pack.',
      ur: 'الکسان آٹا <b>100% قدرتی</b> اجزاء سے بنا ہے، لیب ٹیسٹڈ (PCSIR اور قرشی) اور پنجاب فوڈ اتھارٹی سے لائسنس یافتہ ہے۔ اجزاء پیک پر لکھے ہیں۔' },
    { n: [['job', 'naukri', 'نوکری', 'career', 'vacancy', 'hiring', 'salesman', 'rozgar']],
      ro: 'Naukri ya sales team ke liye apna naam, shehar aur tajurba WhatsApp 0300-4809083 par bhej dein. Apne shehar mein Al Kissan ki distribution lena chahein to <b>Wholesale & Distribution</b> form bhi bhar sakte hain.',
      en: 'For jobs or the sales team, send your name, city and experience on WhatsApp 0300-4809083. To take Al Kissan distribution in your city, fill the <b>Wholesale & Distribution</b> form.',
      ur: 'نوکری یا سیلز ٹیم کے لیے اپنا نام، شہر اور تجربہ واٹس ایپ 0300-4809083 پر بھیج دیں۔ اپنے شہر میں الکسان کی ڈسٹری بیوشن لینا چاہیں تو <b>ہول سیل اینڈ ڈسٹری بیوشن</b> فارم بھی بھر سکتے ہیں۔', a: ['dist'] },
    { n: [['abroad', 'bahar', 'dubai', 'uae', 'saudi', ' uk ', 'usa', 'canada', 'international', 'export', 'باہر', 'ملک']],
      ro: 'Abhi free delivery <b>Pakistan ke andar</b> hai. Bahar ke mulk ke liye ya export ke liye apni maloomat WhatsApp 0300-4809083 par bhejein, team aap se baat karegi.',
      en: 'Free delivery is currently <b>within Pakistan</b>. For other countries or export, send your details on WhatsApp 0300-4809083 and the team will talk to you.',
      ur: 'ابھی مفت ڈیلیوری <b>پاکستان کے اندر</b> ہے۔ بیرون ملک یا ایکسپورٹ کے لیے اپنی معلومات واٹس ایپ 0300-4809083 پر بھیجیں، ٹیم آپ سے بات کرے گی۔' },
    { n: [['corn', 'makai', 'makki', 'مکئی', 'chakki', 'چکی'], ['kab', 'when', 'available', 'milega', 'aayega', 'کب']],
      ro: '<b>Corn (Makai) Atta</b> aur <b>Chakki Atta</b> jald aa rahe hain (Coming Soon). Website par "Notify Me" dabayein ya WhatsApp par batayein, aate hi aap ko khabar karenge.',
      en: '<b>Corn Atta</b> and <b>Chakki Atta</b> are coming soon. Tap "Notify Me" on the website or tell us on WhatsApp, and we will let you know when they arrive.',
      ur: '<b>مکئی کا آٹا</b> اور <b>چکی آٹا</b> جلد آ رہے ہیں۔ ویب سائٹ پر "Notify Me" دبائیں یا واٹس ایپ پر بتائیں، آتے ہی آپ کو خبر کریں گے۔', a: ['wa:Assalam-o-Alaikum, Corn / Chakki atta aate hi mujhe bata dein.'] },
    { n: [['fee', 'fees', 'charges', 'فیس'], ['diet', 'ڈائٹ', 'plan', 'پلان']],
      ro: '<b>Personal diet plan ki fee Rs 2,000</b> (ek dafa) hai. Website par <b>/diet-plan</b> form bharein, Meezan Bank (AK Organics Food Pvt. Ltd) mein fee bhejein, aur payment ka <b>screenshot form mein hi lagayein</b>. Plan foran ban jata hai aur website se PDF download hota hai.',
      en: 'The <b>personal diet plan fee is Rs 2,000</b> (one-time). Fill the form at <b>/diet-plan</b>, pay to Meezan Bank (AK Organics Food Pvt. Ltd), and <b>attach the payment screenshot in the form</b>. The plan is made at once and you download it as a PDF.',
      ur: '<b>ذاتی ڈائٹ پلان کی فیس 2,000 روپے</b> (ایک دفعہ) ہے۔ ویب سائٹ پر <b>/diet-plan</b> فارم بھریں، میزان بینک (AK Organics Food Pvt. Ltd) میں فیس بھیجیں، اور ادائیگی کا <b>اسکرین شاٹ فارم میں ہی لگائیں</b>۔ پلان فوراً بن جاتا ہے اور ویب سائٹ سے PDF ڈاؤن لوڈ ہوتا ہے۔', a: ['diet'] },
    { n: [['kitne din', 'kitni der', 'how long', 'kab tak', 'کتنے دن', 'time lagta', 'waqt lagta'], ['deliver', 'delivery', 'ڈیلیوری', 'pohanch', 'پہنچ', 'order', 'آرڈر']],
      ro: 'Order WhatsApp par confirm hote hi aap ko <b>delivery ka din</b> bata diya jata hai (shehar ke hisaab se). Delivery <b>free</b> hai aur payment <b>Cash On Delivery</b>.',
      en: 'As soon as your order is confirmed on WhatsApp, you are told the <b>delivery day for your city</b>. Delivery is <b>free</b> and payment is <b>Cash On Delivery</b>.',
      ur: 'آرڈر واٹس ایپ پر کنفرم ہوتے ہی آپ کو <b>ڈیلیوری کا دن</b> بتا دیا جاتا ہے (شہر کے حساب سے)۔ ڈیلیوری <b>مفت</b> ہے اور ادائیگی <b>کیش آن ڈیلیوری</b>۔' },
    { n: [['minimum', 'kam az kam', 'کم از کم', 'ek packet', '1 packet', 'one pack', 'single']], x: ['wholesale', 'distribut', 'ہول سیل'],
      ro: 'Ghar ke liye <b>1 packet</b> bhi mangwa sakte hain, free delivery ke saath. Kam az kam bag ki shart sirf <b>wholesale/distribution</b> ke liye hai.',
      en: 'For home you can order even <b>1 pack</b>, with free delivery. Minimum bag quantities apply only to <b>wholesale/distribution</b>.',
      ur: 'گھر کے لیے <b>1 پیکٹ</b> بھی منگوا سکتے ہیں، مفت ڈیلیوری کے ساتھ۔ کم از کم بیگ کی شرط صرف <b>ہول سیل/ڈسٹری بیوشن</b> کے لیے ہے۔', a: ['order'] },
    { n: [['farq', 'fark', 'difference', 'فرق', ' vs ', 'better', 'behtar', 'kaun sa', 'konsa', 'kon sa', 'which', 'کون سا', 'compare']], x: ['store', 'shop', 'dukan', 'دکان', 'mart', 'city', 'shehar'],
      ro: '<b>Kaun sa atta kis ke liye?</b><ul><li><b>Multigrain (Sugar Free) Atta</b>: sugar, wazan, dil aur BP ka khayal rakhne walon aur poore ghar ke liye. 9 ajza, gandum samait.</li><li><b>Gluten Free Atta</b>: gandum/gluten allergy ya celiac walon ke liye. Gandum aur jau nahi.</li><li><b>Barley (Jau) Atta</b>: sugar control, wazan aur hazme ke liye, Multigrain ke saath mila kar bhi.</li></ul>',
      en: '<b>Which atta is for whom?</b><ul><li><b>Multigrain (Sugar Free) Atta</b>: for sugar, weight, heart and BP care, and for the whole family. 9 grains, including wheat.</li><li><b>Gluten Free Atta</b>: for wheat/gluten allergy or celiac. No wheat, no barley.</li><li><b>Barley Atta</b>: for sugar control, weight and digestion; can be mixed with Multigrain.</li></ul>',
      ur: '<b>کون سا آٹا کس کے لیے؟</b><ul><li><b>ملٹی گرین (شوگر فری) آٹا</b>: شوگر، وزن، دل اور بلڈ پریشر کا خیال رکھنے والوں اور پورے گھر کے لیے۔ 9 اجزاء، گندم سمیت۔</li><li><b>گلوٹن فری آٹا</b>: گندم/گلوٹن الرجی یا سیلیک کے لیے۔ گندم اور جو نہیں۔</li><li><b>جو کا آٹا</b>: شوگر کنٹرول، وزن اور ہاضمے کے لیے، ملٹی گرین کے ساتھ ملا کر بھی۔</li></ul>' }
  ];

  var GRAINS = [
    ['wheat', ['wheat', 'gandum', 'gundum', 'گندم'], 'Gandum (Wheat)', 'Wheat', 'گندم', 'Poori gandum: chokar samait, fibre, vitamin B aur iron.', 'Whole wheat with its bran: fibre, B vitamins and iron.', 'پوری گندم چوکر سمیت: فائبر، وٹامن بی اور آئرن۔', 'mg', 'Gluten hai: celiac ya gluten allergy wale Gluten Free Atta lein.', 'Contains gluten: people with celiac or gluten allergy should take Gluten Free Atta.', 'اس میں گلوٹن ہے: سیلیک یا گلوٹن الرجی والے گلوٹن فری آٹا لیں۔'],
    ['moringa', ['moringa', 'sohanjna', 'sohanjana', 'suhanjna', 'مورنگا', 'سہانجنا'], 'Moringa (Sohanjna)', 'Moringa', 'مورنگا (سہانجنا)', 'Pattiyon ka powder: protein, calcium, iron aur vitamin A se bharpoor.', 'Leaf powder rich in protein, calcium, iron and vitamin A.', 'پتوں کا پاؤڈر: پروٹین، کیلشیم، آئرن اور وٹامن اے سے بھرپور۔', 'mg,gf', 'Hamla mein moringa ke capsule/supplement doctor se pooch kar lein; atte mein thori miqdar khuraak hai.', 'In pregnancy, take moringa supplements only on doctor advice; the small amount in atta is food.', 'حمل میں مورنگا سپلیمنٹ ڈاکٹر سے پوچھ کر لیں؛ آٹے میں تھوڑی مقدار خوراک ہے۔'],
    ['quinoa', ['quinoa', 'kinwa', 'keenwa', 'کینوا'], 'Quinoa', 'Quinoa', 'کینوا', 'Mukammal protein (9 zaroori amino acids), magnesium aur iron; gluten free.', 'Complete protein (all 9 essential amino acids), magnesium and iron; gluten free.', 'مکمل پروٹین (9 ضروری امینو ایسڈ)، میگنیشیم اور آئرن؛ گلوٹن فری۔', 'mg,gf', '', '', ''],
    ['flaxseed', ['flax', 'alsi', 'alsee', 'linseed', 'السی'], 'Alsi (Flaxseed)', 'Flaxseed', 'السی', 'Omega-3 (ALA) aur bohat zyada fibre: dil aur qabz ke liye acha.', 'Plant omega-3 (ALA) and very high fibre: good for the heart and constipation.', 'اومیگا تھری (اے ایل اے) اور بہت زیادہ فائبر: دل اور قبض کے لیے اچھا۔', 'mg,gf', 'Pani munasib miqdar mein piyein; khoon patla karne ki dawai lene wale doctor se poochein.', 'Drink enough water; people on blood thinners should ask their doctor.', 'پانی مناسب پئیں؛ خون پتلا کرنے کی دوا لینے والے ڈاکٹر سے پوچھیں۔'],
    ['sorghum', ['sorghum', 'jowar', 'jawar', 'juwar', 'جوار'], 'Jowar (Sorghum)', 'Sorghum', 'جوار', 'Qudrati gluten free, aahista hazm hone wala nishasta: der tak energy; iron aur antioxidants.', 'Naturally gluten free; slow-digesting starch for steady energy; iron and antioxidants.', 'قدرتی گلوٹن فری؛ آہستہ ہضم ہونے والا نشاستہ: دیر تک توانائی؛ آئرن اور اینٹی آکسیڈنٹ۔', 'mg,gf', '', '', ''],
    ['millet', ['millet', 'bajra', 'bajray', 'bajre', 'باجرا', 'باجرے'], 'Bajra (Pearl Millet)', 'Pearl Millet', 'باجرا', 'Anaaj mein sab se zyada iron walon mein se; fibre se pait der tak bhara; gluten free, sardiyon ki garam energy.', 'One of the highest-iron cereals; fibre keeps you full; gluten free, warm winter energy.', 'اناج میں سب سے زیادہ آئرن والوں میں سے؛ فائبر سے پیٹ دیر تک بھرا؛ گلوٹن فری، سردیوں کی گرم توانائی۔', 'mg,gf', 'Thyroid wale bohat zyada miqdar na lein; mile jule atte mein aam miqdar theek hai.', 'Thyroid patients should avoid very large amounts; normal amounts in mixed atta are fine.', 'تھائیرائیڈ والے بہت زیادہ مقدار نہ لیں؛ ملے جلے آٹے میں عام مقدار ٹھیک ہے۔'],
    ['blackchickpeas', ['chickpea', 'chana', 'chane', 'chanay', 'چنا', 'چنے'], 'Kale Chane (Black Chickpeas)', 'Black Chickpeas', 'کالے چنے', 'Zyada protein (takreeban 20 g / 100 g), fibre aur folate; sugar aahista barhti hai.', 'High protein (about 20 g per 100 g), fibre and folate; slow sugar rise.', 'زیادہ پروٹین (تقریباً 20 گرام فی 100 گرام)، فائبر اور فولیٹ؛ شوگر آہستہ بڑھتی ہے۔', 'mg,gf', '', '', ''],
    ['rice', ['rice', 'chawal', 'chaawal', 'چاول'], 'Chawal (Rice)', 'Rice', 'چاول', 'Halka, asaani se hazm, qudrati gluten free: Gluten Free Atta ki bunyaad.', 'Light, easy to digest, naturally gluten free: the base of Gluten Free Atta.', 'ہلکا، آسانی سے ہضم، قدرتی گلوٹن فری: گلوٹن فری آٹے کی بنیاد۔', 'gf', '', '', '']
  ];
  function grainSay(g, l) {
    var inp = g[8].split(',').map(function (k) { return k === 'mg' ? L(l, 'Multigrain (Sugar Free) Atta', 'Multigrain (Sugar Free) Atta', 'ملٹی گرین (شوگر فری) آٹا') : L(l, 'Gluten Free Atta', 'Gluten Free Atta', 'گلوٹن فری آٹا'); }).join(L(l, ' aur ', ' and ', ' اور '));
    var care = L(l, g[9], g[10], g[11]);
    say('<b>' + L(l, g[2], g[3], g[4]) + '</b>\n' + L(l, g[5], g[6], g[7]) + '\n' + L(l, 'Al Kissan ye khaiton se direct leta hai. Ye in atton mein hai: ', 'Al Kissan sources it directly from the fields. It is in: ', 'الکسان یہ کھیتوں سے براہ راست لیتا ہے۔ یہ ان آٹوں میں ہے: ') + '<b>' + inp + '</b>.' + (care ? '\n<i>' + care + '</i>' : ''));
    acts([{ t: L(l, '📖 Poori Tafseel', '📖 Full Details', '📖 مکمل تفصیل'), href: '/grains/' + g[0], c: 'rd' }, { t: L(l, '🛒 Order Karein', '🛒 Order Now', '🛒 آرڈر کریں'), run: function () { startOrder(g[8].indexOf('mg') > -1 ? null : 'gf', l); } }, { t: 'Menu', run: function () { acts(MENU); } }]);
  }
  function kbFind(q) {
    var best = null, bs = 0;
    KB.forEach(function (e) {
      if (e.x && has(q, e.x)) return;
      var hits = 0, ok = true;
      e.n.forEach(function (g) { var c = 0; g.forEach(function (w) { if (q.indexOf(w) > -1) c++; }); if (!c) ok = false; hits += c; });
      if (!ok || hits < (e.m || 1)) return;
      var sc = e.n.length * 10 + hits;
      if (sc > bs) { bs = sc; best = e; }
    });
    return best;
  }
  function kbSay(e, l) {
    say(L(l, e.ro, e.en, e.ur));
    var a = (e.a || []).map(function (k) {
      if (k === 'mg') return { t: 'Multigrain Atta', run: function () { product('mg'); } };
      if (k === 'gf') return { t: 'Gluten Free Atta', run: function () { product('gf'); } };
      if (k === 'diet') return { t: L(l, '🥗 Diet Plan Banwayein', '🥗 Get A Diet Plan', '🥗 ڈائٹ پلان بنوائیں'), href: '/diet-plan', c: 'rd' };
      if (k === 'dist') return { t: 'Wholesale & Distribution', href: '/distribution' };
      if (k === 'order') return { t: L(l, '🛒 Order Karein', '🛒 Order Now', '🛒 آرڈر کریں'), run: function () { startOrder(null, l); } };
      if (k.indexOf('wa:') === 0) return orderBtn(L(l, 'WhatsApp Par Bhejein', 'Send On WhatsApp', 'واٹس ایپ پر بھیجیں'), k.slice(3));
    }).filter(Boolean);
    a.push({ t: 'Menu', run: function () { acts(MENU); } });
    acts(a);
  }

  function reply(raw) {
    var l = lang(raw);
    var q = ' ' + raw.toLowerCase().replace(/[?!.,،؟]/g, ' ').replace(/\s+/g, ' ') + ' ';
    var greet = has(q, [' hi ', ' hello', ' hey', 'salam', 'aoa', 'assalam', 'السلام', 'سلام']);
    var thanks = has(q, ['thank', 'shukria', 'shukriya', 'شکریہ', 'jazak']);
    var bye = has(q, [' bye', 'allah hafiz', 'khuda hafiz', 'اللہ حافظ']);

    var plain = q.replace(/ (hi|hello|hey|salam|aoa|assalam|o|alaikum|alaykum|walaikum|assalamualaikum|assalamoalaikum|ji|jee|sir|bhai) /g, ' ').replace(/ (hi|hello|hey|salam|aoa|assalam|o|alaikum|alaykum|walaikum|ji|jee|sir|bhai) /g, ' ').replace(/السلام|علیکم|سلام/g, '').trim();
    if (greet && plain.length < 3) {
      say(L(l, 'Wa Alaikum Assalam! 🌾 Main <b>Al Kissan Foods<sup style="font-size:.55em;margin-left:1px">TM</sup> Assistant</b> hoon. Al Kissan ke atta, qeemat, sugar ke liye sahi atta, qareebi store, delivery ya order: bataiye kya madad karoon?',
        'Wa Alaikum Assalam! 🌾 I am the <b>Al Kissan Foods<sup style="font-size:.55em;margin-left:1px">TM</sup> Assistant</b>. Ask me about Al Kissan atta, prices, the right atta for sugar, the nearest store, delivery, or place an order.',
        'وعلیکم السلام! 🌾 میں <b>الکسان فوڈز اسسٹنٹ</b> ہوں۔ الکسان کے آٹے، قیمت، شوگر کے لیے صحیح آٹا، قریبی سٹور، ڈیلیوری یا آرڈر: بتائیں کیا مدد کروں؟'));
      acts(MENU); return;
    }
    // ---- clear answers before the knowledge base: certificates, order with quantity, grains, ingredients, nutrition, office address
    var prodKw = has(q, ['multigrain', 'multi grain', 'malti', 'ملٹی', 'gluten', 'گلوٹن', 'barley', ' jau ', ' jo ', 'جو کا', 'corn', 'makai', 'makki', 'مکئی', 'chakki', 'چکی']);
    if (has(q, ['halal', ' iso', 'pfa', 'food authority', 'certif', 'licen', 'psqca', 'pcsir', 'qarshi', 'حلال', 'سرٹیفکیٹ', 'لائسنس', 'registr', 'secp', 'رجسٹر', 'trademark', 'trade mark', 'ٹریڈ مارک', 'approved', 'authentic', 'tested', 'lab test'])) {
      say(L(l, '<b>Al Kissan ke certificates aur registration:</b><ul><li><b>Punjab Food Authority (PFA)</b> licensed</li><li><b>Halal</b> certified</li><li><b>ISO 22000:2018</b> (food safety), <b>ISO 9001:2015</b> (quality), <b>ISO 50001:2018</b> (energy)</li><li><b>Pakistan Standards (PSQCA)</b></li><li>Lab tested: <b>PCSIR</b> aur <b>Qarshi Research</b></li><li><b>Fortified Flour</b> aur <b>100% Natural</b></li></ul>Company: <b>AK Organics Food Pvt. Ltd®</b>, SECP registered; brand <b>Al Kissan Foods™</b>. Saare certificates website par "Licensed And Certified" mein dekh sakte hain.',
        '<b>Al Kissan certificates and registration:</b><ul><li><b>Punjab Food Authority (PFA)</b> licensed</li><li><b>Halal</b> certified</li><li><b>ISO 22000:2018</b> (food safety), <b>ISO 9001:2015</b> (quality), <b>ISO 50001:2018</b> (energy)</li><li><b>Pakistan Standards (PSQCA)</b></li><li>Lab tested by <b>PCSIR</b> and <b>Qarshi Research</b></li><li><b>Fortified Flour</b> and <b>100% Natural</b></li></ul>Company: <b>AK Organics Food Pvt. Ltd®</b>, registered with SECP; brand <b>Al Kissan Foods™</b>. See every certificate under "Licensed And Certified" on the website.',
        '<b>الکسان کے سرٹیفکیٹ اور رجسٹریشن:</b><ul><li><b>پنجاب فوڈ اتھارٹی</b> سے لائسنس یافتہ</li><li><b>حلال</b> سرٹیفائیڈ</li><li><b>ISO 22000:2018</b> (فوڈ سیفٹی)، <b>ISO 9001:2015</b> (کوالٹی)، <b>ISO 50001:2018</b> (توانائی)</li><li><b>پاکستان سٹینڈرڈز (PSQCA)</b></li><li>لیب ٹیسٹڈ: <b>PCSIR</b> اور <b>قرشی ریسرچ</b></li><li><b>فورٹیفائیڈ آٹا</b> اور <b>100% قدرتی</b></li></ul>کمپنی: <b>AK Organics Food Pvt. Ltd®</b>، ایس ای سی پی میں رجسٹرڈ؛ برانڈ <b>الکسان فوڈز™</b>۔'));
      acts([{ t: L(l, '📜 Certificates Dekhein', '📜 See Certificates', '📜 سرٹیفکیٹ دیکھیں'), href: '/#certs', c: 'rd' }, { t: L(l, '🛒 Order Karein', '🛒 Order Now', '🛒 آرڈر کریں'), run: function () { startOrder(null, l); } }, { t: 'Menu', run: function () { acts(MENU); } }]);
      return;
    }
    var qtyM = q.match(/ (\d{1,3}) ?(bag|bags|packet|packets|pack|packs|bori|thaila|thaile|عدد|پیکٹ|بیگ)/);
    var kgM = / (5|2\.5|2|1) ?(kg|kilo|کلو)/.test(q) || /2\.5|ڈھائی|dhai/.test(q);
    if (has(q, ['chahiye', 'chahie', 'chaiye', 'chahye', 'چاہیے', 'want', 'need', ' lena', ' leni', 'bhej', 'send me', 'mangwa', 'منگوا', 'order', 'buy', 'khareed', 'kharid', 'خرید', 'آرڈر', 'de do', 'dedo', 'دے دیں']) && (qtyM || kgM)) {
      var kp = /2\.5|ڈھائی|dhai/.test(q) ? 'mg25' : has(q, ['gluten', 'گلوٹن']) ? 'gf' : has(q, ['barley', ' jau ', ' jo ', 'جو']) ? 'barley' : (/ 5 ?(kg|kilo|کلو)/.test(q) || has(q, ['multigrain', 'malti', 'ملٹی', 'sugar free'])) ? 'mg5' : / 1 ?(kg|kilo|کلو)/.test(q) ? 'barley' : / 2 ?(kg|kilo|کلو)/.test(q) ? 'gf' : null;
      var n0 = qtyM ? parseInt(qtyM[1], 10) : 0;
      var op = kp && OPC.filter(function (o) { return o[0] === kp; })[0];
      if (op && n0 > 0 && n0 < 500) { flow = { step: 'qty', items: [], l: l, cur: op }; gotQty(n0); }
      else startOrder(kp, l);
      return;
    }
    if (!prodKw) {
      for (var gi = 0; gi < GRAINS.length; gi++) { if (has(q, GRAINS[gi][1])) { grainSay(GRAINS[gi], l); return; } }
    }
    if (!prodKw && has(q, ['ingredient', 'ajza', 'اجزاء', 'kya kya', 'dala', 'daala', 'ڈالا', 'shamil', 'contain', 'made of', 'andar kya', 'what is in', "what's in", 'whats in', 'kis cheez', 'grains', 'anaj', 'اناج', 'mix'])) {
      say(L(l, '<b>Multigrain (Sugar Free) Atta</b> ke 9 ajza: ' + MG.join(', ') + '.\n<b>Gluten Free Atta</b> ke 8 ajza (gandum aur jau ke baghair): ' + GFI.join(', ') + '.\n<b>Barley Atta</b>: 100% jau.\nSab khaiton se direct, qudrati, koi chemical ya preservative nahi.',
        '<b>Multigrain (Sugar Free) Atta</b> has 9 grains: ' + MG.join(', ') + '.\n<b>Gluten Free Atta</b> has 8 (no wheat, no barley): ' + GFI.join(', ') + '.\n<b>Barley Atta</b>: 100% barley.\nAll sourced directly from the fields, natural, no chemicals or preservatives.',
        '<b>ملٹی گرین (شوگر فری) آٹا</b>: گندم، مکئی، مورنگا، کینوا، السی، جوار، باجرا، جو، کالے چنے (9 اجزاء)۔\n<b>گلوٹن فری آٹا</b>: چاول، مکئی، مورنگا، کینوا، السی، جوار، باجرا، کالے چنے (8 اجزاء، گندم اور جو کے بغیر)۔\n<b>جو کا آٹا</b>: 100% جو۔\nسب کھیتوں سے براہ راست، قدرتی، کوئی کیمیکل یا پریزرویٹو نہیں۔'));
      acts([{ t: L(l, '🌾 Har Grain Ki Tafseel', '🌾 Details Of Each Grain', '🌾 ہر اناج کی تفصیل'), href: '/grains', c: 'rd' }, { t: 'Prices', ask: 'Prices' }, { t: L(l, '🛒 Order Karein', '🛒 Order Now', '🛒 آرڈر کریں'), run: function () { startOrder(null, l); } }]);
      return;
    }
    if (has(q, ['calorie', 'calori', 'kcal', 'کیلوری', 'protein', 'پروٹین', 'fibre', 'fiber', 'فائبر', 'nutrition value', 'nutrition fact', 'غذائیت', 'carb'])) {
      say(L(l, 'Al Kissan atta <b>fibre aur protein se bharpoor</b> hai kyun ke is mein poore anaaj, alsi, kale chane, quinoa aur moringa hain. Har pack ke label par nutrition table likhi hai.\nHar grain ki 100 gram nutrition (protein, fibre, iron, calories) official sources (USDA, FAO) ke saath website ke Grains page par hai.',
        'Al Kissan atta is <b>rich in fibre and protein</b> because it uses whole grains, flaxseed, black chickpeas, quinoa and moringa. Every pack has its nutrition table on the label.\nThe per-100 g nutrition of each grain (protein, fibre, iron, calories), with official sources (USDA, FAO), is on the Grains page.',
        'الکسان آٹا <b>فائبر اور پروٹین سے بھرپور</b> ہے کیونکہ اس میں ثابت اناج، السی، کالے چنے، کینوا اور مورنگا ہیں۔ ہر پیک کے لیبل پر غذائیت کا جدول ہے۔\nہر اناج کی 100 گرام غذائیت سرکاری ذرائع (USDA، FAO) کے ساتھ ویب سائٹ کے Grains صفحے پر ہے۔'));
      acts([{ t: L(l, '🌾 Nutrition Dekhein', '🌾 See Nutrition', '🌾 غذائیت دیکھیں'), href: '/grains', c: 'rd' }, { t: 'Diet Plan', ask: 'Diet plan' }, { t: 'Menu', run: function () { acts(MENU); } }]);
      return;
    }
    if (has(q, ['address', 'adress', 'پتہ', 'office', 'دفتر', 'head office']) && !has(q, ['store', 'shop', 'dukan', 'دکان', 'mart', 'milta', 'near', 'qareeb', 'nazdeek', 'سٹور'])) {
      say('<b>Al Kissan Foods™ · AK Organics Food Pvt. Ltd®</b>\n<b>Office:</b> Office 305, Sector A2, Block 4, Haider Road, Township, Lahore\n<b>Call / WhatsApp:</b> ' + PHONE + '\n<b>Email:</b> akorganicsfoodpvtltd@gmail.com\n<b>Timing:</b> Mon–Sat, 10 AM To 6 PM');
      acts([{ t: 'Call ' + PHONE, href: 'tel:+923004809083', c: 'rd' }, { t: '📍 ' + L(l, 'Store Dhoondein', 'Find A Store', 'سٹور ڈھونڈیں'), ask: 'Store kahan hai?' }, { t: L(l, '🛒 Order Karein', '🛒 Order Now', '🛒 آرڈر کریں'), run: function () { startOrder(null, l); } }]);
      return;
    }
    var kbe = kbFind(q);
    if (kbe) { kbSay(kbe, l); return; }
    // English or Urdu-script questions go to the AI (it answers in the same language) when it is switched on
    if (aiOn && l !== 'ro' && !has(q, ['order', 'آرڈر', 'store', 'سٹور', 'دکان'])) { aiAnswer(raw, l); return; }
    // product names first
    var pk = null;
    if (has(q, ['gluten', 'glutin', 'gulten', 'glooten', 'گلوٹن', 'celiac', 'allergy', 'الرجی'])) pk = 'gf';
    else if (has(q, ['multigrain', 'multi grain', 'malti', 'ملٹی', 'sugar free atta', 'شوگر فری'])) pk = 'mg';
    else if (has(q, ['barley', ' jau ', ' jo ', ' جو ', 'جو کا'])) pk = 'barley';
    else if (has(q, ['corn', 'makai', 'makki', 'maki', 'مکئی'])) pk = 'corn';
    else if (has(q, ['chakki', 'chaki', 'چکی'])) pk = 'chakki';

    // city mentioned?
    var cityHit = null;
    if (stores) {
      var seen = {};
      stores.forEach(function (s) { if (s.c && !seen[s.c]) { seen[s.c] = 1; if (q.indexOf(' ' + s.c.toLowerCase()) > -1) cityHit = s.c; } });
    }
    var storeQ = has(q, ['store', 'shop', 'dukan', 'dokan', 'دکان', 'سٹور', 'kahan', 'kahaan', 'کہاں', 'where', 'milta', 'milega', 'near', 'qareeb', 'nazdeek', 'mart', 'location', 'address']);

    if (has(q, ['wholesale', 'whole sale', 'distribut', 'dealer', 'thok', 'ٹھوک', 'ہول سیل', 'bulk', 'agency'])) {
      say(L(l, '<b>Wholesale & Distribution rates</b> (sirf distributors ke liye):<ul><li>Multigrain 5 KG: <b>Rs 1,600</b> · kam az kam 5 bag</li><li>Multigrain 2.5 KG: <b>Rs 850</b> · kam az kam 10 bag</li><li>Gluten Free 2 KG: <b>Rs 950</b> · kam az kam 5 bag</li><li>Barley 1 KG: <b>Rs 330</b> · kam az kam 10 bag</li></ul>Booking NCS Cargo se, kharcha company ka. Payment booking slip ke baad Meezan Bank mein.', '<b>Wholesale & Distribution rates</b> (for distributors only):<ul><li>Multigrain 5 KG: <b>Rs 1,600</b> · minimum 5 bags</li><li>Multigrain 2.5 KG: <b>Rs 850</b> · minimum 10 bags</li><li>Gluten Free 2 KG: <b>Rs 950</b> · minimum 5 bags</li><li>Barley 1 KG: <b>Rs 330</b> · minimum 10 bags</li></ul>Delivery by NCS Cargo, booking paid by the company. Fill the agreement form to start.', '<b>ہول سیل اور ڈسٹری بیوشن ریٹ</b> (صرف ڈسٹری بیوٹرز کے لیے):<ul><li>ملٹی گرین 5 کلو: <b>1,600 روپے</b> · کم از کم 5 بیگ</li><li>ملٹی گرین 2.5 کلو: <b>850 روپے</b> · کم از کم 10 بیگ</li><li>گلوٹن فری 2 کلو: <b>950 روپے</b> · کم از کم 5 بیگ</li><li>جو 1 کلو: <b>330 روپے</b> · کم از کم 10 بیگ</li></ul>ڈیلیوری NCS کارگو سے، بکنگ کا خرچہ کمپنی کا۔ شروع کرنے کے لیے ایگریمنٹ فارم بھریں۔'));
      acts([{ t: 'Open Agreement Form', href: '/distribution', c: 'rd' }, orderBtn('Talk On WhatsApp', 'Assalam-o-Alaikum, I want to become an Al Kissan distributor.')]);
      return;
    }
    if (has(q, ['diet', 'dietitian', 'dietician', 'nutrition', 'ڈائٹ', 'doctor', 'dr '])) {
      say(L(l, '<b>Personal Diet Plan</b> Dr. Saira se, jo Al Kissan ki <b>AI Nutritionist</b> hain.\nUmar, qad, wazan aur goal (sugar, wazan, BP, cholesterol, thyroid, gluten) bharein, Rs 2,000 bhejein aur screenshot form mein lagayein: <b>7 din ka plan foran PDF</b> mein download karein.', '<b>Personal Diet Plan</b> from Dr. Saira, Al Kissan\'s <b>AI Nutritionist</b>.\nEnter your age, height, weight and goal (sugar, weight, BP, cholesterol, thyroid, gluten), pay Rs 2,000 and attach the screenshot in the form: <b>download your 7-day plan as a PDF</b> right away.', '<b>ذاتی ڈائٹ پلان</b> ڈاکٹر سائرہ سے، جو الکسان کی <b>اے آئی نیوٹریشنسٹ</b> ہیں۔\nعمر، قد، وزن اور مقصد (شوگر، وزن، بلڈ پریشر، کولیسٹرول، تھائیرائیڈ، گلوٹن) بھریں، 2,000 روپے بھیجیں اور اسکرین شاٹ فارم میں لگائیں: <b>7 دن کا پلان فوراً PDF</b> میں ڈاؤن لوڈ کریں۔'));
      acts([{ t: 'Make My Diet Plan', href: '/diet-plan', c: 'rd' }, orderBtn('Ask On WhatsApp', 'Assalam-o-Alaikum, I want a diet plan from Al Kissan.')]);
      return;
    }
    if (has(q, ['sugar', 'diabet', 'شوگر', 'ذیابیطس'])) {
      say(L(l, 'Sugar walon ke liye <b>Al Kissan Multigrain Atta (Sugar Free Atta)</b> banaya gaya hai: 9 qudrati ajza, fibre zyada. <b>Barley (Jau) Atta</b> bhi sugar control mein madadgar hai.\nApni dawai aur khuraak ke baare mein apne doctor se mashwara zaroor karein.', 'For sugar patients, <b>Al Kissan Multigrain Atta (Sugar Free Atta)</b> is made with 9 natural grains and high fibre. <b>Barley Atta</b> also helps with sugar control.\nPlease keep following your doctor for medicine and diet.', 'شوگر والوں کے لیے <b>الکسان ملٹی گرین آٹا (شوگر فری آٹا)</b> بنایا گیا ہے: 9 قدرتی اجزاء، زیادہ فائبر۔ <b>جو کا آٹا</b> بھی شوگر کنٹرول میں مددگار ہے۔\nاپنی دوا اور خوراک کے بارے میں اپنے ڈاکٹر سے مشورہ ضرور کریں۔'));
      acts([{ t: 'Multigrain Details', run: function () { product('mg'); } }, { t: 'Barley Details', run: function () { product('barley'); } }, { t: 'Diet Plan', ask: 'Diet plan' }]);
      return;
    }
    if (pk) { product(pk); return; }
    if (has(q, ['weight', 'wazan', 'motapa', 'وزن', 'موٹاپا', 'slim', 'fat'])) {
      say(L(l, 'Wazan kam karne ke liye <b>Multigrain Atta</b> aur <b>Barley (Jau) Atta</b> dono fibre se bharpoor hain aur der tak pait bhara rakhte hain.', 'For weight loss, <b>Multigrain Atta</b> and <b>Barley Atta</b> are both rich in fibre and keep you full for longer.', 'وزن کم کرنے کے لیے <b>ملٹی گرین آٹا</b> اور <b>جو کا آٹا</b> دونوں فائبر سے بھرپور ہیں اور دیر تک پیٹ بھرا رکھتے ہیں۔'));
      acts([{ t: 'Multigrain', run: function () { product('mg'); } }, { t: 'Barley', run: function () { product('barley'); } }, { t: 'Diet Plan', ask: 'Diet plan' }]);
      return;
    }
    if (cityHit) { storesIn(cityHit); return; }
    if (storeQ) { cityMenu(); return; }
    if (has(q, ['price', 'qeemat', 'qimat', 'keemat', 'kimat', 'قیمت', 'rate', 'kitne', 'kitnay', 'kitna', 'cost', ' rs '])) {
      say(L(l, '<b>Al Kissan prices</b> (free delivery poore Pakistan mein):<ul><li>Multigrain 5 KG: <b>Rs 2,450</b></li><li>Multigrain 2.5 KG: <b>Rs 1,450</b></li><li>Gluten Free 2 KG: <b>Rs 1,550</b></li><li>Barley 1 KG: <b>Rs 650</b></li><li>Corn 2 KG, Chakki 5 KG: Coming Soon</li></ul>', '<b>Al Kissan prices</b> (free delivery all over Pakistan):<ul><li>Multigrain 5 KG: <b>Rs 2,450</b></li><li>Multigrain 2.5 KG: <b>Rs 1,450</b></li><li>Gluten Free 2 KG: <b>Rs 1,550</b></li><li>Barley 1 KG: <b>Rs 650</b></li><li>Corn 2 KG, Chakki 5 KG: Coming Soon</li></ul>', '<b>الکسان کی قیمتیں</b> (پورے پاکستان میں مفت ڈیلیوری):<ul><li>ملٹی گرین 5 کلو: <b>2,450 روپے</b></li><li>ملٹی گرین 2.5 کلو: <b>1,450 روپے</b></li><li>گلوٹن فری 2 کلو: <b>1,550 روپے</b></li><li>جو 1 کلو: <b>650 روپے</b></li><li>مکئی 2 کلو، چکی 5 کلو: جلد آ رہے ہیں</li></ul>'));
      acts([orderBtn('Order On WhatsApp', 'Assalam-o-Alaikum, I want to order Al Kissan atta.'), { t: 'Multigrain', run: function () { product('mg'); } }, { t: 'Gluten Free', run: function () { product('gf'); } }, { t: 'Barley', run: function () { product('barley'); } }]);
      return;
    }
    if (has(q, ['deliver', 'delivery', 'shipping', 'courier', 'ڈیلیوری', 'cod', 'cash on', 'payment', 'pay ', 'jazz', 'easypaisa', 'bank', 'ادائیگی'])) {
      say(L(l, '<b>Free delivery poore Pakistan mein</b> aur <b>Cash On Delivery</b>: paise saman milne par dein.\nOrder WhatsApp par confirm hote hi delivery ka din bata diya jata hai.\n14 din ki money back guarantee bhi hai.', '<b>Free delivery all over Pakistan</b> and <b>Cash On Delivery</b>: pay when you receive the goods.\nAs soon as the order is confirmed on WhatsApp, you are told the delivery day.\nThere is also a 14-day money back guarantee.', '<b>پورے پاکستان میں مفت ڈیلیوری</b> اور <b>کیش آن ڈیلیوری</b>: پیسے سامان ملنے پر دیں۔\nآرڈر واٹس ایپ پر کنفرم ہوتا ہے، ڈیلیوری کا وقت آپ کا شہر دیکھ کر ٹیم بتاتی ہے۔\n14 دن کی منی بیک گارنٹی بھی ہے۔'));
      acts([orderBtn('Order On WhatsApp', 'Assalam-o-Alaikum, I want to order Al Kissan atta with free delivery.'), { t: 'Prices', ask: 'Prices' }]);
      return;
    }
    if (has(q, ['order', 'buy', 'khareed', 'kharid', 'mangwa', 'منگوا', 'خرید', 'آرڈر'])) {
      var pk2 = /2\.5|2 ?1\/2|ڈھائی|dhai/.test(q) ? 'mg25' : (has(q, ['multigrain', 'malti', 'ملٹی', 'sugar free']) ? 'mg5' : has(q, ['gluten', 'گلوٹن']) ? 'gf' : has(q, ['barley', ' jau ', ' jo ', 'جو']) ? 'barley' : null);
      startOrder(pk2, l);
      return;
    }
    if (has(q, ['ingredient', 'ajza', 'اجزاء', 'grains', 'andar kya', 'kis cheez', 'made of'])) {
      say('<b>Multigrain Atta</b> ke 9 ajza: ' + MG.join(', ') + '.\n<b>Gluten Free Atta</b> ke 8 ajza (gandum aur jau ke baghair): ' + GFI.join(', ') + '.');
      acts([{ t: 'Prices', ask: 'Prices' }, { t: 'Sugar Patients', ask: 'sugar' }]);
      return;
    }
    if (has(q, ['halal', 'iso', 'pfa', 'certif', 'licen', 'psqca', 'pcsir', 'qarshi', 'حلال'])) {
      say(L(l, 'Al Kissan <b>Punjab Food Authority</b> se licensed hai, <b>Halal</b> certified, <b>ISO 22000, ISO 9001, ISO 50001</b>, Pakistan Standards (PSQCA), aur <b>PCSIR</b> aur <b>Qarshi Research</b> lab tested. Fortified flour aur 100% natural.', 'Al Kissan is licensed by the <b>Punjab Food Authority</b>, <b>Halal</b> certified, <b>ISO 22000, ISO 9001, ISO 50001</b>, Pakistan Standards (PSQCA), and lab tested by <b>PCSIR</b> and <b>Qarshi Research</b>. Fortified flour, 100% natural.', 'الکسان <b>پنجاب فوڈ اتھارٹی</b> سے لائسنس یافتہ، <b>حلال</b> سرٹیفائیڈ، <b>ISO 22000، ISO 9001، ISO 50001</b>، پاکستان اسٹینڈرڈز (PSQCA)، اور <b>PCSIR</b> و <b>قرشی ریسرچ</b> لیب ٹیسٹڈ ہے۔ فورٹیفائیڈ آٹا، 100% قدرتی۔'));
      return;
    }
    if (has(q, ['guarantee', 'refund', 'return', 'wapas', 'واپس', 'money back'])) {
      say(L(l, 'Al Kissan par <b>14 din ki money back guarantee</b> hai. Koi masla ho to WhatsApp par order number ke saath batayein.', 'Al Kissan has a <b>14-day money back guarantee</b>. If there is any problem, tell us on WhatsApp with your order number.', 'الکسان پر <b>14 دن کی منی بیک گارنٹی</b> ہے۔ کوئی مسئلہ ہو تو واٹس ایپ پر آرڈر نمبر کے ساتھ بتائیں۔'));
      acts([orderBtn('Talk On WhatsApp', 'Assalam-o-Alaikum, I have a question about my order.')]);
      return;
    }
    if (has(q, ['contact', 'number', 'phone', 'call', 'email', 'office', 'timing', 'time', 'waqt', 'رابطہ', 'فون'])) {
      say('<b>Call / WhatsApp:</b> ' + PHONE + '\n<b>Email:</b> akorganicsfoodpvtltd@gmail.com\n<b>Office:</b> Office 305, Sector A2, Block 4, Haider Road, Township, Lahore\n<b>Timing:</b> Mon–Sat, 10 AM To 6 PM');
      acts([{ t: 'Call ' + PHONE, href: 'tel:+923004809083', c: 'rd' }, orderBtn('WhatsApp', 'Assalam-o-Alaikum, Al Kissan Foods')]);
      return;
    }
    if (thanks) { say(L(l, 'Shukriya! 🌾 Al Kissan ke saath sehatmand rahein. Aur kisi cheez mein madad chahiye to poochein.', 'Thank you! 🌾 Stay healthy with Al Kissan. Anything else I can help with?', 'شکریہ! 🌾 الکسان کے ساتھ صحت مند رہیں۔ کسی اور چیز میں مدد چاہیے تو پوچھیں۔')); return; }
    if (bye) { say(L(l, 'Allah Hafiz! Al Kissan ke saath sehatmand rahein.', 'Allah Hafiz! Stay healthy with Al Kissan.', 'اللہ حافظ! الکسان کے ساتھ صحت مند رہیں۔')); return; }
    if (aiOn) { aiAnswer(raw, l); return; }
    noAnswer(raw, l);
  }

  function ask(text) {
    say(esc(text), 'u');
    hist.push({ role: 'user', text: text });
    if (flow && ['qty', 'name', 'phone', 'city', 'addr'].indexOf(flow.step) > -1) { setTimeout(function () { orderStep(text); }, 250); return; }
    var t = document.createElement('div'); t.className = 'aka-typ'; t.textContent = 'typing…'; log.appendChild(t); scroll();
    loadStores().then(function () { setTimeout(function () { t.remove(); reply(text); }, 450); });
  }

  var started = false;
  function open() {
    box.classList.add('open'); btn.style.display = 'none';
    if (!started) {
      started = true; loadStores();
      say('Assalam-o-Alaikum! 👋 Main <b>Al Kissan Foods<sup style="font-size:.55em;margin-left:1px">TM</sup> Assistant</b> hoon.\nAl Kissan ke atta, qeemat, sugar ke liye kaun sa atta, qareebi store, delivery, wholesale ya order: Urdu, English ya Roman Urdu mein kuch bhi poochein.');
      acts(MENU);
    }
    setTimeout(function () { input.focus(); }, 200);
  }
  function close() { box.classList.remove('open'); btn.style.display = ''; }
  btn.addEventListener('click', open);
  box.querySelector('.aka-hd button').addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('open')) close(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); var v = input.value.trim(); if (!v) return; input.value = ''; ask(v); });


  /* ---------- order form: website order goes to our WhatsApp as one clear message ---------- */
  var OP = [
    { k: 'mg5', t: 'Multigrain Atta 5 KG', p: 2450 }, { k: 'mg25', t: 'Multigrain Atta 2.5 KG', p: 1450 },
    { k: 'gf', t: 'Gluten Free Atta 2 KG', p: 1550 }, { k: 'barley', t: 'Barley Atta 1 KG', p: 650 }
  ];
  var ocss = '.ako{position:fixed;inset:0;z-index:70;display:none;align-items:center;justify-content:center;background:rgba(12,20,64,.6);padding:12px}' +
    '.ako.open{display:flex}' +
    '.ako-c{width:min(480px,100%);max-height:calc(100svh - 24px);overflow:auto;background:#fff;border-radius:22px;padding:22px;font:14px/1.5 Inter,system-ui,sans-serif;color:#1d2340;position:relative}' +
    '.ako-c h3{margin:0 0 4px;font:800 21px Montserrat,Inter,sans-serif;color:#1b2a6b}.ako-c>p{margin:0 0 14px;color:#5b6283}' +
    '.ako-x{position:absolute;top:12px;right:12px;width:38px;height:38px;border:0;border-radius:50%;background:#eef1f8;font-size:22px;cursor:pointer}' +
    '.ako-it{display:grid;grid-template-columns:1fr 92px;gap:8px;align-items:center;padding:8px 10px;border:1px solid #e3e7f2;border-radius:12px;margin-bottom:8px}' +
    '.ako-it b{display:block;color:#1b2a6b}.ako-it small{color:#2f8f3a;font-weight:600}' +
    '.ako-q{display:flex;align-items:center;border:1px solid #d6dcef;border-radius:999px;overflow:hidden}' +
    '.ako-q button{width:30px;height:34px;border:0;background:#f4f6fb;font-size:18px;cursor:pointer}.ako-q input{width:32px;border:0;text-align:center;font:700 15px Inter;-moz-appearance:textfield}' +
    '.ako-q input::-webkit-inner-spin-button{-webkit-appearance:none}' +
    '.ako-c label{display:block;font-weight:600;color:#1b2a6b;margin-top:10px}' +
    '.ako-c label input,.ako-c label textarea{display:block;width:100%;margin-top:4px;border:1px solid #d6dcef;border-radius:12px;padding:10px 12px;font:15px Inter,sans-serif;box-sizing:border-box}' +
    '.ako-tot{margin:14px 0 4px;padding:12px;border-radius:12px;background:#fff8e1;font-weight:700;color:#1b2a6b;display:flex;justify-content:space-between}' +
    '.ako-tot span{color:#c8102e;font:800 18px Montserrat,sans-serif}' +
    '.ako-c .go{width:100%;margin-top:12px;min-height:50px;border:0;border-radius:999px;background:#25d366;color:#fff;font:800 16px Inter,sans-serif;cursor:pointer}' +
    '.ako-c .go:disabled{opacity:.5;cursor:not-allowed}.ako-err{color:#c8102e;font-weight:600;min-height:20px;margin-top:6px}' +
    '.ako-ok{text-align:center}.ako-ok .tick{width:64px;height:64px;margin:6px auto 10px;border-radius:50%;background:#25d366;color:#fff;display:grid;place-items:center;font-size:34px}' +
    '.ako-ok code{display:inline-block;background:#eef1f8;padding:4px 10px;border-radius:8px;font:800 16px Montserrat,sans-serif;color:#1b2a6b}';
  var os2 = document.createElement('style'); os2.textContent = ocss; document.head.appendChild(os2);
  var ov = document.createElement('div'); ov.className = 'ako'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Order Al Kissan atta');
  document.body.appendChild(ov);
  /* saved customer details: from the Al Kissan login (name, email) + the last order on this phone */
  function profile() {
    var p = {};
    try { p = JSON.parse(localStorage.getItem('ak-profile') || '{}') || {}; } catch (e) {}
    try {
      var t = localStorage.getItem('authToken');
      if (t) { var j = JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); if (!j.exp || j.exp * 1000 > Date.now()) { if (!p.n && j.name) p.n = j.name; p.email = j.email; } }
    } catch (e) {}
    return p;
  }
  function saveProfile(v) { try { localStorage.setItem('ak-profile', JSON.stringify(v)); } catch (e) {} }
  function orderForm(pre) {
    ov.innerHTML = '<div class="ako-c"><button class="ako-x" type="button" aria-label="Close">×</button>' +
      '<h3>Order Al Kissan Atta</h3><p>Free delivery all over Pakistan · Cash On Delivery. Your order comes to us on WhatsApp.</p>' +
      OP.map(function (o) { return '<div class="ako-it"><div><b>' + o.t + '</b><small>' + rs(o.p) + '</small></div><div class="ako-q"><button type="button" data-d="-1" data-k="' + o.k + '">−</button><input inputmode="numeric" data-k="' + o.k + '" value="' + (pre === o.k ? 1 : 0) + '" aria-label="' + o.t + ' quantity"><button type="button" data-d="1" data-k="' + o.k + '">+</button></div></div>'; }).join('') +
      '<label>Your Name<input name="n" autocomplete="name" required></label>' +
      '<label>Phone / WhatsApp<input name="ph" type="tel" inputmode="tel" autocomplete="tel" placeholder="03XX-XXXXXXX" required></label>' +
      '<label>City<input name="c" autocomplete="address-level2" required></label>' +
      '<label>Full Address<textarea name="a" rows="2" autocomplete="street-address" required></textarea></label>' +
      '<label>Note (optional)<input name="nt"></label>' +
      '<div class="ako-tot">Total (free delivery)<span id="akoT">Rs 0</span></div><div class="ako-err" id="akoE"></div>' +
      '<button class="go" type="button" id="akoGo">Send Order On WhatsApp</button></div>';
    ov.classList.add('open');
    function q(k) { return ov.querySelector('input[data-k="' + k + '"]'); }
    function tot() { var t = 0; OP.forEach(function (o) { var v = Math.max(0, parseInt(q(o.k).value, 10) || 0); q(o.k).value = v; t += v * o.p; }); ov.querySelector('#akoT').textContent = rs(t); return t; }
    tot();
    ov.querySelectorAll('.ako-q button').forEach(function (b) { b.addEventListener('click', function () { var i = q(b.dataset.k); i.value = Math.max(0, (parseInt(i.value, 10) || 0) + (+b.dataset.d)); tot(); }); });
    ov.querySelectorAll('.ako-q input').forEach(function (i) { i.addEventListener('input', tot); });
    ov.querySelector('.ako-x').addEventListener('click', closeOrder);
    var pf = profile();
    [['n', pf.n], ['ph', pf.ph], ['c', pf.c], ['a', pf.a]].forEach(function (x) { if (x[1]) ov.querySelector('[name="' + x[0] + '"]').value = x[1]; });
    ov.querySelector('#akoGo').addEventListener('click', function () {
      var f = function (n) { return (ov.querySelector('[name="' + n + '"]').value || '').trim(); };
      var t = tot(), err = ov.querySelector('#akoE');
      if (!t) { err.textContent = 'Please choose at least one pack.'; return; }
      if (!f('n') || !f('c') || !f('a')) { err.textContent = 'Please fill your name, city and address.'; return; }
      if ((f('ph').replace(/\D/g, '')).length < 10) { err.textContent = 'Please write a correct phone number.'; return; }
      var d = new Date(Date.now() + 5 * 3600 * 1000);
      var id = 'AK-' + String(d.getUTCDate()).padStart(2, '0') + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + Math.floor(1000 + Math.random() * 9000);
      var lines = OP.filter(function (o) { return +q(o.k).value > 0; }).map(function (o) { var n = +q(o.k).value; return '• ' + o.t + ' × ' + n + ' = ' + rs(n * o.p); }).join('\n');
      var msg = '*NEW ORDER ' + id + '* (alkissanfoods.com)\n\n' + lines + '\n*Total: ' + rs(t) + '* (free delivery, Cash On Delivery)\n\n' +
        'Name: ' + f('n') + '\nPhone: ' + f('ph') + '\nCity: ' + f('c') + '\nAddress: ' + f('a') + (f('nt') ? '\nNote: ' + f('nt') : '') +
        '\n\nPlease confirm my order.';
      window.open(wa(msg), '_blank');
      saveProfile({ n: f('n'), ph: f('ph'), c: f('c'), a: f('a') });
      try { if (window.fbq) fbq('track', 'Lead', { value: t, currency: 'PKR' }); if (window.gtag) gtag('event', 'generate_lead', { value: t, currency: 'PKR' }); } catch (e) {}
      ov.querySelector('.ako-c').innerHTML = '<button class="ako-x" type="button" aria-label="Close">×</button><div class="ako-ok"><div class="tick">✓</div><h3>Order Ready On WhatsApp</h3>' +
        '<p>Your order number is <code>' + id + '</code></p><p>WhatsApp has opened with your order. Please press <b>Send</b> there. Our team will confirm your order on WhatsApp or by call.</p>' +
        '<p>WhatsApp did not open? <a href="' + wa(msg) + '" target="_blank" rel="noopener" style="color:#c8102e;font-weight:700">Tap here</a> or call ' + PHONE + '.</p></div>';
      ov.querySelector('.ako-x').addEventListener('click', closeOrder);
    });
  }
  function closeOrder() { ov.classList.remove('open'); }
  ov.addEventListener('click', function (e) { if (e.target === ov) closeOrder(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov.classList.contains('open')) closeOrder(); });
  // Every "Order" WhatsApp link on the page opens the order form instead
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me/"]');
    if (!a) return;
    var txt = decodeURIComponent((a.getAttribute('href').split('text=')[1] || '')).toLowerCase();
    if (txt.indexOf('want to order') < 0) return;
    e.preventDefault();
    var k = null;
    if (txt.indexOf('multigrain') > -1) k = txt.indexOf('2.5') > -1 ? 'mg25' : 'mg5';
    else if (txt.indexOf('gluten') > -1) k = 'gf';
    else if (txt.indexOf('barley') > -1) k = 'barley';
    if (box.classList.contains('open') && window.innerWidth < 600) close();
    orderForm(k);
  }, true);
  window.AKOrder = orderForm;

  // Links that leave the website (WhatsApp, Facebook, Instagram...) open in a new tab, so the customer keeps the site open
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented) return;
    var a = e.target.closest && e.target.closest('a[href^="http"]');
    if (!a || a.target || a.hostname === location.hostname) return;
    e.preventDefault();
    window.open(a.href, '_blank', 'noopener');
  });

  /* ---------- daily visitor counter (real visits, counted once per browser per day) ---------- */
  var cEl = document.getElementById('visits');
  if (cEl) {
    var day = new Date(Date.now() + 5 * 3600 * 1000).toISOString().slice(0, 10);
    var key = 'ak-visit-' + day, first = false;
    try { first = !localStorage.getItem(key); } catch (e) { first = false; }
    fetch(API + '/api/visits' + (first ? '/hit' : ''), { method: first ? 'POST' : 'GET' })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) {
        if (first) { try { localStorage.setItem(key, '1'); } catch (e) {} }
        if (!d || !d.total) return;
        var n = Number(d.total);
        cEl.querySelector('b').textContent = n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k' : n.toLocaleString('en-PK');
        var t = cEl.lastChild; if (t && t.nodeType === 3) t.textContent = ' visitors so far';
        cEl.title = Number(d.today).toLocaleString('en-PK') + ' visitors today';
        cEl.hidden = false;
      })
      .catch(function () { /* counter stays hidden */ });
  }
})();
