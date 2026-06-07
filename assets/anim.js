/* ============================================================
   Berk Dental — Animation behaviors
   Count-up, word stagger, parallax, star-fill, before/after slider.
   Reveal-on-scroll itself lives in site.js.
   ============================================================ */
(function(){
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Headline word stagger ---------- */
  document.querySelectorAll('.word-rise').forEach(function(el){
    var words = el.querySelectorAll('.w');
    words.forEach(function(w,i){ w.style.transitionDelay = (0.2 + i*0.08) + 's'; });
    if(reduce){ el.classList.add('go'); return; }
    // trigger shortly after load
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ el.classList.add('go'); }); });
  });

  /* ---------- Count-up ---------- */
  function animateCount(el){
    var target = parseFloat(el.getAttribute('data-count'));
    var dec = parseInt(el.getAttribute('data-decimals')||'0',10);
    var prefix = el.getAttribute('data-prefix')||'';
    var suffix = el.getAttribute('data-suffix')||'';
    if(reduce){ el.textContent = prefix + target.toFixed(dec) + suffix; return; }
    var dur = 1500, start = null;
    function step(ts){
      if(start===null) start = ts;
      var p = Math.min((ts-start)/dur, 1);
      var eased = 1 - Math.pow(1-p, 3); // ease-out cubic
      el.textContent = prefix + (target*eased).toFixed(dec) + suffix;
      if(p<1) requestAnimationFrame(step);
      else el.textContent = prefix + target.toFixed(dec) + suffix;
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll('[data-count]');
  if(counters.length){
    var co = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ animateCount(e.target); co.unobserve(e.target); } });
    },{threshold:.4});
    counters.forEach(function(c){ co.observe(c); });
  }

  /* ---------- Animated star ratings ---------- */
  document.querySelectorAll('[data-starfill]').forEach(function(el){
    var n = parseInt(el.getAttribute('data-starfill')||'5',10);
    el.classList.add('stars-anim');
    el.textContent='';
    for(var i=0;i<n;i++){
      var s=document.createElement('span'); s.className='st'; s.textContent='★';
      s.style.transitionDelay = (i*0.1)+'s';
      el.appendChild(s);
    }
  });
  var stars = document.querySelectorAll('.stars-anim');
  if(stars.length){
    var so = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); so.unobserve(e.target); } });
    },{threshold:.5});
    stars.forEach(function(s){ so.observe(s); });
  }

  /* ---------- Parallax (subtle, contained) ---------- */
  var parallaxEls = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  if(parallaxEls.length && !reduce){
    var ticking=false;
    function onScroll(){
      if(ticking) return; ticking=true;
      requestAnimationFrame(function(){
        var vh = window.innerHeight;
        parallaxEls.forEach(function(el){
          var r = el.getBoundingClientRect();
          if(r.bottom < -200 || r.top > vh+200) return;
          var speed = parseFloat(el.getAttribute('data-parallax'))||0.15;
          var center = r.top + r.height/2 - vh/2;
          el.style.transform = 'translateY(' + (-center*speed).toFixed(1) + 'px)';
        });
        ticking=false;
      });
    }
    window.addEventListener('scroll', onScroll, {passive:true});
    window.addEventListener('resize', onScroll, {passive:true});
    onScroll();
  }

  /* ---------- Before / After slider ---------- */
  document.querySelectorAll('.ba-slider').forEach(function(sl){
    var top = sl.querySelector('.ba-top');
    var handle = sl.querySelector('.ba-handle');
    var beforeLbl = sl.querySelector('.ba-label--before');
    var afterLbl = sl.querySelector('.ba-label--after');
    var pos = 50, dragging=false;
    function set(p){
      pos = Math.max(5, Math.min(95, p));
      top.style.clipPath = 'inset(0 ' + (100-pos) + '% 0 0)';
      handle.style.left = pos + '%';
      if(beforeLbl) beforeLbl.style.opacity = pos < 20 ? '0' : '1';
      if(afterLbl) afterLbl.style.opacity = pos > 80 ? '0' : '1';
    }
    function pct(clientX){
      var r = sl.getBoundingClientRect();
      return ((clientX - r.left) / r.width) * 100;
    }
    function down(e){ dragging=true; sl.classList.add('dragging'); move(e); }
    function move(e){
      if(!dragging) return;
      var x = e.touches ? e.touches[0].clientX : e.clientX;
      set(pct(x));
      if(e.cancelable && e.touches) e.preventDefault();
    }
    function up(){ dragging=false; sl.classList.remove('dragging'); }
    handle.addEventListener('mousedown', down);
    sl.addEventListener('mousedown', down);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    handle.addEventListener('touchstart', down, {passive:true});
    sl.addEventListener('touchstart', down, {passive:true});
    window.addEventListener('touchmove', move, {passive:false});
    window.addEventListener('touchend', up);
    // keyboard
    handle.setAttribute('tabindex','0');
    handle.setAttribute('role','slider');
    handle.setAttribute('aria-label','Drag to compare before and after');
    handle.addEventListener('keydown', function(e){
      if(e.key==='ArrowLeft'){ set(pos-5); e.preventDefault(); }
      if(e.key==='ArrowRight'){ set(pos+5); e.preventDefault(); }
    });
    set(50);
    // auto-animate 50 -> 30 -> 50 on first view
    if(!reduce){
      var played=false;
      var io=new IntersectionObserver(function(es){
        es.forEach(function(en){
          if(en.isIntersecting && !played){
            played=true; io.unobserve(en.target);
            var t0=null, dur=2000;
            function tick(ts){
              if(dragging) return;
              if(t0===null)t0=ts;
              var p=Math.min((ts-t0)/dur,1);
              // 50 -> 30 -> 50 (sine)
              var v = 50 - 20*Math.sin(p*Math.PI);
              set(v);
              if(p<1) requestAnimationFrame(tick); else set(50);
            }
            requestAnimationFrame(tick);
          }
        });
      },{threshold:.5});
      io.observe(sl);
    }
  });

})();
