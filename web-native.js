/* web-native.js — يخلي دفتر الباحث يشتغل في المتصفح زي الموبايل.
   بيوفر بس الميكروفون والتسجيل، وأي حاجة تانية (الحفظ، الملفات، النسخ، التنزيل)
   الأبليكيشن بيعملها لوحده في المتصفح. */
(function () {
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var rec = null, active = false, lang = 'ar-SA';
  function emit(o) { try { if (typeof window.onAsr === 'function') window.onAsr(o); } catch (e) {} }
  function start(l) {
    lang = l || lang;
    if (!SR) { emit({ e: 'unavailable' }); active = false; return; }
    try { if (rec) { rec.onend = null; rec.abort(); } } catch (e) {}
    try {
      rec = new SR();
      rec.lang = lang; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 1;
      rec.onresult = function (ev) {
        var fin = '', par = '';
        for (var i = ev.resultIndex; i < ev.results.length; i++) {
          var r = ev.results[i];
          if (r.isFinal) fin += r[0].transcript + ' '; else par += r[0].transcript;
        }
        if (par) emit({ p: par });
        if (fin.trim()) emit({ f: fin.trim() });
      };
      rec.onerror = function (ev) {
        var map = { 'no-speech': 7, 'aborted': 6, 'audio-capture': 9, 'not-allowed': 9, 'service-not-allowed': 9 };
        emit({ e: map[ev.error] || 1 });
      };
      rec.onend = function () { if (active) { setTimeout(function () { try { rec.start(); } catch (e) {} }, 300); } };
      rec.start();
    } catch (e) { emit({ e: 1 }); active = false; }
  }
  var N = window.Native = window.Native || {};
  N.hasMic = function () { return true; };
  N.askMic = function () {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
        s.getTracks().forEach(function (t) { t.stop(); });
      }).catch(function () {});
    }
  };
  N.asr = function (l) { active = true; start(l); };
  N.asrStop = function () { active = false; try { rec && rec.stop(); } catch (e) {} };
  N.asrCont = true;
  N.keepOn = function () {};
})();
