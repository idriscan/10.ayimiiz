/**
 * ═══════════════════════════════════════════════════════
 * 10. AY KUTLAMA UYGULAMASI — ANA JAVASCRIPT
 * ═══════════════════════════════════════════════════════
 *
 * İçerik:
 *  1. Canlı Sayaç (Ay, Gün, Saat, Dakika, Saniye)
 *  2. Kalp Parçacıkları (Canvas Arka Plan)
 *  3. Zarf Aç/Kapa Etkileşimi
 *  4. Konfeti & Kalp Patlaması Efektleri
 *  5. Kaydırma Animasyonları (Fade-in on scroll)
 *  6. Müzik Çalar (Web Audio API ile ambient melodi)
 */

// ═══════════════════════════════════════════════════════
// YAPILANDIRMA — Kişiselleştirmek için bu değerleri değiştirin
// ═══════════════════════════════════════════════════════
const CONFIG = {
  // Yıldönümü tarihi (YIL, AY (0-indeksli!), GÜN)
  anniversaryDate: new Date(2025, 9, 16, 21, 32, 0), // 16 Ekim 2025 saat 21:32

  // Kalp parçacık sayısı
  heartParticleCount: 18,

  // Konfeti parça sayısı
  confettiCount: 60,

  // Konfeti renkleri
  confettiColors: [
    'hsl(345, 60%, 50%)', // gül
    'hsl(345, 70%, 65%)', // açık gül
    'hsl(340, 60%, 85%)', // allık
    'hsl(42, 70%, 55%)',  // altın
    'hsl(42, 65%, 72%)',  // açık altın
    'hsl(0, 0%, 100%)',   // beyaz
    'hsl(345, 55%, 38%)', // koyu gül
  ],
};

// ═══════════════════════════════════════════════════════
// 1. CANLI SAYAÇ
// ═══════════════════════════════════════════════════════

/**
 * İki tarih arasındaki farkı ay, gün, saat, dakika, saniye
 * olarak hesaplar.
 */
function hesaplaGecenSure(baslangic, simdi) {
  // ——— AY HESABI: sadece tarih bazlı (saati yoksay) ———
  let aylar = (simdi.getFullYear() - baslangic.getFullYear()) * 12
            + (simdi.getMonth() - baslangic.getMonth());

  // Gün numarası henüz gelmemişse bir ay düş
  if (simdi.getDate() < baslangic.getDate()) {
    aylar--;
  }

  // ——— GÜN HESABI: tarih bazlı (saat yoksay) ———
  let geciciTarih = new Date(baslangic);
  geciciTarih.setMonth(geciciTarih.getMonth() + aylar);
  // Her iki tarihi gece yarısına ayarla, sadece gün farkını al
  const t0 = new Date(geciciTarih.getFullYear(), geciciTarih.getMonth(), geciciTarih.getDate());
  const t1 = new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate());
  const gunler = Math.floor((t1 - t0) / (1000 * 60 * 60 * 24));

  // ——— SAAT / DAKİKA / SANİYE: gerçek geçen süre bazlı ———
  const toplamMs     = simdi - baslangic;
  const toplamSaniye = Math.floor(toplamMs / 1000);
  const saatler      = Math.floor(toplamSaniye / 3600) % 24;
  const dakikalar    = Math.floor(toplamSaniye / 60) % 60;
  const saniyeler    = toplamSaniye % 60;

  return { aylar, gunler, saatler, dakikalar, saniyeler };
}

/** Sayaç DOM öğelerini günceller */
function sayaciGuncelle() {
  const simdi = new Date();
  const sure = hesaplaGecenSure(CONFIG.anniversaryDate, simdi);

  const elAy     = document.getElementById('counterMonths');
  const elGun    = document.getElementById('counterDays');
  const elSaat   = document.getElementById('counterHours');
  const elDakika = document.getElementById('counterMinutes');
  const elSaniye = document.getElementById('counterSeconds');

  if (elAy)     elAy.textContent     = sure.aylar;
  if (elGun)    elGun.textContent    = String(sure.gunler).padStart(2, '0');
  if (elSaat)   elSaat.textContent   = String(sure.saatler).padStart(2, '0');
  if (elDakika) elDakika.textContent = String(sure.dakikalar).padStart(2, '0');
  if (elSaniye) elSaniye.textContent = String(sure.saniyeler).padStart(2, '0');
}

// Her saniye güncelle
sayaciGuncelle();
setInterval(sayaciGuncelle, 1000);

// ═══════════════════════════════════════════════════════
// 2. KALP PARÇACIKLARI (Canvas Arka Plan)
// ═══════════════════════════════════════════════════════

const canvas = document.getElementById('heartCanvas');
const ctx = canvas.getContext('2d');
let parcaciklar = [];

function canvasOlculendir() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
canvasOlculendir();
window.addEventListener('resize', canvasOlculendir);

/** Tek bir kalp parçacığı oluşturur */
function parcacikOlustur() {
  return {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height + canvas.height * 0.1,
    boyut: Math.random() * 12 + 6,
    hiz: Math.random() * 0.4 + 0.15,
    sallanma: Math.random() * 2 - 1,
    saydamlik: Math.random() * 0.2 + 0.05,
    aci: Math.random() * Math.PI * 2,
    dönüsHizi: (Math.random() - 0.5) * 0.01,
    renk: Math.random() > 0.5
      ? `hsla(345, 60%, 60%, `
      : `hsla(340, 50%, 70%, `,
  };
}

/** Canvas üzerine kalp şekli çizer */
function kalpCiz(x, y, boyut, saydamlik, renk) {
  ctx.save();
  ctx.translate(x, y);

  const s = boyut * 0.05;
  ctx.beginPath();
  ctx.moveTo(0, boyut * 0.3 * s / 0.05);

  // Sol yarım kalp
  ctx.bezierCurveTo(
    -boyut * 0.5, -boyut * 0.3,
    -boyut,       boyut * 0.1,
    0,            boyut
  );

  // Sağ yarım kalp
  ctx.bezierCurveTo(
    boyut,        boyut * 0.1,
    boyut * 0.5,  -boyut * 0.3,
    0,            boyut * 0.3 * s / 0.05
  );

  ctx.fillStyle = renk + saydamlik + ')';
  ctx.fill();
  ctx.restore();
}

/** Tüm parçacıkları ilk kez oluşturur */
function parcaciklariBaslat() {
  parcaciklar = [];
  for (let i = 0; i < CONFIG.heartParticleCount; i++) {
    parcaciklar.push(parcacikOlustur());
  }
}

/** Animasyon döngüsü */
function animasyonDongusu() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  parcaciklar.forEach((p) => {
    p.y -= p.hiz;
    p.x += Math.sin(p.aci) * p.sallanma * 0.3;
    p.aci += p.dönüsHizi;

    // Ekranın üstüne çıkarsa alttan tekrar başlat
    if (p.y < -20) {
      p.y = canvas.height + 20;
      p.x = Math.random() * canvas.width;
    }

    kalpCiz(p.x, p.y, p.boyut, p.saydamlik, p.renk);
  });

  requestAnimationFrame(animasyonDongusu);
}

parcaciklariBaslat();
animasyonDongusu();

// ═══════════════════════════════════════════════════════
// 3. ZARF AÇ/KAPA ETKİLEŞİMİ
// ═══════════════════════════════════════════════════════

const zarfWrapper = document.getElementById('envelopeWrapper');

zarfWrapper.addEventListener('click', () => {
  zarfWrapper.classList.toggle('is-open');
});

// ═══════════════════════════════════════════════════════
// 4. KONFETİ & KALP PATLAMASI EFEKTLERİ
// ═══════════════════════════════════════════════════════

const confettiContainer = document.getElementById('confettiContainer');

/**
 * Konfeti ve kalp parçacıkları fırlatır.
 */
function konfetiPatlat() {
  // Renkli konfeti parçaları
  for (let i = 0; i < CONFIG.confettiCount; i++) {
    const parca = document.createElement('div');
    parca.classList.add('confetti-piece');

    const renk = CONFIG.confettiColors[
      Math.floor(Math.random() * CONFIG.confettiColors.length)
    ];
    const solKonum = Math.random() * 100;
    const sure = Math.random() * 2 + 3.5; // 3.5-5.5 saniye
    const gecikme = Math.random() * 0.8;
    const boyut = Math.random() * 8 + 5;

    parca.style.cssText = `
      left: ${solKonum}%;
      width: ${boyut}px;
      height: ${boyut * (Math.random() * 0.6 + 0.7)}px;
      background: ${renk};
      animation-duration: ${sure}s;
      animation-delay: ${gecikme}s;
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
    `;

    confettiContainer.appendChild(parca);
  }

  // Kalp emojileri
  const kalpSayisi = 15;
  for (let i = 0; i < kalpSayisi; i++) {
    const kalp = document.createElement('div');
    kalp.classList.add('confetti-heart');
    kalp.textContent = Math.random() > 0.3 ? '❤️' : '💕';

    const sol = Math.random() * 100;
    const sure = Math.random() * 2.5 + 4;
    const gecikme = Math.random() * 1;

    kalp.style.cssText = `
      left: ${sol}%;
      font-size: ${Math.random() * 0.8 + 0.8}rem;
      animation-duration: ${sure}s;
      animation-delay: ${gecikme}s;
    `;

    confettiContainer.appendChild(kalp);
  }

  // Parçaları animasyon bitince temizle
  setTimeout(() => {
    confettiContainer.innerHTML = '';
  }, 5500);
}

// Kutlama butonuna tıklama
const btnCelebrate = document.getElementById('btnCelebrate');
btnCelebrate.addEventListener('click', () => {
  konfetiPatlat();
});

// Sayfa yüklendiğinde otomatik bir kez patlat
window.addEventListener('load', () => {
  setTimeout(konfetiPatlat, 800);
});

// ═══════════════════════════════════════════════════════
// 5. KAYDIRMA ANİMASYONLARI (Intersection Observer)
// ═══════════════════════════════════════════════════════

const scrollElements = document.querySelectorAll('.fade-in-on-scroll');

const scrollObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        // Bir kez gösterildikten sonra gözlemlemeyi bırak
        scrollObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px',
  }
);

scrollElements.forEach((el) => scrollObserver.observe(el));

// ═══════════════════════════════════════════════════════
// 6. MÜZİK ÇALAR (Web Audio API ile Ambient Melodi)
// ═══════════════════════════════════════════════════════

const audioToggle = document.getElementById('audioToggle');
const audioIcon   = document.getElementById('audioIcon');
const audioLabel  = document.getElementById('audioLabel');

let audioCtx = null;
let caliyor = false;
let melodiKaynagi = null;
let kazancDugumu = null;

/**
 * Web Audio API ile basit romantik bir ambient melodi oluşturur.
 * (Harici dosya gerekmez — tamamen kod ile üretilir.)
 */
function melodiOlustur() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  kazancDugumu = audioCtx.createGain();
  kazancDugumu.gain.setValueAtTime(0, audioCtx.currentTime);
  kazancDugumu.gain.linearRampToValueAtTime(0.08, audioCtx.currentTime + 1);
  kazancDugumu.connect(audioCtx.destination);

  // Basit akor dizisi: C - Am - F - G (romantik ton)
  const notalar = [
    // [frekans, başlangıç, süre]
    // C major akor
    [261.63, 0, 3],    // C4
    [329.63, 0, 3],    // E4
    [392.00, 0, 3],    // G4

    // Am akor
    [220.00, 3, 3],    // A3
    [261.63, 3, 3],    // C4
    [329.63, 3, 3],    // E4

    // F major akor
    [174.61, 6, 3],    // F3
    [261.63, 6, 3],    // C4
    [349.23, 6, 3],    // F4

    // G major akor
    [196.00, 9, 3],    // G3
    [246.94, 9, 3],    // B3
    [392.00, 9, 3],    // G4

    // Tekrar — C
    [261.63, 12, 4],
    [329.63, 12, 4],
    [523.25, 12, 4],   // C5
  ];

  notalar.forEach(([frekans, baslangic, sure]) => {
    const osilatör = audioCtx.createOscillator();
    osilatör.type = 'sine';
    osilatör.frequency.setValueAtTime(frekans, audioCtx.currentTime + baslangic);

    const notaKazanc = audioCtx.createGain();
    notaKazanc.gain.setValueAtTime(0, audioCtx.currentTime + baslangic);
    notaKazanc.gain.linearRampToValueAtTime(0.12, audioCtx.currentTime + baslangic + 0.3);
    notaKazanc.gain.linearRampToValueAtTime(0.06, audioCtx.currentTime + baslangic + sure * 0.7);
    notaKazanc.gain.linearRampToValueAtTime(0, audioCtx.currentTime + baslangic + sure);

    osilatör.connect(notaKazanc);
    notaKazanc.connect(kazancDugumu);

    osilatör.start(audioCtx.currentTime + baslangic);
    osilatör.stop(audioCtx.currentTime + baslangic + sure);
  });

  // Melodi bitince tekrar çal
  melodiKaynagi = setTimeout(() => {
    if (caliyor) melodiOlustur();
  }, 16000);
}

/** Müzik çalmayı durdurur */
function melodiDurdur() {
  if (kazancDugumu) {
    kazancDugumu.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.5);
  }
  if (melodiKaynagi) {
    clearTimeout(melodiKaynagi);
    melodiKaynagi = null;
  }
}

audioToggle.addEventListener('click', () => {
  caliyor = !caliyor;

  if (caliyor) {
    melodiOlustur();
    audioToggle.classList.add('is-playing');
    audioIcon.textContent = '🎶';
    audioLabel.textContent = 'Çalıyor';
  } else {
    melodiDurdur();
    audioToggle.classList.remove('is-playing');
    audioIcon.textContent = '🎵';
    audioLabel.textContent = 'Müzik';
  }
});
