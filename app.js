"use strict";

/* ---------- Data (JavaScript-arrayer) ---------- */
const BOTH = ["classroom", "distance"];
const courses = [
  { id: 1, title: "Webbutveckling med JavaScript", number: "WC-101", days: 5, cost: 12500, formats: BOTH, popular: true, color: "#1c5d73", dates: ["2027-01-18", "2027-03-08"] },
  { id: 2, title: "Responsiv design med HTML och CSS", number: "WC-102", days: 3, cost: 7900, formats: BOTH, popular: true, color: "#2f7d6d", dates: ["2027-01-26", "2027-04-12"] },
  { id: 3, title: "Mobilutveckling med React Native", number: "WC-201", days: 5, cost: 13900, formats: BOTH, popular: true, color: "#a8641c", dates: ["2027-02-15", "2027-05-03"] },
  { id: 4, title: "Node.js och REST API", number: "WC-202", days: 4, cost: 10900, formats: BOTH, popular: false, color: "#44577a", dates: ["2027-02-22"] },
  { id: 5, title: "Databaser och SQL", number: "WC-103", days: 3, cost: 7500, formats: ["classroom"], popular: false, color: "#6b4a7a", dates: ["2027-03-15"] },
  { id: 6, title: "Android med Kotlin", number: "WC-203", days: 5, cost: 12900, formats: ["distance"], popular: false, color: "#3b6e3b", dates: ["2027-03-29"] },
  { id: 7, title: "TypeScript i praktiken", number: "WC-204", days: 2, cost: 5500, formats: BOTH, popular: false, color: "#8a3f4f", dates: ["2027-04-19"] }
];
const users = [{ email: "admin@westcoast.se", password: "admin", isAdmin: true }];
const bookings = [];

/* ---------- Tillstånd och hjälpfunktioner ---------- */
const FORMAT_LABEL = { classroom: "Klassrum", distance: "Distans" };
const app = document.querySelector("#app");
const nav = document.querySelector("#nav");
let session = null;
let returnTo = "#courses";

const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const findCourse = (id) => courses.find((c) => c.id === Number(id));
const formatDate = (iso) => new Date(iso).toLocaleDateString("sv-SE", { day: "numeric", month: "long", year: "numeric" });
const formatPrice = (amount) => `${amount.toLocaleString("sv-SE")} kr`;
const formatList = (formats) => formats.map((f) => FORMAT_LABEL[f]).join(" och ");

function courseImage(course) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="${course.color}"/>` +
    `<path d="M0 130 Q40 110 80 130 T160 130 T240 130 T320 130 V180 H0Z" fill="#fff" fill-opacity=".18"/>` +
    `<path d="M0 150 Q40 130 80 150 T160 150 T240 150 T320 150 V180 H0Z" fill="#fff" fill-opacity=".18"/>` +
    `<text x="20" y="80" font-family="Georgia,serif" font-size="44" fill="#fff">${course.number}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const field = (label, name, type = "text", extra = "") =>
  `<label>${label}<input name="${name}" type="${type}" required ${extra}></label>`;

const bookingLinks = (course) =>
  course.formats.map((f, i) => `<a class="btn${i ? " alt" : ""}" href="#book-${course.id}-${f}">Boka ${FORMAT_LABEL[f].toLowerCase()}</a>`).join("");

/* ---------- Vyer ---------- */
function courseCard(course) {
  return `<article class="card">
    <img src="${courseImage(course)}" alt="Kursbild för ${escapeHtml(course.title)}">
    <div>
      <h3>${escapeHtml(course.title)}</h3>
      <p class="meta">${escapeHtml(course.number)} · ${course.days} dagar</p>
      <p class="tags">${course.formats.map((f) => `<span class="tag">${FORMAT_LABEL[f]}</span>`).join("")}</p>
      <div class="row"><a class="btn" href="#course-${course.id}">Visa kurs</a></div>
    </div>
  </article>`;
}

const courseGrid = (list) => `<div class="grid">${list.map(courseCard).join("")}</div>`;

const views = {
  courses() {
    return `<section class="hero"><h1>Lär dig IT med oss på västkusten</h1>
      <p>Klassrum i Göteborgsområdet eller på distans. Välj en kurs och boka direkt.</p></section>
      <h2>Aktuella och populära kurser</h2>${courseGrid(courses.filter((c) => c.popular))}
      <h2>Alla kurser</h2>${courseGrid(courses)}`;
  },

  course(id) {
    const course = findCourse(id);
    if (!course) return views.courses();
    return `<div class="detail">
      <img src="${courseImage(course)}" alt="Kursbild för ${escapeHtml(course.title)}">
      <div>
        <h1>${escapeHtml(course.title)}</h1>
        <dl>
          <dt>Kursnummer</dt><dd>${escapeHtml(course.number)}</dd>
          <dt>Längd</dt><dd>${course.days} dagar</dd>
          <dt>Tillgänglig som</dt><dd>${formatList(course.formats)}</dd>
          <dt>Pris</dt><dd>${formatPrice(course.cost)}</dd>
          <dt>Kursdatum</dt><dd>${course.dates.map(formatDate).join("<br>")}</dd>
        </dl>
        <div class="row">${bookingLinks(course)}</div>
      </div>
    </div>`;
  },

  book(id, format) {
    const course = findCourse(id);
    if (!course) return views.courses();
    if (!session) {
      returnTo = location.hash;
      return views.login("Logga in eller skapa ett konto för att boka.");
    }
    const options = (items, label) => items.map((v) => `<option value="${v}">${label(v)}</option>`).join("");
    return `<h1>Boka ${escapeHtml(course.title)}</h1>
      <form data-form="book" data-course="${course.id}">
        ${field("Kundnamn", "name", "text", 'autocomplete="name"')}
        ${field("Faktureringsadress", "address", "text", 'autocomplete="street-address"')}
        ${field("E-postadress", "email", "email", `autocomplete="email" value="${escapeHtml(session.email)}"`)}
        ${field("Mobilnummer", "mobile", "tel", 'autocomplete="tel"')}
        <label>Kursform<select name="format">${options(course.formats, (f) => FORMAT_LABEL[f])}</select></label>
        <label>Kursdatum<select name="date">${options(course.dates, formatDate)}</select></label>
        <p class="msg" role="alert"></p>
        <button class="btn" type="submit">Boka kurs</button>
      </form>`.replace(`<option value="${format}"`, `<option selected value="${format}"`);
  },

  confirmed(id) {
    const course = findCourse(id);
    return `<h1>Tack för din bokning</h1>
      <p class="ok">Du är bokad på ${escapeHtml(course ? course.title : "kursen")}.</p>
      <p><a href="#courses">Tillbaka till kurserna</a></p>`;
  },

  login(notice = "") {
    return `<h1>Logga in</h1><p class="meta">${escapeHtml(notice)}</p>
      <form data-form="login">
        ${field("E-postadress", "email", "email", 'autocomplete="email"')}
        ${field("Lösenord", "password", "password", 'autocomplete="current-password"')}
        <p class="msg" role="alert"></p>
        <div class="row"><button class="btn" type="submit">Logga in</button>
        <button class="btn alt" type="submit" data-register>Skapa konto</button></div>
        <p class="meta">Administratör: admin@westcoast.se / admin</p>
      </form>`;
  },

  admin() {
    if (!session || !session.isAdmin) return views.login("Administration kräver ett administratörskonto.");
    const rows = (course) => {
      const booked = bookings.filter((b) => b.courseId === course.id);
      return `<tr><td>${escapeHtml(course.number)}</td><td>${escapeHtml(course.title)}</td><td>${course.days}</td><td>${formatPrice(course.cost)}</td><td>${booked.length}</td></tr>`;
    };
    const customers = bookings.map((b) => {
      const course = findCourse(b.courseId);
      return `<tr><td>${escapeHtml(course.title)}</td><td>${escapeHtml(b.name)}</td><td>${escapeHtml(b.email)}</td><td>${escapeHtml(b.mobile)}</td><td>${FORMAT_LABEL[b.format]}, ${formatDate(b.date)}</td></tr>`;
    });
    return `<h1>Administration</h1>
      <h2>Lägg till kurs</h2>
      <form data-form="addCourse">
        ${field("Kurstitel", "title")}
        ${field("Kursnummer", "number")}
        ${field("Antal dagar", "days", "number", 'min="1"')}
        ${field("Kostnad (kr)", "cost", "number", 'min="0"')}
        <p class="msg" role="alert"></p>
        <button class="btn" type="submit">Lägg till kurs</button>
      </form>
      <h2>Kurser</h2>
      <div class="scroll"><table><thead><tr><th>Nr</th><th>Titel</th><th>Dagar</th><th>Kostnad</th><th>Bokningar</th></tr></thead><tbody>${courses.map(rows).join("")}</tbody></table></div>
      <h2>Kunder per kurs</h2>
      ${customers.length
        ? `<div class="scroll"><table><thead><tr><th>Kurs</th><th>Kund</th><th>E-post</th><th>Mobil</th><th>Tillfälle</th></tr></thead><tbody>${customers.join("")}</tbody></table></div>`
        : '<p class="meta">Inga kunder har bokat ännu.</p>'}`;
  }
};

/* ---------- Formulärhanterare ---------- */
const formHandlers = {
  login(data, event) {
    const user = users.find((u) => u.email === data.email);
    if (event.submitter && event.submitter.hasAttribute("data-register")) {
      if (user) return "Det finns redan ett konto med den e-postadressen.";
      users.push({ email: data.email, password: data.password, isAdmin: false });
      session = users[users.length - 1];
    } else {
      if (!user || user.password !== data.password) return "Fel e-postadress eller lösenord.";
      session = user;
    }
    location.hash = returnTo;
    render();
  },

  book(data, event) {
    const courseId = Number(event.target.dataset.course);
    bookings.push({ courseId, userEmail: session.email, ...data });
    location.hash = `confirmed-${courseId}`;
  },

  addCourse(data) {
    if (courses.some((c) => c.number.toLowerCase() === data.number.trim().toLowerCase())) return "Kursnumret finns redan.";
    const defaultDate = new Date(Date.now() + 56 * 864e5).toISOString().slice(0, 10);
    courses.push({
      id: Math.max(...courses.map((c) => c.id)) + 1,
      title: data.title.trim(), number: data.number.trim(),
      days: Number(data.days), cost: Number(data.cost),
      formats: BOTH, popular: false, color: "#1c5d73", dates: [defaultDate]
    });
    render();
  }
};

document.addEventListener("submit", (event) => {
  const handler = formHandlers[event.target.dataset.form];
  if (!handler) return;
  event.preventDefault();
  const error = handler(Object.fromEntries(new FormData(event.target)), event);
  const msg = event.target.querySelector(".msg");
  if (error && msg) msg.textContent = error;
});

document.addEventListener("click", (event) => {
  if (!event.target.matches("[data-logout]")) return;
  session = null;
  location.hash = "courses";
  render();
});

/* ---------- Navigation och rendering ---------- */
function renderNav(current) {
  const link = (hash, label) => `<a href="#${hash}"${current === hash ? ' aria-current="page"' : ""}>${label}</a>`;
  nav.innerHTML = link("courses", "Kurser") +
    (session && session.isAdmin ? link("admin", "Administration") : "") +
    (session ? `<button data-logout>Logga ut</button>` : link("login", "Logga in"));
}

function render() {
  const [name, id, extra] = location.hash.slice(1).split("-");
  const view = views[name] || views.courses;
  app.innerHTML = view(id, extra);
  renderNav(views[name] ? name : "courses");
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
render();
