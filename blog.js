/* EH Realty blog — shared behaviour for blog index + post pages.
   1) Language selector: blog pages are static per-language files (same
      mechanism as the rest of the multipage site), so switching language
      navigates to the sibling file: <prefix>blog[-slug].html
   2) Newsletter signup: IDENTICAL wiring to the home page form —
      POST {firstName,lastName,email,language,turnstileToken} to the
      newsletter-signup worker, then the fire-and-forget portal mirror. */
(function(){
  var sel = document.getElementById('langSel');
  if (sel) {
    var cur = document.documentElement.lang === 'zh-CN' ? 'zh' : document.documentElement.lang;
    sel.value = cur;
    sel.addEventListener('change', function(){
      var p = {en:'', fa:'fa-', hi:'hi-', zh:'zh-', es:'es-'}[sel.value] || '';
      var base = location.pathname.split('/').pop().replace(/^(fa-|hi-|zh-|es-)/, '');
      location.href = p + base;
    });
  }
  var form = document.getElementById('nlForm');
  if (!form) return;
  var NL_URL = 'https://newsletter-signup.erfanbillion.workers.dev';
  function $(id){ return document.getElementById(id); }
  function show(kind, text){ var st = $('nlStatus'); if(!st) return; st.textContent = text; st.className = 'nl-status show ' + kind; }
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var firstName = $('nlFirst').value.trim(), lastName = $('nlLast').value.trim(),
        email = $('nlEmail').value.trim(), language = $('nlLang').value;
    var bad = [];
    if (!firstName) bad.push('nlFirst');
    if (!lastName) bad.push('nlLast');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) bad.push('nlEmail');
    bad.forEach(function(id){ $(id).classList.add('invalid'); });
    if (bad.length){ show('err', 'Please complete the highlighted fields.'); return; }
    var token = '';
    var resp = document.querySelector('#nlForm input[name="cf-turnstile-response"]');
    if (resp) token = resp.value || '';
    if (!token && window.turnstile && turnstile.getResponse) { try { token = turnstile.getResponse() || ''; } catch(err){} }
    if (!token){ show('err', 'Please complete the security check and try again.'); return; }
    var btn = $('nlSubmit'); btn.disabled = true;
    fetch(NL_URL, { method:'POST', headers:{'Content-Type':'application/json','Accept':'application/json'},
      body: JSON.stringify({firstName:firstName, lastName:lastName, email:email, language:language, turnstileToken:token})
    }).then(function(r){ return r.json().catch(function(){ return null; }); })
    .then(function(data){
      btn.disabled = false;
      if (data && data.ok) {
        show('ok', 'Thank you — you are subscribed.');
        try { fetch('https://advisor-api.erfanbillion.workers.dev/api/newsletter/subscribe', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({name:(firstName+' '+lastName).trim(), email:email, language:language}) }).catch(function(){}); } catch(err){}
        form.reset();
      } else { show('err', 'Something went wrong — please try again.'); }
    }).catch(function(){ btn.disabled = false; show('err', 'Something went wrong — please try again.'); });
  });
})();
