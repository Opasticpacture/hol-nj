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

// ---- Sign-up form settings ----------------------------------
// The on-page form sends answers to this Google Form, which saves them
// in the linked Google Sheet. "formResponse" is Google's submit address.
const FORM_ACTION = "https://docs.google.com/forms/d/e/1FAIpQLSfxC-ny3ART83Fh4r_yFZQgh28_YlQhhyGRiBJ5DKxPGSWtvg/formResponse";

// Each Google Form question has a hidden id ("entry.NUMBER").
// If you add or rebuild a question in Google Forms, its id changes: update it here.
const ENTRY = {
  name:     "entry.1757582769",
  email:    "entry.827564335",
  major:    "entry.221154279",
  year:     "entry.1366565877",
  interest: "entry.2141476371"
};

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

// Send the on-page sign-up form to Google Forms without leaving the site
function wireSignupForm() {
  const form = document.getElementById("signup-form");
  if (!form) return;                       // only the Get involved page has it
  const msg = document.getElementById("f-msg");
  const btn = document.getElementById("f-submit");

  function show(text, isError) {
    msg.textContent = text;
    msg.className = "form-msg" + (isError ? " error" : "");
    msg.hidden = false;
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();                // stop the browser's normal page reload

    const name = document.getElementById("f-name").value.trim();
    const email = document.getElementById("f-email").value.trim();
    if (!name || !/^\S+@\S+\.\S+$/.test(email)) {
      show("Please add your name and a valid email.", true);
      return;
    }

    // Build the data exactly the way Google Forms expects it
    const data = new URLSearchParams();
    data.append(ENTRY.name, name);
    data.append(ENTRY.email, email);
    data.append(ENTRY.major, document.getElementById("f-major").value.trim());
    if (document.getElementById("f-year").value) data.append(ENTRY.year, document.getElementById("f-year").value);
    form.querySelectorAll('input[name="interest"]:checked')
        .forEach(box => data.append(ENTRY.interest, box.value));   // one line per ticked box

    btn.disabled = true;
    btn.textContent = "Sending…";
    try {
      // "no-cors": Google doesn't let other sites read its reply, so we can
      // send but not confirm. A network failure still throws and is caught.
      await fetch(FORM_ACTION, { method: "POST", mode: "no-cors", body: data });
      form.reset();
      show(`Thanks, ${name.split(" ")[0]}! You're on the list. We'll email you at ${email}.`, false);
      btn.textContent = "Sign me up";
    } catch (err) {
      show("Couldn't send. Check your connection and try again, or email poa9@njit.edu.", true);
      btn.textContent = "Try again";
    }
    btn.disabled = false;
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
wireSignupForm();
wireMenu();
setYear();
