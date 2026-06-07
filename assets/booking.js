/* ============================================================
   Berk Dental — Multi-step booking form
   ============================================================ */
(function(){
  'use strict';
  var form = document.getElementById('booking');
  if(!form) return;

  var steps = Array.prototype.slice.call(form.querySelectorAll('[data-step]'));
  var dots  = Array.prototype.slice.call(document.querySelectorAll('[data-progress] li'));
  var current = 0;

  function show(i, doScroll){
    current = i;
    steps.forEach(function(s,idx){ s.hidden = idx !== i; });
    dots.forEach(function(d,idx){
      d.classList.toggle('done', idx < i);
      d.classList.toggle('active', idx === i);
    });
    if(doScroll) window.scrollTo({top: form.getBoundingClientRect().top + window.scrollY - 110, behavior:'smooth'});
  }

  // date min = today; warn on closed days (Sat/Sun)
  var today = new Date().toISOString().split('T')[0];
  form.querySelectorAll('input[type=date]').forEach(function(d){
    d.min = today;
    d.addEventListener('change', function(){
      var note = d.parentElement.querySelector('.date-note');
      if(!d.value){ if(note) note.textContent=''; return; }
      var day = new Date(d.value + 'T00:00').getDay(); // 0 Sun .. 6 Sat
      if(day===0 || day===6){
        if(note){ note.textContent = 'Our office is closed Saturday & Sunday. Please choose Mon–Fri.'; note.style.display='block'; }
        d.setCustomValidity('Closed that day');
      } else {
        if(note){ note.textContent=''; note.style.display='none'; }
        d.setCustomValidity('');
      }
    });
  });

  // "no insurance" disables carrier field
  var noIns = document.getElementById('noInsurance');
  var carrier = document.getElementById('carrier');
  if(noIns && carrier){
    noIns.addEventListener('change', function(){
      carrier.disabled = noIns.checked;
      if(noIns.checked){ carrier.value=''; carrier.style.opacity=.5; }
      else carrier.style.opacity=1;
    });
  }

  function validateStep(i){
    var ok = true;
    steps[i].querySelectorAll('input,select,textarea').forEach(function(f){
      if(f.hidden || f.disabled) return;
      if(!f.checkValidity()){ f.reportValidity(); ok = false; }
    });
    return ok;
  }

  form.querySelectorAll('[data-next]').forEach(function(b){
    b.addEventListener('click', function(){ if(validateStep(current)){ show(current+1, true); if(current===steps.length-1) fillReview(); } });
  });
  form.querySelectorAll('[data-back]').forEach(function(b){
    b.addEventListener('click', function(){ show(current-1, true); });
  });

  function val(name){
    var el = form.elements[name];
    if(!el) return '';
    if(el.length && el[0] && el[0].type==='radio'){
      for(var i=0;i<el.length;i++) if(el[i].checked) return el[i].value;
      return '';
    }
    return el.value || '';
  }
  function fillReview(){
    var rows = {
      'Name': (val('first')+' '+val('last')).trim() || '—',
      'Email': val('email') || '—',
      'Phone': val('phone') || '—',
      'Patient': val('patientType') || '—',
      'Insurance': (document.getElementById('noInsurance') && document.getElementById('noInsurance').checked) ? 'No insurance' : (val('carrier') || '—'),
      'Service': val('service') || '—',
      'Preferred date': val('date1') || '—',
      'Time of day': val('timeslot') || '—',
      'Alternate date': val('date2') || '—',
      'Notes': val('notes') || '—'
    };
    var box = document.getElementById('review');
    box.innerHTML = '';
    Object.keys(rows).forEach(function(k){
      var r = document.createElement('div');
      r.className = 'review__row';
      r.innerHTML = '<dt>'+k+'</dt><dd>'+rows[k].replace(/</g,'&lt;')+'</dd>';
      box.appendChild(r);
    });
  }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    if(!validateStep(current)) return;
    var consent = document.getElementById('consent');
    if(consent && !consent.checked){ consent.reportValidity(); return; }
    form.hidden = true;
    document.getElementById('progress').style.display='none';
    document.getElementById('success').hidden = false;
    window.scrollTo({top: document.getElementById('success').getBoundingClientRect().top + window.scrollY - 120, behavior:'smooth'});
  });

  show(0, false);
})();
