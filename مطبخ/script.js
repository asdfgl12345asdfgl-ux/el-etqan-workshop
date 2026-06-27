// ========== LIGHTBOX ==========
let currentImages = [];
let currentIndex = 0;
let savedImages = JSON.parse(localStorage.getItem('savedKitchenImages') || '[]');

// تهيئة الجاليري — بيحول كل img لـ wrap فيه زرار حفظ
function initGalleries() {
  document.querySelectorAll('.gallery-grid, .works-gallery-grid').forEach(grid => {
    const imgs = Array.from(grid.querySelectorAll('img'));
    imgs.forEach((img, i) => {
      const wrap = document.createElement('div');
      wrap.className = 'img-wrap';

      const saveBtn = document.createElement('button');
      saveBtn.className = 'save-icon' + (savedImages.includes(img.src) ? ' saved' : '');
      saveBtn.innerHTML = '❤️';
      saveBtn.title = 'حفظ الصورة';
      saveBtn.onclick = (e) => {
        e.stopPropagation();
        toggleSave(img.src, saveBtn);
      };

      img.onclick = () => openLightbox(img.src, grid);
      img.parentNode.insertBefore(wrap, img);
      wrap.appendChild(img);
      wrap.appendChild(saveBtn);
    });
  });
  renderSaved();
}

function openLightbox(src, grid) {
  const imgs = Array.from(grid.querySelectorAll('img'));
  currentImages = imgs.map(img => img.src);
  currentIndex = currentImages.indexOf(src);
  document.getElementById('lightbox-img').src = src;
  document.getElementById('lightbox').classList.add('active');
  document.body.style.overflow = 'hidden';
  updateLightbox();
}

function closeLightbox() {
  document.getElementById('lightbox').classList.remove('active');
  document.body.style.overflow = '';
}

function nextImage() {
  if (currentIndex < currentImages.length - 1) {
    currentIndex++;
    document.getElementById('lightbox-img').src = currentImages[currentIndex];
    updateLightbox();
  }
}

function prevImage() {
  if (currentIndex > 0) {
    currentIndex--;
    document.getElementById('lightbox-img').src = currentImages[currentIndex];
    updateLightbox();
  }
}

function updateLightbox() {
  document.getElementById('lb-counter').textContent = (currentIndex + 1) + ' / ' + currentImages.length;
  document.getElementById('btn-prev').style.opacity = currentIndex === 0 ? '0.3' : '1';
  document.getElementById('btn-next').style.opacity = currentIndex === currentImages.length - 1 ? '0.3' : '1';

  const src = currentImages[currentIndex];
  const saveBtn = document.getElementById('lb-save-btn');
  saveBtn.className = 'lb-save-btn' + (savedImages.includes(src) ? ' saved' : '');
  saveBtn.textContent = savedImages.includes(src) ? '❤️ محفوظ' : '❤️ حفظ';
}

// ========== SAVE ==========
function saveImage() {
  const src = currentImages[currentIndex];
  toggleSave(src, document.getElementById('lb-save-btn'));
  updateLightbox();
}

function toggleSave(src, btn) {
  const idx = savedImages.indexOf(src);
  if (idx === -1) {
    savedImages.push(src);
    if (btn) { btn.classList.add('saved'); btn.innerHTML = btn.tagName === 'BUTTON' && btn.classList.contains('save-icon') ? '❤️' : '❤️ محفوظ'; }
  } else {
    savedImages.splice(idx, 1);
    if (btn) { btn.classList.remove('saved'); btn.innerHTML = btn.tagName === 'BUTTON' && btn.classList.contains('save-icon') ? '❤️' : '❤️ حفظ'; }
  }
  localStorage.setItem('savedKitchenImages', JSON.stringify(savedImages));
  renderSaved();
  // تحديث أزرار الجاليري
  document.querySelectorAll('.save-icon').forEach(b => {
    const img = b.previousElementSibling;
    if (img && img.src === src) {
      b.classList.toggle('saved', savedImages.includes(src));
    }
  });
}

function renderSaved() {
  const grid = document.getElementById('saved-grid');
  if (savedImages.length === 0) {
    grid.innerHTML = '<div class="empty-saved"><p>💔 لسه ما حفظتش صور</p><p>اضغط على ❤️ على أي صورة عجبتك</p></div>';
    return;
  }
  grid.innerHTML = savedImages.map((src, i) => `
    <div class="saved-item">
      <img src="${src}" onclick="openSavedLightbox(${i})" />
      <button class="remove-saved" onclick="removeSaved(${i})">✕</button>
    </div>
  `).join('');
}

function openSavedLightbox(i) {
  currentImages = [...savedImages];
  currentIndex = i;
  document.getElementById('lightbox-img').src = currentImages[i];
  document.getElementById('lightbox').classList.add('active');
  document.body.style.overflow = 'hidden';
  updateLightbox();
}

function removeSaved(i) {
  savedImages.splice(i, 1);
  localStorage.setItem('savedKitchenImages', JSON.stringify(savedImages));
  renderSaved();
  document.querySelectorAll('.save-icon').forEach(b => {
    const img = b.previousElementSibling;
    if (img) b.classList.toggle('saved', savedImages.includes(img.src));
  });
}

function clearSaved() {
  if (confirm('هتمسح كل الصور المحفوظة؟')) {
    savedImages = [];
    localStorage.setItem('savedKitchenImages', JSON.stringify(savedImages));
    renderSaved();
    document.querySelectorAll('.save-icon').forEach(b => b.classList.remove('saved'));
  }
}

// ========== VIDEOS SLIDER ==========
let videoIndex = 0;
function slideVideos(dir) {
  const track = document.getElementById('videosTrack');
  const videos = track.querySelectorAll('video');
  const total = videos.length;
  videoIndex = Math.max(0, Math.min(videoIndex + dir, total - 2));
  const videoWidth = videos[0].offsetWidth + 20;
  track.style.transform = `translateX(${videoIndex * videoWidth}px)`;
}

// سكرول الماوس للـ Lightbox
document.getElementById('lightbox').addEventListener('wheel', function(e) {
  e.preventDefault();
  if (e.deltaY > 0) nextImage(); else prevImage();
}, { passive: false });

// ========== MODAL ==========
function openModal(id) {
  document.getElementById(id).classList.add('active');
  document.body.style.overflow = 'hidden';
}
function closeModal(id) {
  document.getElementById(id).classList.remove('active');
  document.body.style.overflow = '';
}

// ========== TABS ==========
function switchTab(modalId, tab, btn) {
  document.querySelectorAll('#' + modalId + ' .tab-content').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('#' + modalId + ' .tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(modalId + '-' + tab).classList.add('active');
  btn.classList.add('active');
}

// ========== KEYBOARD & CLICK OUTSIDE ==========
window.addEventListener('click', function(e) {
  document.querySelectorAll('.modal').forEach(modal => {
    if (e.target === modal) { modal.classList.remove('active'); document.body.style.overflow = ''; }
  });
  if (e.target === document.getElementById('lightbox')) closeLightbox();
});

document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal.active').forEach(m => { m.classList.remove('active'); document.body.style.overflow = ''; });
    closeLightbox();
  }
  if (e.key === 'ArrowLeft') nextImage();
  if (e.key === 'ArrowRight') prevImage();
});

// ========== SMOOTH SCROLL ==========
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', function(e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  });
});

// ========== INIT ==========
document.addEventListener('DOMContentLoaded', initGalleries);