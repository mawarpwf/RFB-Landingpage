const SUPABASE_URL='https://auudniraxaqpyknpxfcl.supabase.co';
const SUPABASE_ANON_KEY='sb_publishable_veMsxC9NZlavvn4AfVHM4g_BonClH1k'; // Tempel anon/public key dari Supabase Project Settings > API. JANGAN gunakan service_role.
const BUCKET='romeo-gallery';
const MAX_PHOTO_SIZE=5*1024*1024;
const loginPanel=document.querySelector('#loginPanel');
const dashboard=document.querySelector('#dashboard');
const statusEl=document.querySelector('#loginStatus');
let client=null;

if(SUPABASE_URL && SUPABASE_ANON_KEY){
  import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm')
    .then(({createClient})=>{
      client=createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
      document.querySelector('#setupNotice').hidden=true;
      client.auth.getSession().then(({data,error})=>{
        if(error){statusEl.textContent='Tidak dapat memeriksa sesi: '+error.message;return;}
        if(data.session)showDashboard();
      });
    })
    .catch(()=>statusEl.textContent='Gagal memuat koneksi Supabase.');
}else{
  statusEl.textContent='Koneksi Supabase belum lengkap. Isi anon/public key di admin.js dan app.js.';
}

document.querySelector('#loginForm').addEventListener('submit',async e=>{
  e.preventDefault();
  if(!client){statusEl.textContent='Koneksi Supabase belum diatur.';return;}
  const f=new FormData(e.currentTarget);
  statusEl.textContent='Memeriksa login...';
  const {error}=await client.auth.signInWithPassword({email:f.get('email'),password:f.get('password')});
  if(error){statusEl.textContent='Login gagal: '+error.message;return;}
  showDashboard();
});

async function showDashboard(){
  loginPanel.hidden=true;dashboard.hidden=false;
  await Promise.all([loadProducts(),loadGallery()]);
}

async function loadProducts(){
  const list=document.querySelector('#productList');
  const {data,error}=await client.from('products').select('*').order('sort_order');
  if(error){list.textContent='Tidak dapat memuat produk: '+error.message;return;}
  list.innerHTML='<h2>Daftar Produk</h2>'+data.map(p=>`<div class="admin-product"><div><b>${esc(p.name)}</b><small>${esc(p.category)} · ${esc(p.price_label||'')}</small></div><div class="admin-actions"><button type="button" data-edit="${p.id}">Edit</button><button type="button" data-delete="${p.id}">Hapus</button></div></div>`).join('');
  list.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>editProduct(data.find(p=>p.id===b.dataset.edit)));
  list.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>deleteProduct(b.dataset.delete));
}
function editProduct(p){
  const f=document.querySelector('#productForm');
  Object.entries(p).forEach(([k,v])=>{if(f.elements[k])f.elements[k].value=v??'';});
  window.scrollTo({top:0,behavior:'smooth'});
}
document.querySelector('#productForm').addEventListener('submit',async e=>{
  e.preventDefault();if(!client)return;
  const f=new FormData(e.currentTarget);
  const item={name:f.get('name'),category:f.get('category'),description:f.get('description'),price_label:f.get('price_label')||'Hubungi untuk harga',image_url:f.get('image_url'),sort_order:Number(f.get('sort_order')||0),is_active:f.get('is_active')==='true'};
  const id=f.get('id');
  const result=id?await client.from('products').update(item).eq('id',id):await client.from('products').insert(item);
  if(result.error){alert('Gagal menyimpan produk: '+result.error.message);return;}
  e.currentTarget.reset();await loadProducts();
});
async function deleteProduct(id){
  if(!confirm('Hapus produk ini?'))return;
  const {error}=await client.from('products').delete().eq('id',id);
  if(error)alert(error.message);else await loadProducts();
}
document.querySelector('#clearForm').addEventListener('click',()=>setTimeout(()=>document.querySelector('#productForm').elements.id.value='',0));

const galleryForm=document.querySelector('#galleryForm');
const galleryStatus=document.querySelector('#galleryStatus');
async function loadGallery(){
  const list=document.querySelector('#galleryList');
  const {data,error}=await client.from('gallery').select('*').order('sort_order').order('created_at',{ascending:false});
  if(error){list.textContent='Galeri belum dapat dimuat: '+error.message;return;}
  if(!data.length){list.innerHTML='<p>Belum ada foto. Unggah karya pertama Romeo Foodbake di atas.</p>';return;}
  list.innerHTML='<h3>Foto dalam Galeri</h3>'+data.map(p=>`<div class="admin-gallery-row"><div style="display:flex;align-items:center;gap:12px"><img src="${esc(p.image_url)}" alt="${esc(p.title)}"><div><b>${esc(p.title)}</b><small>${esc(p.category)} · ${p.is_featured?'Unggulan':'Galeri'}</small></div></div><div class="admin-actions"><button type="button" data-gallery-edit="${p.id}">Edit judul</button><button type="button" data-gallery-delete="${p.id}">Hapus</button></div></div>`).join('');
  list.querySelectorAll('[data-gallery-edit]').forEach(b=>b.onclick=()=>editGallery(data.find(p=>p.id===b.dataset.galleryEdit)));
  list.querySelectorAll('[data-gallery-delete]').forEach(b=>b.onclick=()=>deleteGallery(b.dataset.galleryDelete));
}
async function editGallery(item){
  const title=prompt('Ubah judul foto:',item.title);if(title===null)return;
  const category=prompt('Ubah kategori foto:',item.category);if(category===null)return;
  const {error}=await client.from('gallery').update({title:title.trim(),category:category.trim()}).eq('id',item.id);
  if(error){alert('Gagal mengubah foto: '+error.message);return;}
  await loadGallery();
}
async function deleteGallery(id){
  if(!confirm('Hapus foto ini dari galeri?'))return;
  const {data,error:readError}=await client.from('gallery').select('storage_path').eq('id',id).single();
  if(readError){alert(readError.message);return;}
  const {error:deleteError}=await client.from('gallery').delete().eq('id',id);
  if(deleteError){alert('Gagal menghapus data foto: '+deleteError.message);return;}
  if(data.storage_path){
    const {error:storageError}=await client.storage.from(BUCKET).remove([data.storage_path]);
    if(storageError)alert('Data galeri dihapus, tetapi file storage perlu dihapus manual: '+storageError.message);
  }
  await loadGallery();
}
galleryForm.addEventListener('submit',async e=>{
  e.preventDefault();if(!client)return;
  const f=new FormData(galleryForm);const file=f.get('photo');
  if(!(file instanceof File)||!file.size){galleryStatus.textContent='Pilih foto terlebih dahulu.';return;}
  if(file.size>MAX_PHOTO_SIZE){galleryStatus.textContent='Ukuran foto maksimal 5 MB.';return;}
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)){galleryStatus.textContent='Gunakan foto JPG, PNG, atau WEBP.';return;}
  const ext=file.type==='image/png'?'png':file.type==='image/webp'?'webp':'jpg';
  const path=`${Date.now()}-${crypto.randomUUID()}.${ext}`;
  galleryStatus.textContent='Mengunggah foto... mohon tunggu.';
  const {error:uploadError}=await client.storage.from(BUCKET).upload(path,file,{contentType:file.type,upsert:false});
  if(uploadError){galleryStatus.textContent='Upload gagal: '+uploadError.message;return;}
  const {data:publicData}=client.storage.from(BUCKET).getPublicUrl(path);
  const item={title:String(f.get('title')).trim(),category:String(f.get('category')),image_url:publicData.publicUrl,storage_path:path,sort_order:Number(f.get('sort_order')||0),is_featured:f.get('is_featured')==='on',is_published:true};
  const {error:insertError}=await client.from('gallery').insert(item);
  if(insertError){
    await client.storage.from(BUCKET).remove([path]);
    galleryStatus.textContent='Foto terunggah tetapi gagal disimpan ke galeri: '+insertError.message;return;
  }
  galleryForm.reset();galleryForm.elements.sort_order.value='0';
  galleryStatus.textContent='Berhasil! Foto sudah masuk ke galeri Romeo Foodbake.';
  await loadGallery();
});
document.querySelector('#logoutBtn').addEventListener('click',async()=>{
  await client.auth.signOut();dashboard.hidden=true;loginPanel.hidden=false;
});
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
