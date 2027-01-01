/* HATOOMI — shared/lab-options-validator.js
 * يتحقق من عقد الخيارات (shared/lab-tool-options.js): البنية · الأعداد · المديات ·
 * القيم الافتراضية · القوائم · نوع كل خيار · أثره · الأولوية.
 * يعمل في المتصفح وفي Node:  validate(contract) → { ok, errors, warnings, stats }
 * سطر أوامر:  node shared/lab-options-validator.js shared/lab-tool-options.js
 */
(function (global) {
  'use strict';

  var EXPECT = { design: 26, images: 29, layout: 7, motion: 6, vector: 19, video: 7, '3d': 6 };
  var TYPES = { range: 1, color: 1, select: 1, toggle: 1 };
  var PRIOS = { P0: 1, P1: 1, P2: 1 };
  var HEX = /^#[0-9a-fA-F]{6}$/;

  function isNum(v) { return typeof v === 'number' && isFinite(v); }
  function isStr(v) { return typeof v === 'string' && v.trim().length > 0; }

  function validate(contract) {
    var errors = [], warnings = [];
    var stats = { tools: 0, options: 0, byLab: {}, byType: {}, byPriority: {} };
    function err(path, msg) { errors.push(path + ': ' + msg); }
    function warn(path, msg) { warnings.push(path + ': ' + msg); }

    if (!contract || typeof contract !== 'object') {
      return { ok: false, errors: ['contract: not an object'], warnings: warnings, stats: stats };
    }
    if (contract.schemaVersion !== 1) err('contract', 'schemaVersion must be 1');
    if (!isStr(contract.contractVersion)) err('contract', 'contractVersion missing');
    if (!contract.labs || typeof contract.labs !== 'object') err('contract', 'labs map missing');
    if (!contract.tools || typeof contract.tools !== 'object') err('contract', 'tools map missing');

    var labKeys = Object.keys(EXPECT);
    if (contract.labs) {
      var haveLabs = Object.keys(contract.labs).sort();
      if (haveLabs.join(',') !== labKeys.slice().sort().join(','))
        err('contract.labs', 'labs must be exactly ' + labKeys.join(' · '));
      labKeys.forEach(function (k) {
        var n = 0, o = 0;
        Object.keys(contract.tools || {}).forEach(function (tk) {
          if (contract.tools[tk] && contract.tools[tk].lab === k) { n++; o += (contract.tools[tk].options || []).length; }
        });
        stats.byLab[k] = { tools: n, options: o };
        if (n !== EXPECT[k]) err('labs.' + k, 'expected ' + EXPECT[k] + ' tools, got ' + n);
        var declared = contract.labs[k] && contract.labs[k].toolCount;
        if (declared !== n) err('labs.' + k, 'toolCount ' + declared + ' does not match actual ' + n);
      });
    }

    var seenIds = {};
    Object.keys(contract.tools || {}).forEach(function (key) {
      var t = contract.tools[key];
      var p = 'tool ' + key;
      stats.tools++;
      if (!t || typeof t !== 'object') { err(p, 'not an object'); return; }
      if (!isStr(t.id)) err(p, 'id missing');
      if (key !== (t.lab + '/' + t.id)) err(p, 'key must equal lab/id (' + t.lab + '/' + t.id + ')');
      if (!EXPECT.hasOwnProperty(t.lab)) err(p, 'unknown lab ' + t.lab);
      if (!isStr(t.labelAr)) err(p, 'labelAr missing');
      if (t.type !== 'tool') err(p, 'type must be "tool"');
      if (seenIds[key]) err(p, 'duplicate tool key');
      seenIds[key] = 1;
      if (!Array.isArray(t.options)) { err(p, 'options must be an array'); return; }
      if (t.options.length === 0) warn(p, 'no options (gap)');

      var optSeen = {};
      t.options.forEach(function (o, i) {
        var q = p + ' › ' + (o && o.id || ('#' + i));
        stats.options++;
        if (!o || typeof o !== 'object') { err(q, 'option is not an object'); return; }
        if (!isStr(o.id)) err(q, 'id missing');
        if (optSeen[o.id]) err(q, 'duplicate option id');
        optSeen[o.id] = 1;
        if (!isStr(o.labelAr)) err(q, 'labelAr missing');
        if (!TYPES[o.type]) err(q, 'type must be range|color|select|toggle');
        stats.byType[o.type] = (stats.byType[o.type] || 0) + 1;
        if (!PRIOS[o.priority]) err(q, 'priority must be P0|P1|P2');
        stats.byPriority[o.priority] = (stats.byPriority[o.priority] || 0) + 1;
        if (!o.effect || !isStr(o.effect.property)) err(q, 'effect.property missing (option without effect)');
        if (typeof o.appliesTo !== 'string') warn(q, 'appliesTo missing');
        if (o.default === undefined) err(q, 'default missing');

        if (o.type === 'range') {
          if (!isNum(o.min) || !isNum(o.max)) { err(q, 'range min/max must be numbers'); }
          else {
            if (!(o.min < o.max)) err(q, 'min must be < max');
            if (!isNum(o.step) || !(o.step > 0)) err(q, 'step must be > 0');
            if (!isNum(o.default) || o.default < o.min || o.default > o.max)
              err(q, 'default ' + o.default + ' outside [' + o.min + ',' + o.max + ']');
            else if (isNum(o.step) && o.step > 0) {
              var k = (o.default - o.min) / o.step;
              if (Math.abs(k - Math.round(k)) > 1e-6) err(q, 'default not on step grid');
            }
          }
        } else if (o.type === 'color') {
          if (!HEX.test(o.default)) err(q, 'color default must be #rrggbb');
        } else if (o.type === 'select') {
          if (!Array.isArray(o.options) || o.options.length < 2) { err(q, 'select needs >=2 options'); }
          else {
            var vals = {}, dupe = false;
            o.options.forEach(function (s) {
              if (!s || typeof s.value !== 'string') err(q, 'select option value must be string');
              else if (vals[s.value]) dupe = true;
              if (s) vals[s.value] = 1;
              if (!s || !isStr(s.labelAr)) err(q, 'select option labelAr missing');
            });
            if (dupe) err(q, 'duplicate select value');
            if (!vals[o.default]) err(q, 'default "' + o.default + '" not in select options');
          }
        } else if (o.type === 'toggle') {
          if (typeof o.default !== 'boolean') err(q, 'toggle default must be boolean');
        }
      });
    });

    if (stats.tools !== 100) err('tools', 'expected 100 tools, got ' + stats.tools);
    var total = 0; labKeys.forEach(function (k) { total += EXPECT[k]; });
    if (total !== 100) err('labs', 'expected table does not sum to 100');

    return { ok: errors.length === 0, errors: errors, warnings: warnings, stats: stats };
  }

  var api = { validate: validate, EXPECT: EXPECT, TYPES: TYPES, PRIOS: PRIOS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.HatoomiLabOptionsValidator = api;

  /* CLI */
  if (typeof require === 'function' && typeof module !== 'undefined' && require.main === module) {
    var path = require('path');
    var file = process.argv[2] || path.join(__dirname, 'lab-tool-options.js');
    var c = require(file);
    var contract = c.contract || c;
    var r = validate(contract);
    console.log(JSON.stringify({ ok: r.ok, errors: r.errors, warnings: r.warnings.length, stats: r.stats }, null, 2));
    if (!r.ok) process.exit(1);
  }
})(typeof window !== 'undefined' ? window : globalThis);
