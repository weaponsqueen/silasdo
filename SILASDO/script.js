// =========================
// PAGE ELEMENTS
// =========================
const page1 = document.getElementById("page-1");
const page2 = document.getElementById("page-2");
const page3 = document.getElementById("page-3");
const page4 = document.getElementById("page-4");
const page5 = document.getElementById("page-5");

// =========================
// BUTTONS & ELEMENTS
// =========================
const startBtn = document.getElementById("start-booking");
const calendarContainer = document.getElementById("calendar");
const dateLabel = document.getElementById("date-label");
const slot1230 = document.getElementById("slot-1230");
const slot400 = document.getElementById("slot-400");
const summaryText = document.getElementById("summary-text");
const confirmBtn = document.getElementById("confirm-booking");

// =========================
// STATE
// =========================
let selectedDateStr = null;
let selectedSlot = null;
let selectedService = null;
let selectedDesign = null;

// =========================
// PAGE SWITCH FUNCTION
// =========================
function showPage(pageNumber) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.getElementById(`page-${pageNumber}`).classList.add("active");
}

// =========================
// PAGE 1 → PAGE 2
// =========================
startBtn.addEventListener("click", () => {
  showPage(2);
});

// =========================
// GENERATE CALENDAR
// =========================
function generateCalendar() {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // offset
  for (let i = 0; i < firstDay; i++) {
    const empty = document.createElement("div");
    empty.classList.add("day");
    calendarContainer.appendChild(empty);
  }

  // days
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const weekday = date.getDay(); // 0-6

    const cell = document.createElement("div");
    cell.classList.add("day");
    cell.textContent = day;

    // Only Tue (2), Wed (3), Thu (4)
    if (weekday === 2 || weekday === 3 || weekday === 4) {
      cell.classList.add("allowed");

      cell.addEventListener("click", () => {
        document.querySelectorAll(".day").forEach(d => d.classList.remove("selected"));
        cell.classList.add("selected");

        selectedDateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        dateLabel.textContent = `For: ${selectedDateStr}`;
        slot1230.value = `${selectedDateStr} 12:30`;
        slot400.value = `${selectedDateStr} 16:00`;

        slot1230.checked = false;
        slot400.checked = false;
        selectedSlot = null;

        showPage(3);
      });
    }

    calendarContainer.appendChild(cell);
  }
}

generateCalendar();

// =========================
// PAGE 3 → PAGE 4
// =========================
document.querySelectorAll('input[name="slot"]').forEach(input => {
  input.addEventListener("change", () => {
    selectedSlot = input.value;
    updateSummary();
    showPage(4);
  });
});

// =========================
// SERVICE SELECTION
// =========================
document.querySelectorAll(".service-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".service-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    selectedService = btn.dataset.service;

    const paw = btn.querySelector(".paw");
    if (paw && !paw.textContent.trim()) paw.textContent = "🐾";

    updateSummary();
  });
});

// =========================
// DESIGN SELECTION
// =========================
document.querySelectorAll(".design-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".design-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    selectedDesign = btn.dataset.design;
    updateSummary();
  });
});

// =========================
// SUMMARY UPDATE
// =========================
function updateSummary() {
  if (!selectedSlot) {
    summaryText.textContent = "No selection yet.";
    return;
  }

  const [datePart, timePart] = selectedSlot.split(" ");
  let text = `Date: ${datePart}, Time: ${timePart}`;

  if (selectedService) text += ` | Service: ${selectedService}`;
  if (selectedDesign) text += ` | Finish: ${selectedDesign}`;

  summaryText.textContent = text;
}

// =========================
// BACK BUTTONS
// =========================
document.querySelectorAll(".back-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const targetPage = btn.dataset.back;
    showPage(targetPage);
  });
});

// =========================
// CONFIRM BOOKING → EMAILJS
// =========================
confirmBtn.addEventListener("click", () => {
  const bookingData = {
    name: document.getElementById("client-name")?.value || "Anonymous",
    contact: document.getElementById("client-contact")?.value || "N/A",
    email: document.getElementById("client-contact")?.value || "N/A", // REQUIRED for Reply-To
    date: selectedDateStr,
    time: selectedSlot?.split(" ")[1],
    service: selectedService,
    design: selectedDesign,
    message: "New booking from SILASDO website",
    timestamp: new Date().toLocaleString()
  };

  emailjs.send("service_vixensi", "template_od4s9a7", bookingData)
    .then(() => {
      showPage(5);
    })
.catch((error) => {
  console.error("Email failed:", error);
  alert("Something went wrong. Try again.");
});

});
