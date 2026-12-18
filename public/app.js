const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeURL=s=>{try{const u=new URL(s,location.origin);return ['https:','http:'].includes(u.protocol)?u.href:'/assets/hero.jpg'}catch{return '/assets/hero.jpg'}};

const bootstrap=JSON.parse(document.getElementById('site-data').textContent);let items=bootstrap.properties;
const isProduct=!!$('#product-main'),params=new URLSearchParams(location.search);let category=params.get('category')||params.get('filter')||'all',page=0,current=null,galleryIndex=0,galleryPaused=false,galleryTimer,compactIndex=0,compactPaused=false,heroIndex=0,heroPaused=false,heroTimer,settings={};
const moduleView=!isProduct && !!params.get('category') && $$('header nav [data-cat]').some(a=>a.dataset.cat===category);
function pageSize(){return innerWidth<=480?1:innerWidth<=1100?2:3}
function newest(list){return list.map((p,i)=>({...p,_order:i})).sort((a,b)=>(Date.parse(b.created_at)||0)-(Date.parse(a.created_at)||0)||b._order-a._order)}
const foldStreet=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();
function matching(){const q=foldStreet(($('#search')?.value||'').trim());return items.filter(p=>(category==='all'||p.category===category)&&foldStreet([p.id,p.title,p.street,p.ward,p.city,p.nearby_streets].join(' ')).includes(q))}
function render(selectedIndex){if(isProduct||!$('#properties'))return;const list=matching(),size=pageSize();page=Math.min(page,Math.max(0,Math.ceil(list.length/size)-1));const shown=list.slice(page*size,(page+1)*size);$('#properties').innerHTML=shown.length?shown.map(p=>`<a class="property" href="${esc(p.url)}" aria-label="Xem ${esc(p.title)}"><div class="card-photo"><img loading="lazy" draggable="false" src="${esc(safeURL(p.image))}" alt="${esc(p.title)}">${p.demo?'<span class="badge">HỒ SƠ MINH HỌA</span>':p.postedMonth?'<span class="badge" style="text-transform:none;font-size:12px;letter-spacing:.04em">'+esc(p.postedMonth)+'</span>':''}<span class="card-open">→</span></div><div class="card-body"><div class="card-meta"><span>${esc(p.category==='Hotel/Motel'?'Khách sạn/Nhà hàng':p.category)}</span><span>${esc(p.id)}</span></div><h3 title="${esc(p.title)}">${esc(p.title)}</h3><p class="address">${esc(p.street)} · ${esc(p.city)}</p><div class="card-bottom"><span>${esc(p.area)} m² · MT ${esc(p.frontage)} m</span><strong>${esc(p.price)}</strong></div></div></a>`).join(''):'<p>Chưa tìm thấy bất động sản phù hợp. Vui lòng liên hệ Sơn thẩm nhà.</p>';$('#collection-count').textContent=list.length?`${page*size+1}–${Math.min((page+1)*size,list.length)} / ${list.length} bất động sản`:'0 bất động sản';$('#collection-prev').disabled=page===0;$('#collection-next').disabled=(page+1)*size>=list.length;showcase(list,selectedIndex??page*size);$$('[data-filter]').forEach(b=>{b.classList.toggle('selected',b.dataset.filter===category);b.setAttribute('aria-pressed',b.dataset.filter===category)})}
function filter(c){
 category=c;page=0;
 const url=new URL(location.href);
 if(c==='all')url.searchParams.delete('filter');
 else url.searchParams.set('filter',c);
 url.hash='collection';
 history.replaceState(null,'',url);
 render();
}
if(!isProduct&&$('#properties')){
 const hotelTab=$('[data-filter="Hotel/Motel"]');
 if(hotelTab)hotelTab.textContent='Khách sạn/Nhà hàng';
 const logo=$('header > a');
 if(logo)logo.href='/';
 for(const a of $$('header nav [data-cat]'))a.href='/?category='+encodeURIComponent(a.dataset.cat);
 document.body.classList.toggle('category-page',moduleView);
 if(moduleView){
  const link=$$('header nav [data-cat]').find(a=>a.dataset.cat===category);
  link.setAttribute('aria-current','page');
  const heading=$('#collection .section-top');
  heading.innerHTML='<div><a class="back-home" href="/#collection">← Tất cả bất động sản</a><h1></h1></div>';
  heading.querySelector('h1').textContent=category==='Hotel/Motel'?'Khách sạn / Nhà hàng':link.textContent.trim();
  document.title=heading.querySelector('h1').textContent+' | BĐS Hàng Hiệu';
 }else{
  $$('[data-filter]').forEach(b=>b.onclick=()=>filter(b.dataset.filter));
 }
 $('#search').oninput=()=>{page=0;render()};$('#collection-prev').onclick=()=>{page--;render()};$('#collection-next').onclick=()=>{page++;render()};let resizeTimer;addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{page=0;render()},150)});}
if(params.get('inquiry') && $('#lead-form')){$('#lead-form [name=needs]').value='Tôi muốn kiểm tra hiện trạng BĐS '+params.get('inquiry')+'.';$('#lead-form [name=intent]').value='Kiểm tra sản phẩm có sẵn'}
if($('.menu')) $('.menu').onclick=()=>{$('nav').classList.toggle('open');$('.menu').setAttribute('aria-expanded',$('nav').classList.contains('open'))};
function startHero(){if(isProduct||moduleView||!$('#pause'))return;clearInterval(heroTimer);heroPaused=false;$('#pause').textContent='Dừng';$('#pause').setAttribute('aria-label','Tạm dừng trình chiếu');heroTimer=setInterval(()=>{if(heroPaused||document.hidden)return;const images=$$('.hero-images img');heroIndex=(heroIndex+1)%images.length;images.forEach((im,i)=>im.classList.toggle('active',i===heroIndex));$('#slide-num').textContent=String(heroIndex+1).padStart(2,'0')},2000);$('#pause').onclick=()=>{heroPaused=!heroPaused;$('#pause').textContent=heroPaused?'Chạy':'Dừng';$('#pause').setAttribute('aria-label',heroPaused?'Tiếp tục trình chiếu':'Tạm dừng trình chiếu')}}
function product(){current=items.find(x=>x.id===bootstrap.productId);if(!current||!$('.compact-cover'))return;$('.compact-cover').onclick=()=>openGallery(compactIndex);$$('.compact-thumbs button').forEach(b=>b.onclick=()=>openGallery(Number(b.dataset.index)));$('#compact-pause').onclick=()=>{compactPaused=!compactPaused;$('#compact-pause').textContent=compactPaused?'Tiếp tục':'Tạm dừng'};setInterval(()=>{if(!compactPaused&&!document.hidden&&!$('#lightbox').open){compactIndex=(compactIndex+1)%current.images.length;$('#compact-image').src=safeURL(current.images[compactIndex]);$$('.compact-thumbs button').forEach((b,i)=>b.classList.toggle('active',i===compactIndex))}},2000)}
function scheduleGallery(){clearInterval(galleryTimer);galleryTimer=setInterval(()=>{if($('#lightbox').open&&!galleryPaused&&!document.hidden)step(1,false)},2000)}
function openGallery(i){galleryIndex=i;galleryPaused=false;$('#viewer-id').textContent=current.id;$('#viewer-watermark').textContent=current.id+' · Sơn thẩm nhà';$('#viewer-thumbs').innerHTML=current.images.map((im,j)=>`<button data-index="${j}" aria-label="Chọn ảnh ${j+1}"><img src="${esc(safeURL(im))}" alt="Ảnh ${j+1}" draggable="false"></button>`).join('');$$('#viewer-thumbs button').forEach(b=>b.onclick=()=>{galleryIndex=Number(b.dataset.index);updateGallery();scheduleGallery()});updateGallery();$('#lightbox').showModal();document.body.classList.add('modal-open');scheduleGallery()}
function updateGallery(){const im=$('#viewer-image');im.style.opacity='0';im.onload=()=>{im.style.opacity='1'};im.src=safeURL(current.images[galleryIndex]);im.alt=current.id+' — ảnh '+(galleryIndex+1);if(im.complete)im.style.opacity='1';$('#viewer-count').textContent=String(galleryIndex+1).padStart(2,'0')+' / '+String(current.images.length).padStart(2,'0');$('#gallery-pause').textContent=galleryPaused?'Tiếp tục':'Tạm dừng';$$('#viewer-thumbs button').forEach((b,i)=>{b.classList.toggle('active',i===galleryIndex);b.setAttribute('aria-pressed',i===galleryIndex)})}
function step(n,manual=true){galleryIndex=(galleryIndex+n+current.images.length)%current.images.length;updateGallery();if(manual)scheduleGallery()}
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);$('#gallery-pause').onclick=()=>{galleryPaused=!galleryPaused;updateGallery();scheduleGallery()};$('#lightbox .close').onclick=()=>$('#lightbox').close();$('#lightbox').addEventListener('close',()=>{clearInterval(galleryTimer);document.body.classList.remove('modal-open')});document.addEventListener('keydown',e=>{if($('#lightbox').open){if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)}});
document.addEventListener('contextmenu',e=>{if(e.target.closest('img,.hero-images,.card-photo,.compact-cover,.viewer-stage'))e.preventDefault()});document.addEventListener('dragstart',e=>{if(e.target.tagName==='IMG')e.preventDefault()});

function applySettings(s){settings=s;$$('[data-cms]').forEach(el=>{if(Object.hasOwn(s,el.dataset.cms))el.textContent=s[el.dataset.cms]});$$('[data-cms-image]').forEach(el=>{if(s[el.dataset.cmsImage])el.src=safeURL(s[el.dataset.cmsImage])});if(!isProduct&&s.seo_title)document.title=s.seo_title;for(const [key,selector] of Object.entries({seo_description:'meta[name="description"]',og_title:'meta[property="og:title"]',og_description:'meta[property="og:description"]',og_image:'meta[property="og:image"]'})){if(s[key]&&$(selector))$(selector).content=key==='og_image'?safeURL(s[key]):s[key]}}
startHero();if(isProduct)product();else render();
// Server endpoint: the browser never receives a Google Apps Script URL or secret.
let turnstileWidget=null;
window.onTurnstileLoad=()=>{if(bootstrap.turnstileSiteKey&&$('#turnstile-widget'))turnstileWidget=window.turnstile.render('#turnstile-widget',{sitekey:bootstrap.turnstileSiteKey,action:'lead',theme:'light',size:'flexible'});};
if(window.turnstile)window.onTurnstileLoad();
if($('#lead-form')){
 let pendingId='',pendingPayload='';
 const phoneInput=$('#lead-form input[name=phone]');
 const checkPhone=()=>phoneInput.setCustomValidity(/^0[0-9]{9}$/.test(phoneInput.value)?'':'Số điện thoại phải gồm đúng 10 chữ số và bắt đầu bằng số 0.');
 phoneInput.addEventListener('input',checkPhone);
 phoneInput.addEventListener('invalid',checkPhone);
 $('#lead-form').onsubmit=async e=>{
  e.preventDefault();const form=e.target,status=$('#form-status'),button=form.querySelector('button[type=submit]');
  if(!bootstrap.leadsEnabled){status.textContent='Biểu mẫu chưa hoạt động. Vui lòng gọi Hotline.';return;}
  const data=Object.fromEntries(new FormData(form));delete data['cf-turnstile-response'];data.consent=form.querySelector('input[type=checkbox]').checked;
  checkPhone();if(!form.reportValidity())return;
  const payload=JSON.stringify(data);if(payload!==pendingPayload){pendingId=crypto.randomUUID();pendingPayload=payload;}
  data.requestId=pendingId;data.turnstileToken=turnstileWidget!==null?window.turnstile.getResponse(turnstileWidget):'';
  button.disabled=true;status.textContent='Đang tiếp nhận yêu cầu…';
  try{const r=await fetch('/api/leads',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(35000)});const result=await r.json();if(!r.ok||!result.ok)throw Error(result.error||'Chưa xác nhận được yêu cầu.');status.textContent=result.message+' Mã tiếp nhận: '+result.requestId.slice(0,8);form.reset();pendingId='';pendingPayload='';}
  catch(err){status.textContent=err.name==='TimeoutError'?'Chưa xác nhận được kết quả. Anh/chị có thể gửi lại cùng yêu cầu hoặc gọi Hotline.':err.message;}
  finally{button.disabled=false;if(turnstileWidget!==null)window.turnstile.reset(turnstileWidget);}
 };
}


// Category showcase, using the same filtered records as the collection.
function showcase(list, start) {
 let stage = $('#hh-stage');
 if (!stage) {
  stage = document.createElement('div');
  stage.id = 'hh-stage';
  $('.collection-controls').before(stage);
 }
 stage.removeAttribute('aria-busy');
 delete stage.dataset.active;
 stage.dispose?.();stage.onkeydown=null;
 stage.replaceChildren();
 // Empty categories use site artwork only, never listings from another category.
 const illustrative=moduleView && category!=='all' && !list.length && !$('#search')?.value.trim();
 if(illustrative){
   const images=[...new Set($$('.hero-images img').map(img=>img.getAttribute('src')).filter(Boolean))];
   if(images.length<2)images.push(...["/assets/hero-banner-01.webp","/assets/hero-banner-02.webp","/assets/hero-banner-03.webp","/assets/hero-banner-04.webp","/assets/hero-banner-05.webp","/assets/hero-banner-06.webp"]);
   if(images.length)list=[{id:'',title:'Sản phẩm đang được cập nhật',image:images[0],images}];
 }
 stage.hidden = !moduleView || category === 'all' || !list.length;
 if (stage.hidden) return;

 const photos=list.length===1 ? [...new Set([list[0].image,...(list[0].images||[])].filter(Boolean))] : [];
 const single=photos.length>1;
 const photo = (p) => esc(safeURL(p.image || p.images?.[0]));
 const info = p => [p.street,p.city,p.area && p.area+' m²',p.frontage && 'MT '+p.frontage+' m'].filter(Boolean).map(esc).join(' · ');
 function preview(p) {
   if(illustrative){location.assign('/?page=contact');return;}
  const modal = document.createElement('dialog');
  modal.className = 'hh-modal';
  modal.setAttribute('aria-label','Xem nhanh '+p.title);
  const photos = [...new Set([p.image,...(p.images||[])].filter(Boolean))];
  modal.innerHTML = `<button class="hh-close" aria-label="Đóng">×</button>
   <div class="hh-layout"><div><img class="hh-main" src="${photo(p)}" alt="${esc(p.title)}">
   <div class="hh-thumbs">${photos.map((src,i)=>`<button aria-label="Ảnh ${i+1}" aria-pressed="${i===0}"><img src="${esc(safeURL(src))}" alt=""></button>`).join('')}</div></div>
   <div class="hh-copy"><small>${p.demo?'MINH HỌA · ':''}${esc(p.id)}</small>
   <h3 title="${esc(p.title)}">${esc(p.title)}</h3><p>${info(p)}</p><strong>${esc(p.price)}</strong>
   <a class="hh-action" href="${esc(safeURL(p.url))}">Xem hồ sơ →</a>
   <button class="hh-contact">Liên hệ tư vấn</button></div></div>`;
  document.body.append(modal);
  modal.querySelector('.hh-close').onclick = ()=>modal.close();
  modal.onclick = e=>{if(e.target===modal)modal.close()};
  modal.onclose = ()=>{modal.remove();schedule()};
  const thumbs = modal.querySelectorAll('.hh-thumbs button');
  thumbs.forEach((b,i)=>b.onclick=()=>{
   modal.querySelector('.hh-main').src=safeURL(photos[i]);
   thumbs.forEach(t=>t.setAttribute('aria-pressed',t===b));
  });
  modal.querySelector('.hh-contact').onclick=()=>{
   modal.close();
   location.assign('/?page=contact&inquiry='+encodeURIComponent(p.id));
  };
  modal.showModal();
 }

 const slides=single?photos.map(image=>({...list[0],image})):list;
 const n=slides.length, depth=n===1?0:Math.max(1,Math.min(4,Math.floor((n-1)/2)));
 let position=single?0:Math.min(start,n-1),timer,paused=false;
 const wrap=i=>(i%n+n)%n;
 const cleanup=new AbortController();
 const listen=(el,type,fn)=>el.addEventListener(type,fn,{signal:cleanup.signal});
 stage.dispose=()=>{clearTimeout(timer);cleanup.abort()};
 stage.classList.add('hh-perspective');
 stage.setAttribute('role','region');
 stage.setAttribute('aria-label','Bộ sưu tập '+category);
 stage.innerHTML=`<style>
.category-page #hh-stage.hh-perspective:not([hidden]){display:block;margin:12px auto 26px;text-align:center;container-type:inline-size;padding:0 0 22px}
.hh-track{position:relative;height:30cqw;overflow:hidden;isolation:isolate;touch-action:pan-y pinch-zoom;user-select:none}
#hh-stage .hh-panel{position:absolute;top:46%;left:50%;width:44%;aspect-ratio:16/9;overflow:hidden;border-radius:5px;background:#d4c6af;transform:translate(-50%,-50%) translateX(var(--x)) perspective(70cqw) rotateY(var(--angle)) scale(var(--scale));box-shadow:0 1cqw 1.75cqw -1cqw #36210b66;transition:transform .92s cubic-bezier(.22,.72,.18,1),opacity .7s,filter .8s;filter:brightness(.84);backface-visibility:hidden}
#hh-stage .hh-panel[data-place="0"]{filter:none;box-shadow:0 1.15cqw 2cqw -1cqw #36210b80}
.hh-panel img{width:100%;height:100%;display:block;object-fit:cover;pointer-events:none;transition:transform 1.2s}
.hh-panel:focus-visible{outline:3px solid #bb8835;outline-offset:-4px}
@media(hover:hover){.hh-panel:hover img{transform:scale(1.045)}#hh-stage .hh-panel:hover{filter:none}}
.hh-transport{display:flex;align-items:center;justify-content:center;gap:14px;margin:0 auto 12px}
#hh-stage .hh-transport button{display:grid;place-items:center;border:1px solid #94704475;background:transparent;color:inherit;border-radius:50%;width:39px;height:39px;font:20px Georgia}
#hh-stage .hh-transport button:hover{background:#231f19;color:#ffe1a2}
#hh-stage .hh-transport .hh-play{font:13px Arial}
.hh-counter{font:500 12px Arial;letter-spacing:.12em;font-variant-numeric:tabular-nums}
.hh-counter i{display:inline-block;width:48px;height:1px;background:#b99a65;vertical-align:middle;margin:0 10px}
.category-page #hh-stage.hh-perspective .hh-caption{margin:auto;text-align:center;max-width:850px}
.hh-perspective .hh-caption h3{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.7em;align-content:center}
.hh-perspective .hh-caption p{margin:4px 0 12px}
@media(max-width:760px){.hh-track{height:48cqw}#hh-stage .hh-panel{width:69%;aspect-ratio:16/10}.hh-transport{gap:10px}.hh-transport button{touch-action:manipulation}.hh-perspective .hh-caption p{min-height:3.3em}}
@media(prefers-reduced-motion:reduce){#hh-stage .hh-panel,.hh-panel img{transition:none}}
 </style><div class="hh-track"></div>
 ${n>1?'<div class="hh-transport"><button aria-label="Trước">←</button><span class="hh-counter"></span><button aria-label="Tiếp theo">→</button><button class="hh-play"></button></div>':''}
 <div class="hh-caption"><small></small><h3></h3><p></p><button class="hh-action">Xem nhanh →</button></div>`;
 const track=stage.querySelector('.hh-track'),caption=stage.querySelector('.hh-caption');
 const panelCount=depth*2+1;
 let slots=[];
 function place(b,k){
   const d=Math.abs(k),sign=Math.sign(k);
   const x=(depth===1?[0,78,130]:depth===2?[0,65,98,136]:[0,59,77,95,115,149])[d],scale=[1,.59,.66,.75,.86,.95][d];
   b.style.setProperty('--x',sign*x+'%');
   b.style.setProperty('--scale',scale);
   b.style.setProperty('--angle',-sign*(d===1?43:49)+'deg');
   b.style.zIndex=d?d:10;
   b.dataset.place=k;
   b.tabIndex=d?-1:0;
 }
 function panel(k){
   const b=document.createElement('button'),p=slides[wrap(position+k)];
   b.className='hh-panel';
   b.setAttribute('aria-label',illustrative?'Liên hệ tư vấn':'Xem '+p.title);
   b.innerHTML=`<img draggable="false" decoding="async" src="${photo(p)}" alt="">`;
   b.onclick=()=>preview(p);
   place(b,k);track.append(b);return b;
 }
 function schedule(){
   clearTimeout(timer);
   if(n<2||paused||document.hidden||cleanup.signal.aborted)return;
   timer=setTimeout(()=>{
     if(!document.querySelector('dialog[open]')&&!drag)stepBy(1);
     else schedule();
   },3000);
 }
 function describe(){
   const p=slides[position];
   stage.dataset.active=p.id;
   caption.querySelector('small').textContent=illustrative?'ẢNH MINH HỌA':(p.demo?'MINH HỌA · ':'')+[p.postedMonth,p.price].filter(Boolean).join('  ·  ');
   const title=caption.querySelector('h3');
   title.textContent=title.title=p.title;
   caption.querySelector('p').innerHTML=info(p);
   if(illustrative)caption.querySelector('button').textContent='Liên hệ tư vấn →';
   caption.querySelector('button').onclick=()=>preview(p);
   if(n>1)stage.querySelector('.hh-counter').innerHTML=(single?'Ảnh ':'')+String(position+1).padStart(2,'0')+'<i></i>'+String(n).padStart(2,'0');
   $$('#properties .property').forEach((card,i)=>card.classList.toggle('hh-current',list[page*pageSize()+i]?.id===p.id));
   schedule();
 }
 function stepBy(dir){
   if(n<2)return;
   const outgoing=dir>0?slots.shift():slots.pop();
   outgoing.style.pointerEvents='none';
   outgoing.setAttribute('aria-hidden','true');
   outgoing.style.opacity=0;
   place(outgoing,-dir*(depth+1));
   setTimeout(()=>outgoing.remove(),950);
   const fresh=panel(dir*(depth+1));
   fresh.style.opacity=0;
   if(dir>0)slots.push(fresh);else slots.unshift(fresh);
   fresh.getBoundingClientRect();
   fresh.style.opacity=1;
   position=wrap(position+dir);
   slots.forEach((b,i)=>place(b,i-depth));
   describe();
 }
 let drag=null;
 if(n>1){
   const [prev,next,play]=stage.querySelectorAll('.hh-transport button');
   prev.onclick=()=>stepBy(-1);next.onclick=()=>stepBy(1);
   const label=()=>{play.textContent=paused?'▶':'Ⅱ';play.setAttribute('aria-label',paused?'Phát tự động':'Tạm dừng')};
   play.onclick=()=>{paused=!paused;label();schedule()};label();
   track.onpointerdown=e=>{drag=[e.clientX,e.clientY];e.target.setPointerCapture?.(e.pointerId)};
   track.onlostpointercapture=track.onpointercancel=()=>{drag=null};
   track.onpointerup=e=>{
     if(!drag)return;
     const [x,y]=drag;drag=null;
     if(Math.abs(e.clientX-x)>35&&Math.abs(e.clientX-x)>Math.abs(e.clientY-y)){
       track.addEventListener('click',ev=>ev.stopImmediatePropagation(),{capture:true,once:true,signal:AbortSignal.timeout(300)});
       stepBy(e.clientX<x?1:-1);
     }
     
   };
   stage.onkeydown=e=>{
     if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
     e.preventDefault();stepBy(e.key==='ArrowLeft'?-1:1);slots[depth].focus({preventScroll:true});
   };
   listen(document,'visibilitychange',schedule);
   listen(window,'pageshow',()=>{paused=false;drag=null;label();schedule()});
 }
 slots=Array.from({length:panelCount},(_,i)=>panel(i-depth));describe();
 $$('#properties .property').forEach((card,i)=>{
   card.onclick=e=>{
     if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
     e.preventDefault();preview(list[page*pageSize()+i]);
   };
 });
}
function followCatalog(){
 const status=document.createElement('small');
 status.className='hh-sync';
 $('.collection-controls').before(status);
 if(bootstrap.demo){status.textContent='Bộ sưu tập minh họa';return}
 let busy=false, last=Date.now();
 const signature=rows=>JSON.stringify(rows.map(p=>[p.id,p.postedMonth,p.category,p.title,p.street,p.city,p.ward,p.nearby_streets,p.area,p.frontage,p.price,p.image,p.images,p.url]));
 async function refresh(){
  if(busy || document.hidden || Date.now()-last<60000 || $('dialog[open],#hh-stage[aria-busy]'))return;
  busy=true;
  try{
   const response=await fetch('/api/catalog',{cache:'no-store',signal:AbortSignal.timeout(15000)});
   if(!response.ok)throw Error();
   const {properties}=await response.json();
   if(!Array.isArray(properties)||properties.some(p=>p.demo || !p.url || !Array.isArray(p.images)))throw Error();
   if($('dialog[open],#hh-stage[aria-busy]'))return;
   if(signature(properties)!==signature(items)){
    const id=$('#hh-stage')?.dataset.active;
    items=properties;
    const index=matching().findIndex(p=>p.id===id);
    if(index>=0)page=Math.floor(index/pageSize());
    render(index>=0?index:undefined);
   }
   status.textContent='';
  }catch{
   status.textContent='Chưa cập nhật được danh sách. Vui lòng xác nhận lại giá và tình trạng sản phẩm.';
  }finally{last=Date.now();busy=false}
 }
 setInterval(refresh,30000);
 document.addEventListener('visibilitychange',refresh);
 window.addEventListener('pageshow',refresh);
}
if(!isProduct && $('#properties'))followCatalog();

(function protectPublishedContent() {
  if (!document.head || !document.createElement) return;
  const style = document.createElement('style');
  style.textContent = 'body,body *{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important}img,picture,a{-webkit-user-drag:none}body :is(input,textarea,select,[contenteditable]:not([contenteditable=false])),body [contenteditable]:not([contenteditable=false]) *{-webkit-user-select:text!important;user-select:text!important;-webkit-touch-callout:default!important}';
  document.head.appendChild(style);
  function protect(event) {
    const target = event.target;
    if (target?.closest && (target.isContentEditable || target.closest('input,textarea,select'))) return;
    if (event.type === 'keydown' && (!(event.ctrlKey || event.metaKey) || !['c','x','s','a','insert'].includes(event.key.toLowerCase()))) return;
    event.preventDefault();
  }
  for (const type of ['contextmenu','dragstart','selectstart','copy','cut','keydown']) {
    document.addEventListener(type, protect, true);
  }
})();
