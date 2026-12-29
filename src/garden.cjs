/* Contribution Garden — core renderer.
   Input: days = [{date:'YYYY-MM-DD', level:0..5, count:n}] (oldest first, ~364 items)
   Output: a self-contained animated SVG string (works in GitHub README). */
(function (global) {
  'use strict';

  var THEMES = {
    spring: { sky: ['#fff6e9', '#e9f7dc'], hill1: '#cfe8b8', hill2: '#aed69a', soil: '#e9dcbf', furrow: '#dcc9a3',
      leaf: '#4da866', leafDark: '#35794a', stem: '#3e8e57',
      flower: ['#f78fb3', '#ffb3c7', '#c3a6f5', '#ffd166', '#ff8fab'], center: '#fff3c4', sun: '#ffb84d', ink: '#21301f', muted: '#616f5f', panel: 'rgba(255,255,255,.55)' },
    summer: { sky: ['#dff2ff', '#e7f8dc'], hill1: '#b5e2a1', hill2: '#8fce7c', soil: '#e6d3a8', furrow: '#d4bd85',
      leaf: '#2f9e57', leafDark: '#1f7a42', stem: '#27854b',
      flower: ['#ffd166', '#ff8fab', '#ff9770', '#c3a6f5', '#ff5d8f'], center: '#fff3c4', sun: '#ffcf3f', ink: '#1d2f1e', muted: '#5c7160', panel: 'rgba(255,255,255,.5)' },
    autumn: { sky: ['#fff1dd', '#f9e4c0'], hill1: '#ecc9a0', hill2: '#dda06b', soil: '#e0c69c', furrow: '#cda878',
      leaf: '#c98a3d', leafDark: '#a66a28', stem: '#9c6b30',
      flower: ['#e76f51', '#f4a261', '#e9c46a', '#bc6c25', '#d62828'], center: '#ffe8b3', sun: '#f4a261', ink: '#38260f', muted: '#796041', panel: 'rgba(255,255,255,.5)' },
    winter: { sky: ['#eaf2fb', '#ffffff'], hill1: '#dbe9f5', hill2: '#c2d9ee', soil: '#f2f6fa', furrow: '#dde8f2',
      leaf: '#5b9a68', leafDark: '#3f7a4c', stem: '#4c8a5c',
      flower: ['#a8dadc', '#ffb4a2', '#cdb4db', '#f1fa8c', '#ff8fab'], center: '#ffffff', sun: '#ffd6a5', ink: '#22303c', muted: '#5d6e7f', panel: 'rgba(255,255,255,.65)' },
    night: { sky: ['#16213e', '#2c3e63'], hill1: '#24365c', hill2: '#1b2a49', soil: '#2e3d5c', furrow: '#253350',
      leaf: '#8ac926', leafDark: '#5c9415', stem: '#6ab04c',
      flower: ['#ffca3a', '#ff8fab', '#c3a6f5', '#8ecae6', '#ffb703'], center: '#fff3c4', sun: '#f4f1de', ink: '#f4f1de', muted: '#b9c6e2', panel: 'rgba(255,255,255,.07)' },
    /* Community themes — add yours in themes/<name>.json, see docs/THEMES.md */
    sakura: { sky: ['#fff0f5', '#ffe3ec'], hill1: '#f9c5d5', hill2: '#f4a9c0', soil: '#f7e3d3', furrow: '#ecc9b0',
      leaf: '#7fb069', leafDark: '#588157', stem: '#6a994e',
      flower: ['#ff8fab', '#ffc2d1', '#ff5d8f', '#ffe5ec', '#fb6f92'], center: '#fff7d6', sun: '#ffb3c7', ink: '#4a2432', muted: '#885e6b', panel: 'rgba(255,255,255,.55)' },
    ocean: { sky: ['#e0f7fa', '#e8f6f3'], hill1: '#a8dadc', hill2: '#7fc8bc', soil: '#f1e4c3', furrow: '#e0cc9c',
      leaf: '#2a9d8f', leafDark: '#1d7268', stem: '#238276',
      flower: ['#ff9770', '#ffd166', '#ef476f', '#06d6a0', '#118ab2'], center: '#fff3c4', sun: '#ffd166', ink: '#123c40', muted: '#537477', panel: 'rgba(255,255,255,.5)' },
    desert: { sky: ['#fff3e0', '#ffe8cc'], hill1: '#f2cc8f', hill2: '#e0ac69', soil: '#eecfa5', furrow: '#dbb57e',
      leaf: '#6a994e', leafDark: '#4c7a3a', stem: '#5c8a45',
      flower: ['#e76f51', '#f4a261', '#e9c46a', '#bc4749', '#ff9770'], center: '#ffe8b3', sun: '#f4842c', ink: '#432818', muted: '#7f634c', panel: 'rgba(255,255,255,.45)' },
    candy: { sky: ['#fdf4ff', '#e0f2fe'], hill1: '#fbcfe8', hill2: '#f9a8d4', soil: '#fde68a', furrow: '#f5c86e',
      leaf: '#34d399', leafDark: '#059669', stem: '#10b981',
      flower: ['#ec4899', '#8b5cf6', '#06b6d4', '#f59e0b', '#ef4444'], center: '#ffffff', sun: '#fbbf24', ink: '#3b0764', muted: '#72648a', panel: 'rgba(255,255,255,.55)' },
    /* Holiday editions — theme:auto wears these around the festival */
    christmas: { sky: ['#dceefb', '#eef7ee'], hill1: '#b7dcc0', hill2: '#8fc7a0', soil: '#eef4ea', furrow: '#d4e2cc',
      leaf: '#2d6a4f', leafDark: '#1b4332', stem: '#2d6a4f',
      flower: ['#d62839', '#ffd166', '#f8f9fa', '#e63946', '#ffb703'], center: '#fff3c4', sun: '#ffd166', ink: '#1b4332', muted: '#566f60', panel: 'rgba(255,255,255,.55)' },
    newyear: { sky: ['#1d3557', '#2a4a7f'], hill1: '#27436b', hill2: '#1e3657', soil: '#31496e', furrow: '#283d5e',
      leaf: '#8ac926', leafDark: '#5c9415', stem: '#6ab04c',
      flower: ['#ffd166', '#ff8fab', '#8ecae6', '#f4f1de', '#ffb703'], center: '#fff3c4', sun: '#f4f1de', ink: '#f4f1de', muted: '#b9c6e2', panel: 'rgba(255,255,255,.08)' },
    halloween: { sky: ['#2b2140', '#453060'], hill1: '#3a2d52', hill2: '#2e2342', soil: '#4a3a5e', furrow: '#3d2f4e',
      leaf: '#7fb069', leafDark: '#4c7a3a', stem: '#5c8a45',
      flower: ['#f4842c', '#ffd166', '#c3a6f5', '#f8f9fa', '#ff9770'], center: '#ffe8b3', sun: '#f4f1de', ink: '#f4f1de', muted: '#c9b8e2', panel: 'rgba(255,255,255,.08)' },
    valentine: { sky: ['#fff0f3', '#ffe0e8'], hill1: '#ffc2d1', hill2: '#ff9eb5', soil: '#f7e3d3', furrow: '#ecc9b0',
      leaf: '#7fb069', leafDark: '#588157', stem: '#6a994e',
      flower: ['#e63946', '#ff5d8f', '#ff8fab', '#c9184a', '#ffb3c7'], center: '#fff0f3', sun: '#ff8fab', ink: '#590d22', muted: '#a4133c', panel: 'rgba(255,255,255,.55)' },
    lunar: { sky: ['#fff5e6', '#ffe8cc'], hill1: '#f6c177', hill2: '#eb9a5a', soil: '#f3dfC0', furrow: '#e3c491',
      leaf: '#588157', leafDark: '#3a5a40', stem: '#4c7a3a',
      flower: ['#d62839', '#ffd166', '#e76f51', '#f4a261', '#bc4749'], center: '#ffe8b3', sun: '#e76f51', ink: '#6a040f', muted: '#985748', panel: 'rgba(255,255,255,.5)' },
    midautumn: { sky: ['#22304d', '#33456b'], hill1: '#2b3d5e', hill2: '#22324e', soil: '#36486a', furrow: '#2c3c5a',
      leaf: '#8ac926', leafDark: '#5c9415', stem: '#6ab04c',
      flower: ['#ffd166', '#f4f1de', '#ffb703', '#ffcf87', '#e9c46a'], center: '#fff3c4', sun: '#ffe8b3', ink: '#f4f1de', muted: '#b9c6e2', panel: 'rgba(255,255,255,.08)' },
    ink: { sky: ['#f7f3ea', '#efe9da'], hill1: '#d8d2c0', hill2: '#b8b09a', soil: '#e8e0cc', furrow: '#d3c8ab',
      leaf: '#4a5568', leafDark: '#2d3748', stem: '#3c4656',
      flower: ['#c0392b', '#2d3748', '#8a7d5c', '#5b7a8c', '#a63d40'], center: '#f7f3ea', sun: '#c0392b', ink: '#26221a', muted: '#6f6857', panel: 'rgba(255,255,255,.5)' }
  };

  function seededRand(seed) {
    var h = 2166136261;
    for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () {
      h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13;
      return ((h >>> 0) % 100000) / 100000;
    };
  }

  function demoDays(name) {
    var rnd = seededRand(name || 'demo'), out = [], today = new Date();
    for (var i = 363; i >= 0; i--) {
      var d = new Date(today); d.setDate(today.getDate() - i);
      var dow = d.getDay(), base = (dow === 0 || dow === 6) ? 0.3 : 0.62;
      var level = 0;
      if (rnd() < base) { level = 1 + Math.floor(rnd() * 4); if (rnd() > 0.965) level = 5; }
      out.push({ date: d.toISOString().slice(0, 10), level: level, count: level === 0 ? 0 : level * 3 + Math.floor(rnd() * 3) });
    }
    return out;
  }

  /* Fixed thresholds for scale:absolute — comparable across people,
     unlike GitHub's per-user quartile coloring. */
  function absoluteLevel(count) {
    if (!count || count <= 0) return 0;
    if (count <= 2) return 1;
    if (count <= 5) return 2;
    if (count <= 9) return 3;
    if (count <= 19) return 4;
    return 5;
  }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function f(n) { return Math.round(n); } // integer coords: leaner SVG, identical at display size

  /* ---- plant drawing: origin at (x, groundY), grows upward ---- */
  function leaf(x, y, s, flip, t) {
    return '<path d="M' + f(x) + ' ' + f(y) + ' q' + f(flip * 5 * s) + ' ' + f(-1 * s) + ' ' + f(flip * 6.5 * s) + ' ' + f(-4.5 * s) +
      ' q' + f(-flip * 4.5 * s) + ' ' + f(0.5 * s) + ' ' + f(-flip * 6.5 * s) + ' ' + f(4.5 * s) + 'Z" fill="' + t.leaf + '"/>';
  }

  function plant(x, gy, level, t, rnd, type) {
    var s = 0.85 + rnd() * 0.4;                 // size variation
    var delay = (rnd() * 4).toFixed(2);
    var shadow = '<ellipse cx="' + f(x) + '" cy="' + f(gy + 1.5) + '" rx="' + f(4.5 * s) + '" ry="1.4" fill="rgba(60,70,40,.18)"/>';
    var inner = '';
    if (level === 0) {
      var r = rnd();
      inner = r < 0.55
        ? '<circle cx="' + f(x) + '" cy="' + f(gy) + '" r="' + f(1.3 * s) + '" fill="' + t.furrow + '"/>'
        : '<path d="M' + f(x - 2) + ' ' + f(gy + 1) + ' q1 -3 2 -3 M' + f(x + 2) + ' ' + f(gy + 1) + ' q0 -3 2 -3" stroke="' + t.leaf + '" stroke-width="1" fill="none" stroke-linecap="round" opacity=".55"/>';
      return inner; // resting soil needs no shadow
    }
    var stemH = [0, 6, 9, 12, 14][level] * s;
    var topY = gy - stemH;
    inner += '<path d="M' + f(x) + ' ' + f(gy) + ' Q' + f(x + (rnd() * 2 - 1)) + ' ' + f(gy - stemH / 2) + ' ' + f(x) + ' ' + f(topY) +
      '" stroke="' + t.stem + '" stroke-width="' + f(1.7 * s) + '" fill="none" stroke-linecap="round"/>';
    if (level >= 2) inner += leaf(x, gy - stemH * 0.45, s, -1, t) + leaf(x, gy - stemH * 0.62, s * 0.9, 1, t);
    var c = t.flower[Math.floor(rnd() * t.flower.length)];

    if (type && type !== 'flower' && level >= 3) {
      var sp = Math.floor(rnd() * 6);
      if (type === 'vegetable') {
        if (sp === 0) inner += '<circle cx="' + f(x - 3 * s) + '" cy="' + f(topY) + '" r="' + f(3.6 * s) + '" fill="#e63946"/><circle cx="' + f(x + 3.2 * s) + '" cy="' + f(topY - 2.6 * s) + '" r="' + f(3 * s) + '" fill="#d62839"/><path d="M' + f(x - 3 * s) + ' ' + f(topY - 3.6 * s) + ' l1.6 -2 l1.6 2 M' + f(x + 3.2 * s) + ' ' + f(topY - 5.6 * s) + ' l1.4 -1.8 l1.4 1.8" stroke="' + t.leafDark + '" stroke-width="1.4" fill="none"/>';
        else if (sp === 1) inner += '<ellipse cx="' + f(x) + '" cy="' + f(gy - 4.6 * s) + '" rx="' + f(6.4 * s) + '" ry="' + f(4.8 * s) + '" fill="#f4842c"/><path d="M' + f(x - 3 * s) + ' ' + f(gy - 8.6 * s) + ' q' + f(-1.6 * s) + ' ' + f(4 * s) + ' 0 ' + f(8 * s) + ' M' + f(x + 3 * s) + ' ' + f(gy - 8.6 * s) + ' q' + f(1.6 * s) + ' ' + f(4 * s) + ' 0 ' + f(8 * s) + '" stroke="#d96f1e" stroke-width="1.3" fill="none"/><rect x="' + f(x - 1.1 * s) + '" y="' + f(gy - 11.4 * s) + '" width="' + f(2.2 * s) + '" height="' + f(3 * s) + '" rx="1" fill="' + t.leafDark + '"/>';
        else if (sp === 2) inner += '<path d="M' + f(x - 3 * s) + ' ' + f(gy - 6 * s) + ' L' + f(x + 3 * s) + ' ' + f(gy - 6 * s) + ' L' + f(x) + ' ' + f(gy + 1 * s) + 'Z" fill="#f4842c"/><path d="M' + f(x) + ' ' + f(gy - 6 * s) + ' q' + f(-4 * s) + ' ' + f(-5 * s) + ' ' + f(-5.4 * s) + ' ' + f(-8 * s) + ' M' + f(x) + ' ' + f(gy - 6 * s) + ' q0 ' + f(-6 * s) + ' ' + f(0.6 * s) + ' ' + f(-9.4 * s) + ' M' + f(x) + ' ' + f(gy - 6 * s) + ' q' + f(4 * s) + ' ' + f(-5 * s) + ' ' + f(5.4 * s) + ' ' + f(-8 * s) + '" stroke="' + t.leaf + '" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
        else if (sp === 3) inner += '<ellipse cx="' + f(x) + '" cy="' + f(topY - 2 * s) + '" rx="' + f(3.4 * s) + '" ry="' + f(6.4 * s) + '" fill="#ffd166"/><path d="M' + f(x - 3.4 * s) + ' ' + f(topY + 3 * s) + ' q' + f(-3.4 * s) + ' ' + f(-6 * s) + ' ' + f(-2 * s) + ' ' + f(-10 * s) + ' q' + f(3.6 * s) + ' ' + f(3 * s) + ' ' + f(4.6 * s) + ' ' + f(8 * s) + ' M' + f(x + 3.4 * s) + ' ' + f(topY + 3 * s) + ' q' + f(3.4 * s) + ' ' + f(-6 * s) + ' ' + f(2 * s) + ' ' + f(-10 * s) + ' q' + f(-3.6 * s) + ' ' + f(3 * s) + ' ' + f(-4.6 * s) + ' ' + f(8 * s) + '" fill="' + t.leaf + '"/>';
        else if (sp === 4) inner += '<path d="M' + f(x) + ' ' + f(topY - 4 * s) + ' q' + f(5 * s) + ' ' + f(1 * s) + ' ' + f(4.4 * s) + ' ' + f(6.4 * s) + ' q' + f(-0.6 * s) + ' ' + f(4.6 * s) + ' ' + f(-4.4 * s) + ' ' + f(4.6 * s) + ' q' + f(-3.8 * s) + ' 0 ' + f(-4.4 * s) + ' ' + f(-4.6 * s) + ' q' + f(-0.6 * s) + ' ' + f(-5.4 * s) + ' ' + f(4.4 * s) + ' ' + f(-6.4 * s) + 'Z" fill="#6d3b8a"/><path d="M' + f(x - 3.4 * s) + ' ' + f(topY - 4.4 * s) + ' q' + f(3.4 * s) + ' ' + f(-2.6 * s) + ' ' + f(6.8 * s) + ' 0 q' + f(-3.4 * s) + ' ' + f(2.2 * s) + ' ' + f(-6.8 * s) + ' 0Z" fill="' + t.leafDark + '"/>';
        else inner += '<circle cx="' + f(x) + '" cy="' + f(gy - 4.4 * s) + '" r="' + f(5 * s) + '" fill="#7fb069"/><path d="M' + f(x - 5 * s) + ' ' + f(gy - 5.4 * s) + ' q' + f(5 * s) + ' ' + f(-2.4 * s) + ' ' + f(10 * s) + ' 0 M' + f(x - 4.4 * s) + ' ' + f(gy - 2.4 * s) + ' q' + f(4.4 * s) + ' ' + f(-2 * s) + ' ' + f(8.8 * s) + ' 0" stroke="#588157" stroke-width="1.4" fill="none"/>';
      } else if (type === 'orchard') {
        var fruit = ['#e63946', '#a7c957', '#ffb4a2', '#6d3b8a', '#ffd166', '#bc4749'][sp];
        if (level >= 5 || sp < 4) {
          inner = '<rect x="' + f(x - 1.6 * s) + '" y="' + f(gy - 8 * s) + '" width="' + f(3.2 * s) + '" height="' + f(8 * s) + '" rx="1.4" fill="#8a5a33"/>' +
            '<circle cx="' + f(x) + '" cy="' + f(gy - 15 * s) + '" r="' + f(8 * s) + '" fill="' + t.leafDark + '"/>' +
            '<circle cx="' + f(x - 6 * s) + '" cy="' + f(gy - 10 * s) + '" r="' + f(5.4 * s) + '" fill="' + t.leaf + '"/>' +
            '<circle cx="' + f(x + 6 * s) + '" cy="' + f(gy - 10 * s) + '" r="' + f(5.4 * s) + '" fill="' + t.leaf + '"/>';
          var spots = [[-4, -16], [3.4, -18], [0.4, -12], [-6.4, -10], [6.4, -11], [1.8, -15]];
          for (var fi = 0; fi < (level >= 5 ? 6 : 4); fi++)
            inner += '<circle cx="' + f(x + spots[fi][0] * s) + '" cy="' + f(gy + spots[fi][1] * s) + '" r="' + f(1.9 * s) + '" fill="' + fruit + '"/>';
        } else if (sp === 4) { // grape cluster
          for (var gi = 0; gi < 7; gi++)
            inner += '<circle cx="' + f(x + (gi % 3 - 1) * 3 * s + (gi > 4 ? 1.4 * s : 0)) + '" cy="' + f(topY - 2 * s + Math.floor(gi / 3) * 3.2 * s) + '" r="' + f(2 * s) + '" fill="#6d3b8a"/>';
          inner += '<path d="M' + f(x) + ' ' + f(topY - 6 * s) + ' q' + f(4 * s) + ' ' + f(-3 * s) + ' ' + f(6.4 * s) + ' ' + f(-1 * s) + ' q' + f(-3 * s) + ' ' + f(3 * s) + ' ' + f(-6.4 * s) + ' ' + f(1 * s) + 'Z" fill="' + t.leaf + '"/>';
        } else { // strawberry patch
          inner += '<circle cx="' + f(x - 3.4 * s) + '" cy="' + f(gy - 4 * s) + '" r="' + f(3.6 * s) + '" fill="' + t.leaf + '"/><circle cx="' + f(x + 3.4 * s) + '" cy="' + f(gy - 4 * s) + '" r="' + f(3.6 * s) + '" fill="' + t.leafDark + '"/>' +
            '<path d="M' + f(x - 4.6 * s) + ' ' + f(gy - 6 * s) + ' q' + f(2.2 * s) + ' ' + f(-1.6 * s) + ' ' + f(4.4 * s) + ' 0 q' + f(-0.4 * s) + ' ' + f(3.6 * s) + ' ' + f(-2.2 * s) + ' ' + f(4.8 * s) + ' q' + f(-1.8 * s) + ' ' + f(-1.2 * s) + ' ' + f(-2.2 * s) + ' ' + f(-4.8 * s) + 'Z" fill="#e63946"/>' +
            '<path d="M' + f(x + 1.4 * s) + ' ' + f(gy - 7 * s) + ' q' + f(2.2 * s) + ' ' + f(-1.6 * s) + ' ' + f(4.4 * s) + ' 0 q' + f(-0.4 * s) + ' ' + f(3.6 * s) + ' ' + f(-2.2 * s) + ' ' + f(4.8 * s) + ' q' + f(-1.8 * s) + ' ' + f(-1.2 * s) + ' ' + f(-2.2 * s) + ' ' + f(-4.8 * s) + 'Z" fill="#d62839"/>';
        }
      } else if (type === 'forest') {
        if (sp < 2) inner = '<rect x="' + f(x - 1.4 * s) + '" y="' + f(gy - 5 * s) + '" width="' + f(2.8 * s) + '" height="' + f(5 * s) + '" rx="1.2" fill="#6b4423"/>' +
          '<path d="M' + f(x) + ' ' + f(gy - (level >= 5 ? 26 : 20) * s) + ' L' + f(x + 5 * s) + ' ' + f(gy - 13 * s) + ' L' + f(x + 2.6 * s) + ' ' + f(gy - 13 * s) + ' L' + f(x + 7 * s) + ' ' + f(gy - 5 * s) + ' L' + f(x - 7 * s) + ' ' + f(gy - 5 * s) + ' L' + f(x - 2.6 * s) + ' ' + f(gy - 13 * s) + ' L' + f(x - 5 * s) + ' ' + f(gy - 13 * s) + 'Z" fill="' + t.leafDark + '"/>';
        else if (sp === 2) inner = '<rect x="' + f(x - 1.3 * s) + '" y="' + f(gy - 13 * s) + '" width="' + f(2.6 * s) + '" height="' + f(13 * s) + '" rx="1.2" fill="#f1faee"/><path d="M' + f(x - 1.3 * s) + ' ' + f(gy - 9 * s) + ' h' + f(2.6 * s) + ' M' + f(x - 1.3 * s) + ' ' + f(gy - 5 * s) + ' h' + f(2.6 * s) + '" stroke="#457b9d" stroke-width="1.2"/>' +
          '<circle cx="' + f(x) + '" cy="' + f(gy - 16 * s) + '" r="' + f(6.4 * s) + '" fill="' + t.leaf + '"/><circle cx="' + f(x - 4.6 * s) + '" cy="' + f(gy - 12.4 * s) + '" r="' + f(4.2 * s) + '" fill="' + t.leafDark + '"/>';
        else if (sp === 3) inner = '<rect x="' + f(x - 1.7 * s) + '" y="' + f(gy - 6 * s) + '" width="' + f(3.4 * s) + '" height="' + f(6 * s) + '" rx="1.6" fill="#fff7e8"/>' +
          '<path d="M' + f(x - 6 * s) + ' ' + f(gy - 5.4 * s) + ' a' + f(6 * s) + ' ' + f(5 * s) + ' 0 0 1 ' + f(12 * s) + ' 0Z" fill="#bc4749"/>' +
          '<circle cx="' + f(x - 2.6 * s) + '" cy="' + f(gy - 8 * s) + '" r="' + f(1.2 * s) + '" fill="#fff"/><circle cx="' + f(x + 2.4 * s) + '" cy="' + f(gy - 9.4 * s) + '" r="' + f(1 * s) + '" fill="#fff"/>';
        else if (sp === 4) inner += '<path d="M' + f(x) + ' ' + f(gy) + ' q' + f(-5 * s) + ' ' + f(-6 * s) + ' ' + f(-6 * s) + ' ' + f(-11 * s) + ' M' + f(x) + ' ' + f(gy) + ' q0 ' + f(-9 * s) + ' ' + f(1 * s) + ' ' + f(-13 * s) + ' M' + f(x) + ' ' + f(gy) + ' q' + f(5 * s) + ' ' + f(-6 * s) + ' ' + f(6 * s) + ' ' + f(-11 * s) + '" stroke="' + t.leaf + '" stroke-width="' + f(1.7 * s) + '" fill="none" stroke-linecap="round"/>';
        else inner = '<rect x="' + f(x - 1.8 * s) + '" y="' + f(gy - 9 * s) + '" width="' + f(3.6 * s) + '" height="' + f(9 * s) + '" rx="1.6" fill="#8a5a33"/>' +
          '<circle cx="' + f(x) + '" cy="' + f(gy - 16 * s) + '" r="' + f(8.4 * s) + '" fill="' + t.leafDark + '"/><circle cx="' + f(x - 6 * s) + '" cy="' + f(gy - 11 * s) + '" r="' + f(5.6 * s) + '" fill="' + t.leaf + '"/><circle cx="' + f(x + 6 * s) + '" cy="' + f(gy - 11 * s) + '" r="' + f(5.6 * s) + '" fill="' + t.leaf + '"/>';
      } else if (type === 'aquarium') {
        if (sp === 0) inner = '<path d="M' + f(x) + ' ' + f(gy) + ' q' + f(-4 * s) + ' ' + f(-6 * s) + ' ' + f(-1 * s) + ' ' + f(-11 * s) + ' M' + f(x) + ' ' + f(gy) + ' q' + f(4 * s) + ' ' + f(-7 * s) + ' ' + f(1.6 * s) + ' ' + f(-13 * s) + ' M' + f(x) + ' ' + f(gy) + ' q0 ' + f(-8 * s) + ' ' + f(-0.6 * s) + ' ' + f(-14 * s) + '" stroke="#2a9d8f" stroke-width="' + f(2.2 * s) + '" fill="none" stroke-linecap="round"/>';
        else if (sp === 1) inner = '<path d="M' + f(x) + ' ' + f(gy) + ' v' + f(-8 * s) + ' M' + f(x) + ' ' + f(gy - 5 * s) + ' q' + f(-5 * s) + ' ' + f(-2 * s) + ' ' + f(-5.4 * s) + ' ' + f(-7 * s) + ' M' + f(x) + ' ' + f(gy - 6.4 * s) + ' q' + f(5 * s) + ' ' + f(-2 * s) + ' ' + f(5.4 * s) + ' ' + f(-7 * s) + '" stroke="#ff9770" stroke-width="' + f(2.6 * s) + '" fill="none" stroke-linecap="round"/><circle cx="' + f(x) + '" cy="' + f(gy - 9 * s) + '" r="' + f(2 * s) + '" fill="#ff9770"/><circle cx="' + f(x - 5.4 * s) + '" cy="' + f(gy - 12.4 * s) + '" r="' + f(1.8 * s) + '" fill="#ff9770"/><circle cx="' + f(x + 5.4 * s) + '" cy="' + f(gy - 13.8 * s) + '" r="' + f(1.8 * s) + '" fill="#ff9770"/>';
        else if (sp === 2) { inner = ''; for (var ai = 0; ai < 7; ai++) { var aa = Math.PI + ai * Math.PI / 6;
          inner += '<path d="M' + f(x) + ' ' + f(gy - 2 * s) + ' q' + f(Math.cos(aa) * 4 * s) + ' ' + f(Math.sin(aa) * 5 * s) + ' ' + f(Math.cos(aa) * 6.4 * s) + ' ' + f(Math.sin(aa) * 8 * s) + '" stroke="#ef476f" stroke-width="' + f(1.9 * s) + '" fill="none" stroke-linecap="round"/>'; }
          inner += '<ellipse cx="' + f(x) + '" cy="' + f(gy - 2 * s) + '" rx="' + f(4.4 * s) + '" ry="' + f(2.6 * s) + '" fill="#c9184a"/>'; }
        else if (sp === 3) inner = '<path d="M' + f(x) + ' ' + f(gy - 8.6 * s) + ' l' + f(2.2 * s) + ' ' + f(4.4 * s) + ' l' + f(4.8 * s) + ' ' + f(0.6 * s) + ' l' + f(-3.4 * s) + ' ' + f(3.4 * s) + ' l' + f(0.8 * s) + ' ' + f(4.8 * s) + ' l' + f(-4.4 * s) + ' ' + f(-2.4 * s) + ' l' + f(-4.4 * s) + ' ' + f(2.4 * s) + ' l' + f(0.8 * s) + ' ' + f(-4.8 * s) + ' l' + f(-3.4 * s) + ' ' + f(-3.4 * s) + ' l' + f(4.8 * s) + ' ' + f(-0.6 * s) + 'Z" fill="#ffb703"/>';
        else if (sp === 4) inner = '<path d="M' + f(x - 5.4 * s) + ' ' + f(gy) + ' a' + f(5.4 * s) + ' ' + f(5.4 * s) + ' 0 0 1 ' + f(10.8 * s) + ' 0Z" fill="#ffd6e0"/><path d="M' + f(x) + ' ' + f(gy - 5.4 * s) + ' v' + f(5.4 * s) + ' M' + f(x - 3.4 * s) + ' ' + f(gy - 4.4 * s) + ' q' + f(1 * s) + ' ' + f(2.4 * s) + ' ' + f(1.6 * s) + ' ' + f(4.4 * s) + ' M' + f(x + 3.4 * s) + ' ' + f(gy - 4.4 * s) + ' q' + f(-1 * s) + ' ' + f(2.4 * s) + ' ' + f(-1.6 * s) + ' ' + f(4.4 * s) + '" stroke="#ff8fab" stroke-width="1.3" fill="none"/>';
        else inner = '<ellipse cx="' + f(x) + '" cy="' + f(gy - 3.4 * s) + '" rx="' + f(6 * s) + '" ry="' + f(3.8 * s) + '" fill="#a8dadc"/><ellipse cx="' + f(x - 2 * s) + '" cy="' + f(gy - 6 * s) + '" rx="' + f(3.6 * s) + '" ry="' + f(2.4 * s) + '" fill="#7fc8bc"/>';
      } else if (type === 'space') {
        if (sp === 0) inner += '<circle cx="' + f(x) + '" cy="' + f(topY - 3 * s) + '" r="' + f(4.6 * s) + '" fill="' + c + '"/><ellipse cx="' + f(x) + '" cy="' + f(topY - 3 * s) + '" rx="' + f(8.4 * s) + '" ry="' + f(2.4 * s) + '" fill="none" stroke="' + t.center + '" stroke-width="' + f(1.6 * s) + '" transform="rotate(-16 ' + f(x) + ' ' + f(topY - 3 * s) + ')"/>';
        else if (sp === 1) inner += '<path d="M' + f(x) + ' ' + f(topY - 11 * s) + ' q' + f(3.6 * s) + ' ' + f(4 * s) + ' ' + f(3.2 * s) + ' ' + f(9 * s) + ' l' + f(-6.4 * s) + ' 0 q' + f(-0.4 * s) + ' ' + f(-5 * s) + ' ' + f(3.2 * s) + ' ' + f(-9 * s) + 'Z" fill="#e8ecf4"/><circle cx="' + f(x) + '" cy="' + f(topY - 5.4 * s) + '" r="' + f(1.9 * s) + '" fill="#118ab2"/><path d="M' + f(x - 3.2 * s) + ' ' + f(topY - 2 * s) + ' q' + f(-3.4 * s) + ' ' + f(1 * s) + ' ' + f(-3.4 * s) + ' ' + f(4.4 * s) + ' l' + f(3.4 * s) + ' ' + f(-1 * s) + ' M' + f(x + 3.2 * s) + ' ' + f(topY - 2 * s) + ' q' + f(3.4 * s) + ' ' + f(1 * s) + ' ' + f(3.4 * s) + ' ' + f(4.4 * s) + ' l' + f(-3.4 * s) + ' ' + f(-1 * s) + '" fill="#e63946"/><path d="M' + f(x - 1.8 * s) + ' ' + f(topY + 1.4 * s) + ' q' + f(1.8 * s) + ' ' + f(4.4 * s) + ' ' + f(3.6 * s) + ' 0 q' + f(-1.8 * s) + ' ' + f(2.4 * s) + ' ' + f(-3.6 * s) + ' 0Z" fill="#ffb703"/>';
        else if (sp === 2) inner += '<path d="M' + f(x) + ' ' + f(topY - 10 * s) + ' q' + f(1.4 * s) + ' ' + f(5.4 * s) + ' ' + f(7 * s) + ' ' + f(7 * s) + ' q' + f(-5.6 * s) + ' ' + f(1.6 * s) + ' ' + f(-7 * s) + ' ' + f(7 * s) + ' q' + f(-1.4 * s) + ' ' + f(-5.4 * s) + ' ' + f(-7 * s) + ' ' + f(-7 * s) + ' q' + f(5.6 * s) + ' ' + f(-1.6 * s) + ' ' + f(7 * s) + ' ' + f(-7 * s) + 'Z" fill="' + t.center + '"/>';
        else if (sp === 3) inner += '<circle cx="' + f(x + 2 * s) + '" cy="' + f(topY - 4 * s) + '" r="' + f(3.4 * s) + '" fill="#f4f1de"/><path d="M' + f(x - 1 * s) + ' ' + f(topY - 2 * s) + ' q' + f(-7 * s) + ' ' + f(2 * s) + ' ' + f(-10 * s) + ' ' + f(7 * s) + ' q' + f(5 * s) + ' ' + f(-3.4 * s) + ' ' + f(8.4 * s) + ' ' + f(-3.6 * s) + 'Z" fill="' + c + '" opacity=".8"/>';
        else if (sp === 4) inner += '<path d="M' + f(x + 3.4 * s) + ' ' + f(topY - 8 * s) + ' a' + f(5.4 * s) + ' ' + f(5.4 * s) + ' 0 1 0 ' + f(3.4 * s) + ' ' + f(9.4 * s) + ' a' + f(6.8 * s) + ' ' + f(6.8 * s) + ' 0 1 1 ' + f(-3.4 * s) + ' ' + f(-9.4 * s) + 'Z" fill="' + t.center + '"/>';
        else inner += '<ellipse cx="' + f(x) + '" cy="' + f(topY - 3 * s) + '" rx="' + f(7 * s) + '" ry="' + f(3 * s) + '" fill="#a8dadc"/><path d="M' + f(x - 4 * s) + ' ' + f(topY - 4.4 * s) + ' a' + f(4.4 * s) + ' ' + f(3.4 * s) + ' 0 0 1 ' + f(8 * s) + ' 0Z" fill="#e8f6f3"/><circle cx="' + f(x - 3 * s) + '" cy="' + f(topY - 2.6 * s) + '" r="' + f(1.1 * s) + '" fill="#ffd166"/><circle cx="' + f(x) + '" cy="' + f(topY - 1.8 * s) + '" r="' + f(1.1 * s) + '" fill="#ffd166"/><circle cx="' + f(x + 3 * s) + '" cy="' + f(topY - 2.6 * s) + '" r="' + f(1.1 * s) + '" fill="#ffd166"/><path d="M' + f(x - 2.4 * s) + ' ' + f(topY) + ' l' + f(4.8 * s) + ' 0 l' + f(-2.4 * s) + ' ' + f(5 * s) + 'Z" fill="#ffd166" opacity=".55"/>';
      }
      return (level >= 4 ? shadow : '') + inner; // shadows only under blooms/trees: -22KB
    }
    if (level === 1) {
      inner += '<path d="M' + f(x) + ' ' + f(topY + 2) + ' q' + f(-4 * s) + ' ' + f(-1 * s) + ' ' + f(-4.6 * s) + ' ' + f(-4.6 * s) +
        ' q' + f(3.6 * s) + ' ' + f(0.4 * s) + ' ' + f(4.6 * s) + ' ' + f(3 * s) +
        ' q' + f(1 * s) + ' ' + f(-2.6 * s) + ' ' + f(4.6 * s) + ' ' + f(-3 * s) +
        ' q' + f(-0.6 * s) + ' ' + f(3.6 * s) + ' ' + f(-4.6 * s) + ' ' + f(4.6 * s) + 'Z" fill="' + t.leaf + '"/>';
    } else if (level === 2) {
      var v2 = Math.floor(rnd() * 3);
      if (v2 === 0) {              // bush
        inner += '<circle cx="' + f(x) + '" cy="' + f(topY - 1) + '" r="' + f(2.6 * s) + '" fill="' + t.leafDark + '"/>' +
          '<circle cx="' + f(x - 1) + '" cy="' + f(topY - 2) + '" r="' + f(1.2 * s) + '" fill="' + t.leaf + '"/>';
      } else if (v2 === 1) {       // fern fronds
        inner += '<path d="M' + f(x) + ' ' + f(gy) + ' q' + f(-5 * s) + ' ' + f(-6 * s) + ' ' + f(-6 * s) + ' ' + f(-10 * s) +
          ' M' + f(x) + ' ' + f(gy) + ' q0 ' + f(-8 * s) + ' ' + f(1 * s) + ' ' + f(-12 * s) +
          ' M' + f(x) + ' ' + f(gy) + ' q' + f(5 * s) + ' ' + f(-6 * s) + ' ' + f(6 * s) + ' ' + f(-10 * s) +
          '" stroke="' + t.leaf + '" stroke-width="' + f(1.5 * s) + '" fill="none" stroke-linecap="round"/>';
      } else {                     // grass tuft with seed heads
        inner += '<path d="M' + f(x - 2.4 * s) + ' ' + f(gy) + ' q' + f(-1 * s) + ' ' + f(-7 * s) + ' ' + f(-3 * s) + ' ' + f(-10 * s) +
          ' M' + f(x) + ' ' + f(gy) + ' q0 ' + f(-8 * s) + ' ' + f(0.6 * s) + ' ' + f(-12 * s) +
          ' M' + f(x + 2.4 * s) + ' ' + f(gy) + ' q' + f(1.4 * s) + ' ' + f(-7 * s) + ' ' + f(3.4 * s) + ' ' + f(-10 * s) +
          '" stroke="' + t.leafDark + '" stroke-width="' + f(1.3 * s) + '" fill="none" stroke-linecap="round"/>' +
          '<circle cx="' + f(x - 5.4 * s) + '" cy="' + f(gy - 10.4 * s) + '" r="' + f(1.3 * s) + '" fill="' + t.center + '"/>' +
          '<circle cx="' + f(x + 0.6 * s) + '" cy="' + f(gy - 12.4 * s) + '" r="' + f(1.3 * s) + '" fill="' + t.center + '"/>' +
          '<circle cx="' + f(x + 5.8 * s) + '" cy="' + f(gy - 10.4 * s) + '" r="' + f(1.3 * s) + '" fill="' + t.center + '"/>';
      }
    } else if (level === 3) {
      var v3 = Math.floor(rnd() * 3);
      if (v3 === 1) {              // mushroom
        inner = '<rect x="' + f(x - 1.7 * s) + '" y="' + f(gy - 6 * s) + '" width="' + f(3.4 * s) + '" height="' + f(6 * s) + '" rx="1.6" fill="#fff7e8"/>' +
          '<path d="M' + f(x - 6 * s) + ' ' + f(gy - 5.4 * s) + ' a' + f(6 * s) + ' ' + f(5 * s) + ' 0 0 1 ' + f(12 * s) + ' 0Z" fill="' + c + '"/>' +
          '<circle cx="' + f(x - 2.6 * s) + '" cy="' + f(gy - 8 * s) + '" r="' + f(1.2 * s) + '" fill="#ffffff" opacity=".9"/>' +
          '<circle cx="' + f(x + 2.4 * s) + '" cy="' + f(gy - 9.4 * s) + '" r="' + f(1 * s) + '" fill="#ffffff" opacity=".9"/>';
      } else if (v3 === 2) {       // bellflowers
        inner += '<path d="M' + f(x) + ' ' + f(topY + 1) + ' q' + f(-4.4 * s) + ' ' + f(1 * s) + ' ' + f(-5 * s) + ' ' + f(4.6 * s) +
          ' M' + f(x) + ' ' + f(topY + 1) + ' q' + f(4.4 * s) + ' ' + f(1 * s) + ' ' + f(5 * s) + ' ' + f(4.6 * s) +
          '" stroke="' + t.stem + '" stroke-width="' + f(1.3 * s) + '" fill="none"/>' +
          '<path d="M' + f(x - 7.6 * s) + ' ' + f(topY + 8.6 * s) + ' q' + f(2.6 * s) + ' ' + f(-4.4 * s) + ' ' + f(5.2 * s) + ' 0 q' + f(-2.6 * s) + ' ' + f(1.6 * s) + ' ' + f(-5.2 * s) + ' 0Z" fill="' + c + '"/>' +
          '<path d="M' + f(x + 2.4 * s) + ' ' + f(topY + 8.6 * s) + ' q' + f(2.6 * s) + ' ' + f(-4.4 * s) + ' ' + f(5.2 * s) + ' 0 q' + f(-2.6 * s) + ' ' + f(1.6 * s) + ' ' + f(-5.2 * s) + ' 0Z" fill="' + c + '"/>' +
          '<circle cx="' + f(x) + '" cy="' + f(topY - 1) + '" r="' + f(2.2 * s) + '" fill="' + c + '"/>';
      } else {                     // tulip bud
      inner += '<path d="M' + f(x - 3.4 * s) + ' ' + f(topY - 5 * s) + ' q' + f(1.2 * s) + ' ' + f(2.4 * s) + ' ' + f(2.2 * s) + ' ' + f(0.6 * s) +
        ' q' + f(1.2 * s) + ' ' + f(-2.2 * s) + ' ' + f(2.4 * s) + ' ' + f(-0.6 * s) +
        ' q' + f(0.4 * s) + ' ' + f(5.4 * s) + ' ' + f(-3.4 * s) + ' ' + f(6.4 * s) +
        ' q' + f(-3.8 * s) + ' ' + f(-1 * s) + ' ' + f(-3.4 * s) + ' ' + f(-6.4 * s) + 'Z" fill="' + c + '"/>';
      }
    } else if (level === 4) {
      var species = Math.floor(rnd() * 12), petals = '', i, a;
      if (species === 0) {           // daisy
        for (i = 0; i < 8; i++) { a = i * Math.PI / 4;
          petals += '<ellipse cx="' + f(x + Math.cos(a) * 4.4 * s) + '" cy="' + f(topY - 2 + Math.sin(a) * 4.4 * s) + '" rx="' + f(3 * s) + '" ry="' + f(1.9 * s) +
            '" fill="' + c + '" transform="rotate(' + f(a * 180 / Math.PI) + ' ' + f(x + Math.cos(a) * 4.4 * s) + ' ' + f(topY - 2 + Math.sin(a) * 4.4 * s) + ')"/>'; }
        inner += petals + '<circle cx="' + f(x) + '" cy="' + f(topY - 2) + '" r="' + f(2.7 * s) + '" fill="' + t.center + '"/>';
      } else if (species === 1) {    // sunflower
        for (i = 0; i < 10; i++) { a = i * Math.PI / 5;
          petals += '<ellipse cx="' + f(x + Math.cos(a) * 4.8 * s) + '" cy="' + f(topY - 2 + Math.sin(a) * 4.8 * s) + '" rx="' + f(3.2 * s) + '" ry="' + f(1.7 * s) +
            '" fill="#ffcf3f" transform="rotate(' + f(a * 180 / Math.PI) + ' ' + f(x + Math.cos(a) * 4.8 * s) + ' ' + f(topY - 2 + Math.sin(a) * 4.8 * s) + ')"/>'; }
        inner += petals + '<circle cx="' + f(x) + '" cy="' + f(topY - 2) + '" r="' + f(3.1 * s) + '" fill="#8a5a33"/>';
      } else if (species === 3) {    // rose
        inner += '<circle cx="' + f(x) + '" cy="' + f(topY - 2) + '" r="' + f(5 * s) + '" fill="' + c + '"/>' +
          '<path d="M' + f(x - 3 * s) + ' ' + f(topY - 2) + ' a' + f(3 * s) + ' ' + f(3 * s) + ' 0 1 1 ' + f(3 * s) + ' ' + f(3 * s) +
          ' a' + f(1.8 * s) + ' ' + f(1.8 * s) + ' 0 1 0 ' + f(-1.8 * s) + ' ' + f(-1.8 * s) +
          '" stroke="rgba(0,0,0,.22)" stroke-width="' + f(1.3 * s) + '" fill="none" stroke-linecap="round"/>';
      } else if (species === 4) {    // open tulip
        inner += '<path d="M' + f(x - 5 * s) + ' ' + f(topY - 7 * s) + ' q' + f(2 * s) + ' ' + f(3 * s) + ' ' + f(3.4 * s) + ' ' + f(0.6 * s) +
          ' q' + f(1.6 * s) + ' ' + f(-3.2 * s) + ' ' + f(3.2 * s) + ' ' + f(-0.6 * s) +
          ' q' + f(0.8 * s) + ' ' + f(7.6 * s) + ' ' + f(-5 * s) + ' ' + f(8.6 * s) +
          ' q' + f(-5.8 * s) + ' ' + f(-1 * s) + ' ' + f(-5 * s) + ' ' + f(-8.6 * s) + 'Z" fill="' + c + '"/>' +
          '<path d="M' + f(x) + ' ' + f(topY - 6.4 * s) + ' v' + f(7 * s) + '" stroke="rgba(0,0,0,.15)" stroke-width="' + f(1.2 * s) + '"/>';
      } else if (species === 5) {    // lotus
        inner += '<path d="M' + f(x) + ' ' + f(topY - 8 * s) + ' q' + f(3.4 * s) + ' ' + f(4.6 * s) + ' 0 ' + f(9 * s) +
          ' q' + f(-3.4 * s) + ' ' + f(-4.4 * s) + ' 0 ' + f(-9 * s) + 'Z" fill="' + c + '"/>' +
          '<path d="M' + f(x - 6.4 * s) + ' ' + f(topY - 4 * s) + ' q' + f(4.6 * s) + ' ' + f(1.4 * s) + ' ' + f(6.4 * s) + ' ' + f(5 * s) +
          ' q' + f(-4.8 * s) + ' ' + f(0.4 * s) + ' ' + f(-6.4 * s) + ' ' + f(-5 * s) + 'Z" fill="' + c + '" opacity=".75"/>' +
          '<path d="M' + f(x + 6.4 * s) + ' ' + f(topY - 4 * s) + ' q' + f(-4.6 * s) + ' ' + f(1.4 * s) + ' ' + f(-6.4 * s) + ' ' + f(5 * s) +
          ' q' + f(4.8 * s) + ' ' + f(0.4 * s) + ' ' + f(6.4 * s) + ' ' + f(-5 * s) + 'Z" fill="' + c + '" opacity=".75"/>';
      } else if (species === 6) {    // hydrangea cluster
        var hspots = [[-3.4, -4.6], [0, -6.4], [3.4, -4.6], [-2, -1.6], [2, -1.6], [0, -3.4]];
        for (i = 0; i < hspots.length; i++)
          inner += '<circle cx="' + f(x + hspots[i][0] * s) + '" cy="' + f(topY + hspots[i][1] * s) + '" r="' + f(2.3 * s) + '" fill="' + c + '" opacity="' + (0.75 + (i % 3) * 0.12) + '"/>';
      } else if (species === 7) {    // iris
        inner += '<path d="M' + f(x) + ' ' + f(topY - 9 * s) + ' q' + f(3 * s) + ' ' + f(4 * s) + ' ' + f(1 * s) + ' ' + f(7 * s) + ' q' + f(-2 * s) + ' ' + f(-3 * s) + ' ' + f(-1 * s) + ' ' + f(-7 * s) + 'Z" fill="' + c + '"/>' +
          '<path d="M' + f(x - 1 * s) + ' ' + f(topY - 2 * s) + ' q' + f(-6 * s) + ' ' + f(-1 * s) + ' ' + f(-6.4 * s) + ' ' + f(3.4 * s) + ' q' + f(4 * s) + ' ' + f(2 * s) + ' ' + f(6.4 * s) + ' ' + f(-0.6 * s) + 'Z" fill="' + c + '" opacity=".8"/>' +
          '<path d="M' + f(x + 1 * s) + ' ' + f(topY - 2 * s) + ' q' + f(6 * s) + ' ' + f(-1 * s) + ' ' + f(6.4 * s) + ' ' + f(3.4 * s) + ' q' + f(-4 * s) + ' ' + f(2 * s) + ' ' + f(-6.4 * s) + ' ' + f(-0.6 * s) + 'Z" fill="' + c + '" opacity=".8"/>' +
          '<circle cx="' + f(x) + '" cy="' + f(topY - 2.4 * s) + '" r="' + f(1.5 * s) + '" fill="' + t.center + '"/>';
      } else if (species === 8) {    // poppy
        for (i = 0; i < 4; i++) { a = i * Math.PI / 2 + 0.4;
          inner += '<ellipse cx="' + f(x + Math.cos(a) * 3.6 * s) + '" cy="' + f(topY - 2 + Math.sin(a) * 3.6 * s) + '" rx="' + f(4 * s) + '" ry="' + f(3.2 * s) + '" fill="' + c + '" opacity=".92" transform="rotate(' + f(a * 180 / Math.PI) + ' ' + f(x + Math.cos(a) * 3.6 * s) + ' ' + f(topY - 2 + Math.sin(a) * 3.6 * s) + ')"/>'; }
        inner += '<circle cx="' + f(x) + '" cy="' + f(topY - 2) + '" r="' + f(2.2 * s) + '" fill="#3a2d20"/>';
      } else if (species === 9) {    // cherry blossom
        for (i = 0; i < 5; i++) { a = i * Math.PI * 2 / 5 - Math.PI / 2;
          inner += '<path d="M' + f(x + Math.cos(a) * 1.6 * s) + ' ' + f(topY - 2 + Math.sin(a) * 1.6 * s) +
            ' q' + f(Math.cos(a - 0.7) * 4.6 * s) + ' ' + f(Math.sin(a - 0.7) * 4.6 * s) + ' ' + f(Math.cos(a) * 5.6 * s) + ' ' + f(Math.sin(a) * 5.6 * s) +
            ' q' + f(Math.cos(a + 0.7) * -4.6 * s) + ' ' + f(Math.sin(a + 0.7) * -4.6 * s) + ' ' + f(Math.cos(a) * -4 * s) + ' ' + f(Math.sin(a) * -4 * s) + 'Z" fill="' + c + '"/>'; }
        inner += '<circle cx="' + f(x) + '" cy="' + f(topY - 2) + '" r="' + f(1.7 * s) + '" fill="' + t.center + '"/>';
      } else if (species === 10) {   // dandelion clock
        var spokes = '';
        for (i = 0; i < 8; i++) { a = i * Math.PI / 4;
          spokes += 'M' + f(x) + ' ' + f(topY - 2) + ' L' + f(x + Math.cos(a) * 5.4 * s) + ' ' + f(topY - 2 + Math.sin(a) * 5.4 * s) + ' ';
          inner += '<circle cx="' + f(x + Math.cos(a) * 5.8 * s) + '" cy="' + f(topY - 2 + Math.sin(a) * 5.8 * s) + '" r="' + f(1.1 * s) + '" fill="#ffffff" opacity=".9"/>'; }
        inner += '<path d="' + spokes + '" stroke="#ffffff" stroke-width="' + f(0.9 * s) + '" opacity=".85"/>';
        inner += '<circle cx="' + f(x) + '" cy="' + f(topY - 2) + '" r="' + f(1.6 * s) + '" fill="' + t.center + '"/>';
      } else if (species === 11) {   // orchid
        inner += '<ellipse cx="' + f(x) + '" cy="' + f(topY - 7.4 * s) + '" rx="' + f(2.6 * s) + '" ry="' + f(4 * s) + '" fill="' + c + '"/>' +
          '<ellipse cx="' + f(x - 4.6 * s) + '" cy="' + f(topY - 3.4 * s) + '" rx="' + f(4 * s) + '" ry="' + f(2.6 * s) + '" fill="' + c + '" opacity=".85" transform="rotate(-24 ' + f(x - 4.6 * s) + ' ' + f(topY - 3.4 * s) + ')"/>' +
          '<ellipse cx="' + f(x + 4.6 * s) + '" cy="' + f(topY - 3.4 * s) + '" rx="' + f(4 * s) + '" ry="' + f(2.6 * s) + '" fill="' + c + '" opacity=".85" transform="rotate(24 ' + f(x + 4.6 * s) + ' ' + f(topY - 3.4 * s) + ')"/>' +
          '<path d="M' + f(x - 2.6 * s) + ' ' + f(topY + 0.6 * s) + ' q' + f(2.6 * s) + ' ' + f(4.4 * s) + ' ' + f(5.2 * s) + ' 0 q' + f(-2.6 * s) + ' ' + f(1.4 * s) + ' ' + f(-5.2 * s) + ' 0Z" fill="' + t.center + '"/>' +
          '<circle cx="' + f(x) + '" cy="' + f(topY - 2.2 * s) + '" r="' + f(1.5 * s) + '" fill="#ffffff" opacity=".9"/>';
      } else {                        // lavender spike
        for (i = 0; i < 5; i++) {
          inner += '<circle cx="' + f(x + (i % 2 ? 1.8 : -1.8) * s) + '" cy="' + f(topY - i * 2.6 * s) + '" r="' + f(2.1 * s) + '" fill="' + c + '"/>'; }
        inner += '<circle cx="' + f(x) + '" cy="' + f(topY - 13 * s) + '" r="' + f(2 * s) + '" fill="' + c + '"/>';
      }
    } else {                          // level 5: milestone tree
      var v5 = Math.floor(rnd() * 3);
      if (v5 === 1) {                // pine
        inner = '<rect x="' + f(x - 1.4 * s) + '" y="' + f(gy - 5 * s) + '" width="' + f(2.8 * s) + '" height="' + f(5 * s) + '" rx="1.2" fill="#8a5a33"/>' +
          '<path d="M' + f(x) + ' ' + f(gy - 24 * s) + ' L' + f(x + 5 * s) + ' ' + f(gy - 14 * s) + ' L' + f(x + 2.6 * s) + ' ' + f(gy - 14 * s) +
          ' L' + f(x + 7 * s) + ' ' + f(gy - 5 * s) + ' L' + f(x - 7 * s) + ' ' + f(gy - 5 * s) + ' L' + f(x - 2.6 * s) + ' ' + f(gy - 14 * s) +
          ' L' + f(x - 5 * s) + ' ' + f(gy - 14 * s) + 'Z" fill="' + t.leafDark + '"/>' +
          '<circle cx="' + f(x) + '" cy="' + f(gy - 24.6 * s) + '" r="' + f(1.6 * s) + '" fill="' + t.center + '"/>';
      } else if (v5 === 2) {         // blossom tree
        inner = '<path d="M' + f(x) + ' ' + f(gy) + ' q' + f(-1 * s) + ' ' + f(-6 * s) + ' ' + f(-3.4 * s) + ' ' + f(-9 * s) +
          ' M' + f(x) + ' ' + f(gy) + ' q' + f(1 * s) + ' ' + f(-6 * s) + ' ' + f(3.4 * s) + ' ' + f(-9 * s) +
          '" stroke="#8a5a33" stroke-width="' + f(2.4 * s) + '" fill="none" stroke-linecap="round"/>' +
          '<circle cx="' + f(x) + '" cy="' + f(gy - 15 * s) + '" r="' + f(8 * s) + '" fill="' + c + '"/>' +
          '<circle cx="' + f(x - 6 * s) + '" cy="' + f(gy - 10.6 * s) + '" r="' + f(5.2 * s) + '" fill="' + c + '" opacity=".85"/>' +
          '<circle cx="' + f(x + 6 * s) + '" cy="' + f(gy - 10.6 * s) + '" r="' + f(5.2 * s) + '" fill="' + c + '" opacity=".85"/>' +
          '<circle cx="' + f(x - 3 * s) + '" cy="' + f(gy - 16 * s) + '" r="' + f(1.5 * s) + '" fill="#ffffff" opacity=".85"/>' +
          '<circle cx="' + f(x + 3.4 * s) + '" cy="' + f(gy - 12.6 * s) + '" r="' + f(1.5 * s) + '" fill="#ffffff" opacity=".85"/>';
      } else {                       // round fruit tree
      inner = '<rect x="' + f(x - 1.6 * s) + '" y="' + f(gy - 8 * s) + '" width="' + f(3.2 * s) + '" height="' + f(8 * s) + '" rx="1.4" fill="#8a5a33"/>' +
        '<circle cx="' + f(x) + '" cy="' + f(gy - 15 * s) + '" r="' + f(8 * s) + '" fill="' + t.leafDark + '"/>' +
        '<circle cx="' + f(x - 6 * s) + '" cy="' + f(gy - 10 * s) + '" r="' + f(5.4 * s) + '" fill="' + t.leaf + '"/>' +
        '<circle cx="' + f(x + 6 * s) + '" cy="' + f(gy - 10 * s) + '" r="' + f(5.4 * s) + '" fill="' + t.leaf + '"/>' +
        '<circle cx="' + f(x - 3 * s) + '" cy="' + f(gy - 14 * s) + '" r="' + f(1.7 * s) + '" fill="' + c + '"/>' +
        '<circle cx="' + f(x + 3.4 * s) + '" cy="' + f(gy - 11 * s) + '" r="' + f(1.7 * s) + '" fill="' + c + '"/>' +
        '<circle cx="' + f(x + 0.6 * s) + '" cy="' + f(gy - 18 * s) + '" r="' + f(1.7 * s) + '" fill="' + c + '"/>';
      }
    }
    return (level >= 4 ? shadow : '') + inner; // shadows only under blooms/trees: -22KB
  }

  var LUNAR_NEW_YEAR = { 2026: '02-17', 2027: '02-06', 2028: '01-26', 2029: '02-13', 2030: '02-03' };
  var MID_AUTUMN = { 2026: '09-25', 2027: '09-15', 2028: '10-03', 2029: '09-22', 2030: '09-12' };
  function holidayTheme(now) {
    var y = now.getFullYear(), md = ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
    function near(table, before, after) {
      var d = table[y]; if (!d) return false;
      var base = new Date(y, +d.slice(0, 2) - 1, +d.slice(3));
      var diff = Math.round((now - base) / 86400000);
      return diff >= -before && diff <= after;
    }
    if (near(LUNAR_NEW_YEAR, 3, 7)) return 'lunar';
    if (near(MID_AUTUMN, 2, 2)) return 'midautumn';
    if (md >= '12-20' && md <= '12-26') return 'christmas';
    if (md >= '12-29' || md <= '01-02') return 'newyear';
    if (md >= '10-25' && md <= '10-31') return 'halloween';
    if (md >= '02-10' && md <= '02-14') return 'valentine';
    return null;
  }

  function resolveTheme(themeName, now) {
    if (themeName !== 'auto') return THEMES[themeName] ? themeName : 'spring';
    var holiday = holidayTheme(now || new Date());
    if (holiday) return holiday;
    var m = (now || new Date()).getMonth() + 1;
    if (m >= 3 && m <= 5) return 'spring';
    if (m >= 6 && m <= 8) return 'summer';
    if (m >= 9 && m <= 11) return 'autumn';
    return 'winter';
  }

  function renderGardenSVG(days, username, themeName, sourceLabel, options) {
    options = options || {};
    var lang = options.lang === 'en' ? 'en' : 'zh';
    var L = lang === 'en' ? {
      titles: { vegetable: "'s contribution vegetable patch", orchard: "'s contribution orchard", forest: "'s contribution forest", aquarium: "'s contribution aquarium", space: "'s space garden", flower: "'s contribution garden" },
      stats: function (total, active, flowers, streak, period) { return (period ? period + ': ' : '') + total + ' contributions · ' + active + ' active days · ' + flowers + ' blooms · ' + streak + '-day streak'; },
      months: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
      weekdays: ['Sun','','Tue','','Thu','','Sat'],
      badge: function (n) { return n + '-day streak · sunshine'; },
      footer: 'Contribution Garden · data: ', language: ' · main language ',
      today: ' (today)', contributions: ' contributions', aria: "'s contribution garden"
    } : {
      titles: { vegetable: ' 的贡献菜园', orchard: ' 的贡献果园', forest: ' 的贡献森林', aquarium: ' 的贡献水族馆', space: ' 的太空花园', flower: ' 的贡献花园' },
      stats: function (total, active, flowers, streak, period) { return (period || '过去一年') + ' ' + total + ' 次贡献 · 活跃 ' + active + ' 天 · 开花 ' + flowers + ' 朵 · 当前连续 ' + streak + ' 天'; },
      months: ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'],
      weekdays: ['日','','二','','四','','六'],
      badge: function (n) { return '连续 ' + n + ' 天 · 阳光正好'; },
      footer: 'Contribution Garden · 数据来源：', language: ' · 主力语言 ',
      today: '（今天）', contributions: ' 次贡献', aria: ' 的贡献花园'
    };
    if (['flower','vegetable','orchard','forest','aquarium','space'].indexOf(options.type) < 0) options.type = 'flower';
    themeName = resolveTheme(themeName, options.now);
    var base = options.palette || THEMES[themeName]; // community theme JSON
    var t = Object.assign({}, base, { flower: base.flower.slice() });
    if (options.accent && /^#[0-9a-fA-F]{3,8}$/.test(options.accent)) t.flower[0] = options.accent; // primary-language flower color
    var W = 980, H = 340;
    var firstDow = days.length ? new Date(days[0].date + 'T00:00:00Z').getUTCDay() : 0;
    var cols = Math.ceil((days.length + firstDow) / 7);
    var gx = 64, gw = W - gx - 36, cw = gw / cols;
    var gy0 = 118, rowH = 26;
    var rnd = seededRand(username + '|' + themeName);

    var total = 0, active = 0, flowers = 0, trees = 0, i, d;
    for (i = 0; i < days.length; i++) { d = days[i]; total += d.count || 0; if (d.level > 0) active++; if (d.level >= 3) flowers++; if (d.level >= 5) trees++; }
    var streak = gardenStats(days, options).streak;

    /* sky decorations */
    var deco = '', r2 = seededRand(username + '|sky');
    if (themeName === 'night') {
      for (i = 0; i < 70; i++) deco += '<circle cx="' + f(r2() * W) + '" cy="' + f(r2() * 120) + '" r="' + f(0.8 + r2() * 1.4) + '" fill="#ffffff" opacity="' + f(0.35 + r2() * 0.6) + '"/>';
      deco += '<circle cx="' + (W - 96) + '" cy="56" r="24" fill="#f4f1de"/><circle cx="' + (W - 106) + '" cy="48" r="20" fill="' + t.sky[0] + '" opacity=".9"/>';
      for (i = 0; i < 14; i++) deco += '<circle class="firefly" cx="' + f(50 + r2() * (W - 100)) + '" cy="' + f(120 + r2() * 170) + '" r="2" fill="#ffe66d" style="animation-delay:-' + f(r2() * 5) + 's"/>';
    } else {
      deco += '<g class="rays" style="transform-origin:' + (W - 96) + 'px 56px">' +
        [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) {
          var rad = a * Math.PI / 180;
          return '<line x1="' + f(W - 96 + Math.cos(rad) * 34) + '" y1="' + f(56 + Math.sin(rad) * 34) + '" x2="' + f(W - 96 + Math.cos(rad) * 45) + '" y2="' + f(56 + Math.sin(rad) * 45) +
            '" stroke="' + t.sun + '" stroke-width="3.4" stroke-linecap="round" opacity="' + (streak >= 3 ? 0.9 : 0.35) + '"/>';
        }).join('') + '</g>' +
        '<circle cx="' + (W - 96) + '" cy="56" r="40" fill="' + t.sun + '" opacity=".18"/>' +
        '<circle cx="' + (W - 96) + '" cy="56" r="26" fill="' + t.sun + '"/>';
      var clouds = [[150, 44, 1], [430, 30, 0.7], [700, 52, 0.85]];
      clouds.forEach(function (cl, idx) {
        deco += '<g class="cloud" style="animation-delay:-' + (idx * 9) + 's" fill="#ffffff" opacity=".85">' +
          '<ellipse cx="' + cl[0] + '" cy="' + cl[1] + '" rx="' + f(34 * cl[2]) + '" ry="' + f(13 * cl[2]) + '"/>' +
          '<ellipse cx="' + f(cl[0] + 22 * cl[2]) + '" cy="' + f(cl[1] + 4 * cl[2]) + '" rx="' + f(24 * cl[2]) + '" ry="' + f(10 * cl[2]) + '"/>' +
          '<ellipse cx="' + f(cl[0] - 24 * cl[2]) + '" cy="' + f(cl[1] + 5 * cl[2]) + '" rx="' + f(22 * cl[2]) + '" ry="' + f(9 * cl[2]) + '"/></g>';
      });
      deco += '<path d="M300 66 q5 -5 10 0 q5 -5 10 0 M345 54 q4 -4 8 0 q4 -4 8 0" stroke="' + t.muted + '" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".7"/>';
      if (themeName === 'winter') for (i = 0; i < 60; i++)
        deco += '<circle class="snow" cx="' + f(r2() * W) + '" cy="' + f(r2() * H) + '" r="' + f(1.4 + r2() * 2) + '" fill="#ffffff" opacity=".85" style="animation-delay:-' + f(r2() * 8) + 's"/>';
      if (themeName === 'autumn') for (i = 0; i < 16; i++)
        deco += '<ellipse class="fall" cx="' + f(40 + r2() * (W - 80)) + '" cy="' + f(90 + r2() * 190) + '" rx="4" ry="2.4" fill="' + t.flower[i % t.flower.length] + '" opacity=".8" style="animation-delay:-' + f(r2() * 9) + 's"/>';
    }

    /* hills + ground panel */
    var hills = '<path d="M0 108 Q 180 74 380 100 T 760 96 T 980 104 V340 H0Z" fill="' + t.hill1 + '" opacity=".8"/>' +
      '<path d="M0 128 Q 240 100 480 122 T 980 124 V340 H0Z" fill="' + t.hill2 + '" opacity=".55"/>';


    /* creatures, theme extras, fence and the garden cat */
    var extras = '', r3 = seededRand(username + '|creatures');
    if (['night','winter','newyear','halloween','midautumn'].indexOf(themeName) < 0 && options.type !== 'aquarium' && options.type !== 'space') {
      for (i = 0; i < 3; i++) {
        var bx = 120 + r3() * (W - 260), by = 130 + r3() * 90;
        var bc = t.flower[Math.floor(r3() * t.flower.length)];
        extras += '<g class="flutter" style="animation-delay:-' + f(r3() * 5) + 's">' +
          '<ellipse cx="' + f(bx - 4.6) + '" cy="' + f(by) + '" rx="5" ry="3.4" fill="' + bc + '" transform="rotate(-28 ' + f(bx - 4.6) + ' ' + f(by) + ')"/>' +
          '<ellipse cx="' + f(bx + 4.6) + '" cy="' + f(by) + '" rx="5" ry="3.4" fill="' + bc + '" transform="rotate(28 ' + f(bx + 4.6) + ' ' + f(by) + ')"/>' +
          '<ellipse cx="' + f(bx) + '" cy="' + f(by + 1) + '" rx="1.5" ry="4" fill="' + t.ink + '"/></g>';
      }
      // a bee on its rounds
      var ex = 200 + r3() * (W - 400), ey = 150 + r3() * 70;
      extras += '<g class="flutter" style="animation-delay:-2s"><ellipse cx="' + f(ex) + '" cy="' + f(ey) + '" rx="5.4" ry="4" fill="#ffd166"/>' +
        '<path d="M' + f(ex - 1.6) + ' ' + f(ey - 3.8) + ' v7.6 M' + f(ex + 1.8) + ' ' + f(ey - 3.4) + ' v6.8" stroke="#5b3a00" stroke-width="1.8"/>' +
        '<ellipse cx="' + f(ex - 1) + '" cy="' + f(ey - 5.4) + '" rx="3.6" ry="2" fill="#ffffff" opacity=".8"/></g>';
    }
    if (themeName === 'sakura') for (i = 0; i < 22; i++)
      extras += '<ellipse class="fall" cx="' + f(40 + r3() * (W - 80)) + '" cy="' + f(90 + r3() * 190) + '" rx="4.4" ry="2.6" fill="#ffb3c7" opacity=".85" style="animation-delay:-' + f(r3() * 9) + 's"/>';
    if (themeName === 'ocean')
      extras += '<path d="M28 296 q30 -12 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t32 0 V308 H28Z" fill="#118ab2" opacity=".35"/>';
    if (themeName === 'desert')
      extras += '<g fill="#4c7a3a"><rect x="44" y="252" width="9" height="44" rx="4.5"/><rect x="32" y="264" width="7" height="20" rx="3.5"/><rect x="32" y="278" width="20" height="7" rx="3.5"/>' +
        '<rect x="' + (W - 56) + '" y="258" width="8" height="38" rx="4"/><rect x="' + (W - 42) + '" y="268" width="6.4" height="17" rx="3.2"/><rect x="' + (W - 56) + '" y="280" width="18" height="6.4" rx="3.2"/></g>';
    if (themeName === 'ink')
      extras += '<path d="M28 150 L150 92 L250 138 L360 84 L470 132 L590 90 L700 136 L820 88 L952 140 V170 H28Z" fill="#8a9ba8" opacity=".28"/>';
    if (themeName === 'candy') for (i = 0; i < 4; i++) {
      var lx = 90 + i * 260 + r3() * 60;
      extras += '<rect x="' + f(lx - 1.6) + '" y="262" width="3.2" height="36" rx="1.6" fill="#ffffff"/>' +
        '<circle cx="' + f(lx) + '" cy="252" r="13" fill="' + t.flower[i % t.flower.length] + '"/>' +
        '<path d="M' + f(lx) + ' ' + '252 m-7 0 a7 7 0 1 1 7 7 a4.4 4.4 0 1 0 -4.4 -4.4" stroke="#ffffff" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    }
    if (options.type === 'aquarium') {
      for (i = 0; i < 5; i++) {
        var fx2 = 90 + r3() * (W - 200), fy2 = 120 + r3() * 130, fc = t.flower[Math.floor(r3() * t.flower.length)];
        extras += '<g class="flutter" style="animation-delay:-' + f(r3() * 5) + 's"><ellipse cx="' + f(fx2) + '" cy="' + f(fy2) + '" rx="9" ry="5" fill="' + fc + '"/>' +
          '<path d="M' + f(fx2 - 8) + ' ' + f(fy2) + ' l-7 -5 v10Z" fill="' + fc + '"/>' +
          '<circle cx="' + f(fx2 + 4.6) + '" cy="' + f(fy2 - 1.2) + '" r="1.3" fill="#22303c"/></g>';
      }
      for (i = 0; i < 26; i++)
        extras += '<circle cx="' + f(50 + r3() * (W - 100)) + '" cy="' + f(105 + r3() * 190) + '" r="' + f(1.6 + r3() * 2.6) + '" fill="none" stroke="#ffffff" stroke-width="1.2" opacity=".65"/>';
    }
    if (options.type === 'space')
      for (i = 0; i < 40; i++)
        extras += '<circle cx="' + f(36 + r3() * (W - 72)) + '" cy="' + f(96 + r3() * 200) + '" r="' + f(1 + r3() * 1.6) + '" fill="#ffffff" opacity="' + f(0.35 + r3() * 0.6) + '"/>';
    if (options.type === 'vegetable')
      extras += '<g><rect x="58" y="238" width="4" height="62" rx="2" fill="#8a5a33"/><rect x="38" y="254" width="44" height="4.4" rx="2.2" fill="#8a5a33"/>' +
        '<circle cx="60" cy="228" r="10" fill="#f2cc8f"/><path d="M44 222 a16 9 0 0 1 32 0Z" fill="#e9c46a"/><rect x="40" y="220" width="40" height="4" rx="2" fill="#e9c46a"/>' +
        '<path d="M48 258 l12 20 l12 -20 l-4 26 h-16Z" fill="#457b9d"/><circle cx="56.4" cy="227" r="1.4" fill="#432818"/><circle cx="63.6" cy="227" r="1.4" fill="#432818"/>' +
        '<path d="M56 232 q4 3 8 0" stroke="#432818" stroke-width="1.4" fill="none" stroke-linecap="round"/></g>';
    if (themeName === 'lunar') {
      for (i = 0; i < 5; i++) {
        var lx2 = 110 + i * 190;
        extras += '<line x1="' + lx2 + '" y1="92" x2="' + lx2 + '" y2="112" stroke="#bc4749" stroke-width="2"/>' +
          '<ellipse cx="' + lx2 + '" cy="126" rx="17" ry="14" fill="#d62839"/>' +
          '<rect x="' + (lx2 - 6) + '" y="110" width="12" height="5" rx="2" fill="#ffd166"/>' +
          '<rect x="' + (lx2 - 6) + '" y="137" width="12" height="5" rx="2" fill="#ffd166"/>' +
          '<line x1="' + lx2 + '" y1="142" x2="' + lx2 + '" y2="156" stroke="#ffd166" stroke-width="2.4"/>' +
          '<circle cx="' + lx2 + '" cy="126" r="5" fill="#ffd166"/>';
      }
    }
    if (themeName === 'christmas') {
      extras += '<g><rect x="52" y="272" width="10" height="26" rx="3" fill="#8a5a33"/>' +
        '<path d="M57 196 L84 246 L70 246 L90 282 L24 282 L44 246 L30 246Z" fill="#1b4332"/>' +
        '<circle cx="57" cy="192" r="6" fill="#ffd166"/>';
      var bulbCols = ['#d62839', '#ffd166', '#8ecae6', '#ff8fab'];
      for (i = 0; i < 9; i++)
        extras += '<circle class="firefly" cx="' + (38 + (i * 23) % 40) + '" cy="' + (222 + i * 7) + '" r="3" fill="' + bulbCols[i % 4] + '" style="animation-delay:-' + (i * 0.4) + 's"/>';
      extras += '</g>';
      for (i = 0; i < 26; i++)
        extras += '<circle class="snow" cx="' + f(40 + r3() * (W - 80)) + '" cy="' + f(100 + r3() * 180) + '" r="' + f(1.6 + r3() * 2) + '" fill="#ffffff" opacity=".9" style="animation-delay:-' + f(r3() * 7) + 's"/>';
    }
    if (themeName === 'halloween') {
      for (i = 0; i < 3; i++) {
        var px = 90 + i * 380 + r3() * 60;
        extras += '<ellipse cx="' + f(px) + '" cy="292" rx="17" ry="14" fill="#f4842c"/>' +
          '<rect x="' + f(px - 2.4) + '" y="274" width="5" height="8" rx="2" fill="#4c7a3a"/>' +
          '<path d="M' + f(px - 9) + ' 288 l5 -5 l5 5 M' + f(px + 1) + ' 288 l5 -5 l5 5" stroke="#432818" stroke-width="2.4" fill="none"/>' +
          '<path d="M' + f(px - 9) + ' 298 q9 7 18 0 l-3 5 l-4 -3 l-4 3 l-4 -3Z" fill="#432818"/>';
      }
      for (i = 0; i < 4; i++) {
        var batx = 140 + r3() * (W - 300), baty = 118 + r3() * 50;
        extras += '<path d="M' + f(batx) + ' ' + f(baty) + ' q-8 -7 -15 -2 q4 1 4 5 q-4 -2 -7 1 q8 5 18 1 q10 4 18 -1 q-3 -3 -7 -1 q0 -4 4 -5 q-7 -5 -15 2Z" fill="#1a1426"/>';
      }
    }
    if (themeName === 'newyear' || themeName === 'lunar') {
      for (i = 0; i < 4; i++) {
        var fwx = 150 + i * 230 + r3() * 70, fwy = 128 + r3() * 36, fwc = t.flower[i % t.flower.length];
        for (var fi2 = 0; fi2 < 8; fi2++) {
          var fa = fi2 * Math.PI / 4;
          extras += '<line x1="' + f(fwx + Math.cos(fa) * 6) + '" y1="' + f(fwy + Math.sin(fa) * 6) + '" x2="' + f(fwx + Math.cos(fa) * 17) + '" y2="' + f(fwy + Math.sin(fa) * 17) + '" stroke="' + fwc + '" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>';
        }
        extras += '<circle cx="' + f(fwx) + '" cy="' + f(fwy) + '" r="3" fill="#ffffff"/>';
      }
    }
    if (themeName === 'valentine') {
      for (i = 0; i < 7; i++) {
        var hx = 90 + r3() * (W - 180), hy = 122 + r3() * 90, hs = 0.7 + r3() * 0.7;
        extras += '<path class="flutter" style="animation-delay:-' + f(r3() * 5) + 's" d="M' + f(hx) + ' ' + f(hy + 8 * hs) +
          ' q' + f(-11 * hs) + ' ' + f(-8 * hs) + ' ' + f(-6 * hs) + ' ' + f(-14 * hs) +
          ' q' + f(4 * hs) + ' ' + f(-4 * hs) + ' ' + f(6 * hs) + ' ' + f(1 * hs) +
          ' q' + f(2 * hs) + ' ' + f(-5 * hs) + ' ' + f(6 * hs) + ' ' + f(-1 * hs) +
          ' q' + f(5 * hs) + ' ' + f(6 * hs) + ' ' + f(-6 * hs) + ' ' + f(14 * hs) + 'Z" fill="#ff5d8f" opacity=".85"/>';
      }
    }
    if (themeName === 'midautumn') {
      extras += '<circle cx="' + (W - 96) + '" cy="56" r="27" fill="#ffe8b3"/><circle cx="' + (W - 106) + '" cy="48" r="5" fill="#f2d492"/><circle cx="' + (W - 86) + '" cy="64" r="4" fill="#f2d492"/>' +
        '<g fill="#f4f1de" opacity=".92"><ellipse cx="' + (W - 150) + '" cy="296" rx="13" ry="8.6"/><circle cx="' + (W - 161) + '" cy="289" r="7"/>' +
        '<ellipse cx="' + (W - 164) + '" cy="276" rx="3" ry="8" transform="rotate(-14 ' + (W - 164) + ' 276)"/>' +
        '<ellipse cx="' + (W - 156) + '" cy="275" rx="3" ry="8" transform="rotate(10 ' + (W - 156) + ' 275)"/></g>';
      for (i = 0; i < 3; i++) {
        var mtx = 110 + i * 300;
        extras += '<ellipse cx="' + mtx + '" cy="294" rx="16" ry="11" fill="#e9c46a"/><path d="M' + (mtx - 16) + ' 294 h32 M' + mtx + ' 283 v22" stroke="#d9a441" stroke-width="2"/>';
      }
    }
    // picket fence along the bottom of the plot
    var fence = '<g fill="' + (themeName === 'night' ? '#46587a' : '#ffffff') + '" opacity=".9">';
    for (var fx = 40; fx < W - 44; fx += 26)
      fence += '<path d="M' + fx + ' 308 v-16 l4.4 -5 l4.4 5 v16Z"/>';
    fence += '<rect x="36" y="296" width="' + (W - 72) + '" height="3.4" rx="1.7"/></g>';
    // the garden cat, awake on a streak, napping otherwise
    var catX = W - 74, catY = 308;
    var catScale = total < 100 ? 0.78 : (total >= 500 ? 1.16 : 1);
    var cat = '<g transform="translate(' + catX + ' ' + catY + ') scale(' + catScale + ') translate(' + (-catX) + ' ' + (-catY) + ')"><ellipse cx="' + catX + '" cy="' + (catY - 7) + '" rx="13" ry="8.6" fill="' + (themeName === 'night' ? '#f4f1de' : '#5b4a3a') + '"/>' +
      '<circle cx="' + (catX - 10) + '" cy="' + (catY - 14) + '" r="7.4" fill="' + (themeName === 'night' ? '#f4f1de' : '#5b4a3a') + '"/>' +
      '<path d="M' + (catX - 15.6) + ' ' + (catY - 19) + ' l1.8 -5.4 l4 3.8 M' + (catX - 8) + ' ' + (catY - 20.4) + ' l3.6 -4.2 l1.4 5.4" fill="' + (themeName === 'night' ? '#f4f1de' : '#5b4a3a') + '"/>' +
      '<g class="tail" style="transform-origin:' + (catX + 11) + 'px ' + (catY - 6) + 'px"><path d="M' + (catX + 11) + ' ' + (catY - 6) + ' q12 -3 11 -14" stroke="' + (themeName === 'night' ? '#f4f1de' : '#5b4a3a') + '" stroke-width="3.6" fill="none" stroke-linecap="round"/></g>' +
      (streak >= 3
        ? '<circle cx="' + (catX - 12.4) + '" cy="' + (catY - 14.6) + '" r="1.15" fill="' + (themeName === 'night' ? '#22303c' : '#ffffff') + '"/><circle cx="' + (catX - 7.6) + '" cy="' + (catY - 14.6) + '" r="1.15" fill="' + (themeName === 'night' ? '#22303c' : '#ffffff') + '"/>'
        : '<path d="M' + (catX - 13.8) + ' ' + (catY - 14.2) + ' q1.6 1.4 3.2 0 M' + (catX - 8.8) + ' ' + (catY - 14.2) + ' q1.6 1.4 3.2 0" stroke="' + (themeName === 'night' ? '#22303c' : '#ffffff') + '" stroke-width="1.2" fill="none" stroke-linecap="round"/>') +
      (['winter', 'christmas', 'lunar'].indexOf(themeName) >= 0
        ? '<rect x="' + (catX - 17) + '" y="' + (catY - 10) + '" width="15" height="5" rx="2.5" fill="#d62839"/><rect x="' + (catX - 6) + '" y="' + (catY - 6) + '" width="5" height="10" rx="2" fill="#bc4749"/>'
        : '') +
      (streak >= 30
        ? '<path d="M' + (catX - 16) + ' ' + (catY - 20) + ' l2 -6 l4 4 l3 -6 l3 6 l4 -4 l2 6Z" fill="#ffd166"/>'
        : (flowers >= 30
          ? '<circle cx="' + (catX - 15) + '" cy="' + (catY - 20) + '" r="3.2" fill="' + t.flower[1] + '"/><circle cx="' + (catX - 15) + '" cy="' + (catY - 20) + '" r="1.3" fill="' + t.center + '"/>'
          : '')) +
      '</g>';


    /* furrows + month/weekday labels */
    var grid = '', months = L.months, lastMonth = -1, lastLabelCol = -10;
    for (var row = 0; row < 7; row++) {
      var y = gy0 + row * rowH + 14;
      grid += '<line x1="' + gx + '" y1="' + f(y + 3) + '" x2="' + (gx + gw) + '" y2="' + f(y + 3) + '" stroke="' + t.furrow + '" stroke-width="5" stroke-linecap="round" opacity=".55"/>';
    }
    L.weekdays.forEach(function (label, row) {
      if (label) grid += '<text x="' + (gx - 14) + '" y="' + f(gy0 + row * rowH + 17) + '" font-size="11" fill="' + t.muted + '" text-anchor="middle">' + (lang === 'en' ? label : '周' + label) + '</text>';
    });
    var colCells = [];
    days.forEach(function (day, idx) {
      var col = Math.floor((idx + firstDow) / 7), row = (idx + firstDow) % 7;
      var x = gx + col * cw + cw / 2, gy = gy0 + row * rowH + 14;
      if (row === 0) {
        var m = parseInt(day.date.slice(5, 7), 10) - 1;
        if (m !== lastMonth) { lastMonth = m; if (col - lastLabelCol >= 3) { lastLabelCol = col; grid += '<text x="' + f(gx + col * cw) + '" y="' + (gy0 - 8) + '" font-size="11" fill="' + t.muted + '" ' + '>' + months[m] + '</text>'; } }
      }
      var isToday = options.today === undefined ? idx === days.length - 1 : (options.today !== null && day.date === options.today);
      if (!colCells[col]) colCells[col] = '';
      colCells[col] += '<g>' + ((day.count || 0) > 0 || isToday
          ? '<title>' + esc(day.date) + (isToday ? L.today : '') + ' · ' + (day.count || 0) + L.contributions + '</title>' : '') +
        (isToday ? '<circle cx="' + f(x) + '" cy="' + f(gy - 6) + '" r="11" fill="none" stroke="' + t.sun + '" stroke-width="2" stroke-dasharray="3 3" opacity=".95"/>' : '') +
        plant(x, gy, Math.min(day.level, 5), t, rnd, options.type || 'flower') + '</g>';
    });
    /* One sway animation per week-column (53) instead of per plant (365):
       a wind wave rolls across the garden, and the browser paints far less. */
    var cells = colCells.map(function (colHtml, col) {
      var cx = gx + col * cw + cw / 2;
      return '<g class="sway" style="--o:' + f(cx) + 'px 308px;animation-delay:-' + f((col * 0.18) % 4.6 * 10) / 10 + 's">' + colHtml + '</g>';
    }).join('');

    var sproutIcon = '<g transform="translate(30,26)"><path d="M8 22 V10" stroke="' + t.stem + '" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M8 12 Q0 12 -1 4 Q7 4 8 12Z" fill="' + t.leaf + '"/>' +
      '<path d="M8 10 Q8 1 16 0 Q16 9 8 10Z" fill="' + t.leafDark + '"/></g>';

    /* achievement badges */
    var badgeDefs = [];
    if (flowers > 0) badgeDefs.push(['🌸', lang === 'en' ? 'First bloom' : '首次开花']);
    if (trees > 0) badgeDefs.push(['🌳', lang === 'en' ? 'First tree (20+ in a day)' : '第一棵树（单日 20+）']);
    if (streak >= 7) badgeDefs.push(['🔥', lang === 'en' ? '7-day streak' : '连续 7 天']);
    if (streak >= 30) badgeDefs.push(['👑', lang === 'en' ? '30-day streak' : '连续 30 天']);
    if (total >= 100) badgeDefs.push(['💯', lang === 'en' ? '100 contributions' : '100 次贡献']);
    if (total >= 500) badgeDefs.push(['🚀', lang === 'en' ? '500 contributions' : '500 次贡献']);
    var badges = badgeDefs.map(function (b, bi) {
      var bx3 = W - 44 - bi * 34;
      return '<g><title>' + b[1] + '</title><circle cx="' + bx3 + '" cy="326" r="13" fill="' + t.panel + '" stroke="' + t.muted + '" stroke-opacity=".35"/>' +
        '<text x="' + bx3 + '" y="331" font-size="13" text-anchor="middle">' + b[0] + '</text></g>';
    }).join('');

    var heading = options.title || (username + (L.titles[options.type] || L.titles.flower));
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(heading) + '"><title>' + esc(heading) + '</title>' +
      '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + t.sky[0] + '"/><stop offset="1" stop-color="' + t.sky[1] + '"/></linearGradient></defs>' +
      '<style>text{font-family:\'PingFang SC\',\'Microsoft YaHei\',\'Noto Sans CJK SC\',system-ui,sans-serif}' +
      '.sway{animation:sway 4.6s ease-in-out infinite alternate;transform-origin:var(--o);will-change:transform}' +
      '@keyframes sway{from{transform:rotate(-1.6deg)}to{transform:rotate(1.6deg)}}' +
      '.rays{animation:spin 46s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}' +
      '.cloud{animation:drift 26s ease-in-out infinite alternate}@keyframes drift{from{transform:translateX(-14px)}to{transform:translateX(18px)}}' +
      '.firefly{animation:glow 3.4s ease-in-out infinite alternate}@keyframes glow{from{opacity:.15}to{opacity:.95}}' +
      '.snow{animation:fall 7s linear infinite}.fall{animation:fall 9s linear infinite}' +
      '.flutter{animation:flutter 5.5s ease-in-out infinite alternate}@keyframes flutter{from{transform:translate(0,0) rotate(-4deg)}50%{transform:translate(16px,-12px) rotate(5deg)}to{transform:translate(34px,-2px) rotate(-3deg)}}' +
      '.tail{animation:tail 2.8s ease-in-out infinite alternate}@keyframes tail{from{transform:rotate(-7deg)}to{transform:rotate(9deg)}}' +
      '@keyframes fall{from{transform:translateY(-16px)}to{transform:translateY(26px)}}' +
      '@media (prefers-reduced-motion:reduce){.sway,.rays,.cloud,.firefly,.snow,.fall,.flutter,.tail{animation:none}}' +
      '</style>' +
      '<rect width="' + W + '" height="' + H + '" rx="24" fill="url(#sky)"/>' + deco + hills +
      sproutIcon +
      '<text x="60" y="48" font-size="25" font-weight="700" fill="' + t.ink + '" ' + '>' + esc(heading) + '</text>' +
      '<text x="60" y="74" font-size="13.5" fill="' + t.muted + '" ' + '>' + L.stats(total, active, flowers, streak, options.period) + '</text>' +
      '<rect x="28" y="92" width="' + (W - 56) + '" height="216" rx="18" fill="' + t.panel + '"/>' +
      grid + cells + extras + fence + cat + badges +
      (streak >= 7
        ? '<g><rect x="' + (W - 196) + '" y="' + (H - 34) + '" width="160" height="24" rx="12" fill="' + t.sun + '"/>' +
          '<text x="' + (W - 116) + '" y="' + (H - 18) + '" font-size="12.5" font-weight="700" fill="#5b3a00" text-anchor="middle" ' + '>' + L.badge(streak) + '</text></g>'
        : '') +
      '<text x="36" y="' + (H - 14) + '" font-size="12" fill="' + t.muted + '" ' + '>' + L.footer + esc(sourceLabel || '') +
      (options.language ? L.language + esc(options.language) : '') + '</text>' +
      '</svg>';
  }

  /* Milestone moments: the highest tier reached in each category, for the
     Action run summary and share captions. The Action is stateless, so a
     moment counts as "just reached" only when the value sits exactly on a
     tier (for a streak, that is literally today). */
  function gardenStats(days, options) {
    var s = { total: 0, active: 0, blooms: 0, trees: 0, streak: 0 };
    for (var i = 0; i < days.length; i++) {
      s.total += days[i].count || 0;
      if (days[i].level > 0) s.active++;
      if (days[i].level >= 3) s.blooms++;
      if (days[i].level >= 5) s.trees++;
    }
    /* A zero final day is forgiven only while it can still be "today, not
       over yet" (streakGrace, the default). Past-year gardens pass
       streakGrace:false so a resting Dec 31 ends the streak honestly. */
    var grace = !options || options.streakGrace !== false;
    for (i = days.length - 1; i >= 0; i--) {
      if (days[i].level > 0) s.streak++;
      else if (i < days.length - 1 || !grace) break;
    }
    return s;
  }

  /* Team input is a comma-separated string; the same gardener listed
     twice (any casing) must not double-count their contributions. */
  function parseUsernames(input) {
    var seen = {}, out = [];
    String(input == null ? '' : input).split(',').forEach(function (part) {
      var name = part.trim(), key = name.toLowerCase();
      if (!name || seen[key]) return;
      seen[key] = 1; out.push(name);
    });
    return out;
  }

  /* Calendars for the current year can include future resting days;
     they are not history yet and must not end streaks or show as soil.
     A future-dated day WITH contributions is kept: GitHub dates by UTC,
     so it can be a real evening contribution west of UTC. */
  function trimFutureDays(days, today) {
    if (!today) return days.slice();
    return days.filter(function (d) { return d.date <= today || (d.count || 0) > 0; });
  }

  function milestones(days, lang, options) {
    var s = gardenStats(days, options), en = lang === 'en';
    var cats = [
      { value: s.streak, tiers: [[7, '🔥'], [30, '👑'], [100, '🏆'], [365, '🌟']],
        label: function (n) { return en ? n + '-day streak' : '连续 ' + n + ' 天'; } },
      { value: s.total, tiers: [[100, '💯'], [500, '🚀'], [1000, '🎯'], [5000, '🏔️']],
        label: function (n) { return en ? n + ' contributions' : n + ' 次贡献'; } },
      { value: s.trees, tiers: [[1, '🌳'], [10, '🌲'], [50, '🏞️']],
        label: function (n) { return en ? (n === 1 ? 'First tree (20+ in a day)' : n + ' trees') : (n === 1 ? '第一棵树（单日 20+）' : n + ' 棵树'); } },
      { value: s.blooms, tiers: [[50, '🌸'], [100, '💐'], [200, '🌺']],
        label: function (n) { return en ? n + ' blooms' : '开花 ' + n + ' 朵'; } },
      { value: s.active, tiers: [[100, '📅'], [200, '🗓️'], [300, '☀️']],
        label: function (n) { return en ? n + ' active days' : '活跃 ' + n + ' 天'; } }
    ];
    var out = [];
    cats.forEach(function (c) {
      var hit = null;
      c.tiers.forEach(function (t) { if (c.value >= t[0]) hit = t; });
      if (hit) out.push({ emoji: hit[1], label: c.label(hit[0]), justReached: c.value === hit[0] });
    });
    return out;
  }

  /* One copy-paste line for sharing the garden, led by the freshest moment. */
  function shareCaption(days, username, lang, options) {
    var s = gardenStats(days, options), ms = milestones(days, lang, options), en = lang === 'en';
    var lead = ms.filter(function (m) { return m.justReached; })[0] || ms[0];
    var head = lead ? lead.emoji + ' ' + lead.label + (lead.justReached ? (en ? ' — just reached! ' : '，刚刚达成！') : ' · ') : '🌱 ';
    return head + (en
      ? username + "'s contribution garden: " + s.total + ' contributions, ' + s.blooms + ' blooms, ' + s.streak + '-day streak. Grow yours: https://qryctx.github.io/contribution-garden/'
      : username + ' 的贡献花园：' + s.total + ' 次贡献 · 开花 ' + s.blooms + ' 朵 · 连续 ' + s.streak + ' 天。种一座你的：https://qryctx.github.io/contribution-garden/');
  }

  /* Community palettes are untrusted input: only plain colors may reach the SVG. */
  function validatePalette(palette) {
    var color = /^(#[0-9a-fA-F]{3,8}|rgba?\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*(,\s*[\d.]+\s*)?\))$/;
    var keys = ['hill1','hill2','soil','furrow','leaf','leafDark','stem','center','sun','ink','muted','panel'];
    if (!palette || !Array.isArray(palette.sky) || palette.sky.length !== 2 || !palette.sky.every(function (c) { return color.test(c); })) return false;
    if (!Array.isArray(palette.flower) || palette.flower.length < 1 || palette.flower.length > 8 || !palette.flower.every(function (c) { return color.test(c); })) return false;
    return keys.every(function (k) { return color.test(palette[k] || ''); });
  }


  /* Org gardens: member logins from GraphQL are untrusted-ish input —
     keep only valid GitHub logins, dedupe, and cap the plot size so a
     huge org cannot turn one Action run into hundreds of API calls. */
  var ORG_MEMBER_CAP = 50;
  function orgMembers(nodes, cap) {
    var seen = {}, out = [], limit = cap || ORG_MEMBER_CAP;
    (nodes || []).forEach(function (n) {
      var login = n && (typeof n === 'string' ? n : n.login);
      if (!login || !/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(login)) return;
      var key = login.toLowerCase();
      if (seen[key] || out.length >= limit) return;
      seen[key] = 1; out.push(login);
    });
    return out;
  }
  function orgTitle(org, lang) {
    return lang === 'en' ? org + "'s org garden" : org + ' 的组织花园';
  }

  var api = { THEMES: THEMES, validatePalette: validatePalette, demoDays: demoDays, renderGardenSVG: renderGardenSVG, seededRand: seededRand, resolveTheme: resolveTheme, absoluteLevel: absoluteLevel, gardenStats: gardenStats, milestones: milestones, shareCaption: shareCaption, orgMembers: orgMembers, orgTitle: orgTitle, ORG_MEMBER_CAP: ORG_MEMBER_CAP, parseUsernames: parseUsernames, trimFutureDays: trimFutureDays };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.ContributionGarden = api;
})(typeof window !== 'undefined' ? window : globalThis);
