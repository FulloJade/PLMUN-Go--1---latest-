/* PLMUN GO: reliable voice-over (voice.js)
   Fixes the usual reasons speech does not play on some phones:
   - Chrome/Android ignores speak() right after cancel()  -> small delay
   - long text stops by itself after ~15 s in Chrome      -> read sentence by sentence
   - no voice / no language chosen = silence on Android   -> pick an English voice and set lang
   - iPhone only allows the first speech after a tap      -> "unlock" on the first touch
   - pause()/resume() do not work on Android              -> the buttons use Stop / Read again instead
   - speechSynthesis missing (in-app browsers)            -> every call is safe, nothing crashes      */
(function () {
  'use strict';
  var synth = window.speechSynthesis;
  var ok = !!synth && typeof window.SpeechSynthesisUtterance === 'function';
  var voices = [], token = 0, unlocked = false, active = false;

  function loadVoices() { try { voices = synth.getVoices() || []; } catch (e) { voices = []; } }
  if (ok) {
    loadVoices();
    if (synth.addEventListener) synth.addEventListener('voiceschanged', loadVoices); else synth.onvoiceschanged = loadVoices;
  }
  function pickVoice() {
    if (!voices.length) return null;
    var order = ['en-PH', 'en-US', 'en-GB', 'en-AU', 'en-IN'], i, j;
    for (i = 0; i < order.length; i++) for (j = 0; j < voices.length; j++) if ((voices[j].lang || '').replace('_', '-') === order[i]) return voices[j];
    for (j = 0; j < voices.length; j++) if (/^en/i.test(voices[j].lang || '')) return voices[j];
    return null;
  }
  function clean(t) {
    return String(t || '')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{1F900}-\u{1F9FF}\u{1F1E6}-\u{1F1FF}\u{FE0F}]/gu, '')
      .replace(/[—–]/g, ', ').replace(/&/g, ' and ').replace(/[^\w\s.,?!'():;\-\/]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  function chunks(t) {
    var parts = t.match(/[^.!?;:]+[.!?;:]*\s*/g) || [t], out = [], cur = '';
    parts.forEach(function (p) {
      if ((cur + p).length > 170 && cur) { out.push(cur.trim()); cur = p; } else cur += p;
    });
    if (cur.trim()) out.push(cur.trim());
    return out;
  }
  function stop() {
    token++; active = false;
    if (ok) { try { synth.cancel(); } catch (e) { } }
  }
  function speak(text, opts) {
    opts = opts || {};
    if (!ok) { if (opts.onend) opts.onend(); return false; }
    var parts = chunks(clean(text));
    if (!parts.length) { if (opts.onend) opts.onend(); return false; }
    var my = ++token; active = true;
    var busy = false;
    try { busy = !!(synth.speaking || synth.pending); synth.cancel(); } catch (e) { }
    function go() {
      if (my !== token) return;
      try { if (synth.paused) synth.resume(); } catch (e) { }
      var i = 0;
      (function next() {
        if (my !== token) return;
        if (i >= parts.length) { active = false; if (opts.onend) opts.onend(); return; }
        var u = new SpeechSynthesisUtterance(parts[i++]), v = pickVoice();
        if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US';
        u.rate = opts.rate || 1;
        u.onend = next;
        u.onerror = function (e) {
          if (my !== token) return;
          if (e && (e.error === 'interrupted' || e.error === 'canceled')) return;
          if (e && e.error === 'not-allowed') { active = false; if (opts.onerror) opts.onerror('not-allowed'); return; }
          next();
        };
        try { synth.speak(u); } catch (e) { active = false; if (opts.onerror) opts.onerror('failed'); }
      })();
    }
    /* iPhone needs speak() inside the tap itself, so start at once; only wait when we just cancelled something (Chrome/Android bug) */
    if (busy) setTimeout(go, 80); else go();
    return true;
  }
  /* iPhone/Safari only lets speech start after a touch: the first touch "unlocks" it silently */
  function unlock() {
    if (!ok || unlocked) return; unlocked = true;
    try { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); } catch (e) { }
  }
  window.addEventListener('pagehide', stop);

  window.PLMunVoice = { supported: ok, speak: speak, stop: stop, unlock: unlock, speaking: function () { return active; } };
})();
