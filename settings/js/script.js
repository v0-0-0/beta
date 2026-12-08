// Sidebar
const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("overlay");
const menuBtn = document.getElementById("menuBtn");
const closeBtn = document.getElementById("closeBtn");

// Menyuni ochish
function openSidebar() {
  sidebar.classList.add("active");
  overlay.classList.add("active");
  document.body.classList.add("sidebar-open");

  menuBtn.setAttribute("aria-expanded", "true");
}

// Menyuni yopish
function closeSidebar() {
  sidebar.classList.remove("active");
  overlay.classList.remove("active");
  document.body.classList.remove("sidebar-open");

  menuBtn.setAttribute("aria-expanded", "false");
}

// Menyuni almashtirish
function toggleSidebar() {
  if (sidebar.classList.contains("active")) {
    closeSidebar();
  } else {
    openSidebar();
  }
}

// ☰ tugmasi
menuBtn.addEventListener("click", toggleSidebar);

// × tugmasi
closeBtn.addEventListener("click", closeSidebar);

// Tashqi joy bosilganda
overlay.addEventListener("click", closeSidebar);

// Escape tugmasi
document.addEventListener("keydown", function(e) {
  if (e.key === "Escape") {
    closeSidebar();
  }
});


// TOUCH / SWIPE BOSHQARUVI

let touchStartX = 0;
let touchStartY = 0;

document.addEventListener("touchstart", function(e) {
  touchStartX = e.changedTouches[0].screenX;
  touchStartY = e.changedTouches[0].screenY;
}, { passive: true });

document.addEventListener("touchend", function(e) {
  const touchEndX = e.changedTouches[0].screenX;
  const touchEndY = e.changedTouches[0].screenY;

  const diffX = touchEndX - touchStartX;
  const diffY = touchEndY - touchStartY;

  // Vertikal harakatni hisobga olmaslik
  if (Math.abs(diffX) < 60 ||
      Math.abs(diffX) < Math.abs(diffY)) {
    return;
  }

  // O'ngga surish: menyuni ochish
  if (diffX > 0 && touchStartX < 40) {
    if (!sidebar.classList.contains("active")) {
      openSidebar();
    }
  }

  // Chapga surish: menyuni yopish
  if (diffX < 0 && sidebar.classList.contains("active")) {
    if (touchStartX < 300) {
      closeSidebar();
    }
  }

}, { passive: true });