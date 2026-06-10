// ===== MAIN — App Controller =====

document.addEventListener('DOMContentLoaded', () => {
  // Initialize greeting
  const hour = new Date().getHours();
  const greeting = document.getElementById('greeting');
  if (greeting) {
    if (hour < 12) greeting.textContent = 'Good Morning';
    else if (hour < 17) greeting.textContent = 'Good Afternoon';
    else greeting.textContent = 'Good Evening';
  }

  // Init 3D scenes then charts
  Scene3D.initAll();
  Charts.initAll();
  HealthTracker.startSimulation();

  // ===== REAL-TIME UPDATES =====
  window.addEventListener('realtimeBpm', (e) => {
    const bpm = e.detail.bpm;
    setText('mc-bpm', bpm);
    setText('live-bpm', bpm);
    setText('qs-bpm', bpm);
    Charts.updateHeartRate(bpm);
    animatePulse(document.getElementById('card-heart'));
  });

  window.addEventListener('realtimeSpo2', (e) => {
    setText('val-spo2', e.detail.spo2 + '%');
    setText('live-spo2', e.detail.spo2);
    updateGauge('g-spo2', e.detail.spo2, 85, 100, 314);
  });

  window.addEventListener('realtimeSteps', (e) => {
    const s = e.detail.steps;
    setText('mc-steps', s.toLocaleString());
    setText('live-steps', s.toLocaleString());
    setText('qs-steps', s.toLocaleString());
  });

  // ===== NAVIGATION =====
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    });
  });

  // Scroll-based nav highlight
  const sections = ['dashboard', 'vitals', 'activity', 'nutrition', 'sleep'];
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(l => l.classList.remove('active'));
        const active = document.querySelector(`.nav-link[data-section="${entry.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { threshold: 0.3 });

  sections.forEach(id => {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  });

  // ===== TIME FILTER =====
  document.querySelectorAll('.tf-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tf-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // ===== LOG DATA MODAL =====
  const overlay = document.getElementById('modal-overlay');
  const modal = document.getElementById('modal');
  const openBtn = document.getElementById('logDataBtn');
  const closeBtn = document.getElementById('modal-close');

  openBtn?.addEventListener('click', () => overlay.classList.add('active'));
  closeBtn?.addEventListener('click', () => overlay.classList.remove('active'));
  overlay?.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.classList.remove('active');
  });

  // Form tabs
  document.querySelectorAll('.form-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.form-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.form-panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('panel-' + tab.dataset.tab)?.classList.add('active');
    });
  });

  // Sleep quality slider
  const qualitySlider = document.getElementById('input-sleep-quality');
  const qualityDisplay = document.getElementById('sleep-quality-display');
  qualitySlider?.addEventListener('input', () => {
    qualityDisplay.textContent = qualitySlider.value;
  });

  // Save data
  document.getElementById('btn-save')?.addEventListener('click', () => {
    const activeTab = document.querySelector('.form-tab.active')?.dataset.tab;

    if (activeTab === 'vitals') {
      const bpm = +document.getElementById('input-bpm').value || HealthTracker.get('vitals').bpm;
      const sys = +document.getElementById('input-sys').value || 120;
      const dia = +document.getElementById('input-dia').value || 80;
      const spo2 = +document.getElementById('input-spo2').value || 98;
      const temp = +document.getElementById('input-temp').value || 37.1;
      HealthTracker.update('vitals', { bpm, sys, dia, spo2, temp });
      setText('mc-bpm', bpm);
      setText('mc-bp', `${sys}/${dia}`);
      setText('val-temp', temp + '°C');
    } else if (activeTab === 'activity') {
      const steps = +document.getElementById('input-steps').value || HealthTracker.get('activity').steps;
      const cal = +document.getElementById('input-cal').value || HealthTracker.get('activity').calories;
      HealthTracker.update('activity', { steps, calories: cal });
      setText('mc-steps', steps.toLocaleString());
      setText('mc-cal', cal.toLocaleString());
    } else if (activeTab === 'nutrition') {
      const water = +document.getElementById('input-water').value || 1.8;
      HealthTracker.update('nutrition', { water });
      setText('mc-water', water);
    } else if (activeTab === 'sleep') {
      const bedtime = document.getElementById('input-bedtime').value;
      const waketime = document.getElementById('input-waketime').value;
      const quality = +document.getElementById('input-sleep-quality').value;
      HealthTracker.update('sleep', { bedtime, waketime, quality });
      setText('bedtime', formatTime(bedtime));
      setText('wakeup', formatTime(waketime));
    }

    overlay.classList.remove('active');
    showToast('Health data saved successfully!');
  });

  // ===== SYNC TIMER =====
  let syncSeconds = 0;
  setInterval(() => {
    syncSeconds++;
    const el = document.getElementById('last-sync');
    if (!el) return;
    if (syncSeconds < 60) el.textContent = `${syncSeconds}s ago`;
    else el.textContent = `${Math.floor(syncSeconds / 60)}m ago`;
  }, 1000);

  // ===== SCROLL ANIMATIONS =====
  const animObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.metric-card, .chart-card, .vital-card, .activity-3d-card, .sleep-3d-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    animObserver.observe(el);
  });

  // ===== CURSOR TRAIL =====
  let lastX = 0, lastY = 0;
  document.addEventListener('mousemove', (e) => {
    if (Math.abs(e.clientX - lastX) < 20 && Math.abs(e.clientY - lastY) < 20) return;
    lastX = e.clientX; lastY = e.clientY;
    const dot = document.createElement('div');
    dot.className = 'particle';
    dot.style.cssText = `
      width:4px;height:4px;
      background:rgba(0,212,255,0.5);
      left:${e.clientX}px;top:${e.clientY}px;
      animation-duration:${1 + Math.random()}s;
    `;
    document.body.appendChild(dot);
    setTimeout(() => dot.remove(), 1500);
  });
});

// ===== HELPERS =====
const setText = (id, val) => {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
};

const updateGauge = (id, val, min, max, circumference) => {
  const el = document.getElementById(id);
  if (!el) return;
  const pct = (val - min) / (max - min);
  el.style.strokeDashoffset = circumference * (1 - pct);
};

const animatePulse = (el) => {
  if (!el) return;
  el.style.transform = 'translateY(-4px) scale(1.02)';
  setTimeout(() => (el.style.transform = ''), 300);
};

const formatTime = (time24) => {
  if (!time24) return '';
  const [h, m] = time24.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
};

const showToast = (msg) => {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = '✓ ' + msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
};
