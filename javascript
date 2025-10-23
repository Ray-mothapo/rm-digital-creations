 /* -------------------------
       Replace placeholders:
       - GOOGLE_SCRIPT_URL: your Google Apps Script web app URL (deployed)
       - DF_AGENT_ID: Dialogflow agent id (in the df-messenger tag above)
       ------------------------- */
    const GOOGLE_SCRIPT_URL = "GOOGLE_SCRIPT_URL"; // <-- replace with your Apps Script Web App URL

    // Hide loader
    window.addEventListener('load', ()=>{ const ld = document.getElementById('loader'); if(ld) ld.style.display = 'none'; });

    // Mobile nav toggle
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const mainNav = document.getElementById('mainNav');
    if(hamburgerBtn){
      hamburgerBtn.addEventListener('click', ()=> {
        mainNav.classList.toggle('show');
        hamburgerBtn.setAttribute('aria-expanded', mainNav.classList.contains('show'));
      });
    }

    // Header shrink + back to top
    window.addEventListener('scroll', ()=> {
      const header = document.querySelector('header');
      if(window.scrollY > 80) header.style.padding = '.6rem 1rem'; else header.style.padding = '1rem';
      document.getElementById('backToTop').style.display = window.scrollY > 200 ? 'block' : 'none';
    });

    // Slideshow (simple)
    let slideIndex = 0, slideTimer=null;
    function showSlides() {
      const slides = document.getElementsByClassName('slides');
      if(!slides.length) return;
      for(let i=0;i<slides.length;i++) slides[i].style.display='none';
      slideIndex++;
      if(slideIndex > slides.length) slideIndex = 1;
      slides[slideIndex-1].style.display = 'block';
      updateDots(slideIndex-1);
      slideTimer = setTimeout(showSlides, 3500);
    }
    function updateDots(activeIndex=0){
      const wrap = document.getElementById('slideControls');
      if(!wrap) return;
      wrap.innerHTML = '';
      const slides = document.getElementsByClassName('slides');
      for(let i=0;i<slides.length;i++){
        const d = document.createElement('div');
        d.className = 'dot' + (i===activeIndex ? ' active' : '');
        d.onclick = (()=>{ return function(){ slideIndex = i; clearTimeout(slideTimer); showSlides(); }; })();
        wrap.appendChild(d);
      }
    }
    showSlides();
    const slideWrap = document.getElementById('slideshow');
    if(slideWrap){
      slideWrap.addEventListener('mouseenter', ()=> clearTimeout(slideTimer));
      slideWrap.addEventListener('mouseleave', ()=> { clearTimeout(slideTimer); showSlides(); });
    }

    // Counters
    function animateCounter(id, end, interval=30){
      const el = document.getElementById(id);
      if(!el) return;
      let count = 0, step = Math.max(1, Math.floor(end / (1000/interval)));
      const t = setInterval(()=> {
        count += step;
        if(count >= end){ el.innerText = end; clearInterval(t); } else el.innerText = count;
      }, interval);
    }
    document.addEventListener('DOMContentLoaded', ()=> {
      animateCounter('webCounter', 12, 40);
      animateCounter('appCounter', 8, 50);
      animateCounter('clientsCounter', 15, 30);
      document.getElementById('miniProjects').innerText = 12;
      document.getElementById('miniApps').innerText = 8;
    });

    // Image modal
    function openImageModal(src){
      const m = document.getElementById('imageModal');
      const img = document.getElementById('imageModalImg');
      const dl = document.getElementById('imageDownload');
      img.src = src;
      dl.href = src;
      m.style.display = 'flex';
      m.setAttribute('aria-hidden','false');
    }
    function closeImageModal(){
      const m = document.getElementById('imageModal');
      m.style.display = 'none';
      m.setAttribute('aria-hidden','true');
      document.getElementById('imageModalImg').src = '';
    }

    // Modals: booking & AI & start project
    function openBookingModal(){ const m=document.getElementById('bookingModal'); m.style.display = 'flex'; m.setAttribute('aria-hidden','false'); }
    function closeBookingModal(){ const m=document.getElementById('bookingModal'); m.style.display = 'none'; m.setAttribute('aria-hidden','true'); }
    function toggleAIModal(show){ const m=document.getElementById('aiModal'); if(!m) return; m.style.display = show ? 'flex' : 'none'; m.setAttribute('aria-hidden', String(!show)); if(show) document.getElementById('aiInput').focus(); }

    function openProjectModal(){ const m=document.getElementById('projectModal'); m.style.display='flex'; m.setAttribute('aria-hidden','false'); }
    function closeProjectModal(){ const m=document.getElementById('projectModal'); m.style.display='none'; m.setAttribute('aria-hidden','true'); }

    document.getElementById('startProjectBtn').addEventListener('click', openProjectModal);
    function closeProjectModal(){ document.getElementById('projectModal').style.display = 'none'; document.getElementById('projectModal').setAttribute('aria-hidden','true'); }
    document.getElementById('projectModal').addEventListener('click', (e)=> { if(e.target === document.getElementById('projectModal')) closeProjectModal(); });

    // AI fallback
    function sendAIFallback(){
      const q = document.getElementById('aiInput').value.trim();
      if(!q) return;
      const out = document.getElementById('aiReplies');
      const el = document.createElement('div');
      el.style.padding = '.6rem'; el.style.borderRadius = '8px'; el.style.background = '#f1f6ff'; el.style.marginTop = '8px';
      el.innerHTML = `<strong>You:</strong> ${q}<br><strong>RM Bot:</strong> Thanks! A quick estimate: simple site from R3,000 - R6,000; small app from R7,000+. (Replace with Dialogflow/OpenAI for smarter replies.)`;
      out.prepend(el);
      document.getElementById('aiInput').value = '';
    }

    // Open external project link
    function openExternal(url){ window.open(url, '_blank'); }

    // Contact form -> Google Sheets (Apps Script)
    const contactForm = document.getElementById('mainContactForm');
    const contactStatus = document.getElementById('contactStatus');
    if(contactForm){
      contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if(!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL === 'GOOGLE_SCRIPT_URL'){
          contactStatus.innerText = 'Please configure GOOGLE_SCRIPT_URL';
          contactStatus.style.color = 'orangered';
          return;
        }
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true; submitBtn.innerText = 'Sending...';
        const payload = {
          type: 'contact',
          name: document.getElementById('contact_name').value,
          email: document.getElementById('contact_email').value,
          phone: document.getElementById('contact_phone').value || '',
          service: document.getElementById('contact_service').value || '',
          message: document.getElementById('contact_message').value || '',
          timestamp: new Date().toISOString()
        };
        try{
          const resp = await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          if(!resp.ok) throw new Error('Network response was not ok');
          contactStatus.innerText = 'Message sent ✅ — I will reply shortly.';
          contactStatus.style.color = 'green';
          contactForm.reset();
        }catch(err){
          console.error(err);
          contactStatus.innerText = 'Error sending message. Please try WhatsApp.';
          contactStatus.style.color = 'orangered';
        }finally{
          submitBtn.disabled = false; submitBtn.innerText = 'Send Message';
        }
      });
    }

    // Newsletter -> Google Sheets
    const newsForm = document.getElementById('newsletterForm'), newsMsg = document.getElementById('newsletterMsg');
    if(newsForm){
      newsForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('newsletterEmail').value.trim();
        if(!email) return newsMsg.innerText = 'Please add email';
        if(!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL === 'GOOGLE_SCRIPT_URL'){
          newsMsg.innerText = 'Configure GOOGLE_SCRIPT_URL';
          newsMsg.style.color = 'orangered';
          return;
        }
        try{
          const resp = await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            headers: { 'Content-Type':'application/json' },
            body: JSON.stringify({ type:'newsletter', email, timestamp: new Date().toISOString() })
          });
          if(!resp.ok) throw new Error('Network error');
          newsMsg.innerText = 'Subscribed ✅';
          newsMsg.style.color = 'green';
          newsForm.reset();
        }catch(e){
          console.error(e); newsMsg.innerText = 'Subscription failed'; newsMsg.style.color = 'orangered';
        }
      });
    }

    // Booking -> Google Sheets
    const bookingForm = document.getElementById('bookingForm'), bookingStatus = document.getElementById('bookingStatus');
    if(bookingForm){
      bookingForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if(!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL === 'GOOGLE_SCRIPT_URL'){
          bookingStatus.innerText = 'Configure GOOGLE_SCRIPT_URL';
          bookingStatus.style.color = 'orangered';
          return;
        }
        const btn = bookingForm.querySelector('button[type="submit"]'); btn.disabled = true; btn.innerText = 'Sending...';
        const data = {
          type: 'booking',
          service: bookingForm.service.value,
          datetime: bookingForm.datetime.value,
          budget: bookingForm.budget.value || '',
          timestamp: new Date().toISOString()
        };
        try{
          const r = await fetch(GOOGLE_SCRIPT_URL, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(data) });
          if(!r.ok) throw new Error('Network');
          bookingStatus.innerText = 'Booking request sent ✅';
          bookingStatus.style.color = 'green';
          bookingForm.reset();
        }catch(err){
          console.error(err); bookingStatus.innerText = 'Booking failed'; bookingStatus.style.color = 'orangered';
        }finally{ btn.disabled = false; btn.innerText = 'Request Booking'; }
      });
    }

    // Start Project form -> Google Sheets (uses same script)
    const startProjectForm = document.getElementById('startProjectForm'), startProjectStatus = document.getElementById('startProjectStatus');
    if(startProjectForm){
      startProjectForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if(!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL === 'GOOGLE_SCRIPT_URL'){
          startProjectStatus.innerText = 'Configure GOOGLE_SCRIPT_URL';
          startProjectStatus.style.color = 'orangered';
          return;
        }
        const btn = startProjectForm.querySelector('button[type="submit"]'); btn.disabled = true; btn.innerText = 'Sending...';
        const payload = {
          type: 'start_project',
          name: document.getElementById('sp_name').value,
          email: document.getElementById('sp_email').value,
          details: document.getElementById('sp_details').value,
          timestamp: new Date().toISOString()
        };
        try{
          const r = await fetch(GOOGLE_SCRIPT_URL, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
          if(!r.ok) throw new Error('Network');
          startProjectStatus.innerText = 'Request sent ✅';
          startProjectStatus.style.color = 'green';
          startProjectForm.reset();
          closeProjectModal();
        }catch(err){
          console.error(err); startProjectStatus.innerText = 'Submit failed'; startProjectStatus.style.color = 'orangered';
        }finally{ btn.disabled = false; btn.innerText = 'Submit'; }
      });
    }

    // Testimonials rotation
    (function rotateTestimonials(){
      const items = document.querySelectorAll('.testimonial-card');
      let idx = 0;
      if(!items.length) return;
      items.forEach((it,i)=> it.style.display = i===0 ? 'block' : 'none');
      setInterval(()=>{ items.forEach((it,i)=> it.style.display = i===idx ? 'block' : 'none'); idx = (idx+1) % items.length; }, 5000);
    })();

    // Pricing selection quick-start
    function startPackage(name){
      openProjectModal();
      document.getElementById('sp_details').value = `Selected package: ${name} — Please describe your requirements...`;
    }

    // Open/close helper for image modal & booking modal
    document.addEventListener('click', (e) => {
      // close modals when clicking outside content
      ['imageModal','bookingModal','modal','projectModal','aiModal'].forEach(id=>{
        const el = document.getElementById(id);
        if(!el) return;
        if(e.target === el) el.style.display = 'none';
      });
    });

    // Dark mode toggle (persist)
    function toggleDarkMode(){
      document.body.classList.toggle('dark-mode');
      localStorage.setItem('rmdark', document.body.classList.contains('dark-mode') ? '1' : '0');
      const el = document.getElementById('darkmode'); if(el) el.checked = document.body.classList.contains('dark-mode');
    }
    if(localStorage.getItem('rmdark') === '1'){ document.body.classList.add('dark-mode'); const el = document.getElementById('darkmode'); if(el) el.checked = true; }

    // Accessibility: close modals with Esc
    document.addEventListener('keydown', (e) => { if(e.key === 'Escape'){ document.querySelectorAll('.modal').forEach(m=> m.style.display = 'none'); } });

    // Register service worker via Blob (so single-file deploy works)
    (function registerSW(){
      if(!('serviceWorker' in navigator)) return;
      const swCode = `
        const CACHE_NAME = 'rm-digital-v1';
        const urlsToCache = ['/', '/index.html', '/img/ChatGPT Image Jun 18, 2025, 01_25_45 PM.png'];
        self.addEventListener('install', e => {
          self.skipWaiting();
          e.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(urlsToCache)));
        });
        self.addEventListener('activate', e => {
          e.waitUntil(caches.keys().then(keys => Promise.all(keys.map(k => k !== CACHE_NAME ? caches.delete(k) : null))));
          self.clients.claim();
        });
        self.addEventListener('fetch', e => {
          if(e.request.method === 'POST'){
            e.respondWith(fetch(e.request).catch(()=> new Response(JSON.stringify({success:false,offline:true}), {headers:{'Content-Type':'application/json'}})));
            return;
          }
          e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(response => { if(e.request.url.startsWith(self.location.origin)) caches.open(CACHE_NAME).then(c=>c.put(e.request, response.clone())); return response; }).catch(()=> caches.match('/'))));
        });
      `;
      try{
        const blob = new Blob([swCode], { type: 'application/javascript' });
        const swUrl = URL.createObjectURL(blob);
        navigator.serviceWorker.register(swUrl).then(()=> console.log('Service worker registered via blob')).catch((err)=> console.warn('SW register failed', err));
      }catch(err){
        console.warn('Service worker blob registration error', err);
      }
    })();

    // misc helpers
    function openArticle(name){ alert('Open article: ' + name + ' (placeholder).') }