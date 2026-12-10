/* TRSTORE18 - core (pengganti PHP + MySQL, berjalan di browser) */
(function () {
  const ROOT = window.ROOT || '';
  const KEY = 'trstore18_db_v1', SKEY = 'trstore18_session';
  const pad = n => String(n).padStart(2, '0');
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  /* ---------- util ---------- */
  const e = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
  const nl2br = s => e(s).replace(/\n/g, '<br>');
  const numberFormat = n => Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const rupiah = n => 'Rp ' + numberFormat(n);
  const nowStr = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
  const toDate = s => new Date(String(s).replace(' ', 'T'));
  const fmt = (s, p) => { const d = toDate(s); if (isNaN(d)) return '-';
    const map = {d:pad(d.getDate()), m:pad(d.getMonth()+1), Y:d.getFullYear(), H:pad(d.getHours()), i:pad(d.getMinutes()), F:MONTHS[d.getMonth()], M:MONTHS[d.getMonth()].slice(0,3)};
    return p.replace(/[dmYHiFM]/g, c => map[c]); };
  const ucfirst = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
  const qs = k => new URLSearchParams(location.search).get(k);
  const hex = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => pad(b.toString(16)).slice(-2)).join('');
  const slugify = t => t.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const validUrl = u => { try { const x = new URL(u); return x.protocol === 'http:' || x.protocol === 'https:'; } catch (_) { return false; } };

  /* SHA-256 sinkron (untuk hash password simulasi) */
  function sha256(s) {
    const r = (v, a) => (v >>> a) | (v << (32 - a));
    const K = [], H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    let c = 0; for (let p = 2; c < 64; p++) { let ok = true; for (let i = 2; i * i <= p; i++) if (p % i === 0) { ok = false; break; } if (ok) K[c++] = (Math.cbrt(p) % 1 * 4294967296) | 0; }
    const b = Array.from(new TextEncoder().encode(s)), l = b.length * 8; b.push(0x80);
    while (b.length % 64 !== 56) b.push(0);
    for (let i = 7; i >= 0; i--) b.push(i > 3 ? 0 : (l >>> (i * 8)) & 255);
    for (let o = 0; o < b.length; o += 64) {
      const w = []; for (let i = 0; i < 16; i++) w[i] = (b[o+i*4]<<24)|(b[o+i*4+1]<<16)|(b[o+i*4+2]<<8)|b[o+i*4+3];
      for (let i = 16; i < 64; i++) { const s0 = r(w[i-15],7)^r(w[i-15],18)^(w[i-15]>>>3), s1 = r(w[i-2],17)^r(w[i-2],19)^(w[i-2]>>>10); w[i] = (w[i-16]+s0+w[i-7]+s1)|0; }
      let [a,bb,cc,d,ee,f,g,h] = H;
      for (let i = 0; i < 64; i++) { const t1 = (h + (r(ee,6)^r(ee,11)^r(ee,25)) + ((ee&f)^(~ee&g)) + K[i] + w[i])|0, t2 = ((r(a,2)^r(a,13)^r(a,22)) + ((a&bb)^(a&cc)^(bb&cc)))|0; h=g;g=f;f=ee;ee=(d+t1)|0;d=cc;cc=bb;bb=a;a=(t1+t2)|0; }
      [a,bb,cc,d,ee,f,g,h].forEach((v,i) => H[i] = (H[i]+v)|0);
    }
    return H.map(v => (v>>>0).toString(16).padStart(8,'0')).join('');
  }

  /* ---------- database (localStorage) ---------- */
  let data;
  function seed() {
    const t = nowStr();
    const S = {store_name:'TRSTORE18',store_owner:'Teguh Ridho',store_slogan:'Pelayanan terbaik dan Kepuasan pelanggan adalah Prioritas utama kami',
      store_description:'TRSTORE18 menyediakan laptop bekas berkualitas dengan pelayanan terbaik.',store_email:'toplaptopstore18@gmail.com',store_whatsapp:'089530616157',
      store_address:'Gang Benda, Jl Mekarwangi, Cikarang Barat, Kabupaten Bekasi, Jawa Barat 17530',
      store_maps:'https://maps.app.goo.gl/fTMiC5s35D81PmLd9',store_logo:'',logo_default:'TRSTORE18',logo_navbar_size:'36',logo_footer_size:'40',logo_login_size:'70',
      primary_color:'#101828',secondary_color:'#2563EB',accent_color:'#3B82F6',gradient_primary:'#2563EB',gradient_secondary:'#8B5CF6',theme_mode:'light',currency:'IDR',shipping_cost:'0'};
    const imgs = ['2ba708f74f473639a678ead6cc0e6818','6e5c874d12831405cbb9ebe141b26842','d9c738f769533793b03e33e2c975b837','f0417620b9d46eb53b60b27b25aa6632'];
    return { seq:{users:2,categories:3,products:1,product_images:4,carts:0,cart_items:0,orders:0,order_items:0,payments:0,expenses:0}, settings:S,
      users:[{id:1,name:'Admin TRSTORE18',email:'admin@trstore18.com',phone:'089530616157',address:'',password:sha256('admin12345'),role:'admin',status:'active',created_at:t},
             {id:2,name:'Pelanggan Demo',email:'customer@trstore18.com',phone:'081234567890',address:'',password:sha256('customer123'),role:'customer',status:'active',created_at:t}],
      categories:[{id:1,name:'Laptop Bisnis',slug:'laptop-bisnis',description:'Laptop tangguh untuk kerja dan kantor.',status:'active',created_at:t},
                  {id:2,name:'Laptop Gaming',slug:'laptop-gaming',description:'Performa tinggi untuk gaming dan desain.',status:'active',created_at:t},
                  {id:3,name:'Laptop Pelajar',slug:'laptop-pelajar',description:'Harga bersahabat untuk sekolah dan kuliah.',status:'active',created_at:t}],
      products:[{id:1,category_id:1,name:'Lenovo ThinkPad T480s',slug:'lenovo-thinkpad-t480s',brand:'Lenovo',description:'Laptop bisnis tipis dan ringan dengan keyboard ThinkPad yang nyaman.',
                 specifications:'Intel Core i5 Gen 8\nRAM 8 GB\nSSD 256 GB\nLayar 14 inci Full HD\nWindows 10',price:4500000,stock:5,condition_type:'used',status:'active',is_featured:1,image:imgs[0]+'.webp',created_at:t}],
      product_images:imgs.map((n,i)=>({id:i+1,product_id:1,image:n+'.webp',is_primary:i===0?1:0,sort_order:i+1,created_at:t})),
      carts:[],cart_items:[],orders:[],order_items:[],payments:[],expenses:[] };
  }
  function load() { try { data = JSON.parse(localStorage.getItem(KEY)); } catch (_) {} if (!data) { data = seed(); save(); } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (_) { alert('Penyimpanan browser penuh.'); } }
  load();
  const DB = {
    get data() { return data; }, save,
    t: n => data[n],
    insert(n, row) { row.id = ++data.seq[n]; if (!row.created_at) row.created_at = nowStr(); data[n].push(row); save(); return row; },
    find: (n, id) => data[n].find(r => r.id === Number(id)),
    remove(n, fn) { data[n] = data[n].filter(r => !fn(r)); save(); },
    reset() { localStorage.removeItem(KEY); localStorage.removeItem(SKEY); indexedDB.deleteDatabase('trstore18_files'); location.href = ROOT + 'index.html'; }
  };

  /* ---------- file storage (IndexedDB) ---------- */
  let idb; const cache = {};
  function openIdb() { return new Promise(res => { const r = indexedDB.open('trstore18_files', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('files');
    r.onsuccess = () => { idb = r.result; const g = idb.transaction('files').objectStore('files').openCursor();
      g.onsuccess = () => { const c = g.result; if (c) { cache[c.key] = URL.createObjectURL(c.value); c.continue(); } else res(); }; g.onerror = () => res(); };
    r.onerror = () => res(); }); }
  const Files = {
    url: p => !p ? '' : (p.startsWith('idb:') ? (cache[p] || '') : ROOT + p.replace(/^\/+/, '')),
    put(file, folder, ext) { const key = 'idb:' + folder + '/' + hex(16) + '.' + ext;
      return new Promise((res, rej) => { const tx = idb.transaction('files', 'readwrite'); tx.objectStore('files').put(file, key);
        tx.oncomplete = () => { cache[key] = URL.createObjectURL(file); res(key); }; tx.onerror = () => rej(new Error('Gagal menyimpan file.')); }); },
    del(p) { if (p && p.startsWith('idb:') && idb) { idb.transaction('files', 'readwrite').objectStore('files').delete(p); delete cache[p]; } }
  };
  const ready = openIdb();

  /* ---------- session / auth ---------- */
  const Auth = {
    user() { try { return JSON.parse(localStorage.getItem(SKEY)); } catch (_) { return null; } },
    login(u) { localStorage.setItem(SKEY, JSON.stringify({user_id:u.id,user_name:u.name,user_role:u.role})); },
    logout() { localStorage.removeItem(SKEY); },
    require(role) { const s = Auth.user(); if (!s || (role && s.user_role !== role)) { location.replace(ROOT + 'auth/login.html'); throw new Error('redirect'); } return s; }
  };

  /* ---------- helpers bisnis ---------- */
  const flash = (k, v) => v === undefined ? (() => { const x = sessionStorage.getItem('flash_' + k); sessionStorage.removeItem('flash_' + k); return x || ''; })() : sessionStorage.setItem('flash_' + k, v);
  const COND = {new:'Baru', used:'Bekas', refurbished:'Refurbished'};
  const getCart = uid => DB.t('carts').find(c => c.user_id === uid) || DB.insert('carts', {user_id: uid});
  const cartCount = uid => { const c = DB.t('carts').find(x => x.user_id === uid); return c ? DB.t('cart_items').filter(i => i.cart_id === c.id).reduce((s, i) => s + i.quantity, 0) : 0; };
  const latestPayment = oid => DB.t('payments').filter(p => p.order_id === oid).sort((a, b) => b.id - a.id)[0];
  const waNumber = w => { let n = String(w || '').replace(/\D/g, ''); return n[0] === '0' ? '62' + n.slice(1) : n; };
  const productImage = p => { const imgs = DB.t('product_images').filter(i => i.product_id === p.id); return p.image || (imgs[0] && imgs[0].image) || ''; };
  const gallery = pid => DB.t('product_images').filter(i => i.product_id === pid).sort((a, b) => b.is_primary - a.is_primary || a.sort_order - b.sort_order || a.id - b.id);
  const syncPrimary = pid => { const g = gallery(pid); const p = DB.find('products', pid); if (p) { p.image = g[0] ? g[0].image : null; DB.save(); } };

  const productImgUrl = n => !n ? '' : (n.startsWith('idb:') ? Files.url(n) : Files.url('uploads/products/' + n.replace(/^.*[\/]/, '')));
  window.TR = { productImgUrl, e, nl2br, numberFormat, rupiah, nowStr, fmt, toDate, ucfirst, qs, hex, slugify, validUrl, sha256, DB, Files, ready, Auth, flash, COND,
    getCart, cartCount, latestPayment, waNumber, productImage, gallery, syncPrimary, ROOT, reset: DB.reset };
})();
