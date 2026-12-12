/* Assistent op wenvwebsites.nl: een balk onderaan met de uitgesneden foto van Andy of Alex.
   Voor de bezoeker heet hij 'Digitale Andy' of 'Digitale Alex': met hun foto erbij is het een digitale variant van henzelf,
   geen 'assistent van'. Hij zegt er altijd bij dat hij digitaal is.
   - beantwoordt vragen met de teksten van de site zelf (zie kennis.js), dus nooit iets wat niet op de pagina staat
   - helpt uit zichzelf op het juiste moment (prijs, portfolio, formulier), hooguit drie keer per bezoek
   - vult het aanvraagformulier vooraf in; de bezoeker verstuurt zelf
   - zet een terugbelverzoek of een vraag zonder antwoord door via contact.php (komt in Beheer > Aanvragen),
     pas nadat de bezoeker heeft gezien wat er verstuurd wordt en op Verstuur drukt
   - kiest de foto: uit de regio Vinkeveen Andy, uit de regio Dongen Alex, anders wisselt het per bezoek
   Staat op zichzelf: alleen kennis.js en de teksten van de pagina (T) zijn nodig.
   Geen externe diensten en geen cookies. Het gesprek blijft in de browser van de bezoeker (sessionStorage),
   en er wordt pas iets bewaard als de bezoeker de assistent zelf gebruikt. */
(function () {
  'use strict';
  if (window.WV_AS || typeof T === 'undefined') return;
  const K = window.WV_KENNIS; if (!K) return;

  const taal = () => { try { return L === 'en' ? 'en' : 'nl'; } catch (e) { return 'nl'; } };
  const D = () => T[taal()];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9&' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const FOTO = { AW: (typeof PH !== 'undefined' && PH.AW) || '/img/aw.webp', AV: (typeof PH !== 'undefined' && PH.AV) || '/img/av.webp' };
  const NAAM = { AW: 'Andy', AV: 'Alex' };
  const MAIL = 'info@wenvwebsites.nl';
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const track = e => { try { if (typeof wvTrack === 'function') wvTrack(e); } catch (x) {} };

  const TX = {
    nl: {
      van: n => `Digitale ${n}`, sub: 'Antwoordt direct', ph: 'Stel je vraag…', phk: 'Typ je antwoord…', stuur: 'Verstuur',
      sluit: 'Sluit het gesprek', weg: 'Sluit dit bericht', op: n => `Praat met de digitale ${n}`,
      hoi: n => `Hoi, ik ben de digitale variant van ${n}. Waar kan ik je mee helpen?`,
      hoi_b: (n, b) => `Hoi, ik ben de digitale variant van ${n}. Zoek je een website voor ${b}? Ik laat zien wat we daarvoor op je website zetten.`,
      hoi_r: (n, p) => `Hoi, ik ben de digitale variant van ${n}. ${n} zelf woont in ${p}. Even langskomen voor een kop koffie en een voorbeeld kan altijd, helemaal vrijblijvend.`,
      priv: 'Dit gesprek blijft in je eigen browser. Alleen wat je zelf verstuurt komt bij Alex en Andy.',
      c: { prijs: 'Wat kost het?', snel: 'Hoe snel is het klaar?', vb: 'Toon een voorbeeld', bel: 'Bel me terug', start: 'Start mijn aanvraag', wa: 'WhatsApp', mail: 'Mail',
        stappen: 'Hoe werkt het?', waarom: 'Waarom mag ik de prijs bepalen?', ander: 'Andere vraag', over: 'Meer over Alex en Andy', zie: 'Laat zien', uitleg: 'Leg uit',
        help: 'Help me invullen', door: 'Ja, zet door', sla: 'Sla over', goed: 'Nee, zo is het goed', form: 'Naar het formulier', stap: 'Bekijk de vier stappen',
        werk: 'Naar het portfolio', anders: 'Iets anders', prijsp: 'Zo werkt de prijs', verstuur: 'Verstuur', stop: 'Annuleer' },
      n_prijs: 'Zelf de prijs bepalen, hoe werkt dat? Ik leg het kort uit.',
      n_werk: 'Voor wat voor bedrijf zoek je een voorbeeld?',
      n_form: 'Kom je er niet uit? Naam en e-mail zijn genoeg, de rest kan later.',
      n_bel: 'Liever even bellen? Laat je nummer achter, dan nemen we contact met je op.',
      groet: 'Hoi! Waar kan ik je mee helpen?', dank: 'Graag gedaan. Kan ik nog iets voor je doen?',
      mens: n => `Ik ben de digitale variant van ${n}, geen mens. Ik gebruik alleen wat op deze website staat. Wil je Alex of Andy zelf spreken? Dat kan via WhatsApp, of laat je nummer achter.`,
      onbekend: n => `Dat weet ik niet zeker en ik wil je niets verkeerds vertellen. Zal ik je vraag doorzetten naar ${n}? We reageren binnen één werkdag.`,
      stappen: 'Het gaat in vier stappen:', inhoud_x: "In het formulier kun je meteen foto's en bestanden meesturen.",
      vb_vraag: 'Voor wat voor bedrijf zoek je een voorbeeld?', vb_toon: b => `Dit voorbeeld past bij ${b}. In het portfolio wissel je tussen laptop en telefoon.`,
      bedr_vraag: 'Wat voor bedrijf heb jij?', br_lijst: b => `Voor ${b} zetten we onder meer dit op je website:`,
      reg_alg: 'We werken voor ondernemers in heel Nederland. Alex woont in Dongen en Andy in Vinkeveen. In die regio komen we graag langs.',
      reg_p: (p, n, t) => `${p} hoort bij het werkgebied van ${n}. ${n} woont zelf in ${t}. Even langskomen voor een kop koffie en een voorbeeld kan altijd, helemaal vrijblijvend.`,
      reg_t: (n, t) => `${n} woont zelf in ${t}. Even langskomen voor een kop koffie en een voorbeeld kan altijd, helemaal vrijblijvend.`,
      contact: m => `Je bereikt Alex en Andy via WhatsApp of via ${m}. We reageren binnen één werkdag. Ik kan ook een terugbelverzoek voor je klaarzetten.`,
      rev_geen: k => `W&V Websites is net gestart, dus er staan nog geen reviews. In het portfolio zie je wel klantprojecten${k ? ': ' + k : ''}.`,
      rev_ja: 'De reviews staan op de homepage, zoals ze op Google staan.',
      taal: 'We werken in het Nederlands en in het Engels. Bovenaan de pagina wissel je van taal.',
      detail: n => `Wat er precies bij jouw situatie past, weet ik niet zeker. Zal ik je vraag doorzetten naar ${n}?`,
      a1: 'Mooi. Wat past het best bij jou?', a2: 'Wat voor bedrijf heb je?', a3: 'Hoe heet je bedrijf?', a4: 'En hoe heet je zelf?',
      a5: n => `Dank je, ${n}. Op welk e-mailadres mogen we reageren?`, mailx: 'Dat lijkt geen volledig e-mailadres. Wil je het nog eens proberen?',
      a6: 'Wil je nog iets kwijt over wat er op je website moet komen? Dat mag ook later.',
      a7: "Ik heb het formulier voor je ingevuld. Kijk het na, voeg als je wilt foto's toe en verstuur het zelf.",
      t1: 'Dat kan. Hoe heet je?', t2: n => `Op welk nummer kunnen we je bereiken, ${n}?`, telx: 'Dat lijkt geen volledig telefoonnummer. Wil je het nog eens proberen?',
      t3: 'Wanneer komt het je het beste uit?', t3c: ["'s Ochtends", "'s Middags", "'s Avonds", 'Maakt niet uit'],
      t4: 'En je e-mailadres, voor als we je niet te pakken krijgen?',
      check: 'Klopt dit? Dan stuur ik het naar Alex en Andy.',
      klaar: 'Staat genoteerd. Alex of Andy neemt zo snel mogelijk contact met je op.',
      d1: 'Prima. Hoe heet je?', d2: 'Op welk e-mailadres wil je het antwoord ontvangen?',
      fout: m => `Versturen lukte nu niet. Wil je het via WhatsApp of via ${m} proberen?`,
      stop: 'Geen probleem, ik stop ermee. Er is niets verstuurd.', stopw: ['stop', 'annuleer', 'annuleren', 'laat maar', 'cancel'],
      b_bel: 'Terugbelverzoek', b_vraag: 'Vraag via de assistent', b_tel: 'Telefoon', b_mom: 'Moment', b_via: 'Via de assistent op de website', b_br: 'Branche', b_reg: 'Regio', b_q: 'Vraag'
    },
    en: {
      van: n => `Digital ${n}`, sub: 'Replies instantly', ph: 'Ask your question…', phk: 'Type your answer…', stuur: 'Send',
      sluit: 'Close the chat', weg: 'Close this message', op: n => `Talk to digital ${n}`,
      hoi: n => `Hi, I am the digital version of ${n}. How can I help?`,
      hoi_b: (n, b) => `Hi, I am the digital version of ${n}. Looking for a website for ${b}? I can show what we put on a site like that.`,
      hoi_r: (n, p) => `Hi, I am the digital version of ${n}. ${n} himself lives in ${p} and is happy to drop by for a coffee and an example, no strings attached.`,
      priv: 'This conversation stays in your own browser. Only what you send yourself reaches Alex and Andy.',
      c: { prijs: 'What does it cost?', snel: 'How fast is it ready?', vb: 'Show an example', bel: 'Call me back', start: 'Start my request', wa: 'WhatsApp', mail: 'Email',
        stappen: 'How does it work?', waarom: 'Why can I set the price?', ander: 'Another question', over: 'More about Alex and Andy', zie: 'Show me', uitleg: 'Explain',
        help: 'Help me fill it in', door: 'Yes, pass it on', sla: 'Skip', goed: 'No, that is fine', form: 'Go to the form', stap: 'See the four steps',
        werk: 'Go to the portfolio', anders: 'Something else', prijsp: 'How the price works', verstuur: 'Send', stop: 'Cancel' },
      n_prijs: 'Setting the price yourself, how does that work? I can explain briefly.',
      n_werk: 'What kind of business are you looking for an example for?',
      n_form: 'Stuck? Name and email are enough, the rest can come later.',
      n_bel: 'Rather talk on the phone? Leave your number and we will get in touch.',
      groet: 'Hi! How can I help?', dank: 'You are welcome. Anything else I can do?',
      mens: n => `I am the digital version of ${n}, not a human. I only use what is on this website. Want to talk to Alex or Andy? Use WhatsApp, or leave your number.`,
      onbekend: n => `I am not sure about that and I do not want to tell you something wrong. Shall I pass your question on to ${n}? We reply within one working day.`,
      stappen: 'It takes four steps:', inhoud_x: 'You can add photos and files straight in the form.',
      vb_vraag: 'What kind of business are you looking for an example for?', vb_toon: b => `This example fits ${b}. In the portfolio you can switch between laptop and phone.`,
      bedr_vraag: 'What kind of business do you have?', br_lijst: b => `For ${b} we put things like this on your website:`,
      reg_alg: 'We work for business owners across the Netherlands. Alex lives in Dongen and Andy in Vinkeveen. In those areas we are happy to drop by.',
      reg_p: (p, n, t) => `${p} is in ${n}'s area. ${n} lives in ${t} and is happy to drop by for a coffee and an example, no strings attached.`,
      reg_t: (n, t) => `${n} lives in ${t} and is happy to drop by for a coffee and an example, no strings attached.`,
      contact: m => `You can reach Alex and Andy on WhatsApp or at ${m}. We reply within one working day. I can also set up a call-back request for you.`,
      rev_geen: k => `W&V Websites has just started, so there are no reviews yet. The portfolio does show client projects${k ? ': ' + k : ''}.`,
      rev_ja: 'The reviews are on the homepage, as posted on Google.',
      taal: 'We work in Dutch and in English. You can switch language at the top of the page.',
      detail: n => `I am not sure what fits your situation exactly. Shall I pass your question on to ${n}?`,
      a1: 'Great. What fits you best?', a2: 'What kind of business do you have?', a3: 'What is your business called?', a4: 'And what is your name?',
      a5: n => `Thanks, ${n}. Which email address can we reply to?`, mailx: 'That does not look like a complete email address. Could you try again?',
      a6: 'Anything you want to add about what should go on your website? It can also wait.',
      a7: 'I have filled in the form for you. Check it, add photos if you like and send it yourself.',
      t1: 'Sure. What is your name?', t2: n => `Which number can we reach you on, ${n}?`, telx: 'That does not look like a complete phone number. Could you try again?',
      t3: 'When suits you best?', t3c: ['Morning', 'Afternoon', 'Evening', 'Any time'],
      t4: 'And your email address, in case we cannot reach you?',
      check: 'Is this right? Then I will send it to Alex and Andy.',
      klaar: 'Noted. Alex or Andy will get back to you as soon as possible.',
      d1: 'Fine. What is your name?', d2: 'Which email address should the answer go to?',
      fout: m => `Sending did not work just now. Could you try WhatsApp or ${m}?`,
      stop: 'No problem, I will stop. Nothing has been sent.', stopw: ['stop', 'cancel', 'never mind'],
      b_bel: 'Call-back request', b_vraag: 'Question via the assistant', b_tel: 'Phone', b_mom: 'Moment', b_via: 'Via the assistant on the website', b_br: 'Industry', b_reg: 'Region', b_q: 'Question'
    }
  };
  const tx = () => TX[taal()];

  // ---- Staat -------------------------------------------------------------------------------------
  const S = { open: false, wie: 'AW', vast: null, prof: {}, flow: null, n: 0, weg: 0, gehad: {}, laatst: 0, hero: true, log: [], t0: Date.now(), rij: Promise.resolve(), onbekend: [], mag: false };
  // Bewaren mag pas als de bezoeker de assistent zelf gebruikt heeft (openen, een keuze, een bericht wegklikken). Tot dan staat er niets in de browser.
  const bewaar = () => { if (!S.mag) return; try { sessionStorage.setItem('wv-as', JSON.stringify({ wie: S.wie, n: S.n, weg: S.weg, gehad: S.gehad, prof: S.prof, log: S.log.slice(-40) })); } catch (e) {} };
  (function () { try { const o = JSON.parse(sessionStorage.getItem('wv-as') || 'null'); if (o) { S.mag = true; if (o.wie === 'AW' || o.wie === 'AV') S.wie = o.wie; else S.wie = ''; S.n = +o.n || 0; S.weg = +o.weg || 0; S.gehad = o.gehad || {}; S.log = Array.isArray(o.log) ? o.log : [];
    if (o.prof && typeof o.prof === 'object') { if (Number.isInteger(o.prof.b) && K.BRANCHES[o.prof.b]) S.prof.b = o.prof.b; if (K.REGIO[o.prof.r]) { S.prof.r = o.prof.r; S.prof.plaats = String(o.prof.plaats || '').slice(0, 40); } if (Number.isInteger(o.prof.need)) S.prof.need = o.prof.need; } } else S.wie = ''; } catch (e) { S.wie = ''; } })();
  // Eerste keer in dit bezoek: branche en regio uit de advertentie-link (?plaats=.. , ?branche=.. of utm_campaign) of van een regio- of branchepagina van de eigen site
  if (S.prof.b == null && !S.prof.r) (function () {
    let bron = '';
    try { const q = new URLSearchParams(location.search); bron = ['branche', 'plaats', 'regio', 'utm_campaign', 'utm_content', 'utm_term'].map(k => q.get(k) || '').join(' '); } catch (e) {}
    try { if (document.referrer) { const u = new URL(document.referrer); if (u.host === location.host) bron += ' ' + u.pathname; } } catch (e) {}
    bron = ' ' + norm(bron.replace(/[-_/+]/g, ' ')) + ' '; if (!bron.trim()) return;
    K.BRANCHES.forEach((br, i) => { if (S.prof.b == null && (bron.includes(' ' + br.slug + ' ') || bron.includes(' ' + norm(T.nl.ind[i].n) + ' '))) S.prof.b = i; });
    for (const r of ['v', 'd']) for (const p of K.PLAATSEN[r]) if (!S.prof.r && bron.includes(' ' + norm(p) + ' ')) { S.prof.r = r; S.prof.plaats = p; }
  })();
  if (S.prof.r) S.wie = K.REGIO[S.prof.r].wie;
  if (!S.wie) S.wie = Math.random() < .5 ? 'AW' : 'AV';
  const naam = () => NAAM[S.wie];

  // ---- Opbouw ------------------------------------------------------------------------------------
  const WA = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 19.5l1.2-3.6A8 8 0 1 1 8.3 19z" stroke-linejoin="round"/></svg>';
  const PIJL = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const KRUIS = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const root = document.createElement('div'); root.className = 'as'; root.id = 'as'; root.dataset.fig = 'weg'; root.dataset.pos = 'rechts';
  root.innerHTML =
    `<div class="as-pan" id="as-pan" role="dialog" aria-modal="false" hidden>
      <div class="as-kop"><span class="as-por"><img data-w="AW" src="${FOTO.AW}" alt=""><img data-w="AV" src="${FOTO.AV}" alt=""></span>
        <b class="as-nm"></b><span class="as-sub"></span><button type="button" class="as-x">${KRUIS}</button></div>
      <div class="as-log" id="as-log" role="log" aria-live="polite"></div>
      <div class="as-hand"></div>
    </div>
    <div class="as-dock">
      <button type="button" class="as-fig" aria-controls="as-pan" aria-expanded="false"><img data-w="AW" src="${FOTO.AW}" alt=""><img data-w="AV" src="${FOTO.AV}" alt=""></button>
      <div class="as-bub" role="status"><button type="button" class="as-bx">${KRUIS}</button><p class="as-bt"></p><div class="as-bc"></div></div>
      <form class="as-bar" novalidate><input class="as-in" type="text" autocomplete="off" enterkeyhint="send" maxlength="400">
        <a class="as-wa" target="_blank" rel="noopener">${WA}</a><button type="submit" class="as-go">${PIJL}</button></form>
    </div>`;
  const achter = document.createElement('div'); achter.className = 'as-achter';
  document.body.appendChild(achter); document.body.appendChild(root);
  const $ = q => root.querySelector(q);
  const pan = $('.as-pan'), logEl = $('.as-log'), inp = $('.as-in'), bub = $('.as-bub'), fig = $('.as-fig');

  function labels() {
    const t = tx(), n = naam();
    root.dataset.wie = S.wie;
    $('.as-nm').textContent = t.van(n); $('.as-sub').textContent = t.sub;
    pan.setAttribute('aria-label', t.van(n)); fig.setAttribute('aria-label', t.op(n));
    $('.as-x').setAttribute('aria-label', t.sluit); $('.as-bx').setAttribute('aria-label', t.weg); $('.as-go').setAttribute('aria-label', t.stuur);
    inp.placeholder = S.flow ? t.phk : t.ph; inp.setAttribute('aria-label', t.ph);
    const w = document.getElementById('wa'); const a = $('.as-wa'); const ws = w && w.querySelector('svg'); if (ws && !a.dataset.ok) { a.innerHTML = ws.outerHTML; a.dataset.ok = '1'; } a.href = (w && w.getAttribute('href') !== '#' && w.href) || '#'; a.setAttribute('aria-label', t.c.wa); a.hidden = a.getAttribute('href') === '#';
    $('.as-hand').innerHTML = [chip(t.c.wa, 'wa'), chip(t.c.bel, 'f:bel'), chip(t.c.mail, 'mail')].map(c => chipHtml(c)).join('');
    const kl = logEl.querySelector('.as-kl'); if (kl) kl.textContent = t.priv;
  }

  // ---- Berichten ---------------------------------------------------------------------------------
  const chip = (t, a) => ({ t, a });
  // Een keuze is een knop. WhatsApp en mail zijn echte links, zodat ze overal werken.
  function chipHtml(c, extra) {
    const x = extra || '';
    if (c.a === 'wa') { const h = $('.as-wa').getAttribute('href'); return h && h !== '#' ? `<a class="as-chip" href="${esc(h)}" target="_blank" rel="noopener" data-a="wa"${x}>${esc(c.t)}</a>` : ''; }
    if (c.a === 'mail') return `<a class="as-chip" href="mailto:${MAIL}" data-a="mail"${x}>${esc(c.t)}</a>`;
    return `<button type="button" class="as-chip" data-a="${esc(c.a)}"${x}>${esc(c.t)}</button>`;
  }
  function tekenBericht(m, nieuw) {
    const d = document.createElement('div'); d.className = 'as-m ' + m.v + (nieuw && !rm ? ' as-nieuw' : '');
    if (m.v === 'u') d.textContent = m.h; else d.innerHTML = m.h;
    logEl.appendChild(d);
    if (m.c && m.c.length) { const k = document.createElement('div'); k.className = 'as-kz' + (nieuw && !rm ? ' as-nieuw' : ''); k.innerHTML = m.c.map(c => chipHtml(c)).join(''); logEl.appendChild(k); }
    logEl.scrollTop = logEl.scrollHeight;
  }
  function oudeKeuzesUit() { logEl.querySelectorAll('.as-kz').forEach(k => k.classList.add('as-oud')); }
  // De assistent zegt iets: even 'typen', dan het bericht. Berichten komen netjes na elkaar.
  function zeg(h, c) {
    S.rij = S.rij.then(() => new Promise(res => {
      const typ = document.createElement('div'); typ.className = 'as-m a as-typ'; typ.innerHTML = '<i></i><i></i><i></i>'; logEl.appendChild(typ); logEl.scrollTop = logEl.scrollHeight;
      setTimeout(() => { typ.remove(); const m = { v: 'a', h, c: c || [] }; S.log.push(m); tekenBericht(m, true); bewaar(); res(); }, rm ? 0 : Math.min(1100, 380 + h.length * 6));
    }));
    return S.rij;
  }
  function jij(t) { oudeKeuzesUit(); const m = { v: 'u', h: t }; S.log.push(m); tekenBericht(m, true); bewaar(); }
  const standaard = () => { const c = tx().c; return [chip(c.prijs, 'o:prijs'), chip(c.snel, 'o:snel'), chip(c.vb, 'o:voorbeeld'), chip(c.bel, 'f:bel')]; };
  const vervolg = () => { const c = tx().c; return [chip(c.start, 'f:aanvraag'), chip(c.bel, 'f:bel'), chip(c.ander, 'ander')]; };

  // ---- Begrijpen ---------------------------------------------------------------------------------
  function scoor(q, tokens, woorden) {
    let s = 0;
    for (const w0 of woorden) { const w = norm(w0); if (!w) continue;
      if (w.includes(' ')) { if ((' ' + q + ' ').includes(' ' + w + ' ')) s += 3; }
      else if (tokens.includes(w)) s += 2;
      else if (w.length >= 5 && tokens.some(t => t.length > w.length && (t.startsWith(w) || t.endsWith(w)))) s += 1;
    }
    return s;
  }
  const EIGEN = /\b(ik heb|ik ben|ik run|ik werk|wij zijn|we zijn|wij hebben|we hebben|mijn|onze|ons|voor een|voor mijn|voor ons|als|i have|i am|i run|we are|we have|my|our|for a|for my|as a)\b/;
  function begrijp(tekst) {
    const q = norm(tekst), tokens = q.split(' ');
    const uit = { ids: [], b: null, r: null, plaats: '' };
    // Branche: een vakwoord, tenzij het woord ook iets anders kan betekenen en de bezoeker niet over het eigen bedrijf praat.
    let best = 0;
    K.BRANCHES.forEach((br, i) => { let s = 0;
      for (const w0 of br.w) { const w = norm(w0); const raak = w.includes(' ') ? (' ' + q + ' ').includes(' ' + w + ' ') : tokens.includes(w) || (w.length >= 6 && tokens.some(t => t.startsWith(w) || t.endsWith(w)));
        if (raak && (!K.TWIJFEL.includes(w0) || EIGEN.test(q) || tokens.length <= 2)) s += w.includes(' ') ? 3 : 2; }
      if (s > best) { best = s; uit.b = i; } });
    // Is de branche al bekend, dan wisselt die alleen als de bezoeker echt over het eigen bedrijf praat
    if (uit.b != null && S.prof.b != null && uit.b !== S.prof.b && !(EIGEN.test(q) || tokens.length <= 2)) uit.b = null;
    for (const r of ['v', 'd']) for (const p of K.PLAATSEN[r]) if ((' ' + q + ' ').includes(' ' + norm(p) + ' ')) { uit.r = r; uit.plaats = p; }
    const sc = K.ONDERWERPEN.map(o => ({ id: o.id, s: scoor(q, tokens, o.w) })).filter(x => x.s >= 2).sort((a, b) => b.s - a.s);
    if (sc.length) { uit.ids.push(sc[0].id); if (sc[1] && sc[1].s >= 3 && sc[1].id !== sc[0].id) uit.ids.push(sc[1].id); }
    // 'andy' of 'alex' alleen als onderwerp als er verder niets gevraagd wordt
    if (uit.ids.length > 1 && uit.ids.includes('wie') && uit.ids[0] !== 'wie') uit.ids = uit.ids.filter(x => x !== 'wie');
    uit.q = q; uit.tokens = tokens;
    return uit;
  }
  // Vangnet: lijkt de vraag op een vraag uit de FAQ van de site (ook als die in het beheer is aangepast)?
  const STOP = new Set('de het een en of ik je jij jullie we wij mijn is zijn kan kunnen wat hoe waar wie voor van op in met te dat dit die er ook nog als maar dan the a an and or i you we my is are can what how where who for of on in with to that this it do does'.split(' '));
  function faqZoek(b) {
    const kern = b.tokens.filter(t => t.length > 2 && !STOP.has(t)); if (!kern.length) return null;
    let top = null, ts = 0;
    for (const f of D().faq || []) { const fq = norm(f[0]).split(' '); let s = 0;
      for (const t of kern) if (fq.some(x => x === t || (t.length >= 5 && (x.startsWith(t.slice(0, 5)))))) s += t.length >= 6 ? 2 : 1;
      if (s > ts) { ts = s; top = f; } }
    return ts >= 2 ? top : null;
  }

  // ---- Antwoorden (uit de teksten van de site) ----------------------------------------------------
  const faq = id => { const o = K.ONDERWERPEN.find(x => x.id === id); const f = o && o.faq && (D().faq || []).find(x => o.faq.test(x[0])); return f ? f[1] : ''; };
  const brNaam = i => D().ind[i].n.toLowerCase();
  function brLijst(i) { const x = D().ind[i]; return `<p>${tx().br_lijst(brNaam(i))}</p><ol>${x.i.map(a => `<li><b>${a[0]}.</b> ${a[1]}</li>`).join('')}</ol>`; }
  function antwoord(id, b) {
    const d = D(), t = tx(), c = t.c;
    switch (id) {
      case 'groet': return [t.groet, standaard()];
      case 'dank': return [t.dank, vervolg()];
      case 'mens': return [t.mens(naam()), [chip(c.wa, 'wa'), chip(c.bel, 'f:bel')]];
      case 'prijs': return [faq('prijs') || d.p_p, [chip(c.waarom, 'o:waarom'), chip(c.prijsp, 'ga:price'), chip(c.start, 'f:aanvraag')]];
      case 'waarom': return [faq('waarom') || d.p_p, [chip(c.stappen, 'o:stappen'), chip(c.start, 'f:aanvraag')]];
      case 'snel': return [faq('snel') || d.steps[1][1], [chip(c.stappen, 'o:stappen'), chip(c.start, 'f:aanvraag')]];
      case 'stappen': return [`<p>${t.stappen}</p><ol>${d.steps.map(s => `<li><b>${s[0]}.</b> ${s[1]}</li>`).join('')}</ol>`, [chip(c.stap, 'ga:how'), chip(c.start, 'f:aanvraag')]];
      case 'domein': return [`${faq('domein') || ''} ${d.tiles[3][1]}`.trim(), vervolg()];
      case 'inhoud': return [`${faq('inhoud') || d.steps[0][1]} ${t.inhoud_x}`, [chip(c.start, 'f:aanvraag'), chip(c.ander, 'ander')]];
      case 'aanpassen': return [faq('aanpassen') || d.steps[2][1], vervolg()];
      case 'wie': {
        const p = d.people, q = b ? b.q : '';
        if (/\bandy\b/.test(q) && !/\balex\b/.test(q)) return [p[1][3], [chip(c.over, 'ga:about'), chip(c.bel, 'f:bel')]];
        if (/\balex\b/.test(q) && !/\bandy\b/.test(q)) return [p[0][3], [chip(c.over, 'ga:about'), chip(c.bel, 'f:bel')]];
        return [faq('wie') || d.ab_v[0][1], [chip(c.over, 'ga:about'), chip(c.bel, 'f:bel')]];
      }
      case 'bedrijven': return [`<p>${faq('bedrijven') || ''}</p><p>${t.bedr_vraag}</p>`, brChips()];
      case 'vindbaar': return [d.tiles[2][1], vervolg()];
      case 'mobiel': return [d.tiles[1][1], vervolg()];
      case 'ontwerp': return [d.tiles[0][1], [chip(c.vb, 'o:voorbeeld'), chip(c.start, 'f:aanvraag')]];
      case 'eigendom': return [d.hticks[2] + '.', vervolg()];
      case 'meer': return [faq('meer') || d.road[1][1], vervolg()];
      case 'review': { const R = (T.nl.reviews || []).filter(r => r && r[0] && r[3]);
        if (R.length) return [t.rev_ja, [chip(c.zie, 'ga:reviews'), chip(c.werk, 'ga:work')]];
        const kl = (typeof WK !== 'undefined' ? d.work.filter((w, i) => WK[i] && WK[i].kl).map(w => w[0]) : []).join(taal() === 'nl' ? ' en ' : ' and ');
        return [t.rev_geen(kl), [chip(c.werk, 'ga:work'), chip(c.ander, 'ander')]]; }
      case 'regio': { const r = (b && b.r) || S.prof.r;
        if (r) { const g = K.REGIO[r], p = (b && b.plaats) || ''; return [p && norm(p) !== norm(g.plaats) ? t.reg_p(p, g.naam, g.plaats) : t.reg_t(g.naam, g.plaats), [chip(c.bel, 'f:bel'), chip(c.start, 'f:aanvraag')]]; }
        return [t.reg_alg, [chip(c.bel, 'f:bel'), chip(c.start, 'f:aanvraag')]]; }
      case 'contact': return [t.contact(MAIL), [chip(c.wa, 'wa'), chip(c.bel, 'f:bel'), chip(c.mail, 'mail')]];
      case 'taal': return [t.taal, vervolg()];
      case 'webshop': return [`${brLijst(0)}<p>${t.detail(naam())}</p>`, [chip(c.door, 'f:door'), chip(c.bel, 'f:bel'), chip(c.ander, 'ander')]];
      case 'voorbeeld': {
        const i = (b && b.b != null) ? b.b : S.prof.b;
        if (i == null) return [t.vb_vraag, brChips()];
        return [`${brLijst(i)}<p>${t.vb_toon(brNaam(i))}</p>`, [chip(c.werk, 'werk:' + i), chip(c.start, 'f:aanvraag')]];
      }
    }
    return null;
  }
  const brChips = () => D().ind.map((x, i) => chip(x.n, 'b:' + i)).concat([chip(tx().c.anders, 'anders')]);

  // Wat de bezoeker over zichzelf vertelt (vak, plaats) onthouden voor de rest van het gesprek.
  function profiel(b) {
    const was = { b: S.prof.b, r: S.prof.r }; let nieuw = false;
    if (b.b != null && b.b !== S.prof.b) { S.prof.b = b.b; nieuw = true; }
    if (b.r && b.r !== S.prof.r) { S.prof.r = b.r; S.prof.plaats = b.plaats; nieuw = true; }
    if (S.prof.r && !S.vast) wissel(K.REGIO[S.prof.r].wie);
    if (nieuw) bewaar();
    return nieuw ? was : null;
  }
  function wissel(w) { if (w === S.wie || (w !== 'AW' && w !== 'AV')) return; S.wie = w; labels(); bewaar(); }

  function onbekend(tekst) {
    S.onbekend.push({ q: tekst, p: (location.hash || '#home').slice(1), t: Date.now() }); track('as_onbekend');
    try { dispatchEvent(new CustomEvent('wv-as-onbekend', { detail: S.onbekend })); } catch (e) {}
    S.vraag = tekst; const c = tx().c;
    zeg(tx().onbekend(naam()), [chip(c.door, 'f:door'), chip(c.wa, 'wa'), chip(c.ander, 'ander')]);
  }

  function ontvang(tekst) {
    tekst = String(tekst || '').trim().slice(0, 400); if (!tekst) return;
    jij(tekst);
    if (S.flow) return stap(tekst);
    track('as_vraag');
    const b = begrijp(tekst), veranderd = profiel(b);
    if (b.ids.includes('start')) return start('aanvraag');
    if (b.ids.includes('terugbel')) return start('bel');
    let gezegd = false;
    // Eerst reageren op wat iemand over het eigen bedrijf vertelt, daarna de vraag zelf.
    if ((b.b != null || b.r) && (veranderd || !b.ids.length)) {
      const c = tx().c, delen = [];
      if (b.b != null) delen.push(brLijst(b.b));
      if (b.r) { const g = K.REGIO[b.r]; delen.push(`<p>${norm(b.plaats) !== norm(g.plaats) ? tx().reg_p(b.plaats, g.naam, g.plaats) : tx().reg_t(g.naam, g.plaats)}</p>`); }
      const ch = b.ids.length ? [] : [b.b != null ? chip(c.vb, 'werk:' + b.b) : chip(c.bel, 'f:bel'), chip(c.start, 'f:aanvraag')];
      zeg(delen.join(''), ch); gezegd = true;
    }
    const ids = b.ids.filter(id => !(gezegd && (id === 'regio' || id === 'bedrijven' || id === 'voorbeeld')));
    if (ids.includes('webshop')) { S.vraag = tekst; S.onbekend.push({ q: tekst, p: (location.hash || '#home').slice(1), t: Date.now() }); try { dispatchEvent(new CustomEvent('wv-as-onbekend', { detail: S.onbekend })); } catch (e) {} }
    ids.forEach((id, i) => { const a = antwoord(id, b); if (a) { zeg(a[0], i === ids.length - 1 ? a[1] : []); gezegd = true; } });
    if (gezegd) return;
    const f = faqZoek(b);
    if (f) return zeg(`<p><b>${f[0]}</b></p><p>${f[1]}</p>`, vervolg());
    onbekend(tekst);
  }

  // ---- Acties van keuzes -------------------------------------------------------------------------
  function ga(id) { if (innerWidth < 700) sluit(); location.hash = '#' + id; }
  function doe(a, label) {
    if (a === 'wa' || a === 'mail') return;   // echte links: de klik zelf doet het werk
    if (label) jij(label);
    if (a.startsWith('o:')) { const r = antwoord(a.slice(2), null); if (r) zeg(r[0], r[1]); return; }
    if (a.startsWith('f:')) return start(a.slice(2));
    if (a.startsWith('ga:')) return ga(a.slice(3));
    if (a.startsWith('b:')) { const i = +a.slice(2); if (S.flow) return stap(D().ind[i].n, i); profiel({ b: i }); const r = antwoord('voorbeeld', { b: i }); return zeg(r[0], r[1]); }
    if (a.startsWith('werk:')) { const i = +a.slice(5); try { wi = K.BRANCHES[i].werk; ind = i; work(); mock(); document.querySelectorAll('#chips .chip').forEach((x, j) => x.setAttribute('aria-pressed', j === i)); } catch (e) {} return ga('work'); }
    if (a === 'ander') return zeg(tx().groet, standaard());
    if (a === 'anders') { if (S.flow) return stap('', -1); return zeg(tx().bedr_vraag, []); }
    if (a === 'form') return naarFormulier();
    if (a.startsWith('='))  return stap(label, +a.slice(1));
  }

  // ---- Gesprekken met een doel: aanvraag, terugbellen, vraag doorzetten ---------------------------
  function start(n) { S.flow = { n, s: -1, d: n === 'door' ? { q: S.vraag || '' } : {} }; track('as_' + n); labels(); volgende(); }
  function einde() { S.flow = null; labels(); }
  const mailOk = s => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());
  const telOk = s => s.replace(/\D/g, '').length >= 9 && s.replace(/\D/g, '').length <= 15;
  function volgende() {
    const f = S.flow, t = tx(), c = t.c, d = D(); f.s++;
    if (f.n === 'aanvraag') {
      if (f.s === 0 && S.prof.need != null) { f.d.need = S.prof.need; f.s++; }
      if (f.s === 1 && S.prof.b != null) { f.d.b = S.prof.b; f.s++; }
      switch (f.s) {
        case 0: return zeg(t.a1, d.need.map((n, i) => chip(n, '=' + i)));
        case 1: return zeg(t.a2, brChips());
        case 2: return zeg(t.a3, [chip(c.sla, '=-1')]);
        case 3: return zeg(t.a4);
        case 4: return zeg(t.a5(esc(f.d.naam)));
        case 5: return zeg(t.a6, [chip(c.goed, '=-1')]);
        case 6: vulFormulier(f.d); einde(); track('as_form'); return zeg(t.a7, [chip(c.form, 'form')]);
      }
    }
    if (f.n === 'bel') switch (f.s) {
      case 0: return zeg(t.t1);
      case 1: return zeg(t.t2(esc(f.d.naam)));
      case 2: return zeg(t.t3, t.t3c.map((m, i) => chip(m, '=' + i)));
      case 3: return zeg(t.t4);
      case 4: return zeg(overzicht([f.d.naam, f.d.tel, f.d.mom, f.d.email]), [chip(c.verstuur, '=1'), chip(c.stop, '=0')]);
      case 5: return stuur('bel', { naam: f.d.naam, email: f.d.email, bedrijf: '', wil: t.b_bel, bericht: `${t.b_tel}: ${f.d.tel}\n${t.b_mom}: ${f.d.mom}${context()}\n${t.b_via}` });
    }
    if (f.n === 'door') switch (f.s) {
      case 0: return zeg(t.d1);
      case 1: return zeg(t.d2);
      case 2: return zeg(overzicht([f.d.q, f.d.naam, f.d.email]), [chip(c.verstuur, '=1'), chip(c.stop, '=0')]);
      case 3: return stuur('vraag', { naam: f.d.naam, email: f.d.email, bedrijf: '', wil: t.b_vraag, bericht: `${t.b_q}: ${f.d.q}${context()}\n${t.b_via}` });
    }
  }
  // Wat er verstuurd gaat worden, met de regel over gegevens die ook bij het formulier staat
  const overzicht = regels => `<p>${tx().check}</p><p>${regels.filter(Boolean).map(esc).join('<br>')}</p><p class="as-fijn">${D().f_priv}</p>`;
  const jaNee = (q, i) => i === 1 ? true : i === 0 ? false : /^(ja|yes|ok|oke|okay|prima|klopt|goed|verstuur|stuur|send|doe maar)\b/.test(q) ? true : /^(nee|no|niet|annuleer|cancel)\b/.test(q) ? false : null;
  function context() { const t = tx(), r = []; if (S.prof.b != null) r.push(`${t.b_br}: ${T.nl.ind[S.prof.b].n}`); if (S.prof.r) r.push(`${t.b_reg}: ${S.prof.plaats || K.REGIO[S.prof.r].plaats}`); return r.length ? '\n' + r.join('\n') : ''; }
  function stap(tekst, i) {
    const f = S.flow, t = tx(), q = norm(tekst);
    if (t.stopw.includes(q)) { einde(); return zeg(t.stop, standaard()); }
    // Een tussenvraag beantwoorden en daarna de stap herhalen
    if (i === undefined && /\?\s*$/.test(tekst)) { const b = begrijp(tekst); const a = b.ids[0] && antwoord(b.ids[0], b); if (a) { zeg(a[0]); f.s--; return volgende(); } }
    const leeg = i === -1;
    if (f.n === 'aanvraag') switch (f.s) {
      case 0: { let k = i; if (k === undefined) { k = D().need.findIndex(n => norm(n) === q); if (k < 0) k = 3; } f.d.need = k; break; }
      case 1: { let k = i; if (k === undefined || k < 0) { const b = begrijp(tekst); k = b.b; if (k == null && tekst && !leeg) f.d.soort = tekst; if (b.r) profiel({ r: b.r, plaats: b.plaats }); }
        if (leeg) return zeg(tx().bedr_vraag);
        if (k != null && k >= 0) { f.d.b = k; profiel({ b: k }); } break; }
      case 2: f.d.bedrijf = leeg ? '' : tekst; break;
      case 3: f.d.naam = tekst; break;
      case 4: if (!mailOk(tekst)) return zeg(t.mailx); f.d.email = tekst.trim(); break;
      case 5: f.d.extra = leeg ? '' : tekst; break;
    }
    if (f.n === 'bel') switch (f.s) {
      case 0: f.d.naam = tekst; break;
      case 1: if (!telOk(tekst)) return zeg(t.telx); f.d.tel = tekst.trim(); break;
      case 2: f.d.mom = tekst; break;
      case 3: if (!mailOk(tekst)) return zeg(t.mailx); f.d.email = tekst.trim(); break;
      case 4: { const j = jaNee(q, i); if (j === false) { einde(); return zeg(t.stop, standaard()); } if (j === null) { f.s--; return volgende(); } break; }
    }
    if (f.n === 'door') switch (f.s) {
      case 0: f.d.naam = tekst; break;
      case 1: if (!mailOk(tekst)) return zeg(t.mailx); f.d.email = tekst.trim(); break;
      case 2: { const j = jaNee(q, i); if (j === false) { einde(); return zeg(t.stop, standaard()); } if (j === null) { f.s--; return volgende(); } break; }
    }
    volgende();
  }
  // soort 'bel' telt als aanvraag (lead), een doorgezette vraag niet
  async function stuur(soort, p) {
    const t = tx(); einde(); let ok = false, uit = null;
    try {
      if (typeof window.WV_AS_VERSTUUR === 'function') uit = await window.WV_AS_VERSTUUR(p);
      else { const fd = new FormData(); fd.append('naam', p.naam); fd.append('email', p.email); fd.append('bedrijf', p.bedrijf || ''); fd.append('wil', p.wil); fd.append('bericht', p.bericht); fd.append('taal', taal()); fd.append('website', ''); fd.append('t', String(S.t0));
        const r = await fetch('contact.php', { method: 'POST', body: fd, credentials: 'same-origin' }); const j = await r.json().catch(() => ({})); uit = { ok: r.ok && j.ok }; }
      ok = !!(uit && uit.ok);
    } catch (e) { ok = false; }
    if (ok) { track(soort === 'bel' ? 'aanvraag' : 'as_doorgezet'); zeg(uit.tekst || t.klaar, [chip(t.c.ander, 'ander')]); }
    else zeg(t.fout(MAIL), [chip(t.c.wa, 'wa'), chip(t.c.mail, 'mail')]);
  }
  // Het formulier van de pagina invullen. De bezoeker kijkt het na en verstuurt zelf.
  function vulFormulier(d) {
    const zet = (id, v) => { const e = document.getElementById(id); if (e && v != null) { e.value = v; e.classList.add('as-gevuld'); } };
    zet('fn', d.naam); zet('fe', d.email); zet('fc', d.bedrijf || '');
    const sel = document.getElementById('fw'); if (sel && d.need != null) { sel.selectedIndex = d.need; sel.classList.add('as-gevuld'); }
    const t = tx(), r = []; if (d.b != null) r.push(`${t.b_br}: ${D().ind[d.b].n}`); else if (d.soort) r.push(`${t.b_br}: ${d.soort}`);
    if (S.prof.r) r.push(`${t.b_reg}: ${S.prof.plaats || K.REGIO[S.prof.r].plaats}`); if (d.extra) r.push('', d.extra);
    const ft = document.getElementById('ftext'); if (ft && r.length) { ft.value = r.join('\n') + (ft.value ? '\n\n' + ft.value : ''); ft.classList.add('as-gevuld'); }
  }
  function naarFormulier() { sluit(); location.hash = '#start'; setTimeout(() => { const b = document.getElementById('fsend'); if (b) b.classList.add('as-wijs'); }, 700); }

  // ---- Openen, sluiten, uit zichzelf iets zeggen --------------------------------------------------
  function toonOud() { if (logEl.querySelector('.as-m') || !S.log.length) return; S.log.forEach((m, i) => tekenBericht(i === S.log.length - 1 ? m : { v: m.v, h: m.h }, false)); }
  // stil = zonder begroeting (de bezoeker stelde al een vraag of koos iets in het bericht boven de balk)
  function open(stil) {
    if (S.open) return;
    S.mag = true; S.open = true; bubWeg(false); pan.hidden = false; void pan.offsetWidth; root.dataset.open = '1'; achter.classList.add('op'); fig.setAttribute('aria-expanded', 'true'); plaats(); track('as_open');
    if (!logEl.querySelector('.as-kl')) { const k = document.createElement('p'); k.className = 'as-kl'; k.textContent = tx().priv; logEl.prepend(k); }
    toonOud();
    if (!S.log.length && !stil) zeg(begroeting(), standaard());
    if (matchMedia('(hover:hover)').matches) setTimeout(() => inp.focus(), 60);
  }
  function sluit() { if (!S.open) return; S.open = false; delete root.dataset.open; achter.classList.remove('op'); fig.setAttribute('aria-expanded', 'false'); setTimeout(() => { if (!S.open) pan.hidden = true; }, 320); plaats(); }
  function begroeting() {
    const t = tx(), n = naam();
    if (S.prof.r && S.prof.b == null) return t.hoi_r(n, K.REGIO[S.prof.r].plaats);
    if (S.prof.b != null) return t.hoi_b(n, brNaam(S.prof.b));
    return t.hoi(n);
  }
  let bubTimer = 0;
  function bubToon(tekst, chips, id) {
    $('.as-bt').textContent = tekst;
    $('.as-bc').innerHTML = chips.map(c => chipHtml(c, ` data-n="${id}"`)).join('');
    root.dataset.bub = 'op'; clearTimeout(bubTimer); bubTimer = setTimeout(() => bubWeg(false), 16000);
  }
  function bubWeg(doorBezoeker) { if (root.dataset.bub !== 'op') return; delete root.dataset.bub; clearTimeout(bubTimer); if (doorBezoeker) { S.mag = true; S.weg++; bewaar(); } }
  const cookieMelding = () => !!document.querySelector('.ck[role=dialog]');
  function nudge(id, moet) {
    if (!moet && (S.open || S.n >= 3 || S.weg >= 2 || S.gehad[id] || Date.now() - S.laatst < 20000 || cookieMelding() || document.hidden)) return false;
    const t = tx(), c = t.c; let tekst, chips;
    if (id === 'welkom' && !moet && S.hero && innerWidth < 900) { S.wachtWelkom = true; return false; }   // op de telefoon niet over Alex en Andy heen
    if (id === 'welkom') { tekst = begroeting(); chips = S.prof.b != null ? [chip(c.zie, 'werk:' + S.prof.b), chip(c.prijs, 'o:prijs')] : S.prof.r ? [chip(c.bel, 'f:bel'), chip(c.prijs, 'o:prijs')] : [chip(c.prijs, 'o:prijs'), chip(c.snel, 'o:snel'), chip(c.vb, 'o:voorbeeld')]; }
    else if (id === 'prijs') { tekst = t.n_prijs; chips = [chip(c.uitleg, 'o:waarom')]; }
    else if (id === 'werk') { tekst = t.n_werk; chips = D().ind.slice(0, 6).map((x, i) => chip(x.n, 'b:' + i)).filter((x, i) => [3, 0, 1].includes(i)).concat([chip(c.anders, 'o:voorbeeld')]); }
    else if (id === 'form') { tekst = t.n_form; chips = [chip(c.help, 'f:aanvraag')]; }
    else if (id === 'bel') { tekst = t.n_bel; chips = [chip(c.bel, 'f:bel')]; }
    else return false;
    if (innerWidth < 700) chips = chips.slice(0, 2);
    S.n++; S.gehad[id] = 1; S.laatst = Date.now(); bewaar(); track('as_n_' + id); bubToon(tekst, chips, id); return true;
  }

  // Waar de balk staat: in het bovenste blok (waar Alex en Andy al in beeld zijn) alleen de balk, in het midden. Daarna rechts, met de foto.
  function plaats() {
    const breed = innerWidth >= 900, inHero = S.hero && !S.open;
    root.dataset.pos = inHero && breed ? 'midden' : 'rechts';
    root.dataset.fig = (inHero || S.open || !S.klaar) ? 'weg' : 'op';
  }
  function heroZien() { const h = document.querySelector('.hero'); if (!h || h.classList.contains('pg-off')) { S.hero = false; return plaats(); } const r = h.getBoundingClientRect(); S.hero = r.height > 0 && r.bottom > innerHeight * .55; plaats();
    if (S.hero && innerWidth < 900) bubWeg(false);   // op de telefoon nooit een bericht over Alex en Andy heen
    if (!S.hero && S.wachtWelkom) { S.wachtWelkom = false; setTimeout(() => nudge('welkom'), 900); } }

  // ---- Gebeurtenissen ----------------------------------------------------------------------------
  root.addEventListener('click', e => {
    const k = e.target.closest('[data-a]');
    if (k) { const a = k.dataset.a, uitBub = !!k.dataset.n;
      if (a === 'wa' || a === 'mail') return;   // echte links; de pagina telt zelf elke klik op WhatsApp en mail
      const tekstBub = $('.as-bt').textContent; open(true);
      if (uitBub) { track('as_nk_' + k.dataset.n); if (tekstBub) { const m = { v: 'a', h: esc(tekstBub), c: [] }; S.log.push(m); tekenBericht(m, false); } }
      doe(a, k.textContent); return; }
    if (e.target.closest('.as-fig')) return open();
    if (e.target.closest('.as-x')) return sluit();
    if (e.target.closest('.as-bx')) return bubWeg(true);
  });
  $('.as-bar').addEventListener('submit', e => { e.preventDefault(); const v = inp.value.trim(); if (!v) { open(); return; } inp.value = ''; open(true); ontvang(v); });
  inp.addEventListener('focus', () => { if (S.log.length) open(true); });
  achter.addEventListener('click', sluit);
  addEventListener('keydown', e => { if (e.key === 'Escape' && S.open) { sluit(); fig.focus(); } });
  addEventListener('scroll', () => requestAnimationFrame(heroZien), { passive: true });
  addEventListener('resize', () => requestAnimationFrame(heroZien));
  addEventListener('hashchange', () => { bubWeg(false); setTimeout(heroZien, 80); });
  // Toetsenbord op de telefoon: de balk blijft boven het toetsenbord
  if (window.visualViewport) { const vv = visualViewport, zet = () => { root.style.setProperty('--vvh', vv.height + 'px'); root.style.setProperty('--kb', Math.max(0, innerHeight - vv.height - vv.offsetTop) + 'px'); }; vv.addEventListener('resize', zet); vv.addEventListener('scroll', zet); zet(); }
  // Probleemkaart gekozen: onthouden voor de aanvraag
  document.addEventListener('click', e => { const n = e.target.closest('[data-need]'); if (n) { S.prof.need = +n.dataset.need; bewaar(); } }, true);

  // Uit zichzelf helpen: na even kijken, bij de prijs, bij het portfolio, bij het formulier en onderaan de pagina.
  function wachtOp(sel, id, ms, drempel) {
    const el = document.querySelector(sel); if (!el || !('IntersectionObserver' in window)) return; let tm = 0;
    new IntersectionObserver(es => { clearTimeout(tm); if (es[0].isIntersecting) tm = setTimeout(() => nudge(id), ms); }, { threshold: drempel }).observe(el);
  }
  function begin() {
    labels(); heroZien();
    setTimeout(() => { S.klaar = true; root.classList.add('as-in-beeld'); plaats(); }, 900);
    setTimeout(() => nudge('welkom'), 6500);
    wachtOp('#price', 'prijs', 3500, .35); wachtOp('#work', 'werk', 5000, .2); wachtOp('#cta', 'bel', 3000, .5);
    const fm = document.getElementById('form'); if (fm) { let tm = 0; fm.addEventListener('focusin', () => { clearTimeout(tm); tm = setTimeout(() => nudge('form'), 30000); }); fm.addEventListener('submit', () => clearTimeout(tm)); }
    // Cookiemelding in beeld: de assistent wacht tot die weg is
    const ck = () => root.classList.toggle('as-wacht', cookieMelding()); ck(); new MutationObserver(ck).observe(document.body, { childList: true });
  }
  begin();
  // Wisselt de bezoeker van taal, dan wisselen de vaste teksten mee (het gesprek zelf blijft staan).
  if (typeof window.render === 'function') { const r0 = window.render; window.render = function () { r0.apply(this, arguments); try { labels(); } catch (e) {} }; }

  window.WV_AS = {
    open, sluit, nudge: id => nudge(id, true), zeg: ontvang,
    wie: w => { S.vast = (w === 'AW' || w === 'AV') ? w : null; if (S.vast) wissel(S.vast); else if (S.prof.r) wissel(K.REGIO[S.prof.r].wie); },
    regio: r => { S.mag = true; if (K.REGIO[r]) { S.prof.r = r; S.prof.plaats = K.REGIO[r].plaats; if (!S.vast) wissel(K.REGIO[r].wie); } else { delete S.prof.r; S.prof.plaats = ''; } bewaar(); },
    taal: labels, onbekend: () => S.onbekend.slice(),
    wis: () => { S.log = []; S.n = 0; S.weg = 0; S.gehad = {}; S.laatst = 0; S.flow = null; logEl.innerHTML = ''; bewaar(); labels(); }
  };
})();
