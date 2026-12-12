/* ============================================================
   House of Latria NJ — shared script
   1. EVENTS: the one list of gatherings. Edit it here and both
      the home page and the Events page update.
   2. Small helpers that draw the event lists and open the
      mobile menu.
   ============================================================ */

// ---- 1. Edit events here -------------------------------------
// date: YYYY-MM-DD   time: any text   sample: true shows a "sample" note
const EVENTS = [
  { title: "Interest meeting", date: "2027-01-21", time: "7:00 PM", place: "Campus Center, Room 235",
    blurb: "Meet the team, hear the vision for the chapter, and grab food.", sample: true },
  { title: "Worship & Bible study", date: "2027-01-28", time: "7:00 PM", place: "Campus Center, Room 235",
    blurb: "Our weekly gathering: worship, a short study, and prayer.", sample: true },
  { title: "Prayer night", date: "2027-01-30", time: "6:00 PM", place: "Kupfrian Hall lounge",
    blurb: "An open evening of prayer for campus, Newark, and each other.", sample: true },
  { title: "Worship & Bible study", date: "2027-02-04", time: "7:00 PM", place: "Campus Center, Room 235",
    blurb: "Weekly gathering. Bring a friend.", sample: true }
];

// The Google Form students fill out to join
const FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSfxC-ny3ART83Fh4r_yFZQgh28_YlQhhyGRiBJ5DKxPGSWtvg/viewform";

// ---- 2. Helpers -----------------------------------------------

// Escape text before putting it into HTML (stops stray < or & breaking the page)
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// "2027-01-21" -> a local Date (avoids the off-by-one-day UTC trap)
function toDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

// Today's date as YYYY-MM-DD in the visitor's own time zone
function todayISO() {
  const t = new Date();
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
}

// Draw upcoming events into any element with data-events="N" (N = how many to show)
function renderEvents() {
  const today = todayISO();
  const upcoming = EVENTS.filter(e => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));

  document.querySelectorAll("[data-events]").forEach(box => {
    const limit = Number(box.dataset.events) || upcoming.length;
    const list = upcoming.slice(0, limit);

    if (!list.length) {
      box.innerHTML = '<div class="empty">No gatherings posted yet. Fill out the interest form and we\'ll tell you when the next one is set.</div>';
      return;
    }
    box.innerHTML = list.map(e => {
      const d = toDate(e.date);
      return `
        <div class="ev">
          <div class="date">
            <span>${d.toLocaleDateString("en-US", { month: "short" })}</span>
            <b>${d.getDate()}</b>
            <span>${d.toLocaleDateString("en-US", { weekday: "short" })}</span>
          </div>
          <div>
            <h3>${esc(e.title)}</h3>
            <div class="meta">${esc([e.time, e.place].filter(Boolean).join(" · "))}</div>
            ${e.blurb ? `<div>${esc(e.blurb)}</div>` : ""}
          </div>
        </div>`;
    }).join("");

    // Show the "these are samples" note only while sample events are listed
    const note = box.parentElement.querySelector("[data-sample-note]");
    if (note) note.hidden = !list.some(e => e.sample);
  });
}

// Point every [data-form-link] at the Google Form, opening in a new tab
function wireFormLinks() {
  document.querySelectorAll("[data-form-link]").forEach(a => {
    a.href = FORM_URL;
    a.target = "_blank";      // open the form in a new tab
    a.rel = "noopener";       // security: the new tab can't control this page
  });
}

// Mobile menu: the ☰ button shows/hides the nav on small screens
function wireMenu() {
  const btn = document.querySelector(".menu-btn");
  const nav = document.querySelector(".nav");
  if (!btn || !nav) return;
  btn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", open);
  });
}

// Current year in the footer
function setYear() {
  document.querySelectorAll("[data-year]").forEach(el => { el.textContent = new Date().getFullYear(); });
}

renderEvents();
wireFormLinks();
wireMenu();
setYear();
