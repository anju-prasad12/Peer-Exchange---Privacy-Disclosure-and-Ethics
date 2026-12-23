(function(){
  'use strict';
  var KEY = 'peer-exchange-privacy-disclosure-ethics-v1';
  var $ = function(s,r){ return (r||document).querySelector(s); };
  var $$ = function(s,r){ return [].slice.call((r||document).querySelectorAll(s)); };
  function ic(n){ return '<svg class="ic" aria-hidden="true"><use href="#i-'+n+'"/></svg>'; }

  /* ---------- Pictures for the four checks ---------- */
  function art(inner){ return '<svg class="art" viewBox="0 0 220 130" aria-hidden="true">'+inner+'</svg>'; }
  var PAPER = '<rect x="62" y="10" width="96" height="112" rx="10" fill="#F6F4EF"/>';
  var ART = [
    // masked page under a magnifier
    art(PAPER+'<g fill="#B9C1DE"><rect x="74" y="24" width="44" height="6" rx="3"/><rect x="74" y="58" width="70" height="6" rx="3"/><rect x="74" y="92" width="54" height="6" rx="3"/></g>'+
      '<g fill="#101C58"><rect x="74" y="38" width="62" height="11" rx="2"/><rect x="74" y="72" width="48" height="11" rx="2"/></g>'+
      '<circle cx="150" cy="78" r="24" fill="var(--c)" fill-opacity=".35" stroke="var(--c)" stroke-width="6"/><path d="M167 96l20 20" stroke="var(--c)" stroke-width="9" stroke-linecap="round"/>'),
    // useful lines kept, one line masked
    art(PAPER+'<g fill="var(--c)"><rect x="90" y="24" width="54" height="10" rx="5"/><rect x="90" y="48" width="42" height="10" rx="5"/><rect x="90" y="96" width="50" height="10" rx="5"/></g><rect x="90" y="71" width="56" height="12" rx="2" fill="#101C58"/>'+
      '<g fill="none" stroke="#0A7B52" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"><path d="M72 29l3.500 4 7-8M72 53l3.500 4 7-8M72 101l3.500 4 7-8"/></g>'),
    // AI help plus the person responsible
    art('<path d="M20 28a12 12 0 0 1 12-12h74a12 12 0 0 1 12 12v38a12 12 0 0 1-12 12H56L36 94V78h-4a12 12 0 0 1-12-12z" fill="var(--c)"/><path d="M69 26l5 15 15 6-15 6-5 15-5-15-15-6 15-6z" fill="#101C58"/>'+
      '<circle cx="162" cy="60" r="20" fill="#FFC168"/><path d="M124 122c2-24 17-36 38-36s36 12 38 36z" fill="#F3AB31"/><path d="M150 106l9 9 16-18" fill="none" stroke="#241300" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'),
    // rule book with a tick
    art('<path d="M110 26C90 12 62 10 34 12v92c28-2 56 0 76 14 20-14 48-16 76-14V12c-28-2-56 0-76 14z" fill="#F6F4EF"/><path d="M110 26v92" stroke="#B9C1DE" stroke-width="3"/>'+
      '<g stroke="#B9C1DE" stroke-width="6" stroke-linecap="round"><path d="M50 34h40M50 52h34M50 70h40M50 88h26"/></g><path d="M148 30l28 10v20c0 18-11 32-28 39-17-7-28-21-28-39V40z" fill="var(--c)"/><path d="M135 63l10 10 17-20" fill="none" stroke="#101C58" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>')
  ];

  var CHECKS = [
    { tone:'violet', short:'Private data', q:'Is all private data really gone?', look:'Look for: no names, phone numbers, emails, ID, bank, health or customer details left. Test it: search for a hidden word, and copy and paste a masked area.' },
    { tone:'green', short:'Useful information', q:'Is the useful information still there?', look:'Look for: the trade, task, dates or topic are kept, so the document still makes sense. Only private details are removed.' },
    { tone:'sky', short:'AI-use note', q:'Is the AI-use note true and complete?', look:'Look for: where AI helped, what was given to it, what the owner changed, and who is responsible. It matches what really happened.' },
    { tone:'amber', short:'The rule', q:'Does it follow the rule?', look:'Look for: the institute’s rule allows this use, and the note is in the form the rule asks. Disclosure must not be used to excuse a banned use.' }
  ];
  var MARKS = [ {v:'Yes',i:'check',t:'green'}, {v:'Partly',i:'part',t:'amber'}, {v:'No',i:'x',t:'red'} ];
  var DECIDE = [
    { v:'Accept', label:'Accept it', i:'check', t:'green', eg:'“Good point. I will change <i>[this]</i> to <i>[that]</i>.”' },
    { v:'Change it another way', label:'Change it another way', i:'swap', t:'sky', eg:'“I see the problem. I will fix it by <i>[your way]</i> instead.”' },
    { v:'Keep my version', label:'Keep my version', i:'flag', t:'amber', eg:'“Thank you. I see your point about <i>[it]</i>. I will keep it because <i>[reason]</i>.”' }
  ];
  var FEEDBACK = [
    { k:'str', t:'green', i:'star', h:'Strength', label:'One strength, with what you saw', eg:'“I can see <i>[what you saw]</i>, so <i>[why it helps]</i>.”' },
    { k:'risk', t:'red', i:'alert', h:'Risk', label:'One risk: what could leak, or what is not honest?', eg:'“If this were shared, <i>[something]</i> might <i>[go wrong]</i>, because <i>[what is missing]</i>.”' },
    { k:'chg', t:'sky', i:'pencil', h:'Change', label:'One specific change to try', eg:'“Could you try <i>[one specific change]</i>?”' }
  ];

  var data = {};
  try{ data = JSON.parse(localStorage.getItem(KEY)) || {}; }catch(e){ data = {}; }

  function who(p){ var n = (data['name'+p]||'').trim(); return n ? 'Partner '+p+' ('+n+')' : 'Partner '+p; }
  function tone(p){ return p==='A' ? 't-blue' : 't-pink'; }
  function fmt(s){ var m=Math.floor(s/60), r=s%60; return m+':'+(r<10?'0':'')+r; }

  /* ---------- Build the slides for each round ---------- */
  function clock(id){
    return '<div class="clock" data-clock="'+id+'"><span class="dial" aria-hidden="true"></span><output aria-label="Time left" aria-live="off"></output><button type="button">Start</button></div>';
  }
  function strip(p,role,task,id){
    return '<div class="strip"><p class="role '+tone(p)+'"><span class="av" aria-hidden="true">'+p+'</span><span><b>'+role+': '+task+'</b><span data-who="'+p+'"></span></span></p>'+clock(id)+'</div>';
  }
  function slide(id,r,label,html,cls){
    return '<section class="slide '+(cls||'')+'" id="'+id+'" data-stage="'+r+'" data-label="'+label+'" hidden>'+html+'</section>';
  }
  function roundHTML(r){
    var own = r===1?'A':'B', rev = r===1?'B':'A', p = 'r'+r+'_', id = 'round'+r, out = '';

    out += slide(id,r,'Round '+r,
      '<p class="pill t-'+(r===1?'violet':'pink')+'">'+ic('clock')+'6 min</p>'+
      '<h2 tabindex="-1">Round '+r+(r===2?': swap roles':'')+'</h2>'+
      '<div class="duo">'+
        '<div class="pcard '+tone(own)+'"><span class="av big" aria-hidden="true">'+own+'</span><b data-who="'+own+'"></b><span>is the owner</span></div>'+
        '<div class="pass" aria-hidden="true"><svg viewBox="0 0 120 90"><g class="fly"><rect x="38" y="4" width="44" height="54" rx="6" fill="#F6F4EF"/><g fill="#B9C1DE"><rect x="46" y="14" width="22" height="5" rx="2.500"/><rect x="46" y="36" width="28" height="5" rx="2.500"/></g><g fill="#101C58"><rect x="46" y="24" width="28" height="7" rx="1.500"/><rect x="46" y="46" width="18" height="6" rx="1.500"/></g></g><path d="M8 76h100M98 67l11 9-11 9" fill="none" stroke="#FFC168" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>'+
        '<div class="pcard '+tone(rev)+'"><span class="av big" aria-hidden="true">'+rev+'</span><b data-who="'+rev+'"></b><span>reviews</span></div>'+
      '</div>'+
      '<ol class="phases"><li class="t-violet">'+ic('search')+'<b>Check the work</b><span>3 min</span></li><li class="t-pink">'+ic('chat')+'<b>Give feedback</b><span>1 min</span></li><li class="t-green">'+ic('pencil')+'<b>Respond and decide</b><span>2 min</span></li></ol>',
      'opener t-'+(r===1?'violet':'pink'));

    CHECKS.forEach(function(c,i){
      var qid = p+'q'+i;
      out += slide(id+'-check'+(i+1),r,'Round '+r+' · Check '+(i+1),
        strip(rev,'Reviewer','check the work',p+'t1')+
        '<div class="steps" role="group" aria-label="The four checks">'+CHECKS.map(function(d,j){
          return '<a href="#/'+id+'-check'+(j+1)+'" class="t-'+d.tone+'" data-mark="'+p+'c'+j+'"'+(j===i?' aria-current="step"':'')+'><i>'+(j+1)+'</i><span>'+d.short+'</span></a>';
        }).join('')+'</div>'+
        '<div class="ask">'+ART[i]+'<div><h2 tabindex="-1" id="'+qid+'">'+c.q+'</h2><p>'+c.look+'</p></div></div>'+
        '<div class="marks" role="radiogroup" aria-labelledby="'+qid+'">'+MARKS.map(function(m){
          return '<label class="pick t-'+m.t+'"><input type="radio" name="'+p+'c'+i+'" value="'+m.v+'" data-k="'+p+'c'+i+'"><span class="ri">'+ic(m.i)+'</span><b>'+m.v+'</b></label>';
        }).join('')+'</div>'+
        '<label class="f"><span class="lb">What I saw (short)</span><input type="text" data-k="'+p+'e'+i+'"></label>',
        't-'+c.tone);
    });

    out += slide(id+'-feedback',r,'Round '+r+' · Feedback',
      strip(rev,'Reviewer','give feedback',p+'t2')+
      '<h2 tabindex="-1">Give three pieces of feedback</h2>'+
      '<div class="fb3">'+FEEDBACK.map(function(f){
        return '<div class="fcard t-'+f.t+'"><div class="fh"><span class="ri">'+ic(f.i)+'</span><h3>'+f.h+'</h3></div><p class="eg">'+f.eg+'</p><label class="f"><span class="lb">'+f.label+'</span><textarea rows="3" data-k="'+p+f.k+'"></textarea></label></div>';
      }).join('')+'</div>');

    out += slide(id+'-decide',r,'Round '+r+' · Decide',
      strip(own,'Owner','respond and decide',p+'t3')+
      '<h2 tabindex="-1" id="'+p+'dh">What will you do with the suggested change?</h2>'+
      '<p class="sub">You decide. Make any change yourself, and keep your old version.</p>'+
      '<blockquote class="heard" data-heard="'+p+'chg" hidden><span>Your partner suggested</span><p></p></blockquote>'+
      '<div class="marks tall" role="radiogroup" aria-labelledby="'+p+'dh">'+DECIDE.map(function(d){
        return '<label class="pick t-'+d.t+'"><input type="radio" name="'+p+'dec" value="'+d.v+'" data-k="'+p+'dec"><span class="ri">'+ic(d.i)+'</span><b>'+d.label+'</b><span class="eg">'+d.eg+'</span></label>';
      }).join('')+'</div>'+
      '<label class="f"><span class="lb">My reason</span><input type="text" data-k="'+p+'why"></label>');

    out += slide(id+'-change',r,'Round '+r+' · Before and after',
      strip(own,'Owner','respond and decide',p+'t3')+
      '<h2 tabindex="-1">Show your change: before and after</h2>'+
      '<div class="ba">'+
        '<label class="fcard t-red"><span class="fh"><b>Before</b></span><span class="lb">What it said</span><textarea rows="5" data-k="'+p+'before"></textarea></label>'+
        '<span class="ri t-amber" aria-hidden="true">'+ic('arrow')+'</span>'+
        '<label class="fcard t-green"><span class="fh"><b>After</b></span><span class="lb">What it says now, or “no change”</span><textarea rows="5" data-k="'+p+'after"></textarea></label>'+
      '</div>');
    return out;
  }
  $('#close').insertAdjacentHTML('beforebegin', roundHTML(1)+roundHTML(2));

  /* ---------- Fields ---------- */
  var savedEl = $('#saved'), st;
  function save(){
    clearTimeout(st);
    try{
      localStorage.setItem(KEY, JSON.stringify(data)); savedEl.textContent='Saved on this device';
      st=setTimeout(function(){ savedEl.textContent=''; },2000);
    }catch(e){ savedEl.textContent='Could not save on this device. Download your record before closing.'; }
    refresh();
  }
  $$('[data-k]').forEach(function(el){
    var k=el.dataset.k, v=data[k];
    if(el.type==='checkbox') el.checked=!!v;
    else if(el.type==='radio') el.checked=(v===el.value);
    else if(v!=null) el.value=v;
    el.addEventListener(el.type==='checkbox'||el.type==='radio'?'change':'input', function(){
      if(el.type==='checkbox') data[k]=el.checked;
      else if(el.type==='radio'){ if(el.checked) data[k]=el.value; }
      else data[k]=el.value;
      save();
    });
  });

  /* ---------- Timers: one per phase, shown on every slide of that phase ---------- */
  var SECS = {t1:180, t2:60, t3:120}, clocks = {};
  function draw(id){
    var c=clocks[id];
    c.views.forEach(function(v){
      $('output',v).textContent=fmt(c.left);
      $('button',v).textContent=c.timer?'Pause':(c.left<=0?'Restart':'Start');
      v.style.setProperty('--p', c.left/c.total*100);
      v.classList.toggle('up', c.left<=0);
      v.classList.toggle('on', !!c.timer);
    });
  }
  function pause(id){ clearInterval(clocks[id].timer); clocks[id].timer=null; draw(id); }
  function toggle(id){
    var c=clocks[id];
    if(c.timer){ pause(id); return; }
    Object.keys(clocks).forEach(function(o){ if(clocks[o].timer) pause(o); });
    if(c.left<=0) c.left=c.total;
    var end=Date.now()+c.left*1000;
    c.timer=setInterval(function(){
      c.left=Math.max(0,Math.ceil((end-Date.now())/1000));
      if(c.left<=0) pause(id); else draw(id);
    },250);
    draw(id);
  }
  $$('[data-clock]').forEach(function(v){
    var id=v.dataset.clock, s=SECS[id.slice(-2)];
    (clocks[id]=clocks[id]||{total:s,left:s,timer:null,views:[]}).views.push(v);
    $('button',v).addEventListener('click', function(){ toggle(id); });
  });
  Object.keys(clocks).forEach(draw);

  /* ---------- Slides ---------- */
  var slides=$$('.slide'), cur=0, last=slides.length-1;
  var STAGES=[{n:'Pair up',id:'plan'},{n:'Round 1',id:'round1'},{n:'Round 2',id:'round2'},{n:'Close',id:'close'}];
  $('#stages').innerHTML=STAGES.map(function(s,i){ return '<a href="#/'+s.id+'"><i>'+(i+1)+'</i><span>'+s.n+'</span></a>'; }).join('');
  var NEXT={safety:'Start Round 1', round1:'Start checking', round2:'Start checking', 'round1-change':'Go to Round 2', 'round2-change':'Close and save'};

  function show(i,focus){
    cur=Math.max(0,Math.min(last,i));
    var s=slides[cur];
    slides.forEach(function(x,j){ x.hidden=j!==cur; });
    document.body.classList.toggle('is-cover',cur===0);
    $('#bar').style.width=(cur/last*100)+'%';
    $('#pos').textContent=(s.dataset.label?s.dataset.label+' · ':'')+cur+' of '+last;
    $('#nextLbl').textContent=NEXT[s.id]||'Next';
    $('#nextBtn').style.visibility=cur===last?'hidden':'';
    $$('#stages a').forEach(function(a,j){
      a.classList.toggle('past', j<+s.dataset.stage);
      if(j===+s.dataset.stage) a.setAttribute('aria-current','step'); else a.removeAttribute('aria-current');
    });
    window.scrollTo(0,0);
    if(focus) $('h1,h2',s).focus({preventScroll:true});
  }
  function fromHash(focus){
    var id=location.hash.replace(/^#\/?/,''), i=slides.findIndex(function(s){ return s.id===id; });
    show(i<0?0:i,focus);
  }
  function go(i){ if(i>=0&&i<=last) location.hash='/'+slides[i].id; }
  window.addEventListener('hashchange', function(){ fromHash(true); });
  $('#startBtn').addEventListener('click', function(){ go(1); });
  $('#backBtn').addEventListener('click', function(){ go(cur-1); });
  $('#nextBtn').addEventListener('click', function(){ go(cur+1); });
  document.addEventListener('keydown', function(e){
    if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,textarea,dialog')) return;
    if(e.key==='ArrowRight') go(cur+1);
    if(e.key==='ArrowLeft') go(cur-1);
  });

  var fac=$('#fac');
  $('[data-fac]').addEventListener('click', function(){ fac.showModal(); });
  $('#facClose').addEventListener('click', function(){ fac.close(); });
  fac.addEventListener('click', function(e){ if(e.target===fac) fac.close(); });

  /* ---------- Live labels, safety tally, evidence ---------- */
  function refresh(){
    $$('[data-who]').forEach(function(b){ b.textContent = who(b.dataset.who); });
    $('#closeA').textContent = who('A')+': my one change, before and after';
    $('#closeB').textContent = who('B')+': my one change, before and after';
    $$('[data-mark]').forEach(function(a){ a.classList.toggle('done', !!data[a.dataset.mark]); });
    $$('[data-heard]').forEach(function(q){
      var t=(data[q.dataset.heard]||'').trim(); q.hidden=!t; $('p',q).textContent=t;
    });

    var n = ['safe1','safe2','safe3','safe4'].filter(function(k){return data[k];}).length;
    var tl = $('#safeTally');
    tl.textContent = n===4 ? 'All 4 ticked. You can swap now.' : n+' of 4 ticked. Swap only when all 4 are ticked.';
    tl.className = 'tally'+(n===4?' ok':'');
    evidence();
  }

  function firstGap(r,list){ // the slide that still needs an answer
    for(var i=0;i<list.length;i++) if(!data['r'+r+'_'+list[i][0]]) return 'round'+r+'-'+list[i][1];
    return '';
  }
  function reviewGap(r){ return firstGap(r,[['c0','check1'],['c1','check2'],['c2','check3'],['c3','check4'],['str','feedback'],['risk','feedback'],['chg','feedback']]); }
  function answerGap(r){ return firstGap(r,[['dec','decide'],['why','decide'],['before','change'],['after','change']]); }
  var EV = [
    { t:function(){return 'Safety check done and item chosen';}, at:'safety', gap:function(){ return !data.item ? 'pair' : (data.safe1&&data.safe2&&data.safe3&&data.safe4 ? '' : 'safety'); } },
    { t:function(){return who('B')+' reviewed '+who('A')+'’s work';}, at:'round1-check1', gap:function(){ return reviewGap(1); } },
    { t:function(){return who('A')+' responded, with before and after';}, at:'round1-decide', gap:function(){ return answerGap(1); } },
    { t:function(){return who('A')+' reviewed '+who('B')+'’s work';}, at:'round2-check1', gap:function(){ return reviewGap(2); } },
    { t:function(){return who('B')+' responded, with before and after';}, at:'round2-decide', gap:function(){ return answerGap(2); } },
    { t:function(){return 'Both partners wrote their one change';}, at:'close', gap:function(){ return data.closeA && data.closeB ? '' : 'close'; } }
  ];
  function evidence(){
    var ul=$('#evList'), n=0; ul.innerHTML='';
    EV.forEach(function(e){
      var gap=e.gap(), ok=!gap; if(ok) n++;
      var li=document.createElement('li');
      li.innerHTML='<a href="#/'+(gap||e.at)+'" class="'+(ok?'done':'')+'"><span class="box">'+(ok?ic('check'):'')+'</span><span class="tx"></span><b>'+(ok?'Done':'To do')+'</b></a>';
      $('.tx',li).textContent=e.t(); ul.appendChild(li);
    });
    $('#evNum').textContent=n;
    $('#evRing').style.setProperty('--p', n/EV.length*100);
    $('#evRing').classList.toggle('full', n===EV.length);
    var tl=$('#evTally');
    tl.textContent = n===EV.length ? 'All done. Download the pair record. Each partner submits it with their before and after versions.' : 'Tap any “To do” line to go to what is missing.';
    tl.className = 'tally'+(n===EV.length?' ok':'');
  }

  /* ---------- Download ---------- */
  $('#dlBtn').addEventListener('click', function(){
    var L=[], d=data;
    function line(a,b){ L.push(a+': '+((b||'').toString().trim()||'-')); }
    L.push('PEER EXCHANGE: PRIVACY, DISCLOSURE AND ETHICS | AAI-E-MC3-S03-COMM01');
    line('Partner A', d.nameA); line('Partner B', d.nameB); line('Item swapped', d.item);
    line('Safety check', (['safe1','safe2','safe3','safe4'].filter(function(k){return d[k];}).length)+' of 4 ticked');
    line('Saved', new Date().toLocaleString()); L.push('');
    [1,2].forEach(function(r){
      var p='r'+r+'_', owner=r===1?'A':'B', rev=r===1?'B':'A';
      L.push('ROUND '+r+': '+who(rev)+' reviews '+who(owner));
      CHECKS.forEach(function(c,i){ L.push('  '+(i+1)+'. '+c.q+' '+(d[p+'c'+i]||'-')+' | Saw: '+((d[p+'e'+i]||'').trim()||'-')); });
      line('  Strength', d[p+'str']); line('  Risk', d[p+'risk']); line('  Change to try', d[p+'chg']);
      line('  Owner decision', d[p+'dec']); line('  Reason', d[p+'why']);
      line('  Before', d[p+'before']); line('  After', d[p+'after']); L.push('');
    });
    L.push('CLOSE'); line(who('A')+' change', d.closeA); line(who('B')+' change', d.closeB);
    var blob=new Blob([L.join('\n')],{type:'text/plain'}), a=document.createElement('a');
    a.href=URL.createObjectURL(blob); a.download='peer-exchange-record.txt';
    document.body.appendChild(a); a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },500);
  });
  $('#printBtn').addEventListener('click', function(){ window.print(); });
  $('#clearBtn').addEventListener('click', function(){
    if(!confirm('Clear everything on this page for both partners?')) return;
    try{ localStorage.removeItem(KEY); }catch(e){}
    history.replaceState(null,'',location.pathname+location.search);
    location.reload();
  });

  refresh();
  fromHash(false);
})();
