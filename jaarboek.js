/**
 * Mijn Vogelboek – zelfstandige jaarlijst (2027 en volgende jaren).
 * De levenslijst is read-only vanuit dit bestand: geen enkele query naar
 * observations, observation_videos, bird-photos of bestaande lokale foto-opslag.
 * Installatie: plaats dit modulebestand naast species.js, en voeg script-tag
 * aan index.html toe volgens de handleiding. Er is GEEN app.js wijziging nodig.
 */
import {seed} from './species.js?v=22';

const SUPABASE_URL = 'https://ungxityeqrsyvykemaep.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_eWyAc7GqPMxz9LKKl3b-JA_kjoCdhEa';
// Filmpjes worden door de eigenaar van het filmpje op GitHub gehost.
// Deze module slaat uitsluitend de publieke GitHub-URL op in Supabase.
// Geen Worker, GitHub-token, OAuth-koppeling of video-upload naar deze site.

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const validYear = value => Number.isInteger(Number(value)) && Number(value)>=2000 && Number(value)<=2100;
const currentYear = () => new Date().getFullYear();
const startingYear = () => {
  const now=new Date();
  return now.getFullYear()===2026 && now.getMonth()>=10 ? 2027 : now.getFullYear();
};
let year = Number(sessionStorage.getItem('jb-selected-year')) || startingYear();
if(!validYear(year))year=startingYear();
let tab = 'list', search = '', notice = '', error = false;
let client = null, user = null, ready = false, loading = false;
let yearsCache = new Map(), mediaCache = new Map(), signedCache = new Map(), goalsCache = new Map();
let lastDraw = '', processing = false, liveDialogSpecies = null;
const SPECIES = seed;
const byId = new Map(SPECIES.map(s=>[s.id,s]));
const yearKey = y => `vogelboek-jaarlijst-v1-anon-${y}`;
const guestData = y => {try{return JSON.parse(localStorage.getItem(yearKey(y))||'{}')}catch{return {}}};
// Jaardoelen zijn onafhankelijk van zowel jaarwaarnemingen als levenslijst.
const goalKey = y => `vogelboek-jaardoel-v1-anon-${y}`;
const guestGoal = y => {
  const value = Number(localStorage.getItem(goalKey(y)));
  return Number.isInteger(value) && value>=1 && value<=SPECIES.length ? value : null;
};
function getGoal(){return goalsCache.get(year) ?? null;}
// Doel mag lager zijn dan het reeds geziene aantal: >100% is een prima resultaat.
function goalPercent(count, target){return target ? Math.round(count*100/target) : 0;}
async function saveGoal(value){
  const selected=year, accountId=user?.id??null;
  if(value!==null && (!Number.isInteger(value) || value<1 || value>SPECIES.length))
    throw Error(`Kies een doel tussen 1 en ${SPECIES.length} vogelsoorten.`);
  if(user&&client){
    const uid=user.id;
    if(value===null){
      const {error:e}=await client.from('year_goals').delete().eq('user_id',uid).eq('year',selected);
      if(e)throw e;
    }else{
      const {error:e}=await client.from('year_goals').upsert({user_id:uid,year:selected,target_species:value},{onConflict:'user_id,year'});
      if(e)throw e;
    }
  }else if(value===null){
    localStorage.removeItem(goalKey(selected));
  }else{
    localStorage.setItem(goalKey(selected),String(value));
  }
  if(year===selected && (user?.id??null)===accountId){
    goalsCache.set(selected,value);
    draw(true);
  }
}

const dateString = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
function report(message,isError=false){notice=message;error=isError;draw(true);}
function getSightings(){if(!yearsCache.has(year))yearsCache.set(year,new Map());return yearsCache.get(year);}
function getMedia(){return mediaCache.get(year)||[];}
function isYearAvailable(){return year<=currentYear();}
function hasYear(id){return getSightings().has(id)}
function isSignedIn(){return !!user}

async function initializeAuth(){
  try{
    const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2');
    // De hoofdapp beheert login; deze client leest de bestaande sessie.
    client=createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{
      auth:{detectSessionInUrl:false,autoRefreshToken:false,persistSession:true}
    });
    const {data}=await client.auth.getSession();
    user=data?.session?.user||null;
    ready=true;
    client.auth.onAuthStateChange((_event,session)=>{
      const uid=session?.user?.id||null;
      if(uid!==(user?.id||null)){
        user=session?.user||null;
        yearsCache.clear();mediaCache.clear();signedCache.clear();goalsCache.clear();
        reloadYear();
      }
    });
  }catch(e){ready=true;console.warn('Jaarlijst: accountverbinding niet beschikbaar',e);}
  await reloadYear();
}
async function recheckAuth(){
  if(!client)return;
  const {data}=await client.auth.getSession();
  const newUser=data?.session?.user||null;
  if((newUser?.id||null)!==(user?.id||null)){
    user=newUser;
    yearsCache.clear();mediaCache.clear();signedCache.clear();goalsCache.clear();
    await reloadYear();
  }
}
async function reloadYear(){
  const selected=year;
  loading=true;draw(true);
  try{
    if(user&&client){
      const uid=user.id;
      // Doelen worden los opgevraagd; bij een ontbrekende SQL-migratie blijven
      // jaarwaarnemingen en media gewoon functioneren.
      const [sightings,media,goalResult]=await Promise.all([
        client.from('year_sightings').select('species_id,observed_on,location').eq('user_id',uid).eq('year',selected),
        client.from('year_media').select('id,species_id,kind,object_key,external_url,filename,mime_type,size_bytes,created_at').eq('user_id',uid).eq('year',selected).order('created_at',{ascending:false}),
        client.from('year_goals').select('target_species').eq('user_id',uid).eq('year',selected).maybeSingle()
      ]);
      if(sightings.error)throw sightings.error;
      if(media.error)throw media.error;
      if(year===selected){
        yearsCache.set(year,new Map(sightings.data.map(r=>[r.species_id,r])));
        mediaCache.set(year,media.data);
        if(goalResult.error){
          console.warn('Jaarlijst: jaardoel niet beschikbaar; controleer database/03_jaardoelen.sql',goalResult.error);
          goalsCache.set(year,null);
        }else{
          goalsCache.set(year,goalResult.data?.target_species ?? null);
        }
      }
    }else{
      const data=guestData(selected);
      if(year===selected && !user){
        yearsCache.set(year,new Map(Object.entries(data).map(([id,row])=>[id,{species_id:id,...row}])));
        mediaCache.set(year,[]);
        goalsCache.set(year,guestGoal(selected));
      }
    }
  }catch(e){
    console.error('Jaarlijst ophalen',e);
    notice=`Jaarlijst kon niet laden: ${e.message||e}. Controleer of de SQL-migratie uitgevoerd is.`;
    error=true;
  }finally{loading=false;draw(true);}
}
async function saveSighting(id,enabled,properties={}){
  if(!byId.has(id))throw Error('Onbekende vogelsoort.');
  if(enabled && !isYearAvailable())throw Error('De jaarlijst kan pas worden afgevinkt zodra het gekozen jaar begonnen is.');
  const map=getSightings();
  const previous=map.get(id)||null;
  const observed=properties.observed_on ?? previous?.observed_on ?? null;
  const loc=properties.location ?? previous?.location ?? null;
  if(observed && (!/^\d{4}-\d{2}-\d{2}$/.test(observed)||Number(observed.slice(0,4))!==year))
    throw Error(`De waarnemingsdatum moet in ${year} vallen.`);
  if(user&&client){
    if(enabled){
      const {error:e}=await client.from('year_sightings').upsert({
        user_id:user.id,year,species_id:id,observed_on:observed||null,location:loc||null
      },{onConflict:'user_id,year,species_id'});
      if(e)throw e;
    }else{
      const photos=getMedia().filter(m=>m.species_id===id&&m.kind==='photo');
      const videos=getMedia().filter(m=>m.species_id===id&&m.kind==='video');
      if(photos.length||videos.length)
        throw Error('Verwijder eerst de jaarfoto’s en jaarfilmpjes van deze vogel. De levenslijst blijft altijd behouden.');
      const {error:e}=await client.from('year_sightings').delete().eq('user_id',user.id).eq('year',year).eq('species_id',id);
      if(e)throw e;
    }
  }else{
    const data=guestData(year);
    if(enabled)data[id]={observed_on:observed||null,location:loc||null};
    else delete data[id];
    localStorage.setItem(yearKey(year),JSON.stringify(data));
  }
  if(enabled)map.set(id,{species_id:id,observed_on:observed||null,location:loc||null});
  else map.delete(id);
  syncQuickToggle();
  draw(true);
}
async function importGuest(){
  if(!user||!client)return;
  const saved=guestData(year);
  const ids=Object.keys(saved).filter(id=>byId.has(id));
  const localTarget=guestGoal(year);
  if(!ids.length && !localTarget)return;
  if(!confirm(`Wil je ${ids.length} lokale jaarwaarnemingen${localTarget?' en je lokale jaardoel':''} uit ${year} importeren? Bestaande accountgegevens worden NIET overschreven.`))return;
  const existing=getSightings();
  const missing=ids.filter(id=>!existing.has(id));
  if(missing.length){
    const rows=missing.map(id=>({user_id:user.id,year,species_id:id,observed_on:saved[id].observed_on||null,location:saved[id].location||null}));
    const {error:e}=await client.from('year_sightings').insert(rows);
    if(e)throw e;
  }
  // Een bestaand online jaardoel nooit overschrijven met een gastdoel.
  const importedGoal=localTarget && !getGoal();
  if(importedGoal)await saveGoal(localTarget);
  localStorage.removeItem(yearKey(year));
  if(localTarget)localStorage.removeItem(goalKey(year));
  await reloadYear();
  report(`${missing.length} jaarwaarnemingen toegevoegd.${importedGoal?' Je lokale jaardoel is meegenomen.':''} Bestaande accountgegevens bleven ongewijzigd.`);
}

async function compressPhoto(file){
  if(!file?.type?.startsWith('image/'))throw Error('Kies een foto.');
  if(file.size>35*1024*1024)throw Error('Foto groter dan 35 MB. Verklein deze eerst.');
  let bitmap,revoke=null;
  try{
    try{bitmap=await createImageBitmap(file);}
    catch{
      revoke=URL.createObjectURL(file);
      bitmap=await new Promise((resolve,reject)=>{
        const img=new Image();
        img.onload=()=>resolve(img);
        img.onerror=()=>reject(Error('Dit fotoformaat wordt niet ondersteund. Kies JPEG, PNG of WebP.'));
        img.src=revoke;
      });
    }
    const w=bitmap.width||bitmap.naturalWidth,h=bitmap.height||bitmap.naturalHeight;
    const scale=Math.min(1,1600/Math.max(w,h));
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
    const ctx=canvas.getContext('2d',{alpha:false});
    ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    let blob=null;
    for(const quality of [.8,.7,.6]){
      const attempt=await new Promise(r=>canvas.toBlob(r,'image/webp',quality));
      if(attempt?.type==='image/webp'){blob=attempt;if(blob.size<=850*1024)break;}
    }
    // Sommige oudere browsers ondersteunen WebP-encoder niet.
    if(!blob)blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',.78));
    if(!blob?.size||!['image/webp','image/jpeg'].includes(blob.type))throw Error('Foto verkleinen mislukt.');
    if(blob.size>5*1024*1024)throw Error('De foto is te groot na comprimeren.');
    return blob;
  }finally{bitmap?.close?.();if(revoke)URL.revokeObjectURL(revoke);}
}
async function uploadPhoto(id,file){
  if(!user||!client)throw Error('Log in om jaarfoto’s online op te slaan.');
  if(!hasYear(id))throw Error('Voeg de soort eerst aan je jaarlijst toe.');
  const blob=await compressPhoto(file);
  const key=`${user.id}/${year}/${id}/${crypto.randomUUID()}.${blob.type==='image/webp'?'webp':'jpg'}`;
  const bucket=client.storage.from('yearlist-photos');
  const up=await bucket.upload(key,blob,{contentType:blob.type,upsert:false,cacheControl:'3600'});
  if(up.error)throw up.error;
  const row={user_id:user.id,year,species_id:id,kind:'photo',object_key:key,
    filename:file.name.slice(0,250),mime_type:blob.type,size_bytes:blob.size};
  const {error:e}=await client.from('year_media').insert(row);
  if(e){await bucket.remove([key]).catch(()=>{});throw e;}
  signedCache.clear();await reloadYear();
}
/**
 * Dezelfde GitHub-videolinks als in de bestaande levenslijst.
 * Een GitHub /blob/ of /raw/ bestandslink wordt naar raw.githubusercontent.com omgezet.
 * Alleen publiek bereikbare GitHub-hosts; geen onbekende video-URL's.
 */
function normalizeGitHubVideoUrl(raw){
  const value=String(raw||'').trim();
  if(!value)throw Error('Plak eerst een GitHub-videolink.');
  let u;
  try{u=new URL(value);}catch{throw Error('Dit is geen geldige videolink.');}
  if(u.protocol!=='https:'||u.username||u.password||u.port)
    throw Error('Gebruik een normale openbare https-link, zonder wachtwoord of token.');
  const host=u.hostname.toLowerCase();
  if(host==='github.com'){
    const m=u.pathname.match(/^\/([^/]+)\/([^/]+)\/(?:blob|raw)\/(.+)$/);
    if(!m)throw Error('Gebruik een GitHub-bestandslink (met /blob/ of /raw/ in de URL).');
    u=new URL(`https://raw.githubusercontent.com/${m[1]}/${m[2]}/${m[3]}`);
  }else if(!(host==='raw.githubusercontent.com'||host==='media.githubusercontent.com'||
    /^[a-z0-9-]+\.github\.io$/.test(host))){
    throw Error('Gebruik een videolink vanuit je eigen GitHub-repository of GitHub Pages.');
  }
  if(!/\.(?:mp4|webm|mov|m4v)$/i.test(u.pathname))
    throw Error('Gebruik een .mp4, .webm, .mov of .m4v-bestand.');
  // URL-parameters mogen geen tokens/sleutels bevatten; deze media moet publiek zijn.
  u.search='';u.hash='';
  return u.href;
}
function mimeFromGitHubUrl(url){
  const ext=new URL(url).pathname.split('.').pop().toLowerCase();
  return ({mp4:'video/mp4',m4v:'video/mp4',webm:'video/webm',mov:'video/quicktime'})[ext];
}
async function addGitHubVideo(id,raw){
  if(!user||!client)throw Error('Log in om een jaarfilmpje aan je account te koppelen.');
  if(!hasYear(id))throw Error('Vink deze vogel eerst aan op de jaarlijst.');
  const link=normalizeGitHubVideoUrl(raw);
  if(getMedia().some(m=>m.kind==='video' && m.species_id===id && m.external_url===link))
    throw Error('Dit jaarfilmpje is al toegevoegd bij deze vogel.');
  const last=new URL(link).pathname.split('/').pop()||'jaarfilmpje.mp4';
  // object_key is in het BESTAANDE SQL-schema verplicht en heeft een vast padformaat.
  // Dit is alleen een unieke administratieve sleutel, GEEN uploadbestemming.
  const key=`yearvideos/${user.id}/${year}/${crypto.randomUUID()}`;
  const row={user_id:user.id,year,species_id:id,kind:'video',object_key:key,
    external_url:link,filename:last.slice(0,250),mime_type:mimeFromGitHubUrl(link),size_bytes:0};
  const {error:e}=await client.from('year_media').insert(row);
  if(e)throw e;
  await reloadYear();
}
async function mediaUrl(m){
  const cached=signedCache.get(m.id);
  if(cached && cached.until>Date.now())return cached.url;
  let url='';
  if(m.kind==='photo'){
    const {data,error:e}=await client.storage.from('yearlist-photos').createSignedUrl(m.object_key,3600);
    if(e)throw e;url=data.signedUrl;
  }else{
    if(!m.external_url)throw Error('Geen GitHub-link gevonden bij dit jaarfilmpje.');
    url=normalizeGitHubVideoUrl(m.external_url);
  }
  signedCache.set(m.id,{url,until:Date.now()+50*60*1000});return url;
}
async function deleteMedia(id){
  const m=getMedia().find(x=>x.id===id);
  if(!m||!user)throw Error('Bestand niet gevonden.');
  if(!confirm(m.kind==='video'?'De GitHub-link uit je jaarlijst verwijderen? Het videobestand op GitHub blijft bestaan.':'Deze jaarfoto verwijderen? Je levenslijst blijft ongewijzigd.'))return;
  if(m.kind==='photo'){
    const {error:e}=await client.storage.from('yearlist-photos').remove([m.object_key]);
    if(e)throw e;
  } // Een GitHub-video wordt NIET verwijderd van het GitHub-account van de eigenaar.
  const {error:e}=await client.from('year_media').delete().eq('id',m.id).eq('user_id',user.id);
  if(e)throw e;
  signedCache.delete(id);
  await reloadYear();
  if(liveDialogSpecies)await openDetail(liveDialogSpecies);
}

function tabsHtml(){return `<div class="jb-tabs" role="tablist" aria-label="Jaarlijsten">
  ${[['list','Jaarlijst'],['photos','Jaarfoto’s'],['videos','Jaarfilmpjes']].map(([value,label])=>
    `<button type="button" class="jb-tab" data-jb-tab="${value}" role="tab" aria-selected="${tab===value}">${label}</button>`).join('')}
  </div>`;}
function countFor(kind){return getMedia().filter(m=>m.kind===kind).length;}
function yearOptions(){
  const max=Math.max(currentYear()+1,2027);
  return Array.from({length:max-2024},(_,i)=>2025+i).reverse()
    .map(y=>`<option value="${y}" ${y===year?'selected':''}>${y}</option>`).join('');
}
// Dezelfde vogelkaart voor de bestaande zoeklijst en de nieuwe, aparte jaarlijst.
function yearBirdRow(s,sight){
  const checked=sight.has(s.id);
  return `<div class="jb-bird ${checked?'is-checked':''}">
  <input type="checkbox" data-jb-check="${esc(s.id)}" aria-label="Voeg ${esc(s.name)} toe aan mijn jaarlijst" ${checked?'checked':''} ${!isYearAvailable()?'disabled':''}>
  <div class="jb-bird-title"><strong>${esc(s.name)}</strong><small>${esc(s.scientific)}</small></div>
  <button type="button" class="jb-mini" data-jb-detail="${esc(s.id)}">Details</button>
  </div>`;
}
function yearListHtml(){
  const sight=getSightings();
  // Het bovenste gedeelte laat alleen de waarnemingen uit het geselecteerde jaar zien.
  // De zoeklijst eronder bevat uitsluitend nog NIET aangevinkte soorten.
  const seenBirds=SPECIES.filter(s=>sight.has(s.id))
    .sort((a,b)=>a.name.localeCompare(b.name,'nl'));
  const query=search.trim().toLocaleLowerCase('nl');
  const birds=SPECIES.filter(s=>!sight.has(s.id) && (`${s.name} ${s.scientific} ${s.group}`).toLocaleLowerCase('nl').includes(query));
  return `<section class="jb-year-section" aria-labelledby="jb-seen-heading">
    <div class="jb-year-section-heading">
      <h2 id="jb-seen-heading">Al gezien in ${year}</h2>
      <span class="jb-year-section-count">${seenBirds.length} ${seenBirds.length===1?'soort':'soorten'}</span>
    </div>
    ${seenBirds.length
      ? `<div class="jb-list">${seenBirds.map(s=>yearBirdRow(s,sight)).join('')}</div>`
      : `<div class="jb-placeholder">Je hebt nog geen vogels aan je jaarlijst voor ${year} toegevoegd.</div>`}
  </section>
  <section class="jb-year-section jb-search-section" aria-labelledby="jb-add-heading">
    <div class="jb-year-section-heading"><h2 id="jb-add-heading">Nog niet gezien in ${year}</h2></div>
    <div class="jb-tools"><input class="jb-search" id="jb-search" value="${esc(search)}" placeholder="Zoek een vogel of vogelgroep" aria-label="Zoek vogels"></div>
    ${birds.length
      ? `<div class="jb-list">${birds.map(s=>yearBirdRow(s,sight)).join('')}</div>`
      : `<div class="jb-placeholder">${search.trim()?'Geen nog niet geziene vogels gevonden voor deze zoekopdracht.':'Je hebt alle soorten aan je jaarlijst toegevoegd!'}</div>`}
  </section>`;
}
function galleryHtml(kind){
  if(!user)return '<div class="jb-placeholder">Meld je aan bij Instellingen om jaarfoto’s en jaarfilmpjes online te bewaren.</div>';
  const rows=getMedia().filter(m=>m.kind===kind);
  if(!rows.length)return `<div class="jb-placeholder">Nog geen ${kind==='photo'?'jaarfoto’s':'jaarfilmpjes'} voor ${year}. Open een vogel via de jaarlijst om er een toe te voegen.</div>`;
  return `<div class="jb-gallery">${rows.map(m=>{
    const bird=byId.get(m.species_id);
    return `<article class="jb-tile" data-jb-media-card="${m.id}"><div class="jb-media-preview" data-jb-preview="${m.id}"><div class="jb-placeholder">Afbeelding laden…</div></div>
      <div class="jb-tile-info"><strong>${esc(bird?.name||m.species_id)}</strong><button type="button" class="jb-mini" data-jb-detail="${esc(m.species_id)}">Bewerk</button></div></article>`;
  }).join('')}</div>`;
}
function goalHtml(){
  const target=getGoal(), count=getSightings().size;
  const pct=goalPercent(count,target);
  return `<section class="jb-goal" aria-label="Persoonlijk jaardoel voor ${year}">
    <div class="jb-goal-main">
      <div class="jb-goal-header">
        <div>
          <h2 class="jb-goal-title">Jaardoel ${year}</h2>
          <p class="jb-goal-hint">${target
            ? `${count} van ${target} soorten gezien`
            : 'Hoeveel vogelsoorten wil je dit jaar zien?'}</p>
        </div>
        ${target?`<span class="jb-goal-percent" aria-label="${pct} procent van je jaardoel behaald">${pct}%</span>`:''}
      </div>
      ${target
        ? `<div class="jb-goal-track" role="progressbar" aria-label="Voortgang jaardoel" aria-valuemin="0" aria-valuemax="${target}" aria-valuenow="${Math.min(count,target)}"><span style="width:${Math.min(100,pct)}%"></span></div>`
        : `<div class="jb-goal-track jb-goal-track-empty" aria-hidden="true"><span style="width:0%"></span></div>`}
    </div>
    <form class="jb-goal-form" id="jb-goal-form">
      <label for="jb-goal-input">Doel in soorten</label>
      <div class="jb-goal-controls"><input id="jb-goal-input" name="target" inputmode="numeric" type="number" min="1" max="${SPECIES.length}" step="1" placeholder="Bijv. 150" value="${target??''}" required>
      <button class="jb-secondary" type="submit">${target?'Wijzig':'Instellen'}</button>
      ${target?'<button class="jb-goal-delete" type="button" data-jb-remove-goal aria-label="Jaardoel verwijderen">×</button>':''}</div>
    </form>
  </section>`;
}
function mainHtml(){
  const sightings=getSightings();
  return `<div class="jb-heading top"><div><div class="eyebrow">Mijn vogelboek</div><h1>Mijn jaarlijst</h1><div class="muted jb-subtitle">Jouw vogels, foto's en filmpjes van ${year}.</div></div>
  <label class="jb-year-label">Jaar <select class="jb-year" id="jb-year">${yearOptions()}</select></label></div>
  <div class="stats jb-stats"><div class="stat jb-number"><span>Soorten gezien</span><b>${sightings.size}</b></div>
  <div class="stat jb-number"><span>Jaarfoto’s</span><b>${countFor('photo')}</b></div>
  <div class="stat jb-number"><span>Jaarfilmpjes</span><b>${countFor('video')}</b></div></div>
  ${goalHtml()}
  ${!isYearAvailable()?`<div class="jb-notice">${year} begint op 1 januari ${year}. Je kunt nu alvast rondkijken; afvinken kan zodra het jaar begonnen is.</div>`:''}
  ${!user?'<div class="jb-notice">Je jaarlijst staat alleen in deze browser. Maak via <strong>Instellingen</strong> een account om deze online op te slaan. Voor jaarfoto’s en -video’s is inloggen nodig.</div>':''}
  ${user&&(Object.keys(guestData(year)).length || guestGoal(year))?`<button class="jb-secondary jb-year-import" id="jb-import">Importeer mijn lokale jaargegevens${Object.keys(guestData(year)).length?` (${Object.keys(guestData(year)).length} soorten)`:''}</button>`:''}
  ${notice?`<div class="jb-notice ${error?'error':''}" role="status">${esc(notice)}</div>`:''}
  ${loading?'<p class="jb-muted">Jaargegevens laden…</p>':''}
  ${tabsHtml()}
  ${tab==='list'?yearListHtml():tab==='photos'?galleryHtml('photo'):galleryHtml('video')}
  <p class="jb-quiet">Deze jaarlijst heeft eigen opslag. Het afvinken en toevoegen/verwijderen van jaarmedia verandert niets aan je levenslijst of je gewone fotogalerij.</p>`;
}
function draw(force=false){
  const root=document.querySelector('#jb-root');
  if(!root || !location.hash.startsWith('#jaarlijst'))return;
  const next=mainHtml();
  if(force||next!==lastDraw){
    lastDraw=next;
    root.innerHTML=next;
    if(tab!=='list')hydrateMedia();
  }
}
async function hydrateMedia(){
  const y=year;
  for(const card of document.querySelectorAll('#jb-root [data-jb-media-card]')){
    const id=card.dataset.jbMediaCard, m=getMedia().find(x=>x.id===id);
    if(!m || !client)continue;
    const target=card.querySelector('.jb-media-preview');
    if(!target)continue;
    try{
      const url=await mediaUrl(m);
      if(y!==year || !target.isConnected)return;
      target.innerHTML=m.kind==='photo'
        ? `<img loading="lazy" src="${esc(url)}" alt="${esc(byId.get(m.species_id)?.name||'Jaarfoto')}">`
        : `<video controls playsinline preload="metadata" src="${esc(url)}"></video><a class="jb-open-github" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open filmpje op GitHub</a>`;
    }catch(e){if(target.isConnected)target.textContent='Bestand kan niet worden geladen: '+e.message;}
  }
}
function menuSync(){
  // Alle pagina's van de bestaande hoofdapp hebben dezelfde kleine ondertitel.
  // Dit verandert alleen zichtbare tekst, niet de app.js-code of opslag.
  document.querySelectorAll('#app .eyebrow').forEach(el=>{
    if(el.textContent.trim().toLocaleLowerCase('nl')==='mijn persoonlijke natuurdagboek')
      el.textContent='Mijn vogelboek';
  });
  const active=location.hash.startsWith('#jaarlijst');
  document.body.classList.toggle('jb-page',active);
  const main=document.querySelector('#app .main');
  if(!main)return;
  for(const nav of [document.querySelector('#app .nav'), document.querySelector('#app .mobile-nav')]){
    if(!nav||nav.querySelector('[data-jb-open]'))continue;
    const b=document.createElement('button');b.type='button';b.dataset.jbOpen='true';
    b.className='jb-nav-item';b.innerHTML=`<span class="jb-nav-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="M5 5h14a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3Zm-1 5v1h16v-1H4Zm3 3v3h3v-3H7Zm5 0v3h3v-3h-3Z"/><path d="M7 2a1.25 1.25 0 0 1 1.25 1.25V7H5.75V3.25A1.25 1.25 0 0 1 7 2Zm10 0a1.25 1.25 0 0 1 1.25 1.25V7h-2.5V3.25A1.25 1.25 0 0 1 17 2Z"/></svg></span><span>Jaarlijst</span>`;
    nav.appendChild(b);
  }
  document.querySelectorAll('[data-jb-open]').forEach(x=>x.classList.toggle('active',active));
  // De hoofdapp kent de nieuwe hash niet en zou anders 'Overzicht' actief tonen.
  const pageName=location.hash.replace('#','')||'dashboard';
  document.querySelectorAll('#app .nav [data-page],#app .mobile-nav [data-page]').forEach(x=>{
    x.classList.toggle('active',!active&&x.dataset.page===pageName);
  });
  if(active){
    if(!document.getElementById('jb-root')){
      const root=document.createElement('section');root.id='jb-root';main.appendChild(root);lastDraw='';draw(true);
    }
  }else{
    document.getElementById('jb-root')?.remove();lastDraw='';
  }
  addQuickToggle();
  syncQuickToggle();
}
function syncQuickToggle(){
  const input=document.querySelector('[data-jb-modal-check]');
  if(!input)return;
  input.checked=hasYear(input.dataset.jbModalCheck);
  input.disabled=!isYearAvailable();
  const label=input.closest('.jb-modal-toggle')?.querySelector('[data-jb-year-label]');
  if(label)label.textContent=`Voeg toe aan mijn jaarlijst (${year})`;
}
function addQuickToggle(){
  const form=document.querySelector('#obsform');
  if(!form||form.closest('.modal')?.querySelector('[data-jb-modal-check]'))return;
  const heading=form.closest('.modal')?.querySelector('.modalhead h2')?.textContent?.trim();
  const species=SPECIES.find(s=>s.name===heading);
  if(!species)return;
  const wrapper=document.createElement('div');wrapper.className='jb-modal-toggle';
  wrapper.innerHTML=`<label><input type="checkbox" data-jb-modal-check="${esc(species.id)}" ${hasYear(species.id)?'checked':''} ${!isYearAvailable()?'disabled':''}>
    <span data-jb-year-label>Voeg toe aan mijn jaarlijst (${year})</span></label>
    <small style="display:block;color:#9b7482;margin-top:5px">Wordt direct opgeslagen, onafhankelijk van de gewone waarneming. Je hoeft hiervoor niet op 'Opslaan' te klikken.</small>`;
  form.before(wrapper);
}
let renderScheduled=false;
function schedule(){
  if(renderScheduled)return;
  renderScheduled=true;
  requestAnimationFrame(()=>{renderScheduled=false;menuSync();});
}
function openDialog(){
  let d=document.getElementById('jb-dialog');
  if(!d){d=document.createElement('dialog');d.id='jb-dialog';document.body.appendChild(d);}
  return d;
}
async function openDetail(id){
  const s=byId.get(id);if(!s)return;
  liveDialogSpecies=id;
  const rec=getSightings().get(id);
  const files=getMedia().filter(x=>x.species_id===id);
  const dialog=openDialog();
  dialog.innerHTML=`<div class="jb-dialog-inner"><h2>${esc(s.name)}</h2><p class="jb-muted" style="font-size:13px;color:#8b7180">Jaarlijst ${year} · ${esc(s.scientific)}</p>
  <form id="jb-detail-form" data-species="${esc(id)}">
  <label class="jb-field">Waarnemingsdatum (optioneel)<input type="date" name="date" value="${esc(rec?.observed_on||'')}" min="${year}-01-01" max="${year}-12-31" ${!isYearAvailable()?'disabled':''}></label>
  <label class="jb-field">Locatie (optioneel)<input name="location" maxlength="240" value="${esc(rec?.location||'')}" placeholder="Bijvoorbeeld Lauwersmeer" ${!isYearAvailable()?'disabled':''}></label>
  ${user&&rec?`<label class="jb-field">Jaarfoto toevoegen<input type="file" name="photo" accept="image/*" multiple></label>
  <label class="jb-field">GitHub-links naar jaarfilmpjes (één per regel)<textarea name="videoLinks" rows="3" placeholder="https://jouwnaam.github.io/vogelfilmpjes/ijsvogel.mp4"></textarea></label>
  <details class="jb-video-help"><summary>Hoe voeg ik een jaarfilmpje toe via GitHub?</summary>
  <ol><li>Upload het videobestand naar je eigen openbare GitHub-repository, zoals je ook bij de gewone levenslijst doet.</li>
  <li>Plak hierboven de GitHub Pages-link of de link naar het bestand op GitHub. Per regel één video.</li>
  <li>Het filmpje blijft op jouw GitHub-account; in Mijn Vogelboek wordt alleen de link opgeslagen.</li></ol>
  <p>Er is geen maximum aantal videolinks per vogel. Let op: dit zijn openbare GitHub-filmpjes.</p></details>
  <small class="jb-muted">Jaarfoto’s worden afzonderlijk opgeslagen in Supabase. Jaarfilmpjes tellen niet mee bij de bestandsopslag van dit vogelboek.</small>`
    : `<p class="jb-muted">${!rec?'Vink deze vogel eerst aan in de jaarlijst om eigen jaarmedia toe te voegen.':'Maak een account om foto’s en filmpjes veilig online te bewaren.'}</p>`}
  <div class="jb-existing">${files.map(m=>`<div class="jb-existing-row"><span>${m.kind==='photo'?'📷':'🎬'} ${esc(m.filename||m.kind)} ${m.kind==='video'?'· GitHub-link':`(${Math.round(m.size_bytes/1024)} KB)`}</span>
  <button type="button" class="jb-secondary" data-jb-delete-media="${m.id}">Verwijder</button></div>`).join('')}</div>
  <div class="jb-upload-state" id="jb-progress" role="status"></div>
  <div class="jb-actions"><button class="jb-secondary" type="button" data-jb-close>Sluiten</button>
    ${rec?`<button class="jb-secondary" type="button" data-jb-uncheck="${esc(id)}">Uit jaarlijst</button>`:''}
    <button class="jb-action" type="submit" ${!isYearAvailable()?'disabled':''}>Bewaren</button></div></form></div>`;
  if(!dialog.open)dialog.showModal();
}
async function saveDetail(form){
  const id=form.dataset.species;
  const p=document.getElementById('jb-progress');
  const update=s=>{if(p)p.textContent=s;};
  if(processing)return;
  processing=true;
  try{
    update('Jaarwaarneming bewaren…');
    await saveSighting(id,true,{observed_on:form.elements.date.value||null,location:form.elements.location.value||null});
    if(user){
      for(const file of [...(form.elements.photo?.files||[])]){
        update(`Jaarfoto opslaan: ${file.name}`);
        await uploadPhoto(id,file);
      }
      const links=String(form.elements.videoLinks?.value||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
      // Controleer alle links voordat een van de links wordt opgeslagen.
      const verified=links.map(normalizeGitHubVideoUrl);
      for(let i=0;i<verified.length;i++){
        update(`GitHub-jaarfilmpje toevoegen: ${i+1}/${verified.length}`);
        await addGitHubVideo(id,verified[i]);
      }
    }
    report('Jaarwaarneming opgeslagen. Je gewone waarnemingen zijn ongewijzigd.');
    document.getElementById('jb-dialog')?.close();
    liveDialogSpecies=null;
  }catch(e){update(`Opslaan mislukt: ${e.message||e}`);report(e.message||String(e),true);}
  finally{processing=false;}
}

// Events voor alleen de nieuwe UI; app.js hoeft geen nieuwe route te kennen.
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-jb-open],[data-jb-tab],[data-jb-detail],[data-jb-close],[data-jb-uncheck],[data-jb-delete-media],[data-jb-remove-goal],#jb-import');
  if(!b)return;
  e.preventDefault();e.stopPropagation();
  try{
    if(b.hasAttribute('data-jb-open')){location.hash='jaarlijst';schedule();await recheckAuth();}
    else if(b.dataset.jbTab){tab=b.dataset.jbTab;draw(true);}
    else if(b.dataset.jbDetail)await openDetail(b.dataset.jbDetail);
    else if(b.hasAttribute('data-jb-close')){document.getElementById('jb-dialog')?.close();liveDialogSpecies=null;}
    else if(b.dataset.jbUncheck){await saveSighting(b.dataset.jbUncheck,false);document.getElementById('jb-dialog')?.close();liveDialogSpecies=null;}
    else if(b.dataset.jbDeleteMedia)await deleteMedia(b.dataset.jbDeleteMedia);
    else if(b.hasAttribute('data-jb-remove-goal')){
      if(confirm(`Wil je het jaardoel voor ${year} verwijderen? Je waarnemingen blijven bestaan.`)){
        await saveGoal(null);report('Jaardoel verwijderd; je vogels blijven bewaard.');
      }
    }
    else if(b.id==='jb-import')await importGuest();
  }catch(x){report(x.message||String(x),true);}
});
document.addEventListener('change',async e=>{
  const t=e.target;
  try{
    if(t.id==='jb-year'){
      year=Number(t.value);sessionStorage.setItem('jb-selected-year',String(year));
      notice='';signedCache.clear();await reloadYear();
    }else if(t.hasAttribute('data-jb-check')||t.hasAttribute('data-jb-modal-check')){
      const id=t.dataset.jbCheck||t.dataset.jbModalCheck;
      const was=hasYear(id);
      try{await saveSighting(id,t.checked);}catch(e){t.checked=was;throw e;}
    }
  }catch(x){report(x.message||String(x),true);}
});
document.addEventListener('input',e=>{
  if(e.target.id!=='jb-search')return;
  const pos=e.target.selectionStart;
  search=e.target.value;
  draw(true);
  const target=document.getElementById('jb-search');
  target?.focus();target?.setSelectionRange(pos,pos);
});
document.addEventListener('submit',async e=>{
  if(e.target.id==='jb-goal-form'){
    e.preventDefault();e.stopPropagation();
    const raw=e.target.elements.target.value.trim();
    const target=Number(raw);
    try{
      if(!/^\d+$/.test(raw))throw Error('Vul een heel aantal vogelsoorten in.');
      await saveGoal(target);
      report(`Jaardoel voor ${year} opgeslagen.`);
    }catch(x){report(x.message||String(x),true);}
    return;
  }
  if(e.target.id!=='jb-detail-form')return;
  e.preventDefault();e.stopPropagation();
  await saveDetail(e.target);
});
document.addEventListener('click',e=>{
  if(e.target===document.getElementById('jb-dialog')){e.target.close();liveDialogSpecies=null;}
});
window.addEventListener('hashchange',()=>{schedule();if(location.hash.startsWith('#jaarlijst'))recheckAuth();});
window.addEventListener('focus',recheckAuth);
const app=document.getElementById('app');
if(app)new MutationObserver(schedule).observe(app,{childList:true,subtree:true});
schedule();initializeAuth();
