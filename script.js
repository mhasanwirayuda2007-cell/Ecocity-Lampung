
// Handles slide transitions, scroll reveal, and report simulation + leaflet map
(function(){
  const internalLinks = document.querySelectorAll('a[data-internal="true"]');
  internalLinks.forEach(a=>{
    a.addEventListener('click', function(e){
      const href = a.getAttribute('href');
      if(!href || href.startsWith('http') || href.startsWith('#')) return;
      e.preventDefault();
      const page = document.querySelector('.page');
      if(page){ page.classList.add('exiting-left'); }
      sessionStorage.setItem('ecity-enter','from-right');
      setTimeout(()=>{ window.location.href = href; }, 320);
    });
  });

  window.addEventListener('DOMContentLoaded', ()=>{
    const enter = sessionStorage.getItem('ecity-enter');
    const page = document.querySelector('.page');
    if(enter && page){
      page.classList.add('slide-in-right');
      setTimeout(()=>{ page.classList.add('entering'); page.classList.remove('slide-in-right'); }, 25);
      sessionStorage.removeItem('ecity-enter');
    }
    const observer = new IntersectionObserver((entries)=>{
      entries.forEach(ent=>{ if(ent.isIntersecting){ ent.target.classList.add('in-view'); observer.unobserve(ent.target); } });
    },{threshold:0.15});
    document.querySelectorAll('.reveal, .gallery img').forEach(el=>observer.observe(el));

    // report system: load from localStorage
    if(typeof window.loadReports === 'function') window.loadReports();

    // map init if map container exists
    if(typeof L !== 'undefined' && document.getElementById('map')) initMap();
  });

  // simple accessibility shortcut
  document.addEventListener('keydown',(e)=>{ if(e.key==='Escape'){ const skip=document.querySelector('.skip-link'); if(skip) skip.focus(); }});

  // report helper functions
  window.saveReport = function(report){
    const key = 'ecity_reports_v3';
    let arr = JSON.parse(localStorage.getItem(key)||'[]');
    arr.unshift(report);
    localStorage.setItem(key, JSON.stringify(arr));
  };
  window.loadReports = function(){
    const key = 'ecity_reports_v3';
    let arr = JSON.parse(localStorage.getItem(key)||'[]');
    const list = document.getElementById('report-list');
    if(!list) return;
    list.innerHTML = '';
    if(arr.length===0){ list.innerHTML = '<div class="note">Belum ada laporan. Jadilah yang pertama melaporkan.</div>'; return; }
    arr.forEach(r=>{
      const div = document.createElement('div'); div.className='report-item';
      div.innerHTML = `<h4>${escapeHtml(r.title)}</h4><div class="note">Jenis: ${escapeHtml(r.type)} • ${escapeHtml(r.date)}</div><p>${escapeHtml(r.desc)}</p>` + (r.photo?`<img src="${r.photo}" alt="foto laporan" style="max-width:160px;border-radius:8px;margin-top:8px">`:'')
      list.appendChild(div);
    });
  };
  window.submitReport = function(form){
    const title = form.querySelector('[name=title]').value.trim() || 'Laporan Tak Bernama';
    const type = form.querySelector('[name=type]').value;
    const desc = form.querySelector('[name=desc]').value.trim();
    const photoInput = form.querySelector('[name=photo]');
    const date = new Date().toLocaleString();
    if(photoInput && photoInput.files && photoInput.files[0]){
      const reader = new FileReader();
      reader.onload = function(e){
        const report = {title,type,desc,photo:e.target.result,date};
        saveReport(report); loadReports();
        form.reset(); alert('Laporan berhasil ditambahkan (simulasi).');
      };
      reader.readAsDataURL(photoInput.files[0]);
    } else {
      const report = {title,type,desc,photo:'',date};
      saveReport(report); loadReports(); form.reset(); alert('Laporan berhasil ditambahkan (simulasi).');
    }
  };

  function escapeHtml(str){ return String(str).replace(/[&<>'"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[c];}); }

  // Leaflet map init with sample markers
  window.initMap = function(){
    try{
      const map = L.map('map').setView([-5.429,105.262],12); // Bandar Lampung approx
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);
      const locations = [
        {name:'Bank Sampah Sejahtera',lat:-5.421,lon:105.264,addr:'Jl. Contoh No.1, Bandar Lampung'},
        {name:'Titik Daur Ulang RW 05',lat:-5.434,lon:105.256,addr:'Komplek Hijau, Telukbetung'},
        {name:'Bank Sampah Mandiri',lat:-5.440,lon:105.275,addr:'Pasar Tengah'},
      ];
      locations.forEach(l=>{
        const m = L.marker([l.lat,l.lon]).addTo(map);
        m.bindPopup(`<strong>${escapeHtml(l.name)}</strong><br>${escapeHtml(l.addr)}`);
      });
    }catch(e){ console.error('map init error',e); }
  };

})();