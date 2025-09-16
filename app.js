/* jshint esversion: 6 */

// Scope to wrapper
const SCOPE = document.getElementById('boca-landing') || document;

// ---- Config ----
const OPENING_DATE = new Date('2025-11-01T10:00:00-07:00');
const CAMPAIGN_START_DATE = new Date('2025-09-01T00:00:00-07:00');
const TOTAL_FOUNDING_SPOTS = 120;

// ---- Countdown refs ----
const dd = document.getElementById('dd');
const hh = document.getElementById('hh');
const mm = document.getElementById('mm');
const ss = document.getElementById('ss');

// ---- Progress refs ----
const progressFill = document.getElementById('launchProgressFill');
const progressWrap = progressFill ? progressFill.parentElement : null;
const progressLabel = document.getElementById('launchProgressLabel');
const spotsLeftEl = document.getElementById('spotsLeft');
const spotsLeftLabel = document.getElementById('spotsLeftLabel');

// ---- Blueprint modal refs ----
const blueprintModal = document.getElementById('blueprintModal');
const openBlueprintBtn = document.getElementById('openBlueprintBtn');
const blueprintIntake = document.getElementById('blueprintIntake');
const blueprintConfirm = document.getElementById('blueprintConfirm');
const blueprintForm = document.getElementById('blueprintForm');
const confirmMsg = document.getElementById('confirmMsg');
const scheduleLink = document.getElementById('scheduleLink');
const textLink = document.getElementById('textLink');
const callLink = document.getElementById('callLink');

// ---- VIP form refs (for Blueprint prefill) ----
const vipForm = SCOPE.querySelector('#vip form');
const vipNameInput = vipForm ? (vipForm.querySelector('input[name="name"]') || vipForm.querySelector('input[placeholder*="Full name" i], input[type="text"]')) : null;
const vipEmailInput = vipForm ? (vipForm.querySelector('input[name="email"]') || vipForm.querySelector('input[placeholder*="Email" i], input[type="email"]')) : null;
// VIP phone (for prefill)
const vipPhoneInput = vipForm ? (
  vipForm.querySelector('input[name="phone"]') ||
  vipForm.querySelector('input[placeholder*="Phone" i], input[type="tel"]')
) : null;

// Blueprint visible field refs
const bpEmailInput = blueprintForm ? blueprintForm.querySelector('input[name="email"]') : null;
const bpPhoneInput = blueprintForm ? blueprintForm.querySelector('input[name="phone"]') : null;


function getVipFieldValue(el){
  return el && typeof el.value === 'string' ? el.value.trim() : '';
}

// Create hidden fields only if visible ones are not present
function ensureBlueprintHiddenField(name){
  if (!blueprintForm) return null;
  let field = blueprintForm.querySelector(`input[name="${name}"]`);
  if (!field){
    field = document.createElement('input');
    field.type = name === 'email' ? 'email' : 'tel';
    field.name = name;
    field.className = 'hidden';
    field.setAttribute('aria-hidden', 'true');
    blueprintForm.appendChild(field);
  }
  return field;
}

// Prefill Blueprint name, email, phone from VIP form
function prefillBlueprintFromVIP(){
  if (!blueprintForm) return;

  const nameVal = getVipFieldValue(vipNameInput);
  const emailVal = getVipFieldValue(vipEmailInput);
  const phoneVal = getVipFieldValue(vipPhoneInput);

  const bpName = blueprintForm.querySelector('input[name="name"]');
  if (bpName && !bpName.value && nameVal) bpName.value = nameVal;

  // email
  const emailField = bpEmailInput || ensureBlueprintHiddenField('email');
  if (emailField && !emailField.value && emailVal) emailField.value = emailVal;

  // phone
  const phoneField = bpPhoneInput || ensureBlueprintHiddenField('phone');
  if (phoneField && !phoneField.value && phoneVal) phoneField.value = phoneVal;
}


// Year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Mobile menu toggle
const menuBtn = document.getElementById('menuBtn');
const mobileMenu = document.getElementById('mobileMenu');
if (menuBtn && mobileMenu) {
  menuBtn.addEventListener('click', () => {
    const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
    menuBtn.setAttribute('aria-expanded', String(!expanded));
    mobileMenu.classList.toggle('hidden');
  });
  SCOPE.querySelectorAll('#mobileMenu [data-close-menu]').forEach((el) => {
    el.addEventListener('click', () => {
      mobileMenu.classList.add('hidden');
      menuBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

// Reveal on scroll (fade-up)
if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    }
  }, { threshold: 0.16, rootMargin: '0px 0px -10% 0px' });
  SCOPE.querySelectorAll('.reveal-up').forEach(el => io.observe(el));
} else {
  SCOPE.querySelectorAll('.reveal-up').forEach(el => el.classList.add('is-visible'));
}

// Smooth scroll with header offset
function headerHeight(){ const h = document.getElementById('siteHeader'); return h ? h.offsetHeight : 0; }
function smoothTo(hash){
  const target = document.querySelector(hash);
  if (!target) return;
  const y = target.getBoundingClientRect().top + window.pageYOffset - headerHeight() - 8;
  window.scrollTo({ top: y, behavior: 'smooth' });
}
SCOPE.querySelectorAll('a[href^="#"]').forEach((a)=>{
  const href = a.getAttribute('href');
  if (!href || href === '#' || href === '#0') return;
  a.addEventListener('click', (e)=>{
    const hash = a.getAttribute('href');
    if (!hash || hash.length <= 1) return;
    e.preventDefault();
    if (mobileMenu && !mobileMenu.classList.contains('hidden')){
      mobileMenu.classList.add('hidden');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    }
    smoothTo(hash);
  });
});

// Carousel
function initLuxCarousel(root){
  const track = root.querySelector('.lux-track');
  const slides = Array.from(root.querySelectorAll('.lux-slide'));
  const dotsWrap = root.querySelector('#treatmentsDots');
  let raf = null, activeIndex = 0, autoplayId = null, isHover = false;

  if (!track || slides.length === 0) return;

  if (dotsWrap) {
    dotsWrap.innerHTML = slides.map((_,i)=>`<button class="lux-dot" data-idx="${i}" aria-label="Go to slide ${i+1}"></button>`).join('');
    dotsWrap.addEventListener('click', (e)=>{
      const b = e.target.closest('.lux-dot');
      if(!b) return; scrollToIndex(+b.dataset.idx);
    });
  }

  function updateActive(){
    const mid = track.scrollLeft + track.clientWidth/2;
    let best = 0, bestDist = Infinity;
    slides.forEach((s,i)=>{
      const cx = s.offsetLeft + s.offsetWidth/2;
      const d = Math.abs(cx - mid);
      if (d < bestDist){ bestDist = d; best = i; }
    });
    if (best !== activeIndex){ activeIndex = best; reflect(); }
  }

  function reflect(){
    slides.forEach((s,i)=> s.setAttribute('aria-current', i===activeIndex ? 'true' : 'false'));
    if (dotsWrap){
      dotsWrap.querySelectorAll('.lux-dot').forEach((d,i)=> d.classList.toggle('is-active', i===activeIndex));
    }
  }

  function scrollToIndex(i){
    i = Math.max(0, Math.min(i, slides.length-1));
    const s = slides[i];
    const left = s.offsetLeft - (track.clientWidth - s.offsetWidth)/2;
    track.scrollTo({ left, behavior: 'smooth' });
  }

  root.querySelectorAll('.lux-nav').forEach(btn=>{
    const dir = parseInt(btn.getAttribute('data-dir') || '1', 10);
    btn.addEventListener('click', ()=> scrollToIndex(activeIndex + dir));
  });

  track.addEventListener('scroll', ()=>{
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(updateActive);
  }, { passive: true });
  updateActive();

  function play(){ if (autoplayId) return; autoplayId = setInterval(()=> scrollToIndex(activeIndex + 1), 5000); }
  function stop(){ clearInterval(autoplayId); autoplayId = null; }
  root.addEventListener('mouseenter', ()=>{ isHover = true; stop(); });
  root.addEventListener('mouseleave', ()=>{ isHover = false; play(); });
  track.addEventListener('focusin', stop);
  track.addEventListener('focusout', ()=>{ if(!isHover) play(); });
  document.addEventListener('visibilitychange', ()=> document.hidden ? stop() : play());
  play();

  track.addEventListener('keydown', (e)=>{
    if (e.key === 'ArrowRight') { e.preventDefault(); scrollToIndex(activeIndex+1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); scrollToIndex(activeIndex-1); }
  });
}

const tc = SCOPE.querySelector('#treatmentsCarousel');
if (tc) initLuxCarousel(tc);

// Testimonials - fade slider
function initTestimonials(root){
  const items = Array.from(root.querySelectorAll('.lux-t-item'));
  const dotsWrap = root.querySelector('.lux-t-dots');
  let idx = 0, timer = null, isHover = false;

  if (items.length === 0) return;

  function render(){
    items.forEach((el,i)=> el.classList.toggle('is-active', i===idx));
    if (dotsWrap) dotsWrap.querySelectorAll('.lux-dot').forEach((d,i)=> d.classList.toggle('is-active', i===idx));
  }
  function go(i){ idx = (i + items.length) % items.length; render(); }
  if (dotsWrap){
    dotsWrap.innerHTML = items.map((_,i)=>`<button class="lux-dot" aria-label="Show testimonial ${i+1}" data-i="${i}"></button>`).join('');
    dotsWrap.addEventListener('click', (e)=>{ const b = e.target.closest('button'); if (b) go(+b.dataset.i); });
  }
  function play(){ if (timer) return; timer = setInterval(()=> go(idx+1), 6000); }
  function stop(){ clearInterval(timer); timer = null; }
  root.addEventListener('mouseenter', ()=>{ isHover = true; stop(); });
  root.addEventListener('mouseleave', ()=>{ isHover = false; play(); });
  document.addEventListener('visibilitychange', ()=> document.hidden ? stop() : (!isHover && play()));
  render(); play();
}
const buzz = SCOPE.querySelector('#buzz');
if (buzz) initTestimonials(buzz);

// ---- Urgency helper for progress bar ----
function updateUrgencyClasses(pctInt){
  if (!progressFill) return;
  progressFill.classList.toggle('is-urgent', pctInt >= 80);
  progressFill.classList.toggle('is-critical', pctInt >= 95);
}

// ---- Countdown + progress (with smooth first fill and spots left) ----
const openMs = Math.max(OPENING_DATE.getTime(), Date.now());
const startMs = Math.min(CAMPAIGN_START_DATE.getTime(), openMs);
const totalWindow = Math.max(1, openMs - startMs);

let lastPct = null;
let didInitialFill = false;

function clamp(v, lo, hi){ return Math.max(lo, Math.min(hi, v)); }
function formatInt(n){ return n.toLocaleString(); }

function computePct(nowMs){
  if (nowMs <= startMs) return 0;
  if (nowMs >= openMs) return 100;
  const elapsed = nowMs - startMs;
  return clamp((elapsed / totalWindow) * 100, 0, 100);
}

function updateCountdownAndProgress(){
  const now = Date.now();
  const distance = OPENING_DATE.getTime() - now;

  // Countdown
  if (distance > 0){
    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);
    if (dd) dd.textContent = String(days).padStart(2, '0');
    if (hh) hh.textContent = String(hours).padStart(2, '0');
    if (mm) mm.textContent = String(minutes).padStart(2, '0');
    if (ss) ss.textContent = String(seconds).padStart(2, '0');
  } else {
    if (dd) dd.textContent = '00';
    if (hh) hh.textContent = '00';
    if (mm) mm.textContent = '00';
    if (ss) ss.textContent = '00';
  }

  // Progress percent
  if (progressFill && progressWrap){
    const pct = computePct(now);
    const pct0 = Math.round(pct);
    const pctStr = `${pct0}%`;

    // Smooth first fill
    if (!didInitialFill){
      progressFill.style.transition = 'none';
      progressFill.style.width = '0%';
      progressWrap.setAttribute('aria-valuenow', '0');
      if (progressLabel) progressLabel.textContent = `Launch capacity 0% filled`;
      if (spotsLeftEl) spotsLeftEl.textContent = formatInt(TOTAL_FOUNDING_SPOTS);

      requestAnimationFrame(()=> {
        requestAnimationFrame(()=> {
          progressFill.style.transition = 'width 1.2s ease, background 300ms ease';
          progressFill.style.width = pctStr;
          progressWrap.setAttribute('aria-valuenow', String(pct0));
          if (progressLabel) progressLabel.textContent = `Launch capacity ${pctStr} filled`;

          const spotsLeft = Math.max(0, Math.ceil((100 - pct0) / 100 * TOTAL_FOUNDING_SPOTS));
          if (spotsLeftEl) spotsLeftEl.textContent = formatInt(spotsLeft);

          updateUrgencyClasses(pct0);

          didInitialFill = true;
          lastPct = pct0;
        });
      });
      return;
    }

    // Subsequent ticks
    if (lastPct === null || Math.abs(pct0 - lastPct) >= 1){
      progressFill.style.width = pctStr;
      progressWrap.setAttribute('aria-valuenow', String(pct0));
      if (progressLabel) progressLabel.textContent = `Launch capacity ${pctStr} filled`;

      const spotsLeft = Math.max(0, Math.ceil((100 - pct0) / 100 * TOTAL_FOUNDING_SPOTS));
      if (spotsLeftEl) spotsLeftEl.textContent = formatInt(spotsLeft);

      updateUrgencyClasses(pct0);

      lastPct = pct0;
    }
  }
}

setInterval(updateCountdownAndProgress, 1000);
updateCountdownAndProgress();

// ===== Blueprint modal logic =====
(function initBlueprint(){
  if (!blueprintModal || !openBlueprintBtn) return;

  const closeTargets = blueprintModal.querySelectorAll('[data-close-blueprint]');
  let lastFocused = null;

  function getFocusable(){
    return blueprintModal.querySelectorAll('a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
  }

  function openModal(){
    lastFocused = document.activeElement;
    blueprintModal.classList.remove('hidden');
    blueprintModal.classList.add('is-open');
    blueprintModal.setAttribute('aria-hidden', 'false');
    // reset to intake view
    blueprintIntake.classList.remove('hidden');
    blueprintConfirm.classList.add('hidden');

    // Prefill from VIP form
    prefillBlueprintFromVIP();

    const first = getFocusable()[0];
    if (first) first.focus();
    document.addEventListener('keydown', onKeydown);
  }

  function closeModal(){
    blueprintModal.classList.remove('is-open');
    blueprintModal.setAttribute('aria-hidden', 'true');
    // small delay lets CSS transition finish before hiding
    setTimeout(()=> blueprintModal.classList.add('hidden'), 200);
    document.removeEventListener('keydown', onKeydown);
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  function onKeydown(e){
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
    if (e.key === 'Tab'){
      const f = Array.from(getFocusable());
      if (f.length === 0) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && (i === 0 || i === -1)){ e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && (i === f.length - 1)){ e.preventDefault(); f[0].focus(); }
    }
  }

  openBlueprintBtn.addEventListener('click', openModal);
  closeTargets.forEach(el => el.addEventListener('click', closeModal));
  const overlay = blueprintModal.querySelector('.boca-modal__overlay');
  if (overlay) overlay.addEventListener('click', closeModal);

// Handle intake submit -> confirm view
if (blueprintForm){
  blueprintForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const fd = new FormData(blueprintForm);
    const name = (fd.get('name') || '').toString().trim();
    const email = (fd.get('email') || '').toString().trim();
    const phone = (fd.get('phone') || '').toString().trim();
    const timeline = (fd.get('timeline') || '').toString();
    const contact = (fd.get('contact') || '').toString();

    // Confirmation copy
    const who = name ? `${name}, ` : '';
    confirmMsg.textContent = `${who}your custom plan preview will be ready at consult.`;

    // Optional - pass details to scheduler via query params
    // Replace with your real scheduling URL
    const schedBase = '#';
    const params = new URLSearchParams({
      name, email, phone, timeline
    });
    scheduleLink.href = `${schedBase}?${params.toString()}`;

    // Focus the preferred contact choice if they picked text
    if (contact === 'text' && textLink) textLink.focus();

    // Swap views
    blueprintIntake.classList.add('hidden');
    blueprintConfirm.classList.remove('hidden');
  });
}

})();
