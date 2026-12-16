const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeURL=s=>{try{const u=new URL(s,location.origin);return ['https:','http:'].includes(u.protocol)?u.href:'/assets/hero.jpg'}catch{return '/assets/hero.jpg'}};

const bootstrap=JSON.parse(document.getElementById('site-data').textContent);let items=bootstrap.properties;
const isProduct=!!$('#product-main'),params=new URLSearchParams(location.search);let category=params.get('category')||params.get('filter')||'all',page=0,current=null,galleryIndex=0,galleryPaused=false,galleryTimer,compactIndex=0,compactPaused=false,heroIndex=0,heroPaused=false,heroTimer,settings={};
const moduleView=!isProduct && !!params.get('category') && $$('header nav [data-cat]').some(a=>a.dataset.cat===category);
function shortTitle(p){
 const title=p.title.replace(/🔥/gu,'').trim();
 if(title.length<=62 || !p.street)return title;
 const name={'Hotel/Motel':'Khách sạn / Nhà hàng','Thổ Cư/Nhà Phố':'Nhà phố','Biệt Thự/Liền Kề':'Biệt thự / Liền kề','Đất Vàng':'Đất vàng'}[p.category];
 return name+' · '+p.street;
}
function pageSize(){return innerWidth<=480?1:innerWidth<=1100?2:3}
function newest(list){return list.map((p,i)=>({...p,_order:i})).sort((a,b)=>(Date.parse(b.created_at)||0)-(Date.parse(a.created_at)||0)||b._order-a._order)}
const foldStreet=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();
function matching(){const q=foldStreet(($('#search')?.value||'').trim());return items.filter(p=>(category==='all'||p.category===category)&&foldStreet([p.id,p.title,p.street,p.ward,p.city,p.nearby_streets].join(' ')).includes(q))}
function render(selectedIndex){if(isProduct||!$('#properties'))return;const list=matching(),size=pageSize();page=Math.min(page,Math.max(0,Math.ceil(list.length/size)-1));const shown=list.slice(page*size,(page+1)*size);$('#properties').innerHTML=shown.length?shown.map(p=>`<a class="property" href="${esc(p.url)}" aria-label="Xem ${esc(p.title)}"><div class="card-photo"><img loading="lazy" draggable="false" src="${esc(safeURL(p.image))}" alt="${esc(p.title)}">${p.demo?'<span class="badge">HỒ SƠ MINH HỌA</span>':p.postedMonth?'<span class="badge" style="text-transform:none;font-size:12px;letter-spacing:.04em">'+esc(p.postedMonth)+'</span>':''}<span class="card-open">→</span></div><div class="card-body"><div class="card-meta"><span>${esc(p.category==='Hotel/Motel'?'Khách sạn/Nhà hàng':p.category)}</span><span>${esc(p.id)}</span></div><h3 title="${esc(p.title)}">${esc(shortTitle(p))}</h3><p class="address">${esc(p.street)} · ${esc(p.city)}</p><div class="card-bottom"><span>${esc(p.area)} m² · MT ${esc(p.frontage)} m</span><strong>${esc(p.price)}</strong></div></div></a>`).join(''):'<p>Chưa tìm thấy bất động sản phù hợp. Vui lòng liên hệ Sơn thẩm nhà.</p>';$('#collection-count').textContent=list.length?`${page*size+1}–${Math.min((page+1)*size,list.length)} / ${list.length} bất động sản`:'0 bất động sản';$('#collection-prev').disabled=page===0;$('#collection-next').disabled=(page+1)*size>=list.length;showcase(list,selectedIndex??page*size);$$('[data-filter]').forEach(b=>{b.classList.toggle('selected',b.dataset.filter===category);b.setAttribute('aria-pressed',b.dataset.filter===category)})}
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
 $('#search').oninput=()=>{page=0;render()};$('#collection-prev').onclick=()=>{page--;render()};$('#collection-next').onclick=()=>{page++;render()};let resizeTimer;addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{page=0;render()},150)});if(params.get('inquiry')){$('#lead-form [name=needs]').value='Tôi muốn kiểm tra hiện trạng BĐS '+params.get('inquiry')+'.';$('#lead-form [name=intent]').value='Kiểm tra sản phẩm có sẵn'}}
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
 stage.replaceChildren();
 stage.hidden = !moduleView || category === 'all' || !list.length;
 if (stage.hidden) return;
 let index = start;
 let frame=0;
 const photos=list.length===1 ? [...new Set([list[0].image,...(list[0].images||[])].filter(Boolean))] : [];
 const single=photos.length>1;
 const photo = (p) => esc(safeURL(p.image || p.images?.[0]));
 const info = p => [p.street,p.city,p.area && p.area+' m²',p.frontage && 'MT '+p.frontage+' m'].filter(Boolean).map(esc).join(' · ');
 function preview(p) {
  const modal = document.createElement('dialog');
  modal.className = 'hh-modal';
  modal.setAttribute('aria-label','Xem nhanh '+p.title);
  const photos = [...new Set([p.image,...(p.images||[])].filter(Boolean))];
  modal.innerHTML = `<button class="hh-close" aria-label="Đóng">×</button>
   <div class="hh-layout"><div><img class="hh-main" src="${photo(p)}" alt="${esc(p.title)}">
   <div class="hh-thumbs">${photos.map((src,i)=>`<button aria-label="Ảnh ${i+1}" aria-pressed="${i===0}"><img src="${esc(safeURL(src))}" alt=""></button>`).join('')}</div></div>
   <div class="hh-copy"><small>${p.demo?'MINH HỌA · ':''}${esc(p.id)}</small>
   <h3 title="${esc(p.title)}">${esc(shortTitle(p))}</h3><p>${info(p)}</p><strong>${esc(p.price)}</strong>
   <a class="hh-action" href="${esc(safeURL(p.url))}">Xem hồ sơ →</a>
   <button class="hh-contact">Liên hệ tư vấn</button></div></div>`;
  document.body.append(modal);
  modal.querySelector('.hh-close').onclick = ()=>modal.close();
  modal.onclick = e=>{if(e.target===modal)modal.close()};
  modal.onclose = ()=>modal.remove();
  const thumbs = modal.querySelectorAll('.hh-thumbs button');
  thumbs.forEach((b,i)=>b.onclick=()=>{
   modal.querySelector('.hh-main').src=safeURL(photos[i]);
   thumbs.forEach(t=>t.setAttribute('aria-pressed',t===b));
  });
  modal.querySelector('.hh-contact').onclick=()=>{
   modal.close();
   const field=$('#lead-form [name=needs]');
   if(field && !field.value) field.value='Tôi muốn tìm hiểu '+p.title+' ('+p.id+').';
   $('#contact')?.scrollIntoView();
   field?.focus({preventScroll:true});
  };
  modal.showModal();
 }
 function draw() {
  const n=single?photos.length:list.length;
  const p=single?{...list[0],image:photos[frame]}:list[index];
  const side = delta => {
   return `<button class="hh-side" aria-label="${single?(delta<0?'Ảnh trước':'Ảnh tiếp theo'):(delta<0?'Tài sản trước':'Tài sản tiếp theo')}" ${n===1?'disabled':''}>${n>1?`<span>${delta<0?'←':'→'}</span>`:''}</button>`;
  };
  stage.dataset.active=p.id;
  const slices=[-2,-1,0,1,2].map(offset=>{
   const neighbor=list[(index+offset+2*n)%n];
   const src=single ? photos[(frame+offset+2*n)%n] : neighbor.image;
   const angle=-60*offset;
   return `<div class="hh-slice" style="transform:rotate(${angle}deg)"><img data-angle="${angle}" style="transform:rotate(${-angle}deg)" src="${esc(safeURL(src))}" alt="" draggable="false"></div>`;
  }).join('');
  stage.innerHTML=`<div class="hh-fan"><div class="hh-rotor">${slices}</div>${side(-1)}<button class="hh-center" aria-label="Xem nhanh ${esc(p.title)}"><strong>${esc(p.price||'Liên hệ')}</strong></button>${side(1)}</div>
   <div class="hh-caption" aria-live="polite"><small>${p.demo?'MINH HỌA · ':''}${esc(p.category==='Hotel/Motel'?'Khách sạn/Nhà hàng':p.category)} &nbsp; / &nbsp; ${single?'Ảnh '+(frame+1):index+1} — ${n}</small><h3 title="${esc(p.title)}">${esc(shortTitle(p))}</h3><p>${info(p)}</p>
   <button class="hh-action">Xem nhanh →</button></div>`;
  stage.querySelectorAll('.hh-center,.hh-action').forEach(b=>b.onclick=()=>preview(p));
  const move=(i,focus)=>turnFan(stage,i?1:-1,()=>{
   if(single)frame=(frame+(i?1:-1)+n)%n;
   else index=(index+(i?1:-1)+n)%n;
   const nextPage=Math.floor(index/pageSize());
   if(page!==nextPage){page=nextPage;render(index)}
   else draw();
   if(focus)stage.querySelectorAll('.hh-side')[i].focus({preventScroll:true});
  });
  stage.querySelectorAll('.hh-side').forEach((b,i)=>b.onclick=()=>move(i,true));
  const fan=stage.querySelector('.hh-fan');
  let startX, startY;
  fan.onpointerdown=e=>{startX=e.clientX;startY=e.clientY};
  fan.onpointerup=e=>{
   const dx=e.clientX-startX;
   if(n>1 && Math.abs(dx)>42 && Math.abs(dx)>Math.abs(e.clientY-startY)*1.4){
    fan.addEventListener('click',e=>e.stopImmediatePropagation(),{once:true,capture:true,signal:AbortSignal.timeout(280)});
    move(dx<0?1:0,false);
   }
  };
  fan.onkeydown=e=>{
   if(n>1 && ['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:0,true)}
  };
  $$('#properties .property').forEach((card,i)=>{
   card.classList.toggle('hh-current',i+page*pageSize()===index);
   card.onclick=e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    stage.removeAttribute('aria-busy');
    index=page*pageSize()+i;
    draw();
    preview(single?{...list[index],image:photos[frame]}:list[index]);
   };
  });
 }
 draw();
}

// Keep the three visible sectors and one incoming sector on a common pivot.
function turnFan(stage, direction, finish) {
 const fan=stage.querySelector('.hh-fan');
 if(stage.hasAttribute("aria-busy"))return;
 if(!direction || !fan || !fan.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();
 stage.setAttribute('aria-busy','true');
 const rotor=fan.querySelector('.hh-rotor');
 const ease='cubic-bezier(.22,.7,.18,1)';
 const spin=rotor.animate([{transform:'rotate(0deg)'},{transform:'rotate('+direction*60+'deg)'}],{duration:680,easing:ease,fill:'forwards'});
 rotor.querySelectorAll('img').forEach(img=>{
  img.animate([{transform:'rotate('+(-Number(img.dataset.angle))+'deg)'},{transform:'rotate('+(-Number(img.dataset.angle)-direction*60)+'deg)'}],{duration:680,easing:ease,fill:'forwards'});
 });
 stage.querySelectorAll('.hh-caption,.hh-center strong').forEach(el=>el.animate(
  [{opacity:1},{opacity:0,translate:'0 9px'}],{duration:230,fill:'forwards'}));
 spin.finished.catch(()=>{}).then(()=>{
  if(!fan.isConnected)return;
  stage.removeAttribute('aria-busy');
  finish();
  stage.querySelectorAll('.hh-caption,.hh-center strong').forEach(el=>el.animate(
   [{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:325,easing:ease}));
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
