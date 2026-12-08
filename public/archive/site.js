(function prototypeApp(DATA) {
  'use strict';
  const root = document.getElementById('app');
  const $ = s => root.querySelector(s);
  const $$ = s => Array.from(root.querySelectorAll(s));
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
  const pad = n => String(n).padStart(2,'0');
  const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const publicAssets = DATA.publicAssets.map(([key,id,cat,name,mood])=>({key,id,cat,name,mood,library:'public'}));
  const privateAssets = [];
  const all = [...publicAssets,...privateAssets];
  const get = k => all.find(p=>p.key===k);
  const group = c => publicAssets.filter(p=>p.cat===c);
  const categories = {
    identity:{...DATA.design.collections.identity,x:-1050,y:-100,purpose:'Marca personal'},
    eternity:{...DATA.design.collections.eternity,x:1050,y:-100,purpose:'Matrimonio'},
    after:{...DATA.design.collections.after,x:0,y:930,purpose:'Evento privado'}
  };
  const keys = Object.keys(categories);
  const publicFiles = new Map(), privateFiles = new Map(), diagnostics = new Map();
  const mood = new Set(), favorites = new Set(), requests=[], drafts=[];
  const localMap = p => p.library==='public'?publicFiles:privateFiles;
  let covers={identity:'p1',eternity:'p5',after:'p9'};
  let tagline=DATA.design.brand.taglineES;
  let page='home', cat='all', mode='world', camera={x:0,y:0,z:1};
  let story='p1', cinemaKeys=publicAssets.map(p=>p.key), cinemaIndex=0;
  let onlyMood=false, onlyFav=false, delivery=false, admin='overview', library='public';
  let latestId=null, quality='original', downloadMessage='', assetMessage='', diagMessage='';
  let step=0, bookingId=null, booking=null;
  const bookingDrafts=new Map();
  let nav=[], navIndex=0, browserHistory=false;
  const historyToken='cf-'+Math.random().toString(36).slice(2);
  let transitionGhost=null, inertia=0, lightList=[],lightIndex=0,lightFocus=null;
  const money = n => Number(n).toLocaleString('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0});
  const remote = (p,w=900) => 'https://images.unsplash.com/photo-'+p.id+'?fit=crop&fm=jpg&w='+w+'&q=85';
  const src = (p,w) => p.override?'/api/portfolio?id='+p.key+'&v='+p.override:remote(p,w);
  const placeholder='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800"><rect width="600" height="800" fill="#626459"/><rect x="30" y="30" width="540" height="740" fill="none" stroke="#ddd8cc"/><text x="300" y="400" text-anchor="middle" font-family="Georgia" font-style="italic" font-size="110" fill="#eeeae1">cf.</text><text x="300" y="475" text-anchor="middle" font-family="Arial" font-size="18" fill="#eeeae1">OBRA NO DISPONIBLE</text></svg>');
  const pic=(p,w=900,cls='')=>`<div class="pic ${esc(cls)}"><img data-img="${p.key}" data-width="${w}" alt="${esc(p.name)} — referencia visual" loading="${page==='home'?'eager':'lazy'}" draggable="false" decoding="async"></div>`;
  function hydrate(container=root){
    container.querySelectorAll('img[data-img]').forEach(im=>{
      const p=get(im.dataset.img);
      if(!p)return;
      const url=src(p,Number(im.dataset.width)||900);
      if(im.dataset.src===url)return;
      im.dataset.src=url;
      im.onerror=()=>{im.onerror=null;im.alt=p.name+' — imagen no disponible';im.src=placeholder};
      im.src=url;
    });
  }
  const button=(action,value,label,cls='link',attrs='')=>`<button type="button" class="${cls}" data-a="${action}" data-v="${esc(value)}" ${attrs}>${esc(label)}</button>`;
  const selected=(yes)=>`aria-pressed="${Boolean(yes)}"`;
  const title=(s)=>`<h2 class="display">${esc(s)}</h2>`;
  const micro=(s)=>`<p class="micro">${esc(s)}</p>`;
  const note=(s)=>`<p class="note">${esc(s)}</p>`;
  const copy=(s)=>`<p class="copy">${esc(s)}</p>`;
  const row=(k,v)=>`<div class="summary"><span>${esc(k)}</span><span>${esc(v)}</span></div>`;
  const heading=(t,s)=>micro(s)+title(t);
  const backButton=()=>button('back','','← Volver');
  function header(){
    return `<header><button class="brand" data-a="page" data-v="home"><span class="logo">cf.</span><span class="micro">Camilo Fuenzalida<br>Independent photographer</span></button><nav aria-label="Navegación principal">${button('page','archive','Obras')}${button('page','mood','Inspiración '+mood.size)}${'<a class="link" href="/cuenta">Clientes</a>'}${button('book','','Reservar ↗','solid')}</nav></header>`;
  }
  function footer(){
    return `<footer><span>CF. / THE LIVING ARCHIVE</span><a href="${esc(DATA.project.instagramUrl)}" target="_blank" rel="noopener noreferrer">Instagram ↗</a>${button('page','artist','El artista')}<a href="/studio">The Studio ↗</a></footer><aside class="demoline" aria-label="Aviso">Signature Edition · Fotografías de referencia ilustrativas.</aside>`;
  }
  function card(p,action='story',value=p.key,cls=''){
    return `<button class="work ${cls}" data-a="${action}" data-v="${value}">${pic(p,900)}${micro(categories[p.cat]?.label||'Colección demo')}<h${action==='category'?2:3}>${esc(action==='category'?categories[p.cat].title:p.name)}</h${action==='category'?2:3}></button>`;
  }
  function home(){
    return `<section class="cover"><div class="row">${micro('An independent visual universe')}${micro('The Living Archive / Signature Edition')}</div><h1>Camilo <i>Fuenzalida.</i></h1><p class="copy"><i>${esc(tagline)}</i></p><div class="covergrid">${card(get(covers.identity),'category','identity','hero')}${card(get(covers.eternity),'category','eternity','second')}<div class="third">${card(get(covers.after),'category','after')}<p class="poem">Beyond the<br>ordinary.</p>${note('Fotografía de autor. Estudio, historias y encuentros.')}</div></div></section><div class="line">${button('page','archive','Explorar el universo ↗')}${button('cinema','all','◉ Contemplar')}${button('page','artist','Detrás de la mirada ↗')}</div>`;
  }
  function worldText(t,s,x,y){
    return `<div class="worldtitle" style="left:${x}px;top:${y}px"><h2>${esc(t)}</h2>${micro(s)}</div>`;
  }
  function floating(p,x,y,w,h,r,gate){
    return `<button class="float" data-a="${gate?'category':'story'}" data-v="${gate?p.cat:p.key}" data-x="${x}" data-y="${y}" style="left:${x}px;top:${y}px;width:${w}px;--h:${h}px;--r:${r}deg">${pic(p,700)}<h3>${esc(gate?categories[p.cat].title:p.name)}</h3>${micro(gate?categories[p.cat].label:'FIG. '+pad(publicAssets.indexOf(p)+1))}</button>`;
  }
  function worldContent(){
    let html=worldText('Beyond the frame.','CF. / The Living Archive',0,-73);
    keys.forEach((c,i)=>{
      const d=categories[c],g=[[-280,20,175,220,-6],[280,25,160,210,6],[0,205,205,120,-3]][i];
      html+=floating(get(covers[c]),...g,true)+worldText(d.title,d.label,d.x,d.y-210);
      const pos=[[-280,30,155,205,-5],[-65,60,230,305,0],[185,-20,180,225,5],[245,200,185,105,-3]];
      group(c).forEach((p,j)=>{const [x,y,w,h,r]=pos[j];html+=floating(p,d.x+x,d.y+y,w,h,r,false)});
    });
    return html;
  }
  function archive(){
    const list=cat==='all'?publicAssets:group(cat);
    return `<div class="line">${backButton()}<nav class="tabs" aria-label="Colecciones">${['all',...keys].map(c=>button('category',c,c==='all'?'Universo':categories[c].label,cat===c?'active':'',selected(cat===c))).join('')}</nav>${micro(cat==='all'?'The Living Archive':categories[cat].mood)}</div>
    <div id="stage" class="stage" tabindex="0" aria-label="Archivo espacial. Usa las flechas y los botones de zoom." ${mode==='index'?'hidden':''}><div id="world" class="world">${worldContent()}</div><span class="micro hint">Arrastra · descubre · contempla</span><button class="minimap" data-a="category" data-v="all" aria-label="Centrar universo"><svg viewBox="0 0 100 65"><path d="M50 24 L17 19 M50 24 L83 19 M50 24 L50 54" stroke="currentColor" stroke-opacity=".3" stroke-dasharray="2 3" fill="none"/><rect x="8" y="9" width="16" height="20" fill="#828477"/><rect x="75" y="9" width="17" height="20" fill="#b9a88f"/><rect x="39" y="46" width="23" height="13" fill="#51564a"/><rect id="marker" x="42" y="17" width="16" height="14" fill="none" stroke="currentColor"/></svg></button><div class="controls">${button('zoom','.8','−','', 'aria-label="Alejar"')}${button('zoom','1.25','+','', 'aria-label="Acercar"')}${button('category','all','⌂','','aria-label="Centrar"')}</div></div>
    <div class="index" ${mode==='world'?'hidden':''}>${mode==='index'?list.map(p=>card(p)).join(''):''}</div><div class="line">${micro(pad(list.length)+' obras')}${button('mode','world','Universo',mode==='world'?'solid':'soft',selected(mode==='world'))}${button('mode','index','Índice',mode==='index'?'solid':'soft',selected(mode==='index'))}${button('cinema',cat,'Contemplar ↗')}</div>`;
  }
  function storyPhoto(p,main=false){
    return `<figure class="storyphoto" ${main?'id="storyMain"':''}>${pic(p,1450)}<div class="photoactions">${button('moodToggle',p.key,mood.has(p.key)?'✓ Guardada':'+ Inspiración','',selected(mood.has(p.key)))}${button('light',p.key,'Ampliar ↗','')}</div></figure>`;
  }
  function storyPage(){
    const p=get(story),d=categories[p.cat],list=[p,...group(p.cat).filter(q=>q.key!==p.key)];
    return `<div class="story"><div class="row">${backButton()}${micro(d.label+' / Editorial story')}</div><div class="storyhero"><div>${micro('A visual chapter')}${title(d.title)}<p class="poem">${esc(d.phrase)}</p>${copy(p.name)}${note('Serie ilustrativa. Narrativa real pendiente de curaduría.')}</div>${storyPhoto(p,true)}</div>${list.slice(1).map((q,i)=>((p.cat==='after'&&i===0)||(p.cat==='eternity'&&i===2))?`<div class="fullspread">${storyPhoto(q)}${note(q.name)}</div>`:`<div class="spread ${i%2?'alt':''}">${storyPhoto(q)}<div>${micro('FIG. '+pad(i+2))}<h3>${esc(q.name)}</h3>${copy(d.phrase)}</div></div>`).join('')}<div class="line">${button('story',covers[keys[(keys.indexOf(p.cat)+1)%3]],'Siguiente universo →','soft')}${button('book',d.purpose,'Crear mi propia historia ↗','solid')}</div></div>`;
  }
  function cinemaPage(){
    const p=get(cinemaKeys[cinemaIndex]);
    return `<div class="cinema">${pic(p,1900)}<div class="cinemaoverlay"><div class="row"><span>PRIVATE MUSEUM / CF.</span>${button('back','','Cerrar ×','')}</div><div class="row"><div><span>${pad(cinemaIndex+1)} / ${pad(cinemaKeys.length)}</span><h2>${esc(p.name)}</h2>${button('moodToggle',p.key,mood.has(p.key)?'✓ Guardada':'+ Inspiración','',selected(mood.has(p.key)))}</div><div class="row">${button('cinemaStep','-1','←','','aria-label="Anterior"')}${button('cinemaStep','1','→','','aria-label="Siguiente"')}</div></div></div></div>`;
  }
  function moodPage(){
    const list=publicAssets.filter(p=>!onlyMood||mood.has(p.key));
    return `<div class="room"><div class="row">${micro('The Inspiration Room')}${backButton()}</div><h2 class="display">¿Qué imágenes hablan de <i>ti?</i></h2>${copy('Elige las referencias que acompañarán tu solicitud.')}<div class="row" style="margin:24px 0">${button('moodFilter','',onlyMood?'Ver todas':'Ver seleccionadas','soft',selected(onlyMood))}${button('clearMood','','Limpiar selección')}</div><div class="moodgrid">${list.map(p=>`<button class="mooditem ${mood.has(p.key)?'active':''}" data-a="moodToggle" data-v="${p.key}" ${selected(mood.has(p.key))}>${pic(p,550)}<div class="row" style="padding:12px 4px"><span>${esc(p.mood)}</span><span>${mood.has(p.key)?'✓':'+'}</span></div></button>`).join('')||note('Sin referencias seleccionadas.')}</div><div class="line" style="margin-top:24px">${note(mood.size+' referencias · '+[...mood].map(k=>get(k).mood).join(' · '))}${button('book','','Crear mi experiencia ↗','solid')}</div></div>`;
  }
  const blank=()=>({purpose:'',style:'',people:'1 persona',extras:[],detail:'',date:'',time:'Por coordinar',flex:true,budget:'Por definir',name:'',contact:'Email',notes:'',references:[...mood],consent:false});
  const styles=[['Timeless','p1'],['Editorial','p2'],['Natural','p3'],['Cinematic','p9']];
  const questions=['¿Qué historia quieres contar?','¿Cómo quieres que se sientan tus imágenes?','Diseñemos tu producción.','Encontremos el momento.','Hablemos de tu inversión.','Conozcámonos.','Tu experiencia, en detalle.'];
  const purposes=['Retrato personal','Marca personal','Moda y editorial','Campaña comercial','Matrimonio','Evento privado','Necesito orientación'];
  function today(){const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
  function choices(k,list){
    return `<div class="options">${list.map(v=>button('choose',k+'|'+v,v,'choice '+(booking[k]===v?'active':''),selected(booking[k]===v))).join('')}</div>`;
  }
  function field(k,label,type='text',opts=null,value=booking?.[k]??''){
    let input;
    if(type==='select')input=`<select data-field="${k}">${opts.map(v=>`<option ${v===value?'selected':''}>${esc(v)}</option>`).join('')}</select>`;
    else if(type==='textarea')input=`<textarea data-field="${k}" rows="3" maxlength="400">${esc(value)}</textarea>`;
    else input=`<input data-field="${k}" type="${type}" value="${esc(value)}" ${type==='date'?`min="${today()}"`:'maxlength="80"'}>`;
    return `<label class="field">${esc(label)}${input}</label>`;
  }
  function check(k,label,on,value=''){
    return `<label class="check"><input type="checkbox" data-check="${k}" value="${esc(value)}" ${on?'checked':''}><span>${esc(label)}</span></label>`;
  }
  function refs(ids){return `<div class="refs">${ids.filter(k=>get(k)?.library==='public').map(k=>pic(get(k),180)).join('')}</div>`}
  function summary(b){
    return [
      ['Experiencia',b.purpose],['Estética',b.style],['Participantes',b.people],
      ['Producción',b.extras.join(', ')||'Por coordinar'],['Briefing',b.detail||'Por coordinar'],
      ['Fecha tentativa',b.date||'Flexible'],['Horario',b.time],['Flexibilidad',b.flex?'Sí':'No'],
      ['Presupuesto',b.budget],['Nombre',b.name],['Canal',b.contact],['Correo',b.email],['WhatsApp',b.phone||'—'],
      ['Moodboard',b.references.map(k=>get(k).mood).join(' · ')||'Sin referencias'],['Notas',b.notes||'Sin notas']
    ].map(([k,v])=>row(k,v)).join('');
  }
  function bookingPage(){
    if(!booking)booking=blank();
    const k=styles.find(s=>s[0]===booking.style)?.[1]||(booking.purpose==='Matrimonio'?'p5':booking.purpose==='Evento privado'?'p9':covers.identity);
    let body='';
    if(step===7){
      body=title('Toda historia comienza aquí.')+copy('Solicitud recibida. El estudio revisará tu briefing y te contactará para coordinar los próximos pasos.')+button('page','home','Volver al archivo ↗','solid');
    }else{
      body=`<div class="progress">${questions.map((_,i)=>`<i class="${i<=step?'on':''}"></i>`).join('')}</div>${micro('Capítulo '+pad(step+1)+' / 07')}<h2 class="question" tabindex="-1">${esc(questions[step])}</h2>`;
      if(step===0)body+=choices('purpose',purposes)+(booking.references.length?note('Tu moodboard acompañará esta solicitud.')+refs(booking.references)+button('removeRefs','','Quitar referencias de esta solicitud'):'');
      if(step===1)body+=`<div class="stylegrid">${styles.map(([s,k])=>`<button class="choice ${booking.style===s?'active':''}" data-a="choose" data-v="style|${s}" ${selected(booking.style===s)}>${pic(get(k),450)}<span>${s}</span></button>`).join('')}</div>`+choices('style',['Asesoría creativa']);
      if(step===2){
        const label=booking.purpose==='Campaña comercial'?'Medios, territorios, derechos y duración de uso':booking.purpose==='Marca personal'?'Plataformas, formatos y looks':['Matrimonio','Evento privado'].includes(booking.purpose)?'Ubicación, duración y características del evento':'Concepto creativo y referencias';
        body+=field('people','Participantes','select',['1 persona','2 personas','3 a 5 personas','Más de 5 personas'])+note('Servicios de interés, sujetos a evaluación')+['Maquillaje y peluquería','Asesoría de vestuario','Dirección creativa','Retoque editorial','Contenido para redes sociales','Impresiones Fine Art'].map(v=>check('extras',v,booking.extras.includes(v),v)).join('')+field('detail',label+' (opcional)','textarea');
      }
      if(step===3)body+=field('date','Fecha tentativa','date')+field('time','Horario preferido','select',['Por coordinar','Mañana','Tarde','Noche'])+check('flex','Tengo flexibilidad para otras fechas.',booking.flex)+note('Hora de Santiago, Chile. Fecha sujeta a confirmación.');
      if(step===4)body+=choices('budget',['Hasta $150.000 CLP','$150.000 – $300.000 CLP','$300.000 – $500.000 CLP','$500.000 – $1.000.000 CLP','Más de $1.000.000 CLP','Por definir'])+note('Rangos ilustrativos, no tarifas reales.');
      if(step===5)body+=field('name','Nombre')+field('contact','Canal preferido','select',['Email','WhatsApp'])+field('email','Correo de contacto','email')+(booking.contact==='WhatsApp'?field('phone','WhatsApp con código de país','tel'):'')+field('notes','Algo más (opcional)','textarea')+note('El estudio usará estos datos para responder tu solicitud.');
      if(step===6)body+=summary(booking)+refs(booking.references)+check('consent','Autorizo al estudio a guardar mi briefing y contactarme para preparar una propuesta.',booking.consent);
      body+=`<p id="bookingError" class="error" role="alert" hidden></p><div class="line">${step?button('bookingStep','-1','← Atrás'):'<span></span>'}${button('bookingStep','1',step===6?'Enviar solicitud ↗':'Continuar ↗','solid')}</div>`;
    }
    return `<div class="concierge"><div class="conciergevisual">${pic(get(k),1100)}<div class="overlay"><p>CF. / PRIVATE CONCIERGE</p><h2>Every image<br>begins with<br>an idea.</h2></div></div><div class="formbody">${backButton()}${body}</div></div>`;
  }
  function validateBooking(){
    if(step===0&&!booking.purpose)return 'Selecciona una experiencia.';
    if(step===1&&!booking.style)return 'Selecciona una dirección artística.';
    if(step===3&&!booking.date&&!booking.flex)return 'Indica una fecha o flexibilidad.';
    if(step===3&&booking.date&&booking.date<today())return 'Elige una fecha actual o futura.';
    if(step===5&&(!booking.name.trim()||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(booking.email||'')||(booking.contact==='WhatsApp'&&!/^\+[0-9]{8,15}$/.test(booking.phone||''))))return 'Revisa tu nombre, correo y número internacional si elegiste WhatsApp.';
    if(step===6&&!booking.consent)return 'Necesitamos tu autorización para enviar.';
    return '';
  }
  function artistPage(){
    return `<div class="room"><div class="about"><div class="artistmark"><span class="logo">cf.</span>${micro('The art of seeing')}</div><div>${heading('El arte de mirar.','Behind the image')}${copy('Retratos, encuentros y momentos que merecen permanecer.')}${note('Biografía y retrato auténticos pendientes de autorización.')}${button('book','','Conversemos ↗','solid')}</div></div></div>`;
  }
  function render(focus=false){
    stopInertia();
    const oldScroll=window.scrollY;
    root.className=page==='archive'&&cat!=='all'?cat:page==='story'?get(story).cat:page==='vault'?'eternity':'';
    const content=({home,archive,story:storyPage,cinema:cinemaPage,mood:moodPage,booking:bookingPage,artist:artistPage}[page]||home)();
    root.innerHTML=header()+`<main class="page" id="page" tabindex="-1">${content}</main>`+footer();
    hydrate();
    if(page==='archive'&&mode==='world'){bindStage();updateCamera()}
    if(focus)$('#page').focus({preventScroll:true});
    else window.scrollTo(0,oldScroll);
  }
  function snapshot(){
    return {page,cat,mode,camera:{...camera},story,cinemaKeys:[...cinemaKeys],cinemaIndex,delivery,admin,latestId,bookingId,step,scroll:window.scrollY};
  }
  function persistNav(){
    if(bookingId&&booking)bookingDrafts.set(bookingId,booking);
    nav[navIndex]=snapshot();
    if(browserHistory)try{history.replaceState({token:historyToken,i:navIndex},'')}catch{browserHistory=false}
  }
  function go(next,prepare){
    persistNav();if(prepare)prepare();page=next;nav=nav.slice(0,navIndex+1);navIndex++;nav.push(snapshot());nav[navIndex].scroll=0;
    if(browserHistory)try{history.pushState({token:historyToken,i:navIndex},'')}catch{browserHistory=false}
    render(true);window.scrollTo(0,0);
  }
  function restore(s){
    if(!s)return;
    ({page,cat,mode,story,cinemaIndex,delivery,admin,latestId,bookingId,step}=s);
    camera={...s.camera};cinemaKeys=[...s.cinemaKeys];booking=bookingDrafts.get(bookingId)||null;
    if(booking?.submitted)step=7;
    render(true);requestAnimationFrame(()=>window.scrollTo(0,s.scroll||0));
  }
  function back(){
    if(navIndex===0){if(page!=='home')go('home');return}
    persistNav();
    if(browserHistory){history.back();return}
    navIndex--;restore(nav[navIndex]);
  }
  try{history.replaceState({token:historyToken,i:0},'');browserHistory=true}catch{}
  window.addEventListener('popstate',e=>{
    if(e.state?.token!==historyToken||!nav[e.state.i])return;
    if(bookingId&&booking)bookingDrafts.set(bookingId,booking);
    nav[navIndex]=snapshot();navIndex=e.state.i;restore(nav[navIndex]);
  });
  function category(c){
    const prepare=()=>{cat=c;camera={x:categories[c]?.x||0,y:categories[c]?.y||0,z:1}};
    if(page!=='archive')go('archive',()=>{prepare();mode='world'});
    else{prepare();render()}
  }
  function scale(stage){return clamp(stage.clientWidth/850,.36,1.1)*camera.z}
  function updateCamera(){
    const stage=$('#stage'),world=$('#world');if(!stage||!world||stage.hidden)return;
    const s=scale(stage);world.style.transform=`translate(${-camera.x*s}px,${-camera.y*s}px) scale(${s})`;
    const marker=$('#marker');marker?.setAttribute('x',clamp(50+camera.x/29,8,92)-8/camera.z);marker?.setAttribute('y',clamp(24+camera.y/33,7,58)-7/camera.z);
    $$('.float').forEach(b=>{b.tabIndex=Math.abs((Number(b.dataset.x)-camera.x)*s)<stage.clientWidth/2+65&&Math.abs((Number(b.dataset.y)-camera.y)*s)<stage.clientHeight/2+85?0:-1});
  }
  function zoom(f,x,y){
    const stage=$('#stage');if(!stage)return;
    const r=stage.getBoundingClientRect(),old=camera.z,n=clamp(old*f,.5,2.5),base=scale(stage)/old;
    camera.x=clamp(camera.x+((x??r.left+r.width/2)-r.left-r.width/2)/base*(1/old-1/n),-1550,1550);
    camera.y=clamp(camera.y+((y??r.top+r.height/2)-r.top-r.height/2)/base*(1/old-1/n),-650,1400);
    camera.z=n;updateCamera();
  }
  let blockClick=false;
  function stopInertia(){cancelAnimationFrame(inertia);inertia=0;$('#stage')?.classList.remove('drag')}
  function bindStage(){
    const stage=$('#stage'),pointers=new Map();let drag=false,pinch=0,vx=0,vy=0;
    stage.addEventListener('pointerdown',e=>{
      if(e.target.closest('.controls,.minimap')||e.button!==0)return;
      stopInertia();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:performance.now()});
      if(pointers.size===1){drag=false;blockClick=false;vx=vy=0}
      if(pointers.size===2){const [a,b]=[...pointers.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y);drag=true;stage.classList.add('drag');pointers.forEach((_,id)=>{try{stage.setPointerCapture(id)}catch{}})}
    });
    stage.addEventListener('pointermove',e=>{
      const p=pointers.get(e.pointerId);if(!p)return;
      const dx=e.clientX-p.x,dy=e.clientY-p.y,t=performance.now(),dt=Math.max(12,t-p.t);p.x=e.clientX;p.y=e.clientY;p.t=t;
      if(pointers.size===2){const [a,b]=[...pointers.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)zoom(d/pinch,(a.x+b.x)/2,(a.y+b.y)/2);pinch=d;return}
      if(!drag&&Math.hypot(p.x-p.sx,p.y-p.sy)<7)return;
      if(!drag){drag=true;stage.setPointerCapture(e.pointerId)}
      stage.classList.add('drag');const s=scale(stage);camera.x=clamp(camera.x-dx/s,-1550,1550);camera.y=clamp(camera.y-dy/s,-650,1400);vx=clamp(-dx/s/dt*16,-28,28);vy=clamp(-dy/s/dt*16,-28,28);updateCamera();
    });
    function glide(){vx*=.87;vy*=.87;if(!stage.isConnected||Math.hypot(vx,vy)<.4){stopInertia();return}camera.x=clamp(camera.x+vx,-1550,1550);camera.y=clamp(camera.y+vy,-650,1400);updateCamera();inertia=requestAnimationFrame(glide)}
    function end(e){
      const p=pointers.get(e.pointerId);if(!p)return;pointers.delete(e.pointerId);
      if(drag){blockClick=true;setTimeout(()=>blockClick=false,220)}
      if(!pointers.size){if(drag&&!reduced()&&e.type==='pointerup'&&performance.now()-p.t<100&&Math.hypot(vx,vy)>1.5)inertia=requestAnimationFrame(glide);else stopInertia();drag=false;pinch=0}
    }
    ['pointerup','pointercancel','lostpointercapture'].forEach(n=>stage.addEventListener(n,end));
    stage.addEventListener('pointerleave',e=>{if(!stage.hasPointerCapture(e.pointerId))end(e)});
    stage.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();zoom(Math.exp(-e.deltaY*.002),e.clientX,e.clientY)}},{passive:false});
    stage.addEventListener('keydown',e=>{
      if(e.target!==stage)return;const d={ArrowLeft:[-110,0],ArrowRight:[110,0],ArrowUp:[0,-110],ArrowDown:[0,110]}[e.key];
      if(d){e.preventDefault();camera.x=clamp(camera.x+d[0],-1550,1550);camera.y=clamp(camera.y+d[1],-650,1400);updateCamera()}
      if(e.key==='+'||e.key==='='){e.preventDefault();zoom(1.25)}
      if(e.key==='-'){e.preventDefault();zoom(.8)}
      if(e.key==='Home'){e.preventDefault();category('all')}
    });
  }
  window.addEventListener('resize',updateCamera);
  function openStory(k,source){
    if(blockClick)return;
    const im=source?.querySelector('img'),a=im?.getBoundingClientRect();
    if(transitionGhost){transitionGhost.remove();transitionGhost=null}
    let ghost=null;
    if(im?.complete&&im.naturalWidth&&a?.width&&a.height&&!reduced()&&im.animate){
      ghost=im.cloneNode(false);Object.assign(ghost.style,{position:'fixed',left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px',objectFit:'cover',zIndex:9999,pointerEvents:'none'});document.body.append(ghost);transitionGhost=ghost;
    }
    go('story',()=>{story=k});
    if(ghost)requestAnimationFrame(()=>{
      const target=$('#storyMain img'),b=target?.getBoundingClientRect();if(!b?.width){ghost.remove();return}
      target.style.opacity='0';
      const done=()=>{target.style.opacity='';ghost.remove();if(transitionGhost===ghost)transitionGhost=null};
      const anim=ghost.animate([{left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px',opacity:1},{left:b.left+'px',top:b.top+'px',width:b.width+'px',height:b.height+'px',opacity:1,offset:.82},{left:b.left+'px',top:b.top+'px',width:b.width+'px',height:b.height+'px',opacity:0}],{duration:690,easing:'cubic-bezier(.22,.75,.2,1)',fill:'forwards'});
      anim.onfinish=done;anim.oncancel=done;setTimeout(done,1100);
    });
  }
  const dialog=document.createElement('dialog');
  dialog.setAttribute('aria-label','Fotografía ampliada');document.body.append(dialog);
  function showLight(k){
    const p=get(k);lightList=p.library==='public'?group(p.cat).map(q=>q.key):privateAssets.filter(q=>!onlyFav||favorites.has(q.key)).map(q=>q.key);
    lightIndex=lightList.indexOf(k);lightFocus=document.activeElement;renderLight();dialog.showModal();
  }
  function renderLight(){
    const p=get(lightList[lightIndex]);dialog.innerHTML=`<div class="row">${micro(p.name)}<button data-light="close" class="soft" aria-label="Cerrar">×</button></div>${pic(p,1900)}<div class="row"><button data-light="-1" aria-label="Anterior">←</button><span>${esc(p.name)}</span><button data-light="1" aria-label="Siguiente">→</button></div>`;hydrate(dialog);
  }
  function lightStep(n){lightIndex=(lightIndex+n+lightList.length)%lightList.length;renderLight()}
  dialog.addEventListener('click',e=>{const b=e.target.closest('[data-light]');if(!b)return;b.dataset.light==='close'?dialog.close():lightStep(Number(b.dataset.light))});
  dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();lightStep(e.key==='ArrowLeft'?-1:1)}});
  dialog.addEventListener('close',()=>{if(lightFocus?.isConnected)lightFocus.focus()});
  root.addEventListener('input',e=>{
    const el=e.target,k=el.dataset.field;if(k&&booking)booking[k]=el.value;
    if(el.id==='quality')quality=el.value;
    const err=$('#bookingError');if(err)err.hidden=true;
  });
  root.addEventListener('change',e=>{
    const el=e.target,k=el.dataset.check;
    if(k&&booking){if(k==='extras')booking.extras=el.checked?[...new Set([...booking.extras,el.value])]:booking.extras.filter(v=>v!==el.value);else booking[k]=el.checked}
    if(el.dataset.field&&booking)booking[el.dataset.field]=el.value; if(el.dataset.field==='contact')render();
    
    if(el.id==='quality')quality=el.value;
  });
  root.addEventListener('click',async e=>{
    const b=e.target.closest('[data-a]');if(!b)return;
    const a=b.dataset.a,v=b.dataset.v;
    if(blockClick&&b.closest('.stage')&&['category','story'].includes(a))return;
    if(a==='page'){go(v);return}
    if(a==='back'){back();return}
    if(a==='category'){category(v);return}
    if(a==='mode'){mode=v;render();return}
    if(a==='zoom'){stopInertia();zoom(Number(v));return}
    if(a==='story'){openStory(v,b);return}
    if(a==='cinema'){go('cinema',()=>{cinemaKeys=(v==='all'?publicAssets:group(v)).map(p=>p.key);cinemaIndex=0});return}
    if(a==='cinemaStep'){cinemaIndex=(cinemaIndex+Number(v)+cinemaKeys.length)%cinemaKeys.length;render();return}
    if(a==='light'){showLight(v);return}
    if(a==='moodToggle'){if(get(v)?.library==='public'){mood.has(v)?mood.delete(v):mood.add(v);render();$$('[data-a="moodToggle"]').find(x=>x.dataset.v===v)?.focus({preventScroll:true})}return}
    if(a==='moodFilter'){onlyMood=!onlyMood;render();return}
    if(a==='clearMood'){mood.clear();render();return}
    if(a==='book'){if(page==='booking'&&step<7)return;go('booking',()=>{booking=blank();booking.purpose=v;step=0;bookingId=crypto.randomUUID();bookingDrafts.set(bookingId,booking)});return}
    if(a==='choose'){
      const [k,val]=v.split('|');if(k==='purpose'&&booking[k]!==val)booking.detail='';booking[k]=val;render();$$('[data-a="choose"]').find(x=>x.dataset.v===v)?.focus({preventScroll:true});return;
    }
    if(a==='removeRefs'){booking.references=[];render();return}
    if(a==='bookingStep'){
      if(v==='-1'){step=Math.max(0,step-1);booking.consent=false}
      else{
        const error=validateBooking();if(error){const el=$('#bookingError');el.textContent=error;el.hidden=false;return}
        if(step===6&&!booking.submitted){
          b.disabled=true;
          try {
            const response=await fetch('/api/inquiry',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({key:bookingId,...booking})});
            if(!response.ok)throw Error();
            booking.submitted=bookingId;
          } catch {
            const el=$('#bookingError');el.textContent='No pudimos registrar la solicitud. Revisa los datos y vuelve a intentarlo.';el.hidden=false;b.disabled=false;return;
          }
        }
        step=Math.min(7,step+1);
      }
      render();$('.question')?.focus();return;
    }
  });
  document.addEventListener('keydown',e=>{
    if(dialog.open||page!=='cinema')return;
    if(e.key==='Escape')back();
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();cinemaIndex=(cinemaIndex+(e.key==='ArrowLeft'?-1:1)+cinemaKeys.length)%cinemaKeys.length;render()}
  });
  nav.push(snapshot());render();
  fetch('/api/portfolio').then(r=>r.ok?r.json():null).then(c=>{if(!c)return;covers=c.covers;tagline=c.tagline;for(const p of publicAssets){if(c.overrides[p.key])p.override=c.overrides[p.key]}if(page==='home')render();}).catch(()=>{});
})({"design": {"brand": {"wordmark": "Camilo Fuenzalida", "monogram": "cf.", "concept": "The Living Archive", "edition": "Signature Edition", "taglineEN": "Beyond the ordinary.", "taglineES": "Una manera distinta de mirar.", "registeredTrademarkClaim": false}, "palette": {"ivory": "#EEEAE1", "porcelain": "#FAF8F2", "ink": "#24251F", "stone": "#716E64", "matteBronze": "#A58F70"}, "typography": {"prototypeSerif": "Georgia, Times New Roman, serif", "prototypeSans": "Arial, Helvetica, sans-serif", "production": "Editorial serif and discreet sans-serif. Confirm licensed fonts with owner; self-host where appropriate.", "note": "Do not silently replace the approved typography system."}, "collections": {"identity": {"title": "Identity.", "label": "Estudio y editorial", "phrase": "La expresión de quién eres.", "background": "#E5E5DF", "ink": "#191B17", "mood": "Monochrome", "audience": ["Portraits", "Influencers", "Fashion", "Personal brands", "Commercial editorial"]}, "eternity": {"title": "Eternity.", "label": "Matrimonios", "phrase": "La belleza de lo que permanece.", "background": "#EEE4D5", "ink": "#42392F", "mood": "Warm light"}, "after": {"title": "After hours.", "label": "Eventos privados", "phrase": "La memoria de una noche.", "background": "#171A17", "ink": "#EEEAE1", "mood": "Night / cinematic"}}, "motion": {"sharedImageTransitionMs": 690, "spatialNavigation": true, "inertia": true, "pinchZoom": true, "keyboardNavigation": true, "reducedMotion": "Mandatory", "autoplaySound": false}}, "publicAssets": [["p1", "1534528741775-53994a69daeb", "identity", "The quiet portrait.", "Carácter"], ["p2", "1529139574466-a303027c1d8b", "identity", "A study of grace.", "Elegancia"], ["p3", "1524504388940-b1c1722653e1", "identity", "Stillness.", "Naturalidad"], ["p4", "1506794778202-cbfad9d4e5d8", "identity", "Presence.", "Identidad"], ["p5", "1519741497674-611481863552", "eternity", "A moment in time.", "Intimidad"], ["p6", "1511285560929-80b456fea0bc", "eternity", "Between us.", "Conexión"], ["p7", "1529636798458-92182e662485", "eternity", "Evermore.", "Delicadeza"], ["p8", "1515934751635-c81c6bc9a2d8", "eternity", "The promise.", "Emoción"], ["p9", "1511795409834-ef04bbd61622", "after", "After the light.", "Atmósfera"], ["p10", "1519167758481-83f550bb49b3", "after", "The gathering.", "Encuentros"], ["p11", "1511578314322-379afb476865", "after", "The final hour.", "Movimiento"], ["p12", "1505236858219-8359eb29e329", "after", "A different night.", "Contraste"]], "project": {"instagramUrl": "https://www.instagram.com/camilofuenzalida.v/"}});