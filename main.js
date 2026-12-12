(function(){
  var $=function(s,c){return (c||document).querySelector(s)};
  var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
  var hasGSAP=typeof gsap!=='undefined' && typeof ScrollTrigger!=='undefined';
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lenis=null, started=false;

  $('#yr').textContent=new Date().getFullYear();

  /* date min */
  var d=$('#date'); if(d){var t=new Date();t.setMinutes(t.getMinutes()-t.getTimezoneOffset());d.min=t.toISOString().split('T')[0];}

  /* image failure fallback */
  $$('img').forEach(function(img){img.addEventListener('error',function(){img.style.visibility='hidden'})});

  /* nav scrolled */
  var nav=$('#nav');
  function navState(){nav.classList.toggle('scrolled',window.scrollY>40)}
  window.addEventListener('scroll',navState,{passive:true});navState();

  /* mobile menu */
  var burger=$('#burger'), mm=$('#mmenu');
  function setMenu(open){
    burger.classList.toggle('open',open);mm.classList.toggle('open',open);
    burger.setAttribute('aria-expanded',open);burger.setAttribute('aria-label',open?'Close menu':'Open menu');
    document.body.style.overflow=open?'hidden':'';
    if(lenis){open?lenis.stop():lenis.start()}
  }
  burger.addEventListener('click',function(){setMenu(!burger.classList.contains('open'))});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false)});

  /* smooth anchors */
  $$('a[href^="#"]').forEach(function(a){
    a.addEventListener('click',function(e){
      var id=a.getAttribute('href');if(id.length<2)return;
      var el=$(id);if(!el)return;
      e.preventDefault();
      var wasOpen=burger.classList.contains('open');
      if(wasOpen)setMenu(false);
      setTimeout(function(){
        if(lenis)lenis.scrollTo(el,{offset:-60,duration:1.4});
        else el.scrollIntoView({behavior:'smooth'});
      },wasOpen?350:0);
    });
  });

  /* form validation */
  var form=$('#bookForm');
  function setErr(input,bad){input.closest('.fld').classList.toggle('err',bad);return !bad}
  function validate(){
    var ok=true;
    var n=form.name.value.trim();ok=setErr(form.name,n.length<2)&&ok;
    var p=form.phone.value.replace(/[\s\-+]/g,'').replace(/^(91|0)(?=\d{10}$)/,'');
    ok=setErr(form.phone,!/^[6-9]\d{9}$/.test(p))&&ok;
    ok=setErr(form.service,!form.service.value)&&ok;
    var dv=form.date.value, bad=!dv||dv<form.date.min;ok=setErr(form.date,bad)&&ok;
    return ok;
  }
  ['name','phone','service','date'].forEach(function(k){
    form[k].addEventListener('input',function(){form[k].closest('.fld').classList.remove('err')});
    form[k].addEventListener('change',function(){form[k].closest('.fld').classList.remove('err')});
  });
  form.addEventListener('submit',function(e){
    e.preventDefault();
    if(!validate()){var f=$('.fld.err',form);if(f){var i=$('input,select',f);i&&i.focus();}return;}
    var msg='Hi Zenith Family Salon! I would like to book an appointment.%0A%0A'+
      'Name: '+encodeURIComponent(form.name.value.trim())+'%0A'+
      'Phone: '+encodeURIComponent(form.phone.value.trim())+'%0A'+
      'Service: '+encodeURIComponent(form.service.value)+'%0A'+
      'Date: '+encodeURIComponent(form.date.value)+
      (form.note.value.trim()?'%0ANote: '+encodeURIComponent(form.note.value.trim()):'');
    $('#ok').classList.add('show');
    window.open('https://wa.me/917299866617?text='+msg,'_blank','noopener');
    form.reset();
  });

  /* ---------- animations ---------- */
  function counters(){
    $$('.count').forEach(function(el){
      var to=parseFloat(el.dataset.to),dec=parseInt(el.dataset.dec||0,10),o={v:0};
      ScrollTrigger.create({trigger:el,start:'top 90%',once:true,onEnter:function(){
        gsap.to(o,{v:to,duration:2.2,ease:'power2.out',onUpdate:function(){
          el.textContent=dec?o.v.toFixed(dec):Math.round(o.v).toLocaleString('en-IN');
        }});
      }});
    });
  }

  function initAnimations(){
    if(started)return;started=true;
    if(!hasGSAP||reduce){$$('.count').forEach(function(e){e.textContent=e.dataset.to});return;}
    gsap.registerPlugin(ScrollTrigger);

    /* Lenis */
    if(typeof Lenis!=='undefined'){
      lenis=new Lenis({lerp:.09,smoothWheel:true});
      lenis.on('scroll',ScrollTrigger.update);
      gsap.ticker.add(function(t){lenis.raf(t*1000)});
      gsap.ticker.lagSmoothing(0);
    }

    /* hero reveal */
    var tl=gsap.timeline({defaults:{ease:'power4.out'}});
    tl.from('.hero h1 .line>span',{yPercent:115,duration:1.3,stagger:.14})
      .from('.hero [data-h]',{y:36,opacity:0,duration:1,stagger:.12},'-=.9')
      .from('.badge',{scale:.6,opacity:0,duration:.9,stagger:.15,ease:'back.out(1.6)'},'-=.6');
    gsap.to('.spin',{rotate:360,duration:22,repeat:-1,ease:'none'});

    /* generic reveals */
    gsap.utils.toArray('.reveal').forEach(function(el){
      gsap.from(el,{y:50,opacity:0,duration:1.1,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 88%',toggleActions:'play none none none'}});
    });
    gsap.utils.toArray('.stagger').forEach(function(g){
      gsap.from(g.children,{y:60,opacity:0,duration:1,stagger:.12,ease:'power3.out',scrollTrigger:{trigger:g,start:'top 85%'}});
    });
    gsap.from('.stat',{y:30,opacity:0,duration:.9,stagger:.12,ease:'power3.out',scrollTrigger:{trigger:'.stats',start:'top 85%'}});

    /* parallax */
    gsap.utils.toArray('[data-parallax]').forEach(function(img){
      var amt=parseFloat(img.dataset.parallax)||8;
      gsap.fromTo(img,{yPercent:-amt},{yPercent:amt,ease:'none',scrollTrigger:{trigger:img.parentElement,start:'top bottom',end:'bottom top',scrub:true}});
    });
    gsap.to('.badge.b1',{y:-30,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
    gsap.to('.badge.b2',{y:40,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});

    /* marquee */
    var mq=$('#mq');
    if(mq){var w=mq.scrollWidth/2;gsap.to(mq,{x:-w-23,duration:38,ease:'none',repeat:-1});
      ScrollTrigger.create({trigger:'.marquee',start:'top bottom',end:'bottom top',onUpdate:function(s){gsap.to(mq,{timeScale:1+Math.abs(s.getVelocity()/400),duration:.3,overwrite:'auto'})}});}

    counters();
    window.addEventListener('load',function(){ScrollTrigger.refresh()});
  }

  /* ---------- preloader ---------- */
  var loader=$('#loader');
  function finishLoader(){
    if(finishLoader.done)return;finishLoader.done=true;
    if(!hasGSAP){loader.style.display='none';initAnimations();return;}
    gsap.timeline({onComplete:function(){loader.style.display='none'}})
      .to('.loader-sub,.loader-bar,.loader-count',{opacity:0,y:-10,duration:.4,ease:'power2.in'})
      .to('.loader-mark',{scale:1.15,opacity:0,duration:.5,ease:'power2.in'},'-=.2')
      .to(loader,{yPercent:-100,duration:1,ease:'power4.inOut'},'-=.1')
      .add(initAnimations,'-=.55');
  }
  if(hasGSAP){
    var c={v:0},cnt=$('.loader-count'),bar=$('.loader-bar i');
    gsap.from('.loader-mark span',{yPercent:120,opacity:0,duration:.9,stagger:.07,ease:'power4.out'});
    gsap.to(c,{v:100,duration:2,ease:'power1.inOut',onUpdate:function(){var n=Math.round(c.v);cnt.textContent=n+'%';gsap.set(bar,{scaleX:n/100})},onComplete:function(){
      if(document.readyState==='complete')finishLoader();else window.addEventListener('load',finishLoader);
    }});
    setTimeout(finishLoader,5000);
  }else{
    window.addEventListener('load',finishLoader);setTimeout(finishLoader,1500);
  }
})();
