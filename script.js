// ═══════════════════════════════════════
//  GEMPALA IKAT – script.js
// ═══════════════════════════════════════

// ── Navbar scrolled effect ──
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// ── Theme Toggle ──
const themeToggleBtn = document.querySelector('.theme-toggle');
const rootEl = document.documentElement;

const savedTheme = localStorage.getItem('gi-theme');
if (savedTheme === 'light') {
  rootEl.setAttribute('data-theme', 'light');
}

if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    if (rootEl.getAttribute('data-theme') === 'light') {
      rootEl.removeAttribute('data-theme');
      localStorage.setItem('gi-theme', 'dark');
    } else {
      rootEl.setAttribute('data-theme', 'light');
      localStorage.setItem('gi-theme', 'light');
    }
  });
}

// ── Active Link Highlighting (Based on URL) ──
document.addEventListener('DOMContentLoaded', () => {
  const navLinks = document.querySelectorAll('.nav-link, .footer-links a');
  const currentPath = window.location.pathname;
  const currentPage = currentPath.split('/').pop() || 'index.html';

  navLinks.forEach((link, index) => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === 'index.html' && href === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }

    // Sequential Navigation: Clicking the active link takes you to the next page
    link.addEventListener('click', (e) => {
      if (link.classList.contains('active')) {
        e.preventDefault();
        // Determine the sequence for navbar links
        const sequence = ['index.html', 'sejarah.html', 'artikel.html', 'anggota.html', 'contact.html'];
        const currentIdx = sequence.indexOf(href);
        if (currentIdx !== -1) {
          const nextIdx = (currentIdx + 1) % sequence.length;
          window.location.href = sequence[nextIdx];
        }
      }
    });
  });
});

// ── Hamburger menu ──
const hamburger = document.getElementById('hamburger');
const navLinksEl = document.getElementById('navLinks');

if (hamburger && navLinksEl) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinksEl.classList.toggle('open');
  });

  // Close menu on link click
  navLinksEl.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinksEl.classList.remove('open');
    });
  });

  // Close menu on click outside
  document.addEventListener('click', (e) => {
    if (navLinksEl.classList.contains('open') &&
      !navLinksEl.contains(e.target) &&
      !hamburger.contains(e.target)) {
      hamburger.classList.remove('open');
      navLinksEl.classList.remove('open');
    }
  });


}

// ── Intersection Observer for animations ──
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  },
  { threshold: 0.1 }
);

// Observe cards and items
document.querySelectorAll(
  '.artikel-card, .anggota-card, .value-item, .timeline-item, .contact-item'
).forEach((el, i) => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(30px)';
  el.style.transition = `opacity 0.5s ease ${i * 0.07}s, transform 0.5s ease ${i * 0.07}s`;
  observer.observe(el);
});

document.addEventListener('DOMContentLoaded', () => {
  const style = document.createElement('style');
  style.textContent = `.visible { opacity: 1 !important; transform: translateY(0) !important; }`;
  document.head.appendChild(style);
});

// ── Contact form ──
const form = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');
const submitBtn = document.getElementById('submitBtn');

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Get form data
    const formData = new FormData(form);
    const email = formData.get('email');

    // Email validation (must end with @gmail.com)
    if (!email.toLowerCase().endsWith('@gmail.com')) {
      alert('Maaf, pendaftaran saat ini hanya menerima alamat email @gmail.com.');
      return;
    }

    const messageData = {
      id: Date.now(),
      nama: formData.get('nama'),
      email: email,
      subjek: formData.get('subjek'),
      pesan: formData.get('pesan'),
      tanggal: new Date().toLocaleString('id-ID')
    };

    // Save to localStorage for Admin
    const existingMessages = JSON.parse(localStorage.getItem('gi_messages') || '[]');
    existingMessages.unshift(messageData); // Newest first
    localStorage.setItem('gi_messages', JSON.stringify(existingMessages));

    // --- FormSubmit Integration (Direct to Email) ---
    try {
      await fetch("https://formsubmit.co/ajax/gempalaikat281094@gmail.com", {
        method: "POST",
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          _subject: `Pesan Baru: ${messageData.subjek}`,
          Nama: messageData.nama,
          Email: messageData.email,
          Keperluan: messageData.subjek,
          Pesan: messageData.pesan
        })
      });
      console.log('SUCCESS! Email sent.');
    } catch (error) {
      console.error('FAILED to send email:', error);
    }

    // Simulate send visual feedback
    submitBtn.disabled = true;
    submitBtn.querySelector('span').textContent = 'Mengirim...';

    await new Promise(resolve => setTimeout(resolve, 500));

    submitBtn.disabled = false;
    submitBtn.querySelector('span').textContent = 'Kirim Pesan';
    formSuccess.style.display = 'block';
    form.reset();

    setTimeout(() => {
      formSuccess.style.display = 'none';
    }, 5000);
  });
}

// ── Numbers counter animation ──
function animateCounter(el, target, duration = 1500, suffix = '+') {
  let start = 0;
  const step = (timestamp) => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ══════════════ DAFTAR ANGKATAN (CSV INTEGRATION) ══════════════
const angkatanList = document.getElementById('angkatanList');

if (angkatanList) {
  async function initAnggota() {
    try {
      const data = window.ANGGOTA_DATA;
      if (!data) throw new Error("Data anggota tidak dimuat");

      // Clear existing placeholders
      angkatanList.innerHTML = '';

      // ── Helper to render a section ──
      const renderSection = (title, icon, members, color = '', isGold = false, allowEmpty = false) => {
        if (members.length === 0 && !allowEmpty) return;

        const bar = document.createElement('div');
        bar.className = 'angkatan-bar';
        if (isGold) bar.style.borderLeft = '4px solid var(--clr-gold)';
        else if (color) bar.style.borderLeft = `4px solid ${color}`;

        const memberContent = members.length > 0
          ? members.map(m => `
              <div class="member-item">
                <span class="member-name">${m.nama}</span>
                <span class="member-role">${m.npa || ''}</span>
                ${m.jabatan ? `<span class="member-role">${m.jabatan}</span>` : ''}
                ${m._isKetua ? '<span class="member-role" style="color: var(--clr-accent); font-weight: 600;">Ketua Angkatan</span>' : ''}
              </div>
            `).join('')
          : `<div class="member-item" style="opacity: 0.6; font-style: italic;">
               <span class="member-name">Data belum tersedia</span>
             </div>`;

        bar.innerHTML = `
          <button class="angkatan-header">
            <span><i class="angkatan-num">${icon}</i> ${title}</span>
            <span class="angkatan-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="M6 9l6 6 6-6"/>
              </svg>
            </span>
          </button>
          <div class="angkatan-content">
            <div class="angkatan-inner">
              <div class="member-list-grid">
                ${memberContent}
              </div>
            </div>
          </div>
        `;
        angkatanList.appendChild(bar);
        bar.querySelector('.angkatan-header').addEventListener('click', () => {
          bar.classList.toggle('open');
        });
      };

      // 1. Render Pendiri
      const pendiri = data.filter(m => m.type.toLowerCase() === 'pendiri');
      renderSection('Pendiri', '✨', pendiri, '', true);

      // 2. Render Pembina
      const pembina = data.filter(m => m.type.toLowerCase() === 'pembina');
      renderSection('Pembina & Wakil Pembina', '🛡️', pembina, '#3da868');

      // 3. Render Anggota Kehormatan
      const kehormatan = data.filter(m => m.type.toLowerCase() === 'kehormatan');
      renderSection('Anggota Kehormatan', '🎖️', kehormatan, '#d4a017');

      // 4. Render Anggota (Satu per satu agar bisa diubah namanya)
      const renderByNum = (num, name) => {
        const members = data.filter(m => m.type.toLowerCase() === 'anggota' && parseInt(m.angkatan) === num);
        // Nama pertama di setiap angkatan = Ketua Angkatan
        if (members.length > 0) {
          members[0]._isKetua = true;
        }
        renderSection(name, '•', members, '', false, true);
      };

      // --- SILAKAN UBAH NAMA ANGKATAN DI BAWAH INI ---
      renderByNum(1, "1 'Legok Barong");
      renderByNum(2, "2 'Ranca Upas");
      renderByNum(3, "3 'Situ Lembang");
      renderByNum(4, "4 'Rawa Angling");
      renderByNum(5, "5 'Bivoac Alam");
      renderByNum(6, "6 'Ampar Pinus");
      renderByNum(7, "7 'Curug Angling");
      renderByNum(8, "8 'Lembah Citambaga");
      renderByNum(9, "9 'Kabut Wangi Pinus Giri");
      renderByNum(10, "10 'Prabu Asoka");
      renderByNum(11, "11 'Kabut Leuweung");
      renderByNum(12, "12 'Angin Lembah");
      renderByNum(13, "13 'Leutak Bumi Cilaja");
      renderByNum(14, "14 'Badai Bukit Bereum");
      renderByNum(15, "15 'Kabut Kilat Peuting");
      renderByNum(16, "16 'Hujan Kabut");
      renderByNum(17, "17 'Leutak Pinus Tapa");
      renderByNum(18, "18 'Napak Angin Peuting");
      renderByNum(19, "19 'Geni Wana Giri");
      renderByNum(20, "20 'Badai Hutan Giri");
      renderByNum(21, "21 'Angin Windu");
      renderByNum(22, "22 'Batu Panca Giri");
      renderByNum(23, "23 'Angin Rimba");
      renderByNum(24, "24 'Kabut Arga");
      renderByNum(25, "25 'Hujan Rimba");
      renderByNum(26, "26 'Kabut Lembah");
      renderByNum(27, "27 'Ancala Giri");
      renderByNum(28, "28 'Leuweung Giri");
      renderByNum(29, "29 'Lembah Auriga");
      renderByNum(30, "30 'Kabut Sangkakawa");
      renderByNum(31, "31 'Angin Gama");
      renderByNum(32, "32 'Saka Arundhati");
      renderByNum(33, "33 'Tirta Umbara");
      renderByNum(34, "34 'Ancala Jumantara");
      renderByNum(35, "35 'Dasa Nawasena");
      renderByNum(36, "36 'Angkatan Muda");

    } catch (err) {
      console.error("Failed to load member data:", err);
      angkatanList.innerHTML = '<p style="text-align:center; padding: 20px;">Gagal memuat data anggota. Pastikan file assets/data_anggota.csv tersedia.</p>';
    }
  }

  initAnggota();
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const nums = [
        { el: document.querySelector('.hero-stats .stat:nth-child(1) .stat-num'), val: 1994, suffix: '' },
        { el: document.querySelector('.hero-stats .stat:nth-child(3) .stat-num'), val: 400, suffix: '' },
        { el: document.querySelector('.hero-stats .stat:nth-child(5) .stat-num'), val: 20, suffix: '' },
      ];
      nums.forEach(({ el, val, suffix }) => { if (el) animateCounter(el, val, 1500, suffix); });
      statsObserver.disconnect();
    }
  });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) statsObserver.observe(heroStats);
