/* Everything around PlanX that has to work before, without or instead of Flutter: the start screen, the rule that only one tab
   runs, offline and updates. In old-fashioned JavaScript on purpose, so that a browser that is too old can still say so.
   Dart talks to it through window.planx (lib/core/web/web_app_web.dart). */
(function () {
  'use strict';

  // ---- Can this browser run PlanX? iOS 15, Chrome and Edge 86, Firefox 79 and everything newer can. This comes before anything
  // else, because the older ones don't even know what the code below needs.

  var old = typeof Promise !== 'function' || typeof WebAssembly !== 'object' || !WebAssembly.compileStreaming ||
    !window.FinalizationRegistry || !window.fetch || !document.documentElement.replaceChildren;

  // ---- What the start screen says when there is something to say.

  var splash = document.getElementById('splash');
  var iPhone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  var texts = {
    first: ['', 'The first start downloads about 5 MB. After that PlanX opens fast, even without internet.'], // the 5: tool/finish_web.py
    weak: ['', 'Your internet is slow right now. PlanX is still loading.'],
    slow: ['', 'This is taking longer than usual. Hold on, or check your internet.'],
    network: ['PlanX couldn’t load', 'Check your internet, then try again.', 'Try again'],
    update: ['A new version is on its way', 'PlanX is being updated right now. Try again in a minute.', 'Try again'],
    crash: ['PlanX didn’t start', 'Try again. If it keeps happening, close the browser and open it again.', 'Try again'],
    storage: ['This browser won’t let PlanX save anything', 'PlanX keeps your expenses in the browser. ' + (iPhone
      ? 'If you’re in a private tab, open PlanX in a normal one. Otherwise turn off “Block All Cookies” in Settings → Apps → Safari → Advanced.'
      : 'If this is a private window, open PlanX in a normal one. Otherwise allow cookies and site data for this page.'), 'Try again'],
    stuck: ['PlanX can’t open its data', 'Close PlanX in other windows, then try again. If that doesn’t help, restart the browser.', 'Try again'],
    old: ['This browser is too old for PlanX', iPhone
      ? 'PlanX needs iOS 15 or newer: Settings → General → Software Update. Is it up to date? Then switch off Lockdown Mode for this page.'
      : 'Update it, or open this page in the newest Chrome, Edge, Firefox or Safari.'],
    graphics: ['PlanX needs graphics acceleration', iPhone
      ? 'Switch off Lockdown Mode for this page, then open it again. Without it PlanX is slow and shows no pictures.'
      : 'Turn it on in your browser’s settings, under System, and restart the browser. Without it PlanX is slow and shows no pictures.', 'Open anyway'],
    parked: ['PlanX is open in another tab', 'It runs in one tab at a time, so that nothing you add gets lost.', 'Use it here'],
    typing: ['Something in your other tab isn’t saved', 'PlanX runs in one tab at a time. Go back to the other one and save what you typed there, or it may be lost.', 'Go on here'],
    framed: ['PlanX is inside another website', 'It only runs in a window of its own.', 'Open PlanX']
  };
  var said = '';

  function say(what, pressed) {
    if (!splash) return;
    said = what;
    var t = texts[what] || ['', ''], box = document.getElementById('say');
    box.querySelector('h1').textContent = t[0];
    box.querySelector('p').textContent = t[1];
    var button = box.querySelector('button');
    if (button) box.removeChild(button);
    splash.className = t[0] ? 'stop' : '';
    if (!t[2]) return;
    button = document.createElement('button');
    button.type = 'button';
    button.textContent = t[2];
    button.onclick = pressed;
    box.appendChild(button);
  }

  // PlanX lived at this address until 25 December 2026. Whoever is signed in there goes on, and Home tells them (web_hints.dart).
  // Everybody else goes to the new one. Before anything is loaded, and also when this browser is too old: it says so there.
  if (location.hostname === 'masudali23.github.io') {
    var here = null;
    try { here = localStorage.getItem('planx.signedIn'); } catch (e) { /* website data is blocked */ }
    if (here !== '1') return location.replace('https://planx-app.github.io/' + location.hash);
  }

  var late = document.getElementById('late'); // what the page says when this script doesn't arrive, or stops up to here
  late.textContent = '';
  late.removeAttribute('id');
  if (old) return say('old');
  // A page around PlanX could be invisible, with a button of its own over "Join group". GitHub Pages can't forbid frames.
  if (window.top !== window.self) return say('framed', function () { window.open(location.href, '_top'); });

  // Two things that the oldest of them lack: every async function of the program ends with .at (without it, it runs on for ever
  // and the page freezes), and the QR reader needs the other one. Chrome 92 and 93, Firefox 90 and 92, iOS 15.4.
  if (![].at) {
    Object.defineProperty(Array.prototype, 'at', { value: function (i) { i = Math.trunc(i) || 0; return this[i < 0 ? this.length + i : i]; }, writable: true, configurable: true });
  }
  if (!Object.hasOwn) {
    Object.defineProperty(Object, 'hasOwn', { value: function (o, key) { return Object.prototype.hasOwnProperty.call(o, key); }, writable: true, configurable: true });
  }

  var VERSION = '07c098748f36'; // tool/finish_web.py fills this in; until then there is no service worker
  var released = VERSION.indexOf('__') !== 0;
  var root = document.documentElement;
  var never = function () { return new Promise(function () {}); };

  // ---- Small storage. Reading it can throw, when the browser blocks website data.

  function read(area, key) { try { return window[area].getItem(key); } catch (e) { return null; } }
  function write(area, key, value) {
    try {
      if (value === null) window[area].removeItem(key); else window[area].setItem(key, value);
      return true;
    } catch (e) { return false; }
  }
  function hold(key) { return read('localStorage', key); }
  function keep(key, value) { return write('localStorage', key, value); }

  // ---- Light or dark, as picked in PlanX (kept for the next start). Nothing picked: as the phone.

  function theme(mode) {
    if (mode !== undefined) keep('planx.theme', mode === 'light' || mode === 'dark' ? mode : null);
    var picked = hold('planx.theme');
    if (picked) root.setAttribute('data-theme', picked); else root.removeAttribute('data-theme');
    var bars = document.querySelectorAll('meta[name="theme-color"][media]');
    for (var i = 0; i < bars.length; i++) {
      var dark = picked ? picked === 'dark' : bars[i].getAttribute('media').indexOf('dark') > 0; // no .media before iOS 15
      bars[i].content = dark ? '#090b16' : '#f5f6fb';
    }
  }

  // ---- Only one tab runs PlanX. Every tab keeps its own copy of the data in memory, so two running ones would overwrite
  // each other's unsent changes.
  //
  // The newest tab writes its name into localStorage and asks for a lock that the running tab holds as long as its page
  // exists. The running tab stops, lets the saves it had started finish, and loads itself again as a light page: that frees
  // the lock, and only then does the new tab open the data. A frozen tab (iPhone, background) can't answer, so after STEAL
  // its lock is taken away. It can't do any harm when it wakes up, even days later: a tab saves and sends only within LEASE
  // after it last made sure that it is the one that runs, and otherwise asks first. LEASE is shorter than STEAL.
  //
  // Only when something is half filled in where PlanX runs, the new tab asks before it takes over.

  var TAB = 'planx.tab', LOCK = 'planx';
  var STEAL = 1500, LEASE = 1200;
  var me = Math.random().toString(36).slice(2) + Date.now().toString(36);
  var running = false, stopped = false, sure = 0, sureAt = 0;
  var asking = null, lockId = null, saving = 0, signingIn = 0;
  var channel = null;
  var opens, ready = new Promise(function (done) { opens = done; });

  function visible() { return document.visibilityState !== 'hidden'; }

  var leaving = false;
  function reload() { leaving = true; location.reload(); }

  /** The name of the tab that took over, or null while it is this one. */
  function other() {
    var name = (hold(TAB) || me).split('|')[0];
    return name === me ? null : name;
  }
  function sign() { keep(TAB, me + (visible() ? '|v' : '|h') + (half() ? '|t' : '')); }
  /** Something is typed here that isn't saved. */
  function half() { try { return !!(up && planx.typed && planx.typed()); } catch (e) { return false; } }
  function madeSure() { sure = performance.now(); sureAt = Date.now(); }
  /** Both clocks, because one of them stands still while a phone sleeps and the other one can be set. */
  function fresh() {
    var a = performance.now() - sure, b = Date.now() - sureAt;
    return a < LEASE && b < LEASE && b > -LEASE;
  }

  /** May this tab save or send something right now? 'ask': it was frozen or busy for a moment and has to look first. */
  function may() {
    if (!stopped && other()) stop();
    if (stopped) return fresh();
    return fresh() || 'ask';
  }

  /** Asks the browser itself, not the copy of localStorage in this tab, which may be old right after waking up. */
  function ask() {
    if (asking) return asking;
    asking = new Promise(function (done) {
      // No answer at all: a save can't wait for ever. But when much more time has passed, this tab was frozen in between.
      var since = Date.now(), patience = setTimeout(function () {
        if (Date.now() - since < 3000) return answer(true);
        patience = asking = null;
        ask().then(done);
      }, 2000);
      function answer(mine) {
        if (!patience) return;
        clearTimeout(patience);
        patience = asking = null;
        if (stopped) return done(false);
        if (!mine || other()) { stop(); return done(false); }
        madeSure();
        done(true);
      }
      if (!navigator.locks || !lockId) return setTimeout(function () { answer(true); }, 80);
      navigator.locks.query().then(function (all) {
        function ours(l) { return l.name === LOCK; }
        answer(all.held.some(function (l) { return ours(l) && l.clientId === lockId; }) && !all.pending.some(ours));
      }, function () { answer(true); });
    });
    return asking;
  }

  function tick() {
    if (!running || stopped) return;
    if (other()) stop(); else if (fresh()) madeSure(); else ask();
  }

  /** Shown or hidden: written down for the tabs that want to know whether somebody looks at the running one. */
  function seen() {
    var ok = running && may();
    if (ok === true && !stopped) sign(); else if (ok === 'ask') ask().then(function (mine) { if (mine) sign(); });
  }

  function start() {
    if (running) return;
    running = true;
    write('sessionStorage', 'planx.parked', null);
    say('');
    guard();
    sign();
    madeSure();
    if (channel) channel.postMessage(me);
    setInterval(tick, 400);
    document.addEventListener('visibilitychange', seen);
    ['pageshow', 'focus', 'online'].forEach(function (e) { window.addEventListener(e, tick); });
    document.addEventListener('resume', tick); // Chrome, after freezing a tab
    window.addEventListener('pagehide', function () { if (may() === true && !stopped) keep(TAB, me + '|h'); });
    lock();
    launch();
  }

  function lock() {
    if (!navigator.locks) { setTimeout(function () { opens(true); }, STEAL); return; }
    var got = false, stealing = false;
    function open() { if (!stopped) opens(true); }
    function holding() {
      got = true;
      navigator.locks.query().then(function (all) {
        var mine = all.held.filter(function (l) { return l.name === LOCK; })[0];
        lockId = mine ? mine.clientId : null;
      }, function () {}).then(open);
      setTimeout(open, 1000);
      return never(); // held until this page is gone
    }
    var patience = window.AbortController ? new AbortController() : null;
    navigator.locks.request(LOCK, patience ? { signal: patience.signal } : {}, holding).catch(function () { if (got && !stealing) stop(); });
    setTimeout(function () {
      if (got || stopped) return;
      stealing = true;
      if (patience) patience.abort();
      navigator.locks.request(LOCK, { steal: true }, holding).catch(function () { if (got) stop(); else opens(true); });
    }, STEAL);
  }

  /** Another tab took over. Nothing new starts here; what is being saved right now may finish. Then this page goes. */
  function stop() {
    if (stopped) return;
    stopped = true;
    write('sessionStorage', 'planx.parked', '1');
    var since = performance.now(), busy = since;
    (function wait() {
      var now = performance.now();
      if (saving || signingIn) busy = now;
      // Some changes are saved in several steps (the expense, then "send it"), with a short gap in between. And a half-filled
      // form is kept 0.3 s after the last key.
      if (fresh() && (now - since < 350 || now - busy < 40)) return moment(10, wait);
      reload();
    })();
  }

  /** setTimeout for a few milliseconds that keeps time in a hidden tab as well (there a timer may take a second). */
  function moment(ms, then) {
    var end = performance.now() + ms, loop = new MessageChannel();
    loop.port1.onmessage = function () {
      if (performance.now() < end) return loop.port2.postMessage(0);
      loop.port1.close();
      then();
    };
    loop.port2.postMessage(0);
  }

  // ---- Files and fonts that Flutter loads. It asks once for a file, and shows boxes instead of icons when that fails. And it
  // asks again at once for a font that it didn't get, without end: 30 times a second when there is no internet.

  var send = null; // the browser's own fetch
  var GOOGLE = 'https://fonts.gstatic.com/s/';
  var OURS = /^(roboto|notocoloremoji|notosans|notosanssymbols2?)\//; // in web/fonts (tool/web_fonts.py)
  var noes = {}, coming = 0, came = -1000;

  /** A file of our own site. A weak connection gets a few more chances. */
  function load(url, tries) {
    return send.call(window, url).catch(function (e) {
      if (tries <= 1 || navigator.onLine === false) throw e;
      return new Promise(function (done) { setTimeout(done, 1200 / tries); }).then(function () { return load(url, tries - 1); });
    });
  }

  /** Emojis, flags, Hindi… come from our own site, so that they are there without internet. Other scripts come from Google. */
  function font(url) {
    var name = url.slice(GOOGLE.length);
    function good(r) { if (!r.ok) throw new Error(name + ': ' + r.status); return r; }
    var got = OURS.test(name) ? load('fonts/' + name, 2).then(good).catch(function () { return send.call(window, url).then(good); }) : send.call(window, url).then(good);
    coming++;
    return got.then(function (r) { coming--; came = performance.now(); delete noes[name]; return r; }, function (e) {
      coming--;
      if (name.indexOf('roboto/') === 0) throw e; // asked for only once, and the start waits for the answer
      // Flutter's next question comes right after this answer, so the answer waits: 5 s, then longer, but not when the internet is back.
      return new Promise(function (_, no) {
        var timer = setTimeout(end, Math.min(60000, 5000 * Math.pow(2, noes[name] || 0)));
        noes[name] = (noes[name] || 0) + 1;
        function end() { clearTimeout(timer); window.removeEventListener('online', end); no(e); }
        window.addEventListener('online', end);
      });
    });
  }

  /** Every save and every request of the app passes here. */
  function guard() {
    var begin = window.IDBDatabase && IDBDatabase.prototype.transaction;
    send = window.fetch;

    function opened(tx) {
      var over = false, end = function () { if (!over) { over = true; saving--; } };
      saving++;
      ['complete', 'abort', 'error'].forEach(function (e) { tx.addEventListener(e, end); });
      return tx;
    }

    if (begin) {
      var close = IDBDatabase.prototype.close;
      IDBDatabase.prototype.close = function () { this.planxDone = true; return close.apply(this, arguments); };
      IDBDatabase.prototype.transaction = function (stores, mode) {
        var db = this, args = arguments, writes = mode === 'readwrite', ok = !writes || may();
        if (!ok) throw new DOMException('PlanX is open in another tab', 'InvalidStateError');
        function run() {
          var tx = begin.apply(again[db.name] || db, args);
          return writes ? opened(tx) : tx;
        }
        if (ok === 'ask') return later(ask(), run, db);
        try { return run(); } catch (e) {
          if (!cut(e, db)) throw e;
          return later(Promise.resolve(true), run, db);
        }
      };
    }

    window.fetch = function (input) {
      var self = window, args = arguments, ok = may();
      if (stopped || !ok) return never();
      function go() {
        var url = String((input && input.url) || input), file = args.length === 1 && typeof input === 'string';
        if (file && url.indexOf(GOOGLE) === 0) return font(url);
        if (file && new URL(url, document.baseURI).origin === location.origin) return load(url, 3);
        var sent = send.apply(self, args);
        // A new login key that arrives after this page has gone would be lost, and the old one may not work any more.
        if (url.indexOf('/auth/v1/') > 0) {
          signingIn++;
          var end = function () { setTimeout(function () { signingIn--; }, 50); };
          sent.then(end, end);
        }
        return sent;
      }
      return ok === true ? go() : ask().then(function (mine) { return mine ? go() : never(); });
    };
  }

  // An iPhone may end the browser's storage process while the page is in the background. That closes every open database, and from
  // then on nothing could be saved until PlanX is loaded again. So they are opened again, behind the app's back.

  var again = {}, reopening = {}; // by the name of the database

  function cut(e, db) { return !!e && e.name === 'InvalidStateError' && !db.planxDone; }

  function reopen(db) {
    var name = db.name;
    return reopening[name] || (reopening[name] = new Promise(function (done, no) {
      (function open(left) {
        var request = indexedDB.open(name);
        request.onupgradeneeded = function () { // a private tab: all of it is gone
          [].forEach.call(db.objectStoreNames, function (store) { request.result.createObjectStore(store); });
        };
        request.onsuccess = function () { again[name] = request.result; done(); };
        request.onerror = function () { if (left) setTimeout(function () { open(left - 1); }, 300); else no(request.error); };
      })(5);
    }).then(function () { delete reopening[name]; }, function (e) { delete reopening[name]; throw e; }));
  }

  /** Stands in for a database transaction until it is clear that this tab may save, or until the database is open again. Then it
      passes everything on to the real one, which [run] begins. */
  function later(ready, run, db) {
    var real = null, waiting = [];
    var tx = { error: null, oncomplete: null, onabort: null, onerror: null, abort: function () { act(function () { real.abort(); }); } };
    var requests = [];
    function act(f) { if (real) f(); else waiting.push(f); }
    function pass(from, to, name) { from['on' + name] = function (e) { to.error = from.error; if (to['on' + name]) to['on' + name](e); }; }

    tx.addEventListener = function (name, f) { act(function () { real.addEventListener(name, f); }); };
    tx.objectStore = function (store) {
      var stub = { name: store };
      ['put', 'add', 'delete', 'clear', 'get', 'getAll', 'getAllKeys', 'count'].forEach(function (op) {
        stub[op] = function () {
          var args = arguments, request = { result: undefined, error: null, onsuccess: null, onerror: null, transaction: tx };
          requests.push(request);
          act(function () {
            var s = real.objectStore(store), r = s[op].apply(s, args);
            r.onsuccess = function (e) { request.result = r.result; if (request.onsuccess) request.onsuccess(e); };
            pass(r, request, 'error');
          });
          return request;
        };
      });
      return stub;
    };
    function go() {
      real = run();
      pass(real, tx, 'complete'); pass(real, tx, 'abort'); pass(real, tx, 'error');
      waiting.splice(0).forEach(function (f) { f(); });
    }
    function failed(e) {
      tx.error = e;
      requests.forEach(function (r) { r.error = e; if (r.onerror) r.onerror({ type: 'error', target: r }); });
      if (tx.onabort) tx.onabort({ type: 'abort', target: tx });
    }
    ready.then(function (mine) {
      if (!mine) return;
      try { go(); } catch (e) {
        if (!cut(e, db)) return failed(e);
        reopen(db).then(go).catch(failed);
      }
    });
    return tx;
  }

  /** Starts PlanX here. Asks first when something is half filled in where it runs now, because that would be gone. */
  function takeOver() {
    typedThere().then(function (yes) {
      if (running) return;
      if (yes) park('typing'); else if (visible()) start(); else park('parked');
    });
  }

  /** A tab that runs answers itself. A frozen one can't: it has written it down when it went out of sight. */
  function typedThere() {
    return new Promise(function (done) {
      var written = (hold(TAB) || '').split('|')[2] === 't', timer = setTimeout(function () { end(written); }, 200);
      function end(yes) { clearTimeout(timer); answered = null; done(yes); }
      if (!navigator.locks) return;
      navigator.locks.query().then(function (all) {
        if (!all.held.concat(all.pending).some(function (l) { return l.name === LOCK; })) return end(false); // nobody runs
        if (!channel) return end(written);
        answered = end;
        channel.postMessage({ typed: '?' });
      }, function () { end(written); });
    });
  }
  var answered = null, waiting = false;

  /** The light page of a tab that isn't the running one. */
  function park(why) {
    say(why, why === 'typing' ? start : takeOver);
    if (waiting) return;
    waiting = true;
    document.addEventListener('visibilitychange', function () { if (visible()) comeBack(3); });
    // Back shouldn't stop at the extra history entry of the app that ran here (browser_back.dart).
    window.addEventListener('popstate', function (e) { if (!running && e.state && e.state.planx === 0) history.back(); });
    // Another tab started a newer version: this page has to be of the same one before it can start.
    if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('controllerchange', function () { if (!running) reload(); });
  }

  /** Somebody looks at this tab again: PlanX moves here, unless they can see the running one too (two windows). */
  function comeBack(tries) {
    if (running) return;
    function decide(alive) {
      if (running || !visible()) return;
      if (!alive || (hold(TAB) || '').split('|')[1] !== 'v') return takeOver();
      // The other tab may not have noticed yet that it was left.
      if (tries > 1) setTimeout(function () { comeBack(tries - 1); }, 500);
    }
    if (!navigator.locks) return decide(true);
    navigator.locks.query().then(function (all) {
      decide(all.held.concat(all.pending).some(function (l) { return l.name === LOCK; }));
    }, function () { decide(true); });
  }

  window.addEventListener('storage', function (e) { if (e.key === TAB && running && !stopped && other()) stop(); });
  if (window.BroadcastChannel) {
    channel = new BroadcastChannel('planx.tab');
    channel.onmessage = function (e) {
      var typed = e.data && e.data.typed;
      if (typed === '?') { if (running && !stopped) channel.postMessage({ typed: half() }); }
      else if (typeof typed === 'boolean') { if (answered) answered(typed); }
      else if (running && !stopped) { if (other()) stop(); else ask(); }
    };
  }

  // ---- Offline and updates (sw.js). A new version is downloaded in the background and used from the next start on, or as
  // soon as planx.reload() is called. Nobody's page is loaded again while they may be typing.

  var worker = null, swapping = false;

  function updated(there) {
    if (planx.updateReady === there) return;
    planx.updateReady = there;
    if (planx.onUpdate) planx.onUpdate();
  }

  function watch(registration) {
    worker = registration;
    function look() {
      var next = registration.waiting;
      if (!next || !navigator.serviceWorker.controller) return updated(false);
      tell(next, function (version) { updated(registration.waiting === next && version !== VERSION); });
    }
    var followed = null;
    function follow() {
      var next = registration.installing;
      if (!next || next === followed) return;
      followed = next;
      next.addEventListener('statechange', function () {
        look();
        if (next.state === 'activated' && !navigator.serviceWorker.controller) tell(next);
      });
    }
    registration.addEventListener('updatefound', follow);
    follow(); // a download that began while the page before this one was open
    look();
  }

  /** A worker of the same version takes this page under its wing, and repairs its copy if something is missing. */
  function tell(to, then) {
    var fonts = (performance.getEntriesByType ? performance.getEntriesByType('resource') : [])
      .map(function (r) { return r.name; }).filter(function (n) { return n.indexOf('https://fonts.gstatic.com/') === 0; });
    var answer = new MessageChannel();
    answer.port1.onmessage = function (e) { if (then) then(e.data); };
    to.postMessage({ planx: 'here', version: VERSION, fonts: fonts }, [answer.port2]);
  }

  function offline() {
    if (!released || !navigator.serviceWorker) return;
    // "Test PlanX on laptop.command" serves the newest build at http://localhost, and that one has to show, always. To try
    // PlanX without internet on a computer: http://127.0.0.1.
    if (location.hostname === 'localhost') return forget();
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (registration) {
      if (worker !== registration) watch(registration);
      if (registration.active) tell(registration.active);
      // Fonts that were on their way when the worker took over have passed it by.
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        setTimeout(function () { if (navigator.serviceWorker.controller) tell(navigator.serviceWorker.controller); }, 5000);
      });
      var looked = Date.now();
      function check() {
        if (!visible() || Date.now() - looked < 30 * 60 * 1000) return;
        looked = Date.now();
        registration.update().catch(function () {});
      }
      setInterval(check, 5 * 60 * 1000);
      document.addEventListener('visibilitychange', check);
    }).catch(function (e) { console.warn('PlanX works, but not offline: ' + e); });
  }

  /** Removes the offline copy: from the next start on everything comes from the internet. */
  function forget() {
    return navigator.serviceWorker.getRegistration().then(function (r) {
      if (!r) return null;
      return caches.keys().then(function (names) {
        return Promise.all(names.filter(function (n) { return n.indexOf('planx-') === 0 && n !== 'planx-fonts'; })
          .map(function (n) { return caches.delete(n); }));
      }).then(function () { return r.unregister(); });
    });
  }

  /** Uses the downloaded version. */
  function swap() {
    if (swapping) return;
    swapping = true;
    var next = worker && worker.waiting, gone = false;
    function go() { if (!gone) { gone = true; whenSaved(reload); } }
    if (!next) return go();
    navigator.serviceWorker.addEventListener('controllerchange', go);
    setTimeout(go, 4000);
    next.postMessage({ planx: 'swap' });
  }

  function whenSaved(then) {
    var since = Date.now();
    (function wait() { if (saving > 0 && Date.now() - since < 2000) moment(20, wait); else then(); })();
  }

  /** Throws the downloaded copy away and loads everything again: the way out when a start keeps failing. */
  function repair() {
    say('');
    if (!navigator.serviceWorker) return reload();
    // Without internet the copy is all there is. sw.js itself always comes from the internet.
    fetch('sw.js', { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw r.status;
      setTimeout(reload, 4000);
      return forget();
    }).then(reload, reload);
  }

  // ---- Starting Flutter.

  var up = false, loading = null, trouble = null;

  function failed(what) {
    if (!running || up || stopped) return;
    clearTimeout(loading);
    if (what === 'crash' && navigator.onLine === false) what = 'network';
    // Safari's database sometimes doesn't answer at all until the page is loaded again.
    if (what === 'stuck' && !read('sessionStorage', 'planx.stuck') && write('sessionStorage', 'planx.stuck', '1')) return reload();
    say(what, what === 'storage' || what === 'stuck' ? reload : repair);
  }

  function launch() {
    var first = released && !(navigator.serviceWorker && navigator.serviceWorker.controller);
    // The browser may have thrown the copy away and kept its worker: then everything comes from the internet again.
    if (released && !first && window.caches) caches.match(new URL('index.html', document.baseURI).href).then(function (copy) { if (!copy) first = true; }, function () {});
    loading = setTimeout(function () {
      if (!said) say(first ? 'first' : 'slow');
      // From the internet it may take minutes. "Try again" would start the big files from the beginning, so that comes late, and a
      // file that really fails is told at once anyway. From the copy it is a matter of seconds.
      loading = setTimeout(function () {
        if (!first) return failed(released ? 'crash' : 'network');
        if (said === 'first') say('weak');
        loading = setTimeout(function () { failed('network'); }, 180000);
      }, first ? 55000 : 25000);
    }, 5000);

    function go() {
      if (stopped) return;
      var s = document.createElement('script');
      s.src = 'flutter_bootstrap.js' + (released ? '?v=' + VERSION : '');
      document.body.appendChild(s);
    }
    if (!released || !navigator.serviceWorker || !navigator.serviceWorker.controller) return go();
    // A newer version waits: nothing has started yet, so this is the moment for it.
    var gone = false, once = function () { if (!gone) { gone = true; go(); } };
    setTimeout(once, 1500);
    navigator.serviceWorker.getRegistration().then(function (r) {
      if (!r || gone) return once();
      watch(r);
      var tried = Number(read('sessionStorage', 'planx.swapped')) || 0;
      if (!r.waiting || Date.now() - tried < 60000) return once();
      gone = true;
      write('sessionStorage', 'planx.swapped', String(Date.now()));
      ready.then(swap); // when no other tab runs the old one any more
    }).catch(once);
  }

  /** Something went wrong while starting. Often PlanX comes up all the same, so it gets a moment. */
  function oops(e) {
    if (!running || up || trouble) return;
    var what = /fetch|load|network/i.test(String((e && e.message) || e)) ? 'network' : 'crash';
    trouble = setTimeout(function () { failed(what); }, 6000);
  }
  window.addEventListener('error', function (e) {
    var file = e.target && e.target.tagName; // a file that didn't load; only scripts matter
    if (file === 'SCRIPT') failed('network'); else if (!file) oops(e.error || e.message);
  }, true);
  window.addEventListener('unhandledrejection', function (e) { oops(e.reason); });

  // Closing the tab or loading it again while a form is half filled in: the browser asks (iPhones don't know that question).
  window.addEventListener('beforeunload', function (e) {
    if (leaving || !up || !planx.typed || !planx.typed()) return;
    e.preventDefault();
    e.returnValue = '';
  });

  // ---- The iPhone's keyboard moves the page up and sometimes forgets to move it back.

  function settle() {
    var field = document.activeElement, view = window.visualViewport;
    if (field && /^(INPUT|TEXTAREA)$/.test(field.tagName)) return; // still typing
    if (window.scrollX || window.scrollY || (view && view.offsetTop > 0)) window.scrollTo(0, 0);
  }
  if (iPhone) {
    var soon = null;
    var moved = function () { clearTimeout(soon); soon = setTimeout(settle, 120); };
    window.addEventListener('focusout', function () { [60, 300, 700].forEach(function (ms) { setTimeout(settle, ms); }); });
    if (window.visualViewport) ['resize', 'scroll'].forEach(function (e) { window.visualViewport.addEventListener(e, moved); });
  }

  // ---- A touch beside the text field that is being typed in: the iPhone takes the keyboard away at once, also when it was a
  // calculator key or Send, which belong to the field. Flutter knows which is which (TextFieldTapRegion) and closes the
  // keyboard itself, so the browser doesn't decide here. (Real iPhone, 2026-12-25: "450", "+", and the next digits were lost.)

  var touched = 0;
  window.addEventListener('touchend', function () { touched = Date.now(); }, true);
  window.addEventListener('mousedown', function (e) {
    var field = document.activeElement, text = /^(INPUT|TEXTAREA)$/;
    if (Date.now() - touched > 1000 || !field || !text.test(field.tagName) || !e.target || text.test(e.target.tagName)) return;
    e.preventDefault();
  }, true);

  // ---- "Add to Home Screen" / "Install".

  var offer = null;
  function installable() {
    if (offer) return 'prompt';
    var safari = iPhone && /Version\/[\d.]+( Mobile\/\w+)? Safari\/[\d.]+$/.test(navigator.userAgent); // the others put their own name in between or behind
    var alone = navigator.standalone || window.matchMedia('(display-mode: standalone)').matches;
    return safari && !alone ? 'ios' : 'none';
  }
  function offering() { return hold('planx.installDismissed') ? 'none' : installable(); }
  function offerChanged() { if (planx.onInstall) planx.onInstall(); }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); offer = e; offerChanged(); });
  window.addEventListener('appinstalled', function () { offer = null; offerChanged(); });

  // ---- For Dart.

  var planx = window.planx = {
    version: released ? VERSION : '',
    /** Resolves when this tab may open the data. */
    ready: function () { return ready; },
    /** flutter_bootstrap.js: the app is downloaded. */
    engine: function (init) {
      if (released && window.planxMain !== VERSION) return mixed();
      init.initializeEngine({}).then(function (app) { return app.runApp(); }).catch(function (e) { console.error(e); oops(e); });
    },
    /** The first screen is there. */
    shown: function () {
      if (up || stopped) return;
      up = true;
      clearTimeout(loading);
      write('sessionStorage', 'planx.mixed', null);
      write('sessionStorage', 'planx.stuck', null);
      if (splash) {
        var s = splash, since = performance.now();
        splash = null;
        // An emoji on the first screen is asked for when the screen is drawn. It is here in a moment, and nobody sees the box.
        (function hide() {
          var now = performance.now();
          if (now - since < 900 && (coming || now - came < 80)) return setTimeout(hide, 20);
          s.className = 'gone';
          setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 260);
        })();
      }
      setTimeout(offline, navigator.serviceWorker && navigator.serviceWorker.controller ? 1500 : 4000);
    },
    failed: failed,
    theme: theme,
    /** Whether something was typed that isn't saved yet. */
    typed: null,
    updateReady: false,
    onUpdate: null,
    reload: swap,
    install: offering,
    onInstall: null,
    promptInstall: function () {
      var asked = offer;
      if (!asked) return Promise.resolve(false);
      offer = null; // can be used once
      offerChanged();
      return asked.prompt().then(function () { return asked.userChoice; }).then(function (c) { return c.outcome === 'accepted'; });
    },
    dismissInstall: function () { keep('planx.installDismissed', String(Date.now())); offerChanged(); },
    signedIn: function (yes) {
      keep('planx.signedIn', yes ? '1' : null);
      // Asks for nothing in Chrome and Safari; without it the browser may clear PlanX when the disk is full.
      if (yes && navigator.storage && navigator.storage.persist && !/Firefox/.test(navigator.userAgent)) navigator.storage.persist().catch(function () {});
    }
  };

  /** A new version was published in the middle of this download: this page is of the old one, the app of the new one. */
  function mixed() {
    var times = Number(read('sessionStorage', 'planx.mixed')) || 0;
    write('sessionStorage', 'planx.mixed', times < 3 ? String(times + 1) : null);
    if (times === 3) return failed('update');
    setTimeout(function () { fetch(location.pathname, { cache: 'reload' }).then(repair, repair); }, [0, 3000, 9000][times]);
  }

  // ---- Go.

  theme();

  // Browsers that know 'wasm-unsafe-eval' (Safari 16, Chrome 97, Firefox 102) don't need the looser rule for iOS 15.
  if (navigator.permissions && [].findLast) {
    var strict = document.createElement('meta');
    strict.httpEquiv = 'Content-Security-Policy';
    strict.content = "script-src 'self' blob: 'wasm-unsafe-eval'";
    document.head.appendChild(strict);
  }

  function graphics() {
    try {
      var canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      var end = gl && gl.getExtension('WEBGL_lose_context');
      if (end) end.loseContext(); // a page may only have a few of them
      return !!gl;
    } catch (e) { return false; }
  }

  function go() {
    if (read('sessionStorage', 'planx.parked')) {
      park('parked');
      if (visible()) comeBack(3); // loaded again because somebody came back to it
    } else if (visible()) takeOver();
    else { // opened in the background, or loaded in advance by Chrome: whoever is typing in another tab goes on
      var once = function () { if (visible()) { document.removeEventListener('visibilitychange', once); takeOver(); } };
      document.addEventListener('visibilitychange', once);
    }
  }

  if (!keep('planx.test', '1') || !keep('planx.test', null) || !window.indexedDB) say('storage', reload);
  else if (!graphics() && !hold('planx.noGraphics')) say('graphics', function () { keep('planx.noGraphics', '1'); go(); });
  else go();
})();
