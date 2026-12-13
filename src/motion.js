// Presentation only. Network icons do not read simulated fault state.
const motion=(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const enabled=()=>!freezeArt&&!reduced.matches;
  const svg=(content,box='0 0 64 48',cls='nodeArt')=>'<svg class="'+cls+'" viewBox="'+box+'" aria-hidden="true">'+content+'</svg>';
  const plate='<path d="M4 35 33 23 61 34 31 47Z" fill="#12112d" opacity=".65"/>';
  const defs='<defs>'+
    Object.entries({metal:['#eef6ff','#a2b3ec'],rim:['#93a9d8','#515385'],body:['#656f9e','#242845'],display:['#48edd1','#4566cc'],tower:['#6661ab','#303451']}).map(([id,[a,b]])=>
      '<linearGradient id="nw-'+id+'" x2=".3" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>').join('')+
    '</defs>';
  function chassis(y,kind){
    const sw=kind==='switch',strip=sw?'#53e4e6':'#b0a7fe';
    return '<g transform="translate(0 '+y+')">'+
      '<path d="M4 7 22 0 60 5 42 13Z" fill="url(#nw-metal)"/>'+
      '<path d="M42 13 60 5v8l-18 8Z" fill="url(#nw-rim)"/>'+
      '<path d="M4 7 42 13v8L4 15Z" fill="url(#nw-body)" stroke="#97abe6" stroke-width=".6"/>'+
      '<g transform="matrix(1 .16 0 1 6 9)">'+
      (sw?Array.from({length:6},(_,i)=>'<path d="M'+i*5+' 0h4v4h-4z" fill="#171c3a" stroke="#a9c5df" stroke-width=".5"/><path d="M'+(i*5+1)+' 0h2" stroke="#6ef4df"/>').join(''):
      '<rect width="17" height="4" fill="#171b39" rx="1"/><path d="M2 2h11" stroke="'+strip+'"/><path d="M21 1v2m3-2v2m3-2v2" stroke="#9fabd7"/>')+
      '<circle class="netLight" cx="32" cy="2" r="1.5" fill="#71ffe0"/></g><path d="M48 13l8-3m-8 5 8-3" stroke="#464d81"/></g>'
  }
  const rack=chassis(21)+chassis(12)+chassis(3);
  const hub=chassis(18,'switch')+'<path d="m22 24 11-2 8 4m-7-4-1-2m0 2-5 2" fill="none" stroke="#41598a" stroke-width="1.6"/>';
  const artwork={
    pc:'<path d="M39 9 50 5l11 3v26l-11 5-11-3Z" fill="url(#nw-rim)"/><path d="M39 9 50 5l11 3-11 4Z" fill="#cfe2ff"/><path d="m39 9 11 3v27l-11-3Z" fill="#353856"/><path d="m41 14 7 2m-7 3 7 2" stroke="#9299c7"/><circle class="netLight" cx="46" cy="28" r="1.5" fill="#5cfed8"/>'+
      '<path d="m14 38 9-4 14 4-8 5Z" fill="#cbd3fd"/><path d="M21 30v8l7 1v-8Z" fill="url(#nw-rim)"/><g transform="matrix(1 .18 0 1 4 5)"><rect x="2" y="-2" width="37" height="27" rx="3" fill="#d2ebff"/><rect width="38" height="27" rx="3" fill="#7887b3"/><rect x="1" y="1" width="36" height="25" rx="2" fill="#282d49"/><rect x="3" y="3" width="32" height="19" rx="1" fill="url(#nw-display)"/><path d="M3 19Q20 5 35 12V3H3Z" fill="#cafffe" opacity=".25"/><path d="M7 8h9M7 11h5" stroke="#c6fffa" stroke-width="1.2"/><circle cx="32" cy="24" r=".9" fill="#76e3d6"/></g>',
    hub,
    core:chassis(22,'switch')+chassis(12,'switch')+'<path d="M19 11 34 5l13 3-13 6Z" fill="#6465ac"/><path d="m24 10 17-1m-13-2 10 5" stroke="#abffff" stroke-width="1.5"/>',
    printer:'<path d="m6 22 19-9 33 6v14l-18 9-34-6Z" fill="url(#nw-rim)"/><path d="m6 22 19-9 33 6-18 9Z" fill="url(#nw-metal)"/><path d="M6 22 40 28v14L6 36Z" fill="url(#nw-body)"/><path d="m16 20 24 4 9-4-25-5Z" fill="#33355a"/><path d="m18 18-3-15 24 4 3 15Z" fill="#eaf8ff"/><path d="m21 9 14 2m-14 2 10 1.5" stroke="#a2afd1"/><path d="m10 30 23 4v5l-23-4Z" fill="#121d35"/><path d="m12 33 19 3-8 7-20-4Z" fill="#d3e2fe"/><circle class="netLight" cx="35" cy="31" r="1.6" fill="#71ffce"/>',
    radio:hub+'<path d="M9 25 6 8m49 14 3-15" stroke="#d6e8ff" stroke-width="3"/><path d="M18 10q14-13 28 0M23 15q9-9 18 0m-13 4q4-4 8 0" fill="none" stroke="#7cf6ef" stroke-width="3" stroke-linecap="round"/>',
    rack
  };
  function install(){
    if(document.getElementById('nw-symbols'))return;
    const bank=document.createElement('div');bank.id='nw-symbols';bank.setAttribute('aria-hidden','true');
    bank.innerHTML=svg(defs+'<defs>'+Object.entries(artwork).map(([id,body])=>'<g id="nw-'+id+'">'+plate+body+'</g>').join('')+'</defs>');
    document.body.append(bank)
  }
  function model(k){
    const name=k.startsWith('p')?'pc':k.startsWith('d')?'hub':({s0:'core',s4:'printer',s5:'radio'})[k]||'rack';
    return svg('<use href="#nw-'+name+'"/>')
  }

  // Follow the measured layout, including wrapped rows and the selected department.
  let observer;
  function wireGrid(box){
    const base=box.getBoundingClientRect();
    const pos=e=>{const r=e.getBoundingClientRect();return {x:r.x-base.x+r.width/2,y:r.y-base.y,b:r.bottom-base.y}};
    const core=pos(box.querySelector('.rootbtn'));
    let lines='',trunk=0;
    for(const row of box.querySelectorAll('.busrow,.siteRow,.pcrow')){
      const pcs=row.matches('.pcrow'),servers=row.matches('.servers');
      const nodes=Array.from(row.children,pos);
      const isSwitch=row.matches('.switches');
      if(!nodes.length)continue;
      const color=pcs?'#59dbc4':isSwitch?'#9b95ff':'#76b8ff';
      const branches=new Map();
      for(const pt of nodes){
        if(!branches.has(pt.y))branches.set(pt.y,[]);
        branches.get(pt.y).push(pt)
      }
      let d='',joints='',pulse='';
      for(const [top,points] of branches){
        const y=top-8,mid=points[0].x,right=points.at(-1).x;
        if(!trunk)trunk=y;
        const x=servers&&trunk===y?core.x:12;
        d+='M'+Math.min(x,mid)+' '+y+'H'+Math.max(x,right);
        if(pcs){
          const from=box.querySelector('.switches .unit[data-do="node:d'+branch+'"]');
          if(from){const start=pos(from);d+='M'+start.x+' '+start.b+'V'+(start.b+5)+'H12V'+y}
        }else d+=servers&&trunk===y?'M'+core.x+' '+core.b+'V'+trunk:'M'+nodes[0].x+' '+trunk+'H12V'+y;
        for(const pt of points){
          d+='M'+pt.x+' '+y+'V'+pt.y;
          joints+='<circle cx="'+pt.x+'" cy="'+y+'" r="2" fill="'+color+'"/>'
        }
        pulse+='M'+mid+' '+y+'H'+right
      }
      lines+='<path d="'+d+'" stroke="'+color+'" opacity=".65" stroke-width="1.4" fill="none"/>'+joints+'<path class="netBeam" d="'+pulse+'" stroke="#f3ffff" stroke-width="2" stroke-linecap="round" stroke-dasharray="9 260"/>'
    }
    const layer=box.querySelector('.netTraces');
    layer.innerHTML=svg(lines,'0 0 '+base.width+' '+base.height,'netWires')
  }

  // Results are snapshots, so newly generated faults cannot alter an old trace.
  function strip(s){
    if(!s?.chain||s.src!==src||s.dst!==dst)return '';
    const stations=s.chain.map((k,i)=>{
      const name=k?stationName(k):s.oldAddress;
      return '<div class="hop '+(s.flags?.[i]||'')+'" style="--step:'+i+'">'+model(k||'s3')+
        '<b>'+name+'</b>'+(s.flags?'<span>'+({ok:'✓',loss:'≈',fail:'×'})[s.flags[i]]+'</span>':'')+'</div>'
    });
    const flights=s.chain.length===1?'':s.acks?s.acks.map((ok,i)=>'<i class="'+(ok?'echoed':'timeout')+'" style="--step:'+i+'"></i>').join(''):'<i class="hopDot"></i>';
    const score=s.acks?'<div class="ackStrip">'+s.acks.map(ok=>'<b class="'+(ok?'echoed':'timeout')+'">'+(ok?'✓':'×')+'</b>').join('')+'</div>':'';
    return '<div class="probeStrip" aria-hidden="true">'+(flights?'<div class="netRail">'+flights+'</div>':'')+stations.join('')+score+'</div>'
  }
  function cable(connect,device='lan'){
    const usb=device!=='lan';
    return svg('<rect x="0" y="0" width="344" height="72" rx="11" fill="#26294a"/>'+
      '<path d="M253 9h91v54h-91l-9-8V17Z" fill="url(#nw-rim)"/><path d="M254 16h90v40h-90Z" fill="#171932"/>'+
      '<path d="M245 22v28h11V22Z" fill="#0d1434"/><path d="M267 24h48m-48 5h48m-48 5h48" stroke="#efbb69" stroke-width="2"/><circle cx="330" cy="36" r="4" fill="#85f8d8"/>'+
      '<g class="jack '+(connect?'join':'leave')+'">'+(device==='usb'?'<rect x="113" y="18" width="85" height="36" rx="8" fill="url(#nw-display)"/><rect x="122" y="26" width="11" height="20" rx="5" fill="#24274c"/><path d="M149 36h36m-21 0 7 6h7m-12-6-4-7h-5m25 3 6 4-6 4" fill="none" stroke="#d6ffff" stroke-width="2"/><circle cx="149" cy="36" r="3" fill="#d6ffff"/>':'<path d="M-65 35H182" stroke="#5784e7" stroke-width="15"/><path d="M-65 32H182" stroke="#96d0ff" stroke-width="4"/><path d="M163 21h37v30h-37l-10-10V30Z" fill="url(#nw-display)"/><path d="M166 24v24m7-24v24m7-24v24" stroke="#285bb0" stroke-width="2"/>')+(usb?'<path d="M195 25h42v22h-42Z" fill="url(#nw-metal)"/><path d="M212 29h9v5h-9Zm0 10h9v5h-9Z" fill="#293967"/><path d="M195 25v22" stroke="#4472ba" stroke-width="3"/>':'<path d="M194 23h44v26h-44Z" fill="#def5ff"/><path d="M194 23h34l-13-8-20-3" fill="none" stroke="#91bcec" stroke-width="4"/><path d="M219 27h17m-17 6h17m-17 6h17m-17 6h17" stroke="#d99748" stroke-width="3"/><path d="M194 23v25h15V24Z" fill="#93bade"/>')+'</g>',
      '0 0 344 72','cableDemo')
  }

  let previous,graph;
  function reward(promotion){
    // A personal result appears in its own dialog. Team awards stay unobtrusive.
    const lvl=state.career.level;
    queueMicrotask(()=>{
      if(!enabled()||state.career.level!==lvl)return;
      const title=ic('career',21)+'<strong>'+rank(lvl)+' · '+lvl+'</strong>';
      const text=title+'<span><small>Оклад</small> '+money(basePay(lvl))+'</span>';
      const result=dlg.open&&dlg.querySelector('.result.win');
      if(!promotion){
        $('nav [data-do="tab:career"] em')?.classList.add('gainXP');return
      }
      const node=document.createElement('div');
      node.className='careerBurst'+(promotion?' promotion':'');
      node.innerHTML=localHTML(text);
      if(result&&!dlg.querySelector('.payslip,.careerBurst')){
        result.before(node)
      }else if(promotion&&!dlg.open){
        document.querySelector('.floatingRank')?.remove();
        node.classList.add('floatingRank');document.body.appendChild(node);
        setTimeout(()=>node.remove(),3000)
      }
    })
  }
  function refresh(){
    install();
    const active=enabled();
    document.body.classList.toggle('hasMotion',active);
    observer?.disconnect();
    const box=$('.topology');
    if(box){
      if(!observer)observer=new ResizeObserver(entries=>{
        for(const entry of entries)if(entry.target.isConnected&&entry.contentRect.width>0)wireGrid(entry.target)
      });
      observer.observe(box)
    }
    const career=state.career;
    const here={game:state,tab,sel:state.sel,num:state.num,node:site()+':'+focus,
      day:state.day,level:career.level,daily:career.daily,probe:results[0]};
    const prev=previous;
    previous=here;
    const chart=$('.dcScope svg[role="img"]');
    const label=chart?.closest('.dcScope').querySelector('h2')?.textContent;
    const changed=!!chart&&label!==graph;
    graph=label;
    if(!active||!prev||prev.game!==state)return;
    // Avoid creating a compositor layer on the scrolling workspace while changing tabs.
    if(prev.tab!==tab){
      $('nav .chosen .icon')?.animate([{transform:'scale(.82)'},{transform:'scale(1.14)'},{transform:'none'}],{duration:245,easing:'ease-out'});
      $('#workspace h2')?.animate([{opacity:.4,transform:'translateX(5px)'},{opacity:1,transform:'none'}],{duration:200,easing:'ease-out'})
    }
    if(tab==='tickets'){
      if(prev.sel!==here.sel)$('article')?.classList.add('readTicket');
      if(here.num>prev.num)for(const row of document.querySelectorAll('.ticket[data-do]')){
        if(+row.dataset.do.slice(4)>prev.num)row.classList.add('newRequest')
      }
    }
    if(here.num>prev.num)$('nav [data-do="tab:tickets"] em')?.classList.add('newRequest');
    if(box&&(prev.node!==here.node||prev.tab!==tab)){
      $('#inspect')?.classList.add('inspectIn');
      $('.unit.picked')?.classList.add('nodeFocus')
    }
    if(tab==='diag'&&prev.probe!==here.probe){
      $('.probeStrip')?.classList.add('transmitting');
      $('#resultset .run')?.classList.add('readTicket')
    }
    if(tab==='career'&&(prev.tab!==tab||prev.daily!==career.daily))$('.careerTop')?.classList.add('careerIn');
    if(changed)chart.classList.add('plotIn');
    if(here.day===prev.day&&(here.level>prev.level||here.daily>prev.daily))reward(here.level>prev.level)
  }
  function settings(){
    document.body.classList.toggle('hasMotion',enabled())
  }
  reduced.addEventListener('change',settings);
  return {model,strip,cable,refresh,settings}
})();