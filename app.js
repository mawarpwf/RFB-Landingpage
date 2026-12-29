const WA_URL='https://wa.me/6281383217146';
const supabaseUrl='https://auudniraxaqpyknpxfcl.supabase.co'; // Isi setelah membuat project Supabase
const supabaseAnonKey='sb_publishable_veMsxC9NZlavvn4AfVHM4g_BonClH1k'; // Isi dengan anon/public key Supabase, jangan pernah gunakan service_role key di browser
const fallbackProducts=[
 {name:'Cake Ulang Tahun',category:'Cake Ulang Tahun',description:'Desain spesial untuk hari istimewa.',price_label:'Hubungi untuk harga',image_url:'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=700&q=80'},
 {name:'Brownies',category:'Brownies & Dessert',description:'Teman manis untuk setiap suasana.',price_label:'Hubungi untuk harga',image_url:'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=700&q=80'},
 {name:'Dessert Box & Puding Cake',category:'Brownies & Dessert',description:'Manis, lembut, dan menyenangkan.',price_label:'Hubungi untuk harga',image_url:'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=700&q=80'},
 {name:'Aneka Kue Kering',category:'Kue Kering',description:'Nastar, palm sugar, kue bimoli, dan lainnya.',price_label:'Hubungi untuk harga',image_url:'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=700&q=80'},
 {name:'Roti & Donat',category:'Roti & Donat',description:'Pilihan roti dan donat untuk teman santai.',price_label:'Hubungi untuk harga',image_url:'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=80'},
 {name:'Kue Tradisional',category:'Lainnya',description:'Aneka jajanan dan kue tradisional.',price_label:'Hubungi untuk harga',image_url:'https://images.unsplash.com/photo-1568051243858-533a607809a6?auto=format&fit=crop&w=700&q=80'},
 {name:'Nasi Kotak',category:'Lainnya',description:'Sajian untuk acara dan berbagai kegiatan.',price_label:'Hubungi untuk harga',image_url:'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=700&q=80'}
];
let products=[...fallbackProducts];
const grid=document.querySelector('#productGrid');
function renderProducts(category='Semua'){
 const shown=category==='Semua'?products:products.filter(p=>p.category===category || (category==='Lainnya'&&['Kue Tradisional','Nasi Kotak'].includes(p.name)));
 grid.innerHTML=shown.length?shown.map(p=>`<article class="product-card"><img src="${escapeHtml(p.image_url||'')}" alt="${escapeHtml(p.name)}" loading="lazy"><div class="product-info"><span>${escapeHtml(p.category||'ROMEO FOODBAKE').toUpperCase()}</span><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description||'')}</p><b>${escapeHtml(p.price_label||'Hubungi untuk harga')}</b></div></article>`).join(''):'<div class="empty-state">Belum ada produk pada kategori ini.</div>';
}
function escapeHtml(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
renderProducts();
document.querySelectorAll('.filter').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.filter').forEach(b=>b.classList.remove('active'));btn.classList.add('active');renderProducts(btn.dataset.category)}));
document.querySelector('#menuToggle').addEventListener('click',()=>document.querySelector('#mainNav').classList.toggle('open'));
document.querySelectorAll('#mainNav a').forEach(a=>a.addEventListener('click',()=>document.querySelector('#mainNav').classList.remove('open')));
document.querySelector('#year').textContent=new Date().getFullYear();
const dateInput=document.querySelector('input[name="date"]');const today=new Date();dateInput.min=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
document.querySelector('#orderForm').addEventListener('submit',e=>{
 e.preventDefault();const f=new FormData(e.currentTarget);const greeting=f.get('greetingChoice')==='Ya'?(f.get('greeting')||'Belum ditentukan'):'Tidak perlu';
 const message=[ 'Halo Romeo Foodbake! Saya ingin konsultasi/pesan cake.','',`Nama pemesan: ${f.get('name')}`,`Nomor WhatsApp: ${f.get('phone')}`,`Tanggal dibutuhkan: ${f.get('date')}`,`Jenis cake: ${f.get('cakeType')}`,`Ukuran: ${f.get('size')||'Belum ditentukan'}`,`Budget: ${f.get('budget')}`,`Model cake: ${f.get('shape')}`,`Desain: ${f.get('design')}`,`Ucapan: ${greeting}`,`Request khusus: ${f.get('request')||'-'}`,`Foto referensi: ${f.get('reference')||'-'}`,'','Mohon informasi harga dan ketersediaannya. Terima kasih.' ].join('\n');
 window.open(`${WA_URL}?text=${encodeURIComponent(message)}`,'_blank','noopener');
});
// Optional Supabase catalog connection. Public website remains usable with sample placeholders when not configured.
if(supabaseUrl&&supabaseAnonKey){import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm').then(({createClient})=>{const db=createClient(supabaseUrl,supabaseAnonKey);db.from('products').select('name,category,description,price_label,image_url').eq('is_active',true).order('sort_order').then(({data,error})=>{if(!error&&data?.length){products=data;renderProducts();}})}).catch(()=>{});}
