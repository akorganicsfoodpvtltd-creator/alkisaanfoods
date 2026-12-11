/* Al Kissan Foods Assistant: answers from the website's own information.
   Anything it does not know goes to the team on WhatsApp. */
(function () {
  'use strict';
  var me = document.currentScript;
  var STORES_URL = (me && me.dataset.stores) || 'stores.json';
  var LOGO = (me && me.dataset.logo) || 'img/logo.webp';
  var API = 'https://alkisaanfoods-production-34db.up.railway.app';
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
  btn.innerHTML = '<img src="' + LOGO + '" alt=""><i class="dot"></i><span>Ask Al Kissan Foods</span>';
  var box = document.createElement('div');
  box.className = 'aka'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Al Kissan Foods Assistant');
  box.innerHTML = '<div class="aka-hd"><img src="' + LOGO + '" alt=""><div><b>Al Kissan Foods Assistant</b><small>Urdu · English · Roman Urdu · Orders</small></div><button type="button" aria-label="Close">×</button></div>' +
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
        acts([{ t: L(l, '🛒 Order Karein', '🛒 Order Now', '🛒 آرڈر کریں'), run: startOrder }, orderBtn(L(l, 'Team Se Baat', 'Talk To Our Team', 'ٹیم سے بات'), 'Assalam-o-Alaikum, mera sawal hai: ' + raw)]);
      })
      .catch(function () { t.remove(); noAnswer(raw, l); });
  }
  function noAnswer(raw, l) {
    say(L(l, 'Is sawal ka pakka jawab mere paas nahi. Al Kissan ki team WhatsApp par jawab degi: aap ka sawal saath bhej diya jayega.',
      'I don\'t have an exact answer to that yet. The Al Kissan team will answer you on WhatsApp; your question goes with it.',
      'اس سوال کا پکا جواب میرے پاس نہیں۔ الکسان کی ٹیم واٹس ایپ پر جواب دے گی، آپ کا سوال ساتھ بھیج دیا جائے گا۔'));
    acts([orderBtn(L(l, 'Al Kissan Team Se Poochein', 'Ask The Al Kissan Team', 'الکسان ٹیم سے پوچھیں'), 'Assalam-o-Alaikum, mera sawal hai: ' + raw), { t: 'Menu', run: function () { acts(MENU); } }]);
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
          { t: L(l, '✅ Bas, Aage Chalein', '✅ That\'s All', '✅ بس، آگے چلیں'), c: 'rd', run: function () { flow.step = 'name'; say(L(l, 'Apna naam likhein:', 'Your name please:', 'اپنا نام لکھیں:')); input.focus(); } }]);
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
    if (flow.step === 'addr') { flow.addr = v; return finishOrder(); }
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

  function reply(raw) {
    var l = lang(raw);
    var q = ' ' + raw.toLowerCase().replace(/[?!.,،؟]/g, ' ').replace(/\s+/g, ' ') + ' ';
    var greet = has(q, [' hi ', ' hello', ' hey', 'salam', 'aoa', 'assalam', 'السلام', 'سلام']);
    var thanks = has(q, ['thank', 'shukria', 'shukriya', 'شکریہ', 'jazak']);
    var bye = has(q, [' bye', 'allah hafiz', 'khuda hafiz', 'اللہ حافظ']);

    var plain = q.replace(/ (hi|hello|hey|salam|aoa|assalam|o|alaikum|alaykum|walaikum|assalamualaikum|assalamoalaikum|ji|jee|sir|bhai) /g, ' ').replace(/ (hi|hello|hey|salam|aoa|assalam|o|alaikum|alaykum|walaikum|ji|jee|sir|bhai) /g, ' ').replace(/السلام|علیکم|سلام/g, '').trim();
    if (greet && plain.length < 3) {
      say(L(l, 'Wa Alaikum Assalam! 🌾 Main <b>Al Kissan Foods Assistant</b> hoon. Al Kissan ke atta, qeemat, sugar ke liye sahi atta, qareebi store, delivery ya order: bataiye kya madad karoon?',
        'Wa Alaikum Assalam! 🌾 I am the <b>Al Kissan Foods Assistant</b>. Ask me about Al Kissan atta, prices, the right atta for sugar, the nearest store, delivery, or place an order.',
        'وعلیکم السلام! 🌾 میں <b>الکسان فوڈز اسسٹنٹ</b> ہوں۔ الکسان کے آٹے، قیمت، شوگر کے لیے صحیح آٹا، قریبی سٹور، ڈیلیوری یا آرڈر: بتائیں کیا مدد کروں؟'));
      acts(MENU); return;
    }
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
      say('<b>Wholesale & Distribution rates</b> (sirf distributors ke liye):<ul><li>Multigrain 5 KG: <b>Rs 1,600</b> · kam az kam 5 bag</li><li>Multigrain 2.5 KG: <b>Rs 850</b> · kam az kam 10 bag</li><li>Gluten Free 2 KG: <b>Rs 950</b> · kam az kam 5 bag</li><li>Barley 1 KG: <b>Rs 330</b> · kam az kam 10 bag</li></ul>Booking NCS Cargo se, kharcha company ka. Payment booking slip ke baad Meezan Bank mein.');
      acts([{ t: 'Open Agreement Form', href: '/distribution', c: 'rd' }, orderBtn('Talk On WhatsApp', 'Assalam-o-Alaikum, I want to become an Al Kissan distributor.')]);
      return;
    }
    if (has(q, ['diet', 'dietitian', 'dietician', 'nutrition', 'ڈائٹ', 'doctor', 'dr '])) {
      say('<b>Personal Diet Plan</b> Dr. Saira Hayat (Senior Dietitian, M.Phil Clinical Nutrition) se.\nAap umar, qad, wazan aur goal batayein, plan WhatsApp par milega. Fee: <b>Rs 2,000</b> (one-time).');
      acts([{ t: 'Make My Diet Plan', href: '/diet-plan', c: 'rd' }, orderBtn('Ask On WhatsApp', 'Assalam-o-Alaikum, I want a diet plan from Al Kissan.')]);
      return;
    }
    if (has(q, ['sugar', 'diabet', 'شوگر', 'ذیابیطس'])) {
      say('Sugar walon ke liye <b>Al Kissan Multigrain Atta (Sugar Free Atta)</b> banaya gaya hai: 9 qudrati ajza, fibre zyada. <b>Barley (Jau) Atta</b> bhi sugar control mein madadgar hai.\nApni dawai aur khuraak ke baare mein apne doctor se mashwara zaroor karein.');
      acts([{ t: 'Multigrain Details', run: function () { product('mg'); } }, { t: 'Barley Details', run: function () { product('barley'); } }, { t: 'Diet Plan', ask: 'Diet plan' }]);
      return;
    }
    if (pk) { product(pk); return; }
    if (has(q, ['weight', 'wazan', 'motapa', 'وزن', 'موٹاپا', 'slim', 'fat'])) {
      say('Wazan kam karne ke liye <b>Multigrain Atta</b> aur <b>Barley (Jau) Atta</b> dono fibre se bharpoor hain aur der tak pait bhara rakhte hain.');
      acts([{ t: 'Multigrain', run: function () { product('mg'); } }, { t: 'Barley', run: function () { product('barley'); } }, { t: 'Diet Plan', ask: 'Diet plan' }]);
      return;
    }
    if (cityHit) { storesIn(cityHit); return; }
    if (storeQ) { cityMenu(); return; }
    if (has(q, ['price', 'qeemat', 'qimat', 'keemat', 'kimat', 'قیمت', 'rate', 'kitne', 'kitnay', 'kitna', 'cost', ' rs '])) {
      say('<b>Al Kissan prices</b> (free delivery poore Pakistan mein):<ul><li>Multigrain 5 KG: <b>Rs 2,450</b></li><li>Multigrain 2.5 KG: <b>Rs 1,450</b></li><li>Gluten Free 2 KG: <b>Rs 1,550</b></li><li>Barley 1 KG: <b>Rs 650</b></li><li>Corn 2 KG, Chakki 5 KG: Coming Soon</li></ul>');
      acts([orderBtn('Order On WhatsApp', 'Assalam-o-Alaikum, I want to order Al Kissan atta.'), { t: 'Multigrain', run: function () { product('mg'); } }, { t: 'Gluten Free', run: function () { product('gf'); } }, { t: 'Barley', run: function () { product('barley'); } }]);
      return;
    }
    if (has(q, ['deliver', 'delivery', 'shipping', 'courier', 'ڈیلیوری', 'cod', 'cash on', 'payment', 'pay ', 'jazz', 'easypaisa', 'bank', 'ادائیگی'])) {
      say('<b>Free delivery poore Pakistan mein</b> aur <b>Cash On Delivery</b>: paise saman milne par dein.\nOrder WhatsApp par confirm hota hai; delivery ka waqt aap ka shehar dekh kar team batati hai.\n14 din ki money back guarantee bhi hai.');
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
      say('Al Kissan <b>Punjab Food Authority</b> se licensed hai, <b>Halal</b> certified, <b>ISO 22000, ISO 9001, ISO 50001</b>, Pakistan Standards (PSQCA), aur <b>PCSIR</b> aur <b>Qarshi Research</b> lab tested. Fortified flour aur 100% natural.');
      return;
    }
    if (has(q, ['guarantee', 'refund', 'return', 'wapas', 'واپس', 'money back'])) {
      say('Al Kissan par <b>14 din ki money back guarantee</b> hai. Koi masla ho to WhatsApp par order number ke saath batayein.');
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
      say('Assalam-o-Alaikum! 👋 Main <b>Al Kissan Foods Assistant</b> hoon.\nAl Kissan ke atta, qeemat, sugar ke liye kaun sa atta, qareebi store, delivery, wholesale ya order: Urdu, English ya Roman Urdu mein kuch bhi poochein.');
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
