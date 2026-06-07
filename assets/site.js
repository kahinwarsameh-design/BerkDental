/* ============================================================
   Berk Dental — Shared behavior
   ============================================================ */
(function(){
  'use strict';

  /* ---- Nav scroll border ---- */
  var nav = document.querySelector('.nav');
  function onScroll(){
    if(!nav) return;
    if(window.scrollY > 80) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  /* ---- Mobile drawer ---- */
  var toggle = document.querySelector('.nav__toggle');
  var drawer = document.querySelector('.drawer');
  function setDrawer(open){
    if(!drawer||!toggle) return;
    drawer.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open ? 'true':'false');
    var icon = toggle.querySelector('.ti');
    if(icon) icon.className = 'ti ' + (open ? 'ti-x':'ti-menu-2');
    document.body.style.overflow = open ? 'hidden':'';
  }
  if(toggle){
    toggle.addEventListener('click', function(){
      setDrawer(!drawer.classList.contains('open'));
    });
  }
  if(drawer){
    drawer.addEventListener('click', function(e){
      if(e.target.tagName === 'A') setDrawer(false);
    });
  }
  window.addEventListener('resize', function(){
    if(window.innerWidth > 768) setDrawer(false);
  });

  /* ---- Reveal on scroll ---- */
  var revealEls = document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window && revealEls.length){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, {threshold:0.12, rootMargin:'0px 0px -8% 0px'});
    revealEls.forEach(function(el){ io.observe(el); });
  } else {
    revealEls.forEach(function(el){ el.classList.add('in'); });
  }

  /* ---- Accordion ---- */
  function setItem(item, open){
    item.classList.toggle('open', open);
    var btn = item.querySelector('[data-acc-trigger]');
    if(btn) btn.setAttribute('aria-expanded', open ? 'true':'false');
    var panel = item.querySelector('[data-acc-panel]');
    if(panel) panel.style.maxHeight = open ? panel.scrollHeight + 'px' : '0px';
  }
  document.querySelectorAll('[data-acc-trigger]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var item = btn.closest('[data-acc-item]');
      if(item) setItem(item, !item.classList.contains('open'));
    });
  });
  // desktop: all expanded; mobile: collapsed. Re-sync open panel heights on resize.
  var accUserToggled = false;
  document.querySelectorAll('[data-acc-trigger]').forEach(function(b){
    b.addEventListener('click', function(){ accUserToggled = true; });
  });
  function initAccordions(){
    var desktop = window.innerWidth > 768;
    document.querySelectorAll('[data-acc-item]').forEach(function(item){
      if(!accUserToggled) setItem(item, desktop);
      else if(item.classList.contains('open')){
        var p = item.querySelector('[data-acc-panel]');
        if(p) p.style.maxHeight = p.scrollHeight + 'px';
      }
    });
  }
  initAccordions();
  var accT; window.addEventListener('resize', function(){ clearTimeout(accT); accT = setTimeout(initAccordions, 120); });

  /* ---- Pill toggles (single-select within group) ---- */
  document.querySelectorAll('[data-pill-group]').forEach(function(group){
    group.querySelectorAll('.pill').forEach(function(pill){
      var input = pill.querySelector('input');
      function refresh(){
        group.querySelectorAll('.pill').forEach(function(p){ p.classList.remove('checked'); });
        if(input && input.checked) pill.classList.add('checked');
        else if(pill.querySelector('input:checked')) pill.classList.add('checked');
      }
      pill.addEventListener('click', function(){
        if(input){ input.checked = true; }
        group.querySelectorAll('.pill').forEach(function(p){ p.classList.remove('checked'); });
        pill.classList.add('checked');
        pill.dispatchEvent(new CustomEvent('pillchange',{bubbles:true,detail:{value:input?input.value:null}}));
      });
      refresh();
    });
  });

})();
