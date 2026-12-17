(function () {
  'use strict';
  var KEY = 'll-visitor-v1';
  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbzwHqwyMCYMsNjJKb3RvmifxngUL6E1Dzaj26wFl8o97vNKHlOyHhzWb0k1f5UwgYb-eg/exec';
  var root = document.documentElement;
  var worker = new URL('sw.js', document.currentScript.src);
  var name = '';
  var entered = false;

  try {
    var saved = JSON.parse(localStorage.getItem(KEY));
    if (typeof saved === 'string') name = saved.trim().slice(0, 24);
  } catch (error) {}
  // This runs before the body is drawn so a returning visitor never sees the form.
  if (name) root.setAttribute('data-elol-entry', 'open');

  function enter(value) {
    if (entered) return;
    entered = true;
    var content = document.querySelector('[data-elol-gated-content]');
    if (content) content.removeAttribute('inert');
    root.setAttribute('data-elol-entry', 'open');
    try {
      fetch(ENDPOINT, { method: 'POST', mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ kind: 'visit', name: value, where: 'elol' }) }).catch(function () {});
    } catch (error) {}
  }

  function ready() {
    if (navigator.serviceWorker) navigator.serviceWorker.register(worker.href, { scope: new URL('.', worker).href, updateViaCache: 'none' }).catch(function () {});
    if (name) { enter(name); return; }
    var form = document.querySelector('.elol-entry-card form');
    var input = form.elements.visitor;
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var value = input.value.trim().slice(0, 24);
      if (!value) {
        input.setCustomValidity('اكتب اسمك الأول.');
        input.reportValidity();
        return;
      }
      try { localStorage.setItem(KEY, JSON.stringify(value)); } catch (error) {}
      enter(value);
      var heading = document.querySelector('[data-elol-gated-content] h1');
      if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({ preventScroll: true }); }
    });
    input.addEventListener('input', function () { input.setCustomValidity(''); });
    form.querySelector('button').disabled = false;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready, { once: true });
  else ready();
})();
