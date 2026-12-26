/* حتومي — جسر الجهاز الأصلي (Capacitor WebView)
   يعمل فقط داخل تطبيق أندرويد حين يكون window.HatNative موجوداً.
   - البصمة: يعيد تعريف navigator.credentials.create/get لتستخدم BiometricPrompt الأصلي
     بدل WebAuthn (مفتاح ECDSA محلي ومحفوظ على الجهاز + تحقق بصمة أصلي قبل التوقيع).
   - التعرّف الصوتي: يستبدل window.SpeechRecognition / webkitSpeechRecognition بنسخة
     تعمل على SpeechRecognizer الأصلي (نفس شكل أحداث Web Speech: onstart/onresult/onerror/onend).
   - Usage Access: HatNativeBridge.usageAccessGranted() / openUsageAccessSettings() / usageStats(days).
   الواجهة الأصلية المطلوبة (window.HatNative) موثّقة في HATNATIVE-API.md. */
(function(){
'use strict';
var HN = window.HatNative;
try{ if(!HN || typeof HN.isNative !== 'function' || !HN.isNative()) return; }catch(e){ return; }

/* Usage Access: يضيف/يحدّث واجهة الاستخدام على HatNativeBridge حتى لو نسخة أقدم من الجسر محقونة في الصفحة */
function attachUsageApi(){
  try{
    var B = window.HatNativeBridge;
    if(!B) return;
    B.usageAccessGranted = function(){ try{ return (typeof HN.usageAccessGranted === 'function') ? !!HN.usageAccessGranted() : false; }catch(e){ return false; } };
    B.openUsageAccessSettings = function(){ try{ if(typeof HN.openUsageAccessSettings === 'function') HN.openUsageAccessSettings(); }catch(e){} };
    B.usageStats = function(days){
      try{
        if(typeof HN.usageStatsJson !== 'function') return { granted:false, days:[], apps:[] };
        var raw = HN.usageStatsJson(days || 1);
        if(!raw) return { granted:false, days:[], apps:[] };
        return JSON.parse(raw);
      }catch(e){ return { granted:false, days:[], apps:[] }; }
    };
  }catch(e){}
}
if(window.__hatNativeBridge){ attachUsageApi(); return; }
window.__hatNativeBridge = true;

var seq = 0, pending = {};
function nextId(){ seq++; return 'hn' + Date.now().toString(36) + seq; }
function toB64u(buf){
  var b = (buf instanceof Uint8Array) ? buf : new Uint8Array(buf);
  var s = '';
  for(var i=0;i<b.length;i++) s += String.fromCharCode(b[i]);
  return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function fromB64u(s){
  s = String(s || '').replace(/-/g,'+').replace(/_/g,'/');
  while(s.length % 4) s += '=';
  var bin = atob(s), u = new Uint8Array(bin.length);
  for(var i=0;i<bin.length;i++) u[i] = bin.charCodeAt(i);
  return u;
}
function namedErr(name, msg){
  try{ return new DOMException(msg || name, name); }
  catch(e){ var er = new Error(msg || name); er.name = name; return er; }
}
function utf8(s){
  try{ if(window.TextEncoder) return new TextEncoder().encode(s); }catch(e){}
  var b = [];
  for(var i=0;i<s.length;i++) b.push(s.charCodeAt(i) & 255);
  return new Uint8Array(b);
}

/* نقطة استقبال رسائل Java (تُنادى من MainActivity عبر evaluateJavascript) */
window.HatNativeCallback = function(ev){
  if(!ev || !ev.cb) return;
  var p = pending[ev.cb];
  if(!p) return;
  try{
    if(ev.type === 'biometric'){ delete pending[ev.cb]; if(p.bio) p.bio(ev); return; }
    if(ev.type === 'speech'){ if(p.speech) p.speech(ev); return; }
  }catch(e){}
};

/* ================= البصمة الأصلية ================= */
var PRIV_KEY = 'hatoomi.nativeBioPriv';
function bioAvail(){
  try{ return !!HN.biometricAvailable(); }catch(e){ return false; }
}
function bioPrompt(title, subtitle, cancel){
  return new Promise(function(resolve){
    var id = nextId();
    pending[id] = { bio: function(ev){ resolve(ev || {ok:false, reason:'error'}); } };
    try{
      HN.biometricPrompt(id, String(title||'حتومي'), String(subtitle||'تأكيد البصمة'), String(cancel||'إلغاء'));
    }catch(e){
      delete pending[id];
      resolve({ok:false, reason:'error', code:-1});
    }
  });
}
function natCreate(pk){
  return new Promise(function(resolve, reject){
    if(!bioAvail()){ reject(namedErr('NotSupportedError', 'no biometric')); return; }
    if(!(window.crypto && crypto.subtle)){ reject(namedErr('NotSupportedError', 'no subtle')); return; }
    crypto.subtle.generateKey({name:'ECDSA', namedCurve:'P-256'}, true, ['sign','verify']).then(function(kp){
      return Promise.all([
        crypto.subtle.exportKey('spki', kp.publicKey),
        crypto.subtle.exportKey('jwk', kp.privateKey)
      ]);
    }).then(function(res){
      var spki = res[0], jwk = res[1];
      return bioPrompt('تفعيل الدخول بالبصمة', 'استخدم بصمتك لتأكيد التفعيل', 'إلغاء').then(function(ev){
        if(!ev.ok){
          if(ev.reason === 'canceled' || ev.reason === 'user_canceled') reject(namedErr('NotAllowedError', ev.reason));
          else reject(namedErr('NotSupportedError', ev.reason || 'error'));
          return;
        }
        try{ localStorage.setItem(PRIV_KEY, JSON.stringify(jwk)); }catch(e){}
        var raw = new Uint8Array(16);
        try{ crypto.getRandomValues(raw); }catch(e){}
        var chall = (pk && pk.challenge) ? toB64u(pk.challenge) : '';
        var cd = utf8(JSON.stringify({type:'webauthn.create', challenge: chall, origin: location.origin, crossOrigin: false}));
        resolve({
          id: toB64u(raw), rawId: raw.buffer, type: 'public-key', authenticatorAttachment: 'platform',
          response: {
            clientDataJSON: cd.buffer,
            attestationObject: new ArrayBuffer(0),
            getPublicKey: function(){ return spki; },
            getPublicKeyAlgorithm: function(){ return -7; },
            getClientDataJSON: function(){ return cd.buffer; }
          }
        });
      });
    }).catch(function(){ reject(namedErr('NotSupportedError', 'keygen')); });
  });
}
function natGet(pk){
  return new Promise(function(resolve, reject){
    if(!bioAvail()){ reject(namedErr('NotSupportedError', 'no biometric')); return; }
    var jwk = null;
    try{ var raw = localStorage.getItem(PRIV_KEY); if(raw) jwk = JSON.parse(raw); }catch(e){ jwk = null; }
    if(!jwk){ reject(namedErr('NotSupportedError', 'no native key')); return; }
    bioPrompt('الدخول بالبصمة', 'ضع إصبعك لفتح حتومي', 'إلغاء').then(function(ev){
      if(!ev.ok){
        if(ev.reason === 'canceled' || ev.reason === 'user_canceled') reject(namedErr('NotAllowedError', ev.reason));
        else reject(namedErr('NotSupportedError', ev.reason || 'error'));
        return;
      }
      if(!(window.crypto && crypto.subtle)){ reject(namedErr('NotSupportedError', 'no subtle')); return; }
      crypto.subtle.importKey('jwk', jwk, {name:'ECDSA', namedCurve:'P-256'}, false, ['sign']).then(function(priv){
        var challenge = (pk && pk.challenge) ? toB64u(pk.challenge) : '';
        var cd = utf8(JSON.stringify({type:'webauthn.get', challenge: challenge, origin: location.origin, crossOrigin: false}));
        return crypto.subtle.digest('SHA-256', cd).then(function(cdHash){
          var ad = new Uint8Array(37); ad[32] = 0x05;
          var cdh = new Uint8Array(cdHash);
          var signed = new Uint8Array(ad.length + cdh.length);
          signed.set(ad, 0); signed.set(cdh, ad.length);
          return crypto.subtle.sign({name:'ECDSA', hash:'SHA-256'}, priv, signed).then(function(sig){
            var allow = (pk && pk.allowCredentials && pk.allowCredentials[0]) ? pk.allowCredentials[0].id : null;
            var idBytes, idStr;
            if(typeof allow === 'string'){ idBytes = fromB64u(allow); idStr = allow; }
            else if(allow){ idBytes = (allow instanceof Uint8Array) ? allow : new Uint8Array(allow); idStr = toB64u(idBytes); }
            else { idBytes = new Uint8Array(16); idStr = toB64u(idBytes); }
            resolve({
              id: idStr, rawId: idBytes.buffer, type: 'public-key', authenticatorAttachment: 'platform',
              response: {
                authenticatorData: ad.buffer,
                clientDataJSON: cd.buffer,
                signature: sig,
                userHandle: null
              }
            });
          });
        });
      }).catch(function(){ reject(namedErr('NotSupportedError', 'import')); });
    });
  });
}

(function(){
  try{
    if(!window.PublicKeyCredential) window.PublicKeyCredential = function(){};
    var PKC = window.PublicKeyCredential;
    if(PKC){
      PKC.isUserVerifyingPlatformAuthenticatorAvailable = function(){ return Promise.resolve(bioAvail()); };
      if(!PKC.isConditionalMediationAvailable) PKC.isConditionalMediationAvailable = function(){ return Promise.resolve(false); };
    }
  }catch(e){}
  var shim = {
    create: function(o){ if(o && o.publicKey) return natCreate(o.publicKey); return Promise.reject(namedErr('NotSupportedError','public-key only')); },
    get: function(o){ if(o && o.publicKey) return natGet(o.publicKey); return Promise.reject(namedErr('NotSupportedError','public-key only')); },
    store: function(){ return Promise.reject(namedErr('NotSupportedError','not supported')); },
    preventSilentAccess: function(){ return Promise.resolve(); }
  };
  var done = false;
  try{
    Object.defineProperty(navigator, 'credentials', { configurable: true, enumerable: true, get: function(){ return shim; } });
    done = true;
  }catch(e){}
  if(!done){
    try{
      if(navigator.credentials){ navigator.credentials.create = shim.create; navigator.credentials.get = shim.get; done = true; }
    }catch(e){}
  }
  if(!done){
    try{ Object.defineProperty(Navigator.prototype, 'credentials', { configurable: true, get: function(){ return shim; } }); }catch(e){}
  }
})();

/* ================= التعرّف الصوتي الأصلي ================= */
function NativeSR(){
  this.lang = 'ar-SA';
  this.continuous = false;
  this.interimResults = false;
  this.maxAlternatives = 1;
  this.onstart = null; this.onresult = null; this.onerror = null; this.onend = null;
  this.onspeechend = null; this.onsoundend = null; this.onaudioend = null;
  this._id = null; this._listening = false; this._aborted = false; this._ended = false;
  this._results = [];
}
NativeSR.prototype._fire = function(name, arg){
  var fn = this[name];
  if(typeof fn === 'function'){ try{ fn.call(this, arg); }catch(e){} }
};
NativeSR.prototype._buildResults = function(){
  var list = [];
  for(var i=0;i<this._results.length;i++){
    var r = this._results[i];
    var alts = (r.alts && r.alts.length) ? r.alts : [r.text];
    var item = [];
    for(var k=0;k<alts.length;k++) item.push({ transcript: String(alts[k] || ''), confidence: 0.9 });
    item.isFinal = !!r.isFinal;
    list.push(item);
  }
  try{ list.item = function(i){ return this[i]; }; }catch(e){}
  return list;
};
NativeSR.prototype._emitResult = function(index){
  this._fire('onresult', { results: this._buildResults(), resultIndex: index });
};
NativeSR.prototype._finish = function(){
  if(this._ended) return;
  this._ended = true;
  this._listening = false;
  this._fire('onend', {});
};
NativeSR.prototype._fail = function(errName){
  if(this._aborted){ this._finish(); return; }
  this._listening = false;
  this._fire('onerror', { error: errName || 'unknown', message: errName || 'unknown' });
  this._finish();
};
NativeSR.prototype.start = function(){
  var self = this;
  if(self._listening || self._id) return;
  var av = false;
  try{ av = (typeof HN.speechAvailable === 'function') ? !!HN.speechAvailable() : false; }catch(e){ av = false; }
  if(!av){ setTimeout(function(){ self._fail('service-not-allowed'); }, 0); return; }
  self._aborted = false; self._ended = false; self._results = [];
  var id = nextId();
  self._id = id;
  pending[id] = { speech: function(ev){
    if(self._id !== id || self._aborted) return;
    if(ev.event === 'start'){
      self._listening = true;
      self._fire('onstart', {});
      return;
    }
    if(ev.event === 'partial'){
      var t = String(ev.text || '');
      if(!t) return;
      self._results = [{ text: t, alts: ev.alternatives, isFinal: false }];
      self._emitResult(0);
      return;
    }
    if(ev.event === 'result'){
      var f = String(ev.text || '');
      self._results = [{ text: f, alts: ev.alternatives, isFinal: true }];
      self._emitResult(0);
      return;
    }
    if(ev.event === 'error'){
      var er = String(ev.error || 'unknown');
      delete pending[id];
      self._id = null;
      self._fail(er);
      return;
    }
    if(ev.event === 'end'){
      delete pending[id];
      self._id = null;
      self._finish();
      return;
    }
  }};
  try{
    HN.speechStart(id, String(self.lang || 'ar-SA'));
  }catch(e){
    delete pending[id]; self._id = null;
    setTimeout(function(){ self._fail('audio-capture'); }, 0);
  }
};
NativeSR.prototype.stop = function(){
  try{ if(HN.speechStop) HN.speechStop(); }catch(e){}
};
NativeSR.prototype.abort = function(){
  this._aborted = true;
  if(this._id){ delete pending[this._id]; this._id = null; }
  try{ if(HN.speechAbort) HN.speechAbort(); }catch(e){}
  var self = this;
  setTimeout(function(){ self._finish(); }, 0);
};

(function(){
  try{
    var supported = false;
    try{ supported = (typeof HN.speechAvailable === 'function') && !!HN.speechAvailable(); }catch(e){ supported = false; }
    if(supported){
      window.SpeechRecognition = NativeSR;
      window.webkitSpeechRecognition = NativeSR;
    }
  }catch(e){}
})();

window.HatNativeBridge = {
  version: '1.1',
  isNative: true,
  biometricAvailable: bioAvail,
  biometricPrompt: bioPrompt,
  speechAvailable: function(){ try{ return !!HN.speechAvailable(); }catch(e){ return false; } }
};
attachUsageApi();
})();
