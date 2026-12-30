'use strict';

// Catálogo editable: reemplazar imágenes y dimensiones cuando el negocio
// confirme su inventario. Las galerías actuales son imágenes ilustrativas.
const dimensions = [
  { id: '3x3', label: '3 × 3 m', area: 9, images: ['led.webp', 'led2.webp'] },
  { id: '4x4', label: '4 × 4 m', area: 16, images: ['led.webp', 'led2.webp'] },
  { id: '5x5', label: '5 × 5 m', area: 25, images: ['led.webp', 'led2.webp'] },
  { id: '5x6', label: '5 × 6 m', area: 30, images: ['led.webp', 'led2.webp'] }
];
const bars = {
  snack: { name: 'Barra de snacks', img: 'snack.webp', desc: 'Opciones dulces y saladas para compartir con tus invitados.' },
  esquite: { name: 'Esquites tradicionales', img: 'esquite.webp', desc: 'Un clásico para disfrutar durante tu celebración.' },
  camaron: { name: 'Esquites con camarones', img: 'esquite.webp', desc: 'Una alternativa para sorprender a tus invitados. Imagen de referencia.' },
  hotcakes: { name: 'Barra de mini hotcakes', img: 'hotcakes.webp', desc: 'Pequeños antojos dulces para disfrutar en tu evento.' },
  fresas: { name: 'Fresas con crema', img: 'fresas.webp', desc: 'Una experiencia dulce para compartir.' }
};
const groups = {
  savory: {name:'Snacks y esquites', ids:['snack','esquite','camaron']},
  sweet: {name:'Barras dulces', ids:['hotcakes','fresas']}
};
const $ = id => document.getElementById(id);
const WA = 'https://wa.me/5212224861506';
const cart = new Map();
let category = 'led', dimension = dimensions[0], slide = 0, message = '', toastTimer;
const detail = $('catalog-detail');
const escapeHtml = str => String(str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plural = n => n === 1 ? '1 servicio' : n + ' servicios';
const today = new Date();
const localDate = [today.getFullYear(), String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
$('quote-form').elements.date.min = localDate;
$('year').textContent = today.getFullYear();

function toast(text) {
  $('toast').textContent = text; $('toast').hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(()=>{$('toast').hidden=true},3200);
}
function invalidateReview() {
  $('review').hidden = true; message = ''; $('send-whatsapp').removeAttribute('href');
}
function galleryImage() {
  const image = $('gallery-image');
  if(!image) return;
  image.src='assets/'+dimension.images[slide]; image.alt='Pista Full LED, fotografía ilustrativa '+(slide+1);
  $('gallery-index').textContent=(slide+1)+' / '+dimension.images.length;
}
function updateDim() {
  document.querySelectorAll('.dimension').forEach(btn=>{
    const active=btn.dataset.dimension===dimension.id;
    btn.classList.toggle('active',active);btn.setAttribute('aria-pressed',String(active));
  });
  $('area').textContent=dimension.area+' m²';
  $('selected-size').textContent=dimension.label;
  $('add-led').textContent=cart.has('led') ? (cart.get('led').dimension===dimension.id ? 'Pista agregada' : 'Actualizar dimensión') : 'Agregar pista al evento';
  galleryImage();
}
function renderDetail() {
  if(category==='led'){
    detail.innerHTML=`<div class="detail-grid"><div class="gallery">
      <img id="gallery-image" src="assets/${dimension.images[slide]}" alt="Pista Full LED, fotografía ilustrativa">
      <div class="gallery-controls"><button type="button" data-gallery="-1" aria-label="Fotografía anterior">‹</button><button type="button" data-gallery="1" aria-label="Fotografía siguiente">›</button></div>
      <div class="gallery-caption"><span>Imagen de referencia</span><span id="gallery-index">${slide+1} / ${dimension.images.length}</span></div>
    </div><div class="detail-copy"><h3>Pista de baile Full LED</h3><p>Ilumina la pista de tu celebración. Selecciona las dimensiones que te interesan para consultar disponibilidad.</p>
    <p class="field-label">Selecciona una dimensión</p><div class="dimension-options">${dimensions.map(d=>`<button class="dimension" type="button" data-dimension="${d.id}" aria-pressed="false">${d.label}</button>`).join('')}</div>
    <div class="size-info"><span>Medida elegida: <strong id="selected-size">${dimension.label}</strong></span><strong id="area">${dimension.area} m²</strong></div>
    <button class="btn primary block" id="add-led" type="button" data-add-led>Agregar pista al evento</button><p class="small-note">Medidas de ejemplo. Las fotografías por dimensión y la disponibilidad se confirmarán con ROGUZ.</p></div></div>`;
    updateDim();
  }else{
    const group=groups[category];
    detail.innerHTML=`<div class="products-heading"><h3>${group.name}</h3><p>Agrega una o varias barras. La cantidad de invitados y las preferencias se indican en el cotizador.</p></div><div class="product-grid">${group.ids.map(id=>{
      const b=bars[id];const selected=cart.has(id);
      return `<article class="product"><img src="assets/${b.img}" alt="${escapeHtml(b.name)} — imagen ilustrativa" loading="lazy"><div class="product-content"><h4>${escapeHtml(b.name)}</h4><p>${escapeHtml(b.desc)}</p><button type="button" class="btn ${selected?'outline selected':'primary'} block" data-add-bar="${id}" aria-pressed="${selected}">${selected?'Agregado · Quitar':'Agregar a mi evento'}</button></div></article>`
    }).join('')}</div>`;
  }
}
function updateCart() {
  $('badge').textContent=cart.size; $('cart-count').textContent=plural(cart.size);
  $('selection-list').innerHTML=cart.size ? [...cart].map(([id,item])=>`<article class="service-item"><img src="assets/${item.img}" alt=""><div><h4>${escapeHtml(item.name)}</h4><p>${escapeHtml(item.detail)}</p></div><button type="button" class="remove-btn" data-remove="${id}" aria-label="Quitar ${escapeHtml(item.name)}">Quitar</button></article>`).join('') :
    '<div class="empty"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16l-1 14H5L4 7Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/></svg><strong>Aún no tienes servicios</strong><p>Explora el catálogo y crea tu propia combinación.</p></div>';
  $('form-error').textContent='';
  invalidateReview(); 
}
function remove(id) {
  const item=cart.get(id); if(!item)return;
  cart.delete(id); updateCart();
  if(category==='led') updateDim(); else renderDetail();
  toast(item.name+' eliminado de tu evento.');
}
document.querySelectorAll('.category').forEach(btn=>btn.addEventListener('click',()=>{
  category=btn.dataset.cat; slide=0;
  document.querySelectorAll('.category').forEach(b=>{
    b.classList.toggle('active',b===btn);b.setAttribute('aria-pressed',String(b===btn));
  });
  renderDetail();
  if(window.matchMedia('(max-width: 800px)').matches) detail.scrollIntoView({block:'start',behavior:'smooth'});
}));
detail.addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b)return;
  if(b.dataset.dimension){dimension=dimensions.find(d=>d.id===b.dataset.dimension);slide=0;updateDim();}
  if(b.dataset.gallery){slide=(slide+Number(b.dataset.gallery)+dimension.images.length)%dimension.images.length;galleryImage();}
  if(b.hasAttribute('data-add-led')){
    cart.set('led',{name:'Pista de baile Full LED',detail:dimension.label+' · '+dimension.area+' m²',dimension:dimension.id,img:dimension.images[0]});
    updateCart(); updateDim(); toast('Pista Full LED de '+dimension.label+' agregada a tu evento.');
  }
  if(b.dataset.addBar){
    const id=b.dataset.addBar;
    if(cart.has(id)){remove(id);return}
    cart.set(id,{name:bars[id].name,detail:'Servicio para tus invitados',img:bars[id].img});
    updateCart();renderDetail();
    const replacement=detail.querySelector('[data-add-bar="'+id+'"]'); if(replacement)replacement.focus({preventScroll:true});
    toast(bars[id].name+' agregada a tu evento.');
  }
});
$('selection-list').addEventListener('click',e=>{
 const b=e.target.closest('[data-remove]');if(b)remove(b.dataset.remove);
});
const form=$('quote-form');
form.addEventListener('input',()=>{invalidateReview();$('form-error').textContent=''});
form.addEventListener('submit',e=>{
  e.preventDefault();
  if(!cart.size){$('form-error').textContent='Agrega al menos un servicio del catálogo antes de continuar.';return;}
  if(!form.reportValidity())return;
  const f=Object.fromEntries(new FormData(form));
  if(!/^[+0-9() -]{10,20}$/.test(f.phone.trim()) || f.phone.replace(/\D/g,'').length<10 || f.phone.replace(/\D/g,'').length>15){$('form-error').textContent='Ingresa un teléfono con al menos 10 dígitos.';form.elements.phone.focus();return;}
  if(!f.name.trim() || !f.place.trim()){$('form-error').textContent='Ingresa tu nombre y la ubicación del evento.';return;}
  if(f.date<localDate){$('form-error').textContent='Selecciona una fecha de hoy o posterior.';form.elements.date.focus();return;}
  const [y,m,d]=f.date.split('-');
  message='Hola, ROGUZ Eventos. Me gustaría solicitar una cotización.\n\n'
    +'Nombre: '+f.name.trim()+'\nTeléfono: '+f.phone.trim()+'\n'
    +'Tipo de evento: '+f.type+'\nFecha: '+d+'/'+m+'/'+y+'\n'
    +'Ubicación: '+f.place.trim()+'\nInvitados: '+f.guests+'\n\n'
    +'Servicios de interés:\n'+[...cart].map(([id,item])=>'• '+item.name+(id==='led'?' — '+item.detail:'')).join('\n')
    +(f.notes.trim()?'\n\nPreferencias o comentarios: '+f.notes.trim():'')+'\n\nGracias.';
  $('message-preview').textContent=message;
  $('send-whatsapp').href=WA+'?text='+encodeURIComponent(message);
  $('review').hidden=false; $('review').focus({preventScroll:true}); $('review').scrollIntoView({block:'start',behavior:'smooth'});
});
$('edit-data').addEventListener('click',()=>{invalidateReview();form.scrollIntoView({block:'start',behavior:'smooth'});form.elements.name.focus({preventScroll:true})});
$('copy-message').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(message);toast('Solicitud copiada.')}
  catch{const area=document.createElement('textarea');area.value=message;document.body.append(area);area.select();try{if(document.execCommand('copy'))toast('Solicitud copiada.');else toast('Selecciona el texto para copiarlo.')}catch{toast('Selecciona el texto para copiarlo.')}area.remove()}
});
const menu=$('mobile-nav'), menuButton=$('menu-toggle');
function setMenu(open){menu.hidden=!open;menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');}
menuButton.addEventListener('click',()=>setMenu(menu.hidden));
menu.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
matchMedia('(min-width: 801px)').addEventListener('change',e=>{if(e.matches)setMenu(false)});
renderDetail();updateCart();
