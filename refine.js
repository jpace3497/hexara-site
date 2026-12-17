/* Keeps the small-screen total bar in step with the price card. */
(function(){
  var $=function(id){return document.getElementById(id);},pairs=[['t-build','s-build'],['t-dep','s-dep'],['t-month','s-month']];
  if(!$('s-build')||!$('t-build'))return;
  function sync(){
    pairs.forEach(function(p){$(p[1]).textContent=$(p[0]).textContent;});
    var t=$('pick-items').textContent,names=t.split(', ');
    $('s-what').textContent=names.length>2?names[0]+' + '+(names.length-1)+' more':names.join(' + ');
  }
  var mo=new MutationObserver(sync);
  ['t-build','t-dep','t-month','pick-items'].forEach(function(id){mo.observe($(id),{childList:true,characterData:true,subtree:true});});
  sync();
})();

/* Example sites: each one scrolls and has its own extra sections, the phone gets alerts, and the phone and alert card can be dragged. */
(function(){
  var $=function(id){return document.getElementById(id);},site=$('site'),trades=$('trades'),rig=$('rig');
  if(!site||!trades||!rig)return;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  var D={
    roof:{mt:'What happens after you call',type:'steps',items:['We answer or text back in minutes','Inspection within 24 hours','Written quote, no pressure','Repair on the calendar'],
      faq:[['Do you work with insurance?','Yes. We document the damage and deal with your adjuster directly.'],['How fast can you get here?','Most leaks are tarped the same day.'],['Is the estimate free?','Always, and it comes in writing.']],end:'Roof leaking right now?',cta:'Call (508) 555-0100',
      alerts:[['New estimate request','Roof repair, Maple Ave'],['Missed call texted back','(508) 555-0142'],['New 5-star review','"Fixed our leak in two days."']]},
    barber:{mt:'Open chairs today',type:'chips',items:['10:30','11:15','1:00','2:45','4:30','5:15'],unit:'chair',taken:'Booked',
      faq:[['Do you take walk-ins?','Yes, but booked chairs go first.'],['How long is a cut?','About 30 minutes. Add 15 for a beard trim.'],['Can I pick my barber?','Yes. Choose one when you book.']],end:'Skip the wait.',cta:'Book a chair',
      alerts:[['New booking','Haircut, Sat 10:30 AM'],['Reminder sent','Marcus, tomorrow 9:00 AM'],['New 5-star review','"Best fade in town."']]},
    yard:{mt:'Build your plan',type:'chips',multi:true,items:['Weekly mowing','Spring cleanup','Mulch and beds','Patio design','Fall leaves','Snow plowing'],unit:'service',
      faq:[['Do you do one-time jobs?','Yes. Cleanups and installs are quoted per job.'],['When can you start?','Usually within a week of your design visit.'],['What areas do you cover?','A 20-mile radius, year round.']],end:'Get on the spring schedule.',cta:'Claim my spot',
      alerts:[['New quote request','Patio install, just now'],['Quote accepted','Weekly mowing plan'],['Missed call texted back','(508) 555-0177']]},
    remodel:{mt:'Your project, step by step',type:'steps',items:['Design visit at your home','3D plan and material picks','Fixed-price quote','Build, with weekly updates','Final walkthrough'],
      faq:[['How long does a kitchen take?','Most are done in four to six weeks.'],['Do you handle permits?','Yes, all of them.'],['Can we live at home during it?','Yes. We set up a temporary kitchen.']],end:'Now booking spring kitchens.',cta:'Reserve my start',
      alerts:[['New project request','Kitchen remodel'],['Design visit booked','Thursday, 4:00 PM'],['Quote accepted','Bathroom refresh']]}
  };
  var x=document.createElement('div');x.className='x';site.appendChild(x);
  /* landscaping hero: sun glow, turning light rays, drifting leaves and swaying grass (shown only on the landscaping example) */
  (function(){var hero=site.querySelector('.s-hero'),img=$('t-img');if(!hero||!img||hero.querySelector('.x-fx'))return;
    var g1='',g2='';for(var b=0;b<=400;b+=4){var hh=12+((b*37)%21),ln=((b*13)%9)-4,p='M'+b+' 40Q'+(b+1)+' '+(40-hh/2)+' '+(b+2+ln)+' '+(40-hh)+'Q'+(b+3)+' '+(40-hh/2)+' '+(b+4.5)+' 40Z';if(b%8)g1+=p;else g2+=p;}
    var h='<i class="rays"></i><i class="sun"></i><i class="fire"></i><i class="glow"></i>';for(var q=0;q<7;q++)h+='<b class="bulb"></b>';for(var n=0;n<9;n++)h+='<span></span>';
    h+='<svg class="grass" viewBox="0 0 400 40" preserveAspectRatio="none"><path class="g1" d="'+g1+'"/><path class="g2" d="'+g2+'"/></svg>';
    var fx=document.createElement('div');fx.className='x-fx';fx.setAttribute('aria-hidden','true');fx.innerHTML=h;hero.insertBefore(fx,img.nextSibling);
  })();
  var hint=document.createElement('span');hint.className='x-hint';hint.textContent='Scroll the site';
  var bw=site.parentNode;bw.style.position='relative';bw.appendChild(hint);
  var touched=false,timers=[],raf=0,cur=null;
  function later(f,ms){var t=setTimeout(f,ms);timers.push(t);return t;}
  function clear(){timers.forEach(clearTimeout);timers=[];cancelAnimationFrame(raf);}
  function el(tag,cls,txt){var e=document.createElement(tag);if(tag==='h5')e.setAttribute('role','presentation');if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
  function key(){var b=trades.querySelector('[aria-pressed=true]');return b?b.dataset.t:'roof';}
  function fit(){x.style.display='none';site.style.maxHeight='none';var h=site.offsetHeight;x.style.display='';site.style.maxHeight=h+'px';site.classList.add('x-on');}
  function glide(to,ms,done){var from=site.scrollTop,s=performance.now();cancelAnimationFrame(raf);
    (function f(t){var p=Math.min(1,(t-s)/ms),e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;site.scrollTop=from+(to-from)*e;if(p<1&&!touched)raf=requestAnimationFrame(f);else if(done&&!touched)done();})(s);}
  function tour(){if(reduce||touched)return;later(function(){glide(site.scrollHeight-site.clientHeight,2300,function(){later(function(){glide(0,1500);},1300);});},2000);}
  function build(k){
    var d=D[k];if(!d)return;cur=k;clear();var nb=$('t-brand'),na=$('n-app'),ni=document.querySelector('#note i');if(nb&&na){na.textContent=nb.textContent;if(ni)ni.textContent=nb.textContent.trim().charAt(0);}x.innerHTML='';site.scrollTop=0;
    var row=el('div','x-row'),mod=el('div'),faq=el('div','x-faq');mod.appendChild(el('h5','',d.mt));
    if(d.type==='steps'){var ol=el('ol','x-steps');d.items.forEach(function(t){ol.appendChild(el('li','',t));});mod.appendChild(ol);
      var lis=ol.children,i=0;(function step(){for(var n=0;n<lis.length;n++)lis[n].classList.toggle('on',n===i);i=(i+1)%lis.length;if(!reduce)later(step,1500);})();}
    else{var wrap=el('div','x-chips'),count=el('p','x-count');
      d.items.forEach(function(t){var b=el('button','',t);b.type='button';b.addEventListener('click',function(){if(!d.multi)wrap.querySelectorAll('.sel').forEach(function(o){if(o!==b)o.classList.remove('sel');});b.classList.toggle('sel');tally();});wrap.appendChild(b);});
      function tally(){var n=wrap.querySelectorAll('.sel').length;count.innerHTML=d.multi?'<b>'+n+'</b> '+d.unit+(n===1?'':'s')+' picked':(n?'<b>'+wrap.querySelector('.sel').textContent+'</b> '+d.unit+' held for you':'Pick a time');}
      if(d.multi){wrap.children[0].classList.add('sel');wrap.children[1].classList.add('sel');}
      else if(!reduce){var g=1;(function take(){later(function(){var c=wrap.children[g];if(c&&!c.classList.contains('sel')){c.classList.add('gone');c.textContent=d.taken;}g+=2;if(g<wrap.children.length)take();},2600);})();}
      tally();mod.appendChild(wrap);mod.appendChild(count);}
    faq.appendChild(el('h5','','Common questions'));
    d.faq.forEach(function(q,n){var b=el('button','',q[0]);b.type='button';b.appendChild(el('span','',q[1]));if(n===0)b.classList.add('open');b.addEventListener('click',function(){var was=b.classList.contains('open');faq.querySelectorAll('.open').forEach(function(o){o.classList.remove('open');});if(!was)b.classList.add('open');});faq.appendChild(b);});
    row.appendChild(mod);row.appendChild(faq);x.appendChild(row);
    more(k,d);
    var end=el('div','x-end');end.appendChild(el('b','',d.end));end.appendChild(el('u','',d.cta));x.appendChild(end);if(x._foot){x.appendChild(x._foot);x._foot=null;}
    fit();tour();alerts(d.alerts);
  }
  /* second pass: recent work, one section that is unique to each business, and a footer */
  var E={
    roof:{img:'img/roof.webp',work:[['Shingle install','Six nails in every shingle'],['Colonial re-roof','Full tear-off, 2 days']],all:'See all 140 roofs',foot:'Mon to Sat, 7 to 6'},
    barber:{img:'img/barber2.webp',work:[['The shop','Six chairs, no rush'],['Skin fades','Our most booked cut']],all:'See the lookbook',foot:'Open 7 days, 9 to 7'},
    yard:{img:'img/yard.webp',work:[['Fire pit patio','Built in one week'],['Patio and pergola','Lit for summer nights']],all:'See all 90 yards',foot:'Mon to Sat, 7 to 5'},
    remodel:{img:'img/kitchen2.webp',work:[['Elm St kitchen','Five weeks, on budget'],['Brass and marble','Every detail picked with you']],all:'See all 60 projects',foot:'Mon to Fri, 8 to 5'}
  };
  function more(k,d){
    var e=E[k],main=($('t-img')||{}).src||'';if(!e)return;
    var g=el('div','x-sec x-work');g.appendChild(el('h5','','Recent work'));
    var tr=el('div','x-track');
    [[e.img,e.work[0]],[main,e.work[1]]].forEach(function(p){var f=el('figure'),im=new Image();im.alt='';im.draggable=false;im.onerror=function(){f.remove();};im.src=p[0];f.appendChild(im);var c=el('figcaption');c.appendChild(el('b','',p[1][0]));c.appendChild(el('span','',p[1][1]));f.appendChild(c);tr.appendChild(f);});
    var allc=el('figure','x-all');allc.appendChild(el('b','',e.all));tr.appendChild(allc);g.appendChild(tr);x.appendChild(g);
    var dn=false,sx=0,sl=0;
    tr.addEventListener('pointerdown',function(ev){if(ev.pointerType!=='mouse')return;dn=true;sx=ev.clientX;sl=tr.scrollLeft;tr.setPointerCapture(ev.pointerId);tr.classList.add('grabbing');});
    tr.addEventListener('pointermove',function(ev){if(dn)tr.scrollLeft=sl-(ev.clientX-sx);});
    ['pointerup','pointercancel'].forEach(function(n){tr.addEventListener(n,function(){dn=false;tr.classList.remove('grabbing');});});
    var u=el('div','x-sec x-own');
    if(k==='roof'){
      u.appendChild(el('h5','','Where we work'));var m=el('div','x-map');
      [['Attleboro',22,58],['Mansfield',58,30],['Foxborough',74,16],['Plainville',34,24],['Norton',70,62],['Wrentham',14,12]].forEach(function(t,n){var p=el('span','',t[0]);p.style.left=t[1]+'%';p.style.top=t[2]+'%';p.style.animationDelay=(n*.4)+'s';m.appendChild(p);});
      u.appendChild(m);
    }else if(k==='barber'){
      u.appendChild(el('h5','','The menu'));var w=el('div','x-two'),ul=el('ul','x-menu');
      [['Haircut','$35'],['Skin fade','$40'],['Beard trim','$20'],['Hot towel shave','$45'],['Kids cut','$25']].forEach(function(r){var li=el('li');li.appendChild(el('span','',r[0]));li.appendChild(el('i'));li.appendChild(el('b','',r[1]));ul.appendChild(li);});
      var bs=el('div','x-crew');[['Marcus','Next: 10:30'],['Dre','Next: 11:15'],['Luis','Next: 1:00']].forEach(function(r){var c=el('div');c.appendChild(el('i','',r[0].charAt(0)));c.appendChild(el('b','',r[0]));c.appendChild(el('span','',r[1]));bs.appendChild(c);});
      w.appendChild(ul);w.appendChild(bs);u.appendChild(w);
    }else if(k==='yard'){
      u.appendChild(el('h5','','Plans by season'));var tabs=el('div','x-tabs'),list=el('ul','x-season');
      var S={Spring:['Cleanup and edging','Mulch and new plantings','First mow and feed'],Summer:['Weekly mowing','Watering checks','Patio and hardscape builds'],Fall:['Leaf removal','Aeration and overseeding','Cut back and winter prep'],Winter:['Snow plowing','Walkway shoveling','Design visits for spring']},names=Object.keys(S),ci=0;
      function pick(n){ci=n;[].forEach.call(tabs.children,function(b,i){b.classList.toggle('sel',i===n);});list.innerHTML='';S[names[n]].forEach(function(t){list.appendChild(el('li','',t));});}
      names.forEach(function(n,i){var b=el('button','',n);b.type='button';b.addEventListener('click',function(){u.dataset.user='1';pick(i);});tabs.appendChild(b);});
      u.appendChild(tabs);u.appendChild(list);pick(0);
      if(!reduce)(function cyc(){later(function(){if(!u.dataset.user){pick((ci+1)%4);cyc();}},2200);})();
    }else{
      u.appendChild(el('h5','','On site this week'));var pj=el('div','x-jobs');
      [['Kitchen, Elm St','Week 3 of 5',60],['Bathroom, Oak Ave','Week 1 of 2',45],['Addition, Pine Rd','In design',15]].forEach(function(r){var c=el('div');c.appendChild(el('b','',r[0]));c.appendChild(el('span','',r[1]));var bar=el('i'),fill=el('em');bar.appendChild(fill);c.appendChild(bar);pj.appendChild(c);later(function(){fill.style.width=r[2]+'%';},400);});
      u.appendChild(pj);
    }
    x.appendChild(u);
    var ft=el('div','x-foot');ft.appendChild(el('b','',($('t-brand')||{}).textContent||''));ft.appendChild(el('span','',e.foot));ft.appendChild(el('span','','(508) 555-0100'));ft.appendChild(el('span','','Privacy'));
    x.dataset.foot='1';x._foot=ft;
  }
  var navs=site.querySelectorAll('.s-nav span');
  [['.s-cards',0],['.x-work',1],['.x-own',2]].forEach(function(p){var n=navs[p[1]];if(!n)return;n.style.cursor='pointer';n.addEventListener('click',function(){var t=site.querySelector(p[0]);if(!t)return;touched=true;hint.classList.add('off');site.scrollTo({top:t.offsetTop-site.offsetTop-8,behavior:reduce?'auto':'smooth'});});});

  ['wheel','pointerdown','touchstart'].forEach(function(ev){site.addEventListener(ev,function(){touched=true;hint.classList.add('off');cancelAnimationFrame(raf);},{passive:true});});
  site.addEventListener('scroll',function(){if(site.scrollTop>8)hint.classList.add('off');},{passive:true});
  (function(f){var w=innerWidth;addEventListener('resize',function(){if(innerWidth!==w){w=innerWidth;f();}});})(fit);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);

  /* phone alerts */
  var scr=document.querySelector('.ph .scr'),pn=null,pt=[];
  if(scr){pn=el('div','pn');pn.appendChild(el('i','','H'));var pw=el('div');pw.appendChild(el('b'));pw.appendChild(el('span'));pn.appendChild(pw);scr.appendChild(pn);}
  function alerts(list){
    if(!pn)return;pt.forEach(clearTimeout);pt=[];pn.classList.remove('on');var i=0;
    function show(){var mb=$('m-brand')||$('t-brand');if(mb)pn.querySelector('i').textContent=(mb.textContent||'H').trim().charAt(0);pn.querySelector('b').textContent=list[i][0];pn.querySelector('span').textContent=list[i][1];pn.classList.add('on');i=(i+1)%list.length;
      pt.push(setTimeout(function(){pn.classList.remove('on');pt.push(setTimeout(show,900));},2400));}
    if(reduce){pn.querySelector('b').textContent=list[0][0];pn.querySelector('span').textContent=list[0][1];pn.classList.add('on');}
    else pt.push(setTimeout(show,900));
  }

  /* rebuild whenever the example changes, including when it rotates on its own */
  var brand=$('t-brand');
  if(brand)new MutationObserver(function(){var k=key();if(k!==cur)build(k);}).observe(brand,{childList:true,characterData:true,subtree:true});
  trades.addEventListener('click',function(){setTimeout(function(){var k=key();if(k!==cur)build(k);},320);});
  build(key());

  /* drag the phone and the alert card */
  if(fine){[document.querySelector('.ph'),$('note')].forEach(function(n){
    if(!n)return;var ox=0,oy=0,sx,sy,on=false;n.classList.add('x-drag');n.title='Drag me';
    n.addEventListener('pointerdown',function(e){on=true;sx=e.clientX-ox;sy=e.clientY-oy;n.setPointerCapture(e.pointerId);n.classList.add('grabbing');e.stopPropagation();});
    n.addEventListener('pointermove',function(e){if(!on)return;ox=e.clientX-sx;oy=e.clientY-sy;n.style.translate=ox+'px '+oy+'px';e.stopPropagation();});
    ['pointerup','pointercancel'].forEach(function(ev){n.addEventListener(ev,function(){on=false;n.classList.remove('grabbing');});});
  });}
})();

/* Switching example sites: keep the old site on screen and wipe it away over the new one, so there is never a blank frame. */
(function(){
  var site=document.getElementById('site'),rig=document.getElementById('rig'),ph=document.querySelector('.ph');
  if(!site||!rig||!window.MutationObserver)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var bw=site.parentNode,ghost=null,was=false;
  var P=['color','backgroundColor','backgroundImage','borderTopColor','borderRightColor','borderBottomColor','borderLeftColor','textTransform','letterSpacing','fontStretch','fontSize','fontWeight','lineHeight','marginTop','marginRight','marginBottom','marginLeft','paddingTop','paddingRight','paddingBottom','paddingLeft','borderTopLeftRadius','borderTopRightRadius','borderBottomLeftRadius','borderBottomRightRadius'];
  /* lock the old site's look onto the copy, so it keeps its own colours and type while the new one's theme switches on underneath */
  function freeze(o,c){var cs=getComputedStyle(o),i;for(i=0;i<P.length;i++)c.style[P[i]]=cs[P[i]];
    if(o.tagName==='IMG'){c.style.transform=cs.transform;c.style.animation='none';}
    for(i=0;i<o.children.length&&i<c.children.length;i++)freeze(o.children[i],c.children[i]);}
  function drop(g){if(g&&g.parentNode)g.parentNode.removeChild(g);if(ghost===g)ghost=null;}
  new MutationObserver(function(){
    var now=site.classList.contains('swap');if(now===was)return;was=now;
    if(now){
      drop(ghost);
      var g=document.createElement('div'),c=site.cloneNode(true);
      g.className='rig x-ghost';g.setAttribute('aria-hidden','true');if(rig.dataset.t)g.dataset.t=rig.dataset.t;
      g.style.setProperty('--ac',rig.style.getPropertyValue('--ac'));
      g.style.top=site.offsetTop+'px';g.style.height=site.offsetHeight+'px';
      c.removeAttribute('id');c.classList.remove('swap','x-in');[].forEach.call(c.querySelectorAll('[id]'),function(n){n.removeAttribute('id');});
      freeze(site,c);
      g.appendChild(c);bw.appendChild(g);c.scrollTop=site.scrollTop;ghost=g;
    }else if(ghost){
      var g2=ghost;site.classList.remove('x-in');void site.offsetWidth;site.classList.add('x-in');
      if(ph){ph.classList.remove('x-flip');void ph.offsetWidth;ph.classList.add('x-flip');}
      requestAnimationFrame(function(){requestAnimationFrame(function(){g2.classList.add('out');});});
      setTimeout(function(){drop(g2);site.classList.remove('x-in');},900);
    }
  }).observe(site,{attributes:true,attributeFilter:['class']});
})();

/* hide the pinned total bar while the full price card is on screen, so "Your price" never shows twice */
(function(){
  var bar=document.querySelector('.sum'),card=document.querySelector('.total');
  if(!bar||!card||!('IntersectionObserver' in window))return;
  /* two thresholds with a gap between them, so the bar can't flicker while you scroll near the edge */
  new IntersectionObserver(function(e){var r=e[e.length-1].intersectionRatio;if(r>=.4)bar.classList.add('x-hide');else if(r<=.04)bar.classList.remove('x-hide');},{threshold:[0,.04,.4,1]}).observe(card);
})();
