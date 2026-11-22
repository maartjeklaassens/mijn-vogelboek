/**
 * Mijn Vogelboek — levenslijstcollage.
 * Eigen, frameworkvrije implementatie geïnspireerd door Everybird van Yusuf Taleb
 * (https://github.com/yusuftaleb/everybird, MIT).
 * Illustraties: huashu-bird-sticker, CC BY 4.0.
 * Gebruikt uitsluitend de bestaande soortspecifieke stickerCandidates-resolver.
 */
const escapeHtml = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let lastCleanup = null;
let chosenView = 'collage';
let scientificLabels = false;
let groupFilter = 'alle';
let activePositions = [];
let activeBirds = [];

function hash(s) {
  let h=2166136261;
  for(let i=0;i<s.length;i++)h=Math.imul(h ^ s.charCodeAt(i),16777619);
  return h>>>0;
}
const rand = n => (Math.sin(n*12.9898+78.233)*43758.5453)%1;
function safeRand(n) {const r=rand(n);return r-Math.floor(r);}

// Het middelste gebied (het getal) blijft vrij. De stickers worden willekeurig, maar stabiel per soort,
// rond het getal geplaatst: ze groeien als een ovale wolk vanuit het getal naar buiten. Bij weinig soorten
// blijft die wolk compact rond het getal; bij veel soorten vult hij het hele kader.
function seeded(seed){
  let a=seed>>>0;
  return function(){
    a=(a+0x6D2B79F5)>>>0;
    let t=a;
    t=Math.imul(t^(t>>>15),t|1);
    t^=t+Math.imul(t^(t>>>7),t|61);
    return ((t^(t>>>14))>>>0)/4294967296;
  };
}
function pack(birds, width) {
  const n=birds.length;
  const w=Math.max(260,Math.round(width));
  const narrow=w<530;
  const baseH=narrow?Math.max(480,Math.min(2300,500+n*3.5)):Math.max(440,Math.min(1650,440+n*1.9));
  // Bij weinig soorten een lager kader, zodat het niet leeg en ijl oogt.
  let h=Math.ceil(baseH);
  const compact=Math.max(narrow?400:340,260+n*9);
  if(compact<h)h=Math.ceil(compact);
  const area=w*h;
  const nominal=Math.min(narrow?92:120,Math.max(narrow?24:29,Math.sqrt(area/Math.max(12,n)*0.46)));
  const cx=w/2,cy=h/2;
  const holeW=Math.min(w*.55,narrow?155:220),holeH=narrow?115:155;
  const pad=2.0;
  const out=[];
  // Vorm van de wolk: even breed als het getal, zodat de stickers er netjes omheen komen.
  const asp=holeW/holeH;
  const needArea=n*nominal*nominal/0.40;
  let rr=Math.sqrt((needArea+holeW*holeH)/(Math.PI*asp));
  rr=Math.max(rr,holeH/2+nominal*0.75,(holeW/2+nominal*0.75)/asp);
  const baseAx=Math.min(w/2-4,rr*asp), baseAy=Math.min(h/2-4,rr);
  const ordered=[...birds].sort((a,b)=>hash(a.id)-hash(b.id));
  const choices=n<40?10:6;
  ordered.forEach(bird=>{
    const rng=seeded(hash(bird.id)^0x9E3779B9);
    const jitter=.78+rng()*0.46;
    const s=Math.max(18,nominal*jitter);
    let chosen=null;
    for(let shrink=0;shrink<7&&!chosen;shrink++){
      const step=s*(0.88**shrink);
      const half=step/2+4;
      if(w-2*half<=0||h-2*half<=0)continue;
      const grow=1+0.2*shrink;
      const ax=Math.min(w/2-4,baseAx*grow), ay=Math.min(h/2-4,baseAy*grow);
      const attempts=700+450*shrink;
      let best=null,bestScore=-Infinity,found=0;
      for(let k=0;k<attempts&&found<choices;k++){
        const x=Math.max(half,cx-ax)+rng()*(Math.min(w-half,cx+ax)-Math.max(half,cx-ax));
        const y=Math.max(half,cy-ay)+rng()*(Math.min(h-half,cy+ay)-Math.max(half,cy-ay));
        const ex=(x-cx)/ax, ey=(y-cy)/ay;
        if(ex*ex+ey*ey>1)continue;
        // vrijgehouden rechthoek voor het getal
        if(Math.abs(x-cx)<holeW/2+step*.44+pad&&Math.abs(y-cy)<holeH/2+step*.44+pad)continue;
        let ok=true;
        for(let j=0;j<out.length;j++){
          const p=out[j],lim=(p.s+step)*.44+pad;
          if(Math.abs(p.x-x)<lim&&Math.abs(p.y-y)<lim){ok=false;break}
        }
        if(!ok)continue;
        found++;
        // Kies de vrije plek die het dichtst bij het getal ligt: zo groeit de wolk gelijkmatig naar buiten.
        const sc=-Math.hypot((x-cx)/asp,y-cy)+rng()*step*0.35;
        if(sc>bestScore){bestScore=sc;best={x,y}}
      }
      if(best)chosen={id:bird.id,bird,x:best.x,y:best.y,s:step,deg:(safeRand(hash(bird.id)+10)-.5)*19};
    }
    if(chosen)out.push(chosen);
  });
  return {positions:out,width:w,height:h,count:n,missing:n-out.length};
}

function validBirds(species,entries,stickerCandidates){
  return species.filter(s=>entries[s.id]?.seen).map(s=>{
    const candidates=stickerCandidates(s.scientific,s.name).map(c=>c.url);
    return {...s,urls:[...new Set(candidates)]};
  }).sort((a,b)=>a.name.localeCompare(b.name,'nl'));
}
function firstImage(b){return b.urls[0]||''}
function stageHtml(birds,count){
  const note=count===0?'Vink je eerste vogel af om je collage te beginnen.':'';
  return `<div class="vb-collage-stage" id="vb-collage-stage" role="group" aria-label="Collage van ${count} geziene soorten"><div class="vb-collage-counter"><strong>${count.toLocaleString('nl-NL')}</strong><span>SOORTEN</span></div>${note?`<div class="vb-collage-empty">${note}</div>`:''}</div>`;
}
function listHtml(birds){return `<div class="vb-collage-list">${birds.map(b=>`<button type="button" class="vb-collage-list-row" data-collage-species="${escapeHtml(b.id)}"><span class="vb-collage-mini">${firstImage(b)?`<img loading="lazy" src="${escapeHtml(firstImage(b))}" alt="">`:'◇'}</span><span><strong>${escapeHtml(scientificLabels?b.scientific:b.name)}</strong><small>${escapeHtml(scientificLabels?b.name:b.scientific)}</small></span><span aria-hidden="true">›</span></button>`).join('')}</div>`;}

function createStickers(stage,positions){
  const frag=document.createDocumentFragment();
  positions.forEach((p,i)=>{
    const b=p.bird;
    const button=document.createElement('button');
    button.type='button';button.className='vb-collage-bird';
    button.dataset.collageSpecies=b.id;
    button.title=scientificLabels?b.scientific:b.name;
    button.setAttribute('aria-label',b.name+' — bekijk de waarneming');
    button.style.cssText=`left:${p.x-p.s/2}px;top:${p.y-p.s/2}px;width:${p.s}px;height:${p.s}px;--rotate:${p.deg.toFixed(2)}deg;--delay:${Math.min(i*7,600)}ms;`;
    if(b.urls.length){
      const image=document.createElement('img');
      image.alt='';image.loading=i<70?'eager':'lazy';image.decoding='async';image.referrerPolicy='no-referrer';
      let ix=0;
      image.onerror=()=>{ix++;if(ix<b.urls.length)image.src=b.urls[ix];else{image.remove();button.classList.add('vb-collage-outline');button.innerHTML='<span aria-hidden="true">◇</span>';}};
      image.src=b.urls[0];button.appendChild(image);
    } else {button.classList.add('vb-collage-outline');button.innerHTML='<span aria-hidden="true">◇</span>';}
    const hint=document.createElement('span');hint.className='vb-collage-hint';hint.textContent=scientificLabels?b.scientific:b.name;
    button.appendChild(hint);frag.appendChild(button);
  });
  stage.appendChild(frag);
}

async function exportPng(stage,positions,count){
  const scale=2;
  const width=Math.ceil(stage.clientWidth),height=Math.ceil(stage.clientHeight);
  const canvas=document.createElement('canvas');canvas.width=width*scale;canvas.height=height*scale;
  const c=canvas.getContext('2d');c.scale(scale,scale);
  c.fillStyle='#f6f4ef';c.fillRect(0,0,width,height);
  const images=await Promise.all(positions.map(async p=>{
    for(const u of p.bird.urls){
      try{
        const image=new Image();image.crossOrigin='anonymous';image.referrerPolicy='no-referrer';
        await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;image.src=u;});
        return image;
      }catch{} // dezelfde soort via volgende geldige host
    }
    return null;
  }));
  positions.forEach((p,i)=>{
    const img=images[i];
    if(img){c.save();c.translate(p.x,p.y);c.rotate(p.deg*Math.PI/180);c.drawImage(img,-p.s/2,-p.s/2,p.s,p.s);c.restore();}
    else{c.strokeStyle='#b5aea4';c.font=`${Math.max(15,p.s*.55)}px Georgia`;c.textAlign='center';c.fillStyle='#a49c90';c.fillText('◇',p.x,p.y+6);}
  });
  const num=count.toLocaleString('nl-NL');
  c.textAlign='center';c.fillStyle='#1e1e24';c.font=`700 ${Math.min(width*.19,108)}px Georgia,serif`;
  c.fillText(num,width/2,height/2+12);
  c.font='600 13px sans-serif';c.fillStyle='#77736e';c.fillText('S O O R T E N',width/2,height/2+38);
  c.fillStyle='#625d58';c.font='12px sans-serif';c.fillText('Mijn Vogelboek · stickers: huashu-bird-sticker (CC BY 4.0)',width/2,height-12);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  if(!blob)throw new Error('Afbeelding maken mislukt');
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='mijn-vogelboek-collage.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
}

export function collagePanelHtml(species,entries){
  const count=species.filter(s=>entries[s.id]?.seen).length;
  return `<section class="vb-collage" id="vb-collage" aria-label="Vogelcollage van ${count} geziene soorten"><div id="vb-collage-content">${stageHtml([],count)}</div></section>`;
}

export function mountCollage({species,entries,stickerCandidates,onSelect}){
  if(lastCleanup){lastCleanup();lastCleanup=null;}
  const root=document.getElementById('vb-collage');if(!root)return;
  const content=root.querySelector('#vb-collage-content');
  let disposed=false,observer=null,lastWidth=0;
  const all=validBirds(species,entries,stickerCandidates);
  function paint(){
    if(disposed||!root.isConnected)return;
    const filtered=all;
    activeBirds=filtered;
    const width=Math.min(1130,Math.max(260,Math.floor(content.getBoundingClientRect().width)));

    content.innerHTML=stageHtml(filtered,filtered.length);
    const stage=content.querySelector('#vb-collage-stage');
    if(!filtered.length){stage.style.height='330px';activePositions=[];return;}
    const result=pack(filtered,width);
    stage.style.height=result.height+'px';
    activePositions=result.positions;
    createStickers(stage,result.positions);
    if(result.missing)console.warn(`Vogelcollage: ${result.missing} stickers pasten niet in de beschikbare ruimte.`);
  }
  function clicks(e){
    const bird=e.target.closest('[data-collage-species]');
    if(bird)onSelect(bird.dataset.collageSpecies);
  }
  root.addEventListener('click',clicks);
  observer=new ResizeObserver(entries=>{const w=Math.round(entries[0].contentRect.width);if(Math.abs(w-lastWidth)>12){lastWidth=w;paint();}});
  observer.observe(content);
  paint();
  lastCleanup=()=>{disposed=true;observer.disconnect();root.removeEventListener('click',clicks)};
}
