// HDS dual-write loader for design-lab.html / design-lab-images.html.
// Inert by default: nothing loads, renders or writes unless the feature flag in
// localStorage key "hatoomi.studio.hds.flag" is explicitly on for this lab.
(function () {
  try {
    var kind = window.HatDesignLab ? 'design' : (window.HatImageLab ? 'image' : null);
    if (!kind) return;
    var flag = null;
    try { flag = JSON.parse(localStorage.getItem('hatoomi.studio.hds.flag') || 'null'); } catch (e) { return; }
    if (!flag || flag[kind] !== true) return;
    import('../bridge/lab-bridge-impl.js').then(function (m) { return m.start(kind, flag); }).catch(function () { /* inert on failure */ });
  } catch (e) { /* inert */ }
})();
