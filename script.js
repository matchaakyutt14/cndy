const form = document.getElementById("attendanceForm");
const nameInput = document.getElementById("studentName");
const classInput = document.getElementById("studentClass");
const dateInput = document.getElementById("attendanceDate");
const list = document.getElementById("attendanceList");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const classFilter = document.getElementById("classFilter");
const toast = document.getElementById("toast");

let records = JSON.parse(localStorage.getItem("classmateAttendance") || "[]");

const today = new Date();
const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
dateInput.value = localDate;
document.getElementById("todayLabel").textContent = new Intl.DateTimeFormat("id-ID", {
  weekday: "long", day: "numeric", month: "long", year: "numeric"
}).format(today);

function saveRecords() {
  localStorage.setItem("classmateAttendance", JSON.stringify(records));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2500);
}

function formatDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" })
    .format(new Date(value + "T00:00:00"));
}

function render() {
  const keyword = searchInput.value.trim().toLowerCase();
  const selectedClass = classFilter.value;
  const filtered = records.filter(record =>
    record.name.toLowerCase().includes(keyword) &&
    (!selectedClass || record.studentClass === selectedClass)
  ).sort((a, b) => b.createdAt - a.createdAt);

  list.innerHTML = filtered.map(record => `
    <tr>
      <td>${escapeHTML(record.name)}</td>
      <td>${escapeHTML(record.studentClass)}</td>
      <td>${formatDate(record.date)}</td>
      <td><span class="status-tag tag-${record.status.toLowerCase()}">${record.status}</span></td>
      <td><button class="delete-row" type="button" data-id="${record.id}" aria-label="Hapus catatan">×</button></td>
    </tr>
  `).join("");

  emptyState.classList.toggle("show", filtered.length === 0);
  document.getElementById("historyBadge").textContent = `${records.length} data`;
  document.getElementById("showingText").textContent = `Menampilkan ${filtered.length} dari ${records.length} data`;
  document.getElementById("totalCount").textContent = records.length;
  document.getElementById("presentCount").textContent = records.filter(r => r.status === "Hadir").length;
  document.getElementById("excuseCount").textContent = records.filter(r => ["Izin", "Sakit"].includes(r.status)).length;
  document.getElementById("absentCount").textContent = records.filter(r => r.status === "Alpa").length;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const name = nameInput.value.trim();
  if (!name || !classInput.value || !dateInput.value) {
    showToast("Lengkapi semua data terlebih dahulu.");
    return;
  }
  const status = document.querySelector('input[name="status"]:checked').value;
  records.push({
    id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now() + Math.random()),
    name,
    studentClass: classInput.value,
    date: dateInput.value,
    status,
    createdAt: Date.now()
  });
  saveRecords();
  render();
  form.reset();
  dateInput.value = localDate;
  document.querySelector('input[name="status"][value="Hadir"]').checked = true;
  nameInput.focus();
  showToast("Absensi berhasil disimpan!");
});

list.addEventListener("click", event => {
  const button = event.target.closest(".delete-row");
  if (!button) return;
  records = records.filter(record => record.id !== button.dataset.id);
  saveRecords();
  render();
  showToast("Catatan absensi dihapus.");
});

searchInput.addEventListener("input", render);
classFilter.addEventListener("change", render);

document.getElementById("clearButton").addEventListener("click", () => {
  if (!records.length) {
    showToast("Belum ada data untuk dihapus.");
    return;
  }
  if (confirm("Yakin ingin menghapus semua riwayat absensi?")) {
    records = [];
    saveRecords();
    render();
    showToast("Semua riwayat berhasil dihapus.");
  }
});

render();
