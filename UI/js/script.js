// CAMPUS CONNECT - Các tương tác frontend cơ bản

const pages = document.querySelectorAll(".page");
const navLinks = document.querySelectorAll(".nav-link");
const mainNav = document.getElementById("mainNav");
const toast = document.getElementById("toast");

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2800);
}

function showPage(pageName) {
  pages.forEach(page => page.classList.toggle("active", page.id === `page-${pageName}`));
  navLinks.forEach(link => link.classList.toggle("active", link.dataset.page === pageName));
  mainNav.classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.addEventListener("click", event => {
  const pageButton = event.target.closest("[data-page]");
  if (pageButton) {
    event.preventDefault();
    showPage(pageButton.dataset.page);
  }
});

document.getElementById("menuToggle").addEventListener("click", () => {
  mainNav.classList.toggle("open");
});

// Cập nhật bản xem trước CV từ biểu mẫu.
const cvForm = document.getElementById("cvForm");
const cvFields = {
  cvName: "previewName",
  cvEmail: "previewEmail",
  cvObjective: "previewObjective",
  cvEducation: "previewEducation",
  cvSkills: "previewSkills",
  cvExperience: "previewExperience"
};

function updateCvPreview() {
  Object.entries(cvFields).forEach(([inputId, previewId]) => {
    const input = document.getElementById(inputId);
    const preview = document.getElementById(previewId);
    const fallback = preview.dataset.fallback || preview.textContent;
    preview.dataset.fallback = fallback;
    preview.textContent = input.value.trim() || fallback;
  });
  const name = document.getElementById("cvName").value.trim();
  document.getElementById("previewInitial").textContent = name ? name.charAt(0).toUpperCase() : "B";
}

cvForm.addEventListener("submit", event => {
  event.preventDefault();
  updateCvPreview();
  showToast("Đã cập nhật bản xem trước CV!");
});

// Bộ lọc hồ sơ ở ghép.
const roomSearch = document.getElementById("roomSearch");
const budgetFilter = document.getElementById("budgetFilter");
const roommateCards = [...document.querySelectorAll(".roommate-card")];

function filterRoommates() {
  const keyword = roomSearch.value.trim().toLocaleLowerCase("vi");
  const maxBudget = budgetFilter.value === "all" ? Infinity : Number(budgetFilter.value);
  let visible = 0;

  roommateCards.forEach(card => {
    const searchable = `${card.dataset.name} ${card.dataset.area}`.toLocaleLowerCase("vi");
    const matchesText = searchable.includes(keyword);
    const matchesBudget = Number(card.dataset.budget) <= maxBudget;
    const show = matchesText && matchesBudget;
    card.style.display = show ? "" : "none";
    if (show) visible++;
  });
  document.getElementById("resultCount").textContent = `${visible} hồ sơ phù hợp`;
}

roomSearch.addEventListener("input", filterRoommates);
budgetFilter.addEventListener("change", filterRoommates);
document.getElementById("resetFilters").addEventListener("click", () => {
  roomSearch.value = "";
  budgetFilter.value = "all";
  filterRoommates();
});

// Các nút kết nối và biểu mẫu tài khoản chỉ mô phỏng phản hồi.
document.querySelectorAll(".connect-btn").forEach(button => {
  button.addEventListener("click", () => {
    showToast(`Đây là bản demo: lời mời kết nối tới ${button.dataset.person} chưa được gửi.`);
  });
});

document.querySelectorAll(".demo-auth").forEach(form => {
  form.addEventListener("submit", event => {
    event.preventDefault();
    showToast("Giao diện đăng nhập/đăng ký đang ở chế độ minh họa.");
  });
});

// Chức năng tải CV dưới dạng PDF
const downloadCvBtn = document.getElementById("downloadCvBtn");

if (downloadCvBtn) {
  downloadCvBtn.addEventListener("click", () => {
    window.print();
  });
}
