const certificates = [
  { title: "CSS (Basic)", provider: "HACKERRANK", category: "Web development", file: "css certificate.pdf", kind: "pdf" },
  { title: "JavaScript (Intermediate)", provider: "HACKERRANK", category: "Web development", file: "javascript_intermediate certificate.pdf", kind: "pdf" },
  { title: "React (Basic)", provider: "HACKERRANK", category: "Web development", file: "react_basic certificate.pdf", kind: "pdf" },
  { title: "REST API (Intermediate)", provider: "HACKERRANK", category: "Web development", file: "rest_api_intermediate certificate.pdf", kind: "pdf" },
  { title: "Problem Solving (Basic)", provider: "HACKERRANK", category: "Data & logic", file: "problem_solving_basic certificate.pdf", kind: "pdf" },
  { title: "SQL (Basic)", provider: "HACKERRANK", category: "Data & logic", file: "sql_basic certificate.pdf", kind: "pdf" },
  { title: "SQL (Intermediate)", provider: "HACKERRANK", category: "Data & logic", file: "sql_intermediate certificate.pdf", kind: "pdf" },
  { title: "SQL (Advanced)", provider: "HACKERRANK", category: "Data & logic", file: "sql_advanced certificate.pdf", kind: "pdf" },
  { title: "Front End Web Developer Certification", provider: "INFOSYS SPRINGBOARD", category: "Web development", file: "9573af89-8207-4d55-b5a8-1a99b8db024d.pdf", kind: "pdf" },
  { title: "HTML5 - The Language", provider: "INFOSYS SPRINGBOARD", category: "Web development", file: "b94522c6-f071-4829-906d-40957040f0ae.pdf", kind: "pdf" },
  { title: "CSS3", provider: "INFOSYS SPRINGBOARD", category: "Web development", file: "2e7af301-e78c-4f03-bfef-9f5d239ecded.pdf", kind: "pdf" },
  { title: "JavaScript", provider: "INFOSYS SPRINGBOARD", category: "Web development", file: "0753286e-b476-4a39-bbe7-d7a865fd2780.pdf", kind: "pdf" },
  { title: "Software Engineering and Agile Software Development", provider: "INFOSYS SPRINGBOARD", category: "Web development", file: "0543e4d1-cb83-4f16-a82a-0a43756dcfc5.pdf", kind: "pdf" },
  { title: "Problem Solving and Programming in C", provider: "CODETANTRA", category: "Data & logic", file: "problem-solving-c.png", kind: "image" },
  { title: "India's Soft Power, Culture, Heritage and Global Influence", provider: "MY BHARAT", category: "Community", file: "india-soft-power.png", kind: "image" },
  { title: "Green and Blue Economy", provider: "MY BHARAT", category: "Community", file: "green-blue-economy.png", kind: "image" },
  { title: "Manufacturing Power: Self-Reliant and Modern India", provider: "MY BHARAT", category: "Community", file: "manufacturing-power.png", kind: "image" },
  { title: "Nasha Mukt Yuva, Viksit Bharat Quiz", provider: "MY BHARAT", category: "Community", file: "nasha-mukt-bharat.png", kind: "image" },
  { title: "Banking Meets Tech", provider: "MY BHARAT", category: "Community", file: "banking-meets-tech.png", kind: "image" },
  { title: "Cyber Security Awareness Quiz", provider: "MY BHARAT", category: "Community", file: "cyber-security-quiz.png", kind: "image" }
];

const grid = document.querySelector("#certificate-grid");
const filters = document.querySelector("#filters");
const search = document.querySelector("#certificate-search");
const resultCount = document.querySelector("#result-count");
const dialog = document.querySelector("#certificate-dialog");
const preview = document.querySelector("#dialog-preview");
let activeCategory = "All";

if (grid && filters && search && resultCount && dialog && preview) {
const categories = ["All", ...new Set(certificates.map((item) => item.category))];

categories.forEach((category) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `filter-button${category === activeCategory ? " active" : ""}`;
  button.textContent = category;
  button.setAttribute("aria-pressed", String(category === activeCategory));

  button.addEventListener("click", () => {
    activeCategory = category;

    filters.querySelectorAll("button").forEach((item) => {
      const selected = item.textContent === activeCategory;
      item.classList.toggle("active", selected);
      item.setAttribute("aria-pressed", String(selected));
    });

    renderCertificates();
  });

  filters.append(button);
});

function renderCertificates() {
  const query = search.value.trim().toLowerCase();

  const matches = certificates.filter((item) => {
    const categoryMatch = activeCategory === "All" || item.category === activeCategory;
    const textMatch = `${item.title} ${item.provider} ${item.category}`.toLowerCase().includes(query);
    return categoryMatch && textMatch;
  });

  resultCount.textContent = `${String(matches.length).padStart(2, "0")} CERTIFICATES`;
  grid.replaceChildren();

  if (!matches.length) {
    const empty = document.createElement("p");
    empty.className = "no-results";
    empty.textContent = "No certificates found. Try a different search.";
    grid.append(empty);
    return;
  }

  matches.forEach((item) => {
    const card = document.createElement("article");
    card.className = "certificate-card";

    const source = `assets/${encodeURIComponent(item.file).replaceAll("%2F", "/")}`;
    const imageSource = item.kind === "image" ? source : source.replace(/\.pdf$/i, "-preview.jpg");
    const art = `<div class="card-art"><img src="${imageSource}" alt="${item.title} certificate" loading="lazy"></div>`;

    card.innerHTML = `${art}
      <div class="card-top">
        <span class="provider-tag">${item.provider}</span>
        <span class="card-open" aria-hidden="true">↗</span>
      </div>
      <h3>${item.title}</h3>
      <p>${item.category}</p>
      <p class="card-date">CERTIFICATE · VIEW DETAILS</p>`;

    card.addEventListener("click", () => openCertificate(item));
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `Preview ${item.title}`);

    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openCertificate(item);
      }
    });

    grid.append(card);
  });
}

function openCertificate(item) {
  const source = `assets/${encodeURIComponent(item.file).replaceAll("%2F", "/")}`;

  document.querySelector("#dialog-category").textContent = `${item.provider} / ${item.category}`;
  document.querySelector("#dialog-title").textContent = item.title;

  const openLink = document.querySelector("#dialog-open");
  openLink.href = source;
  preview.replaceChildren();

  if (item.kind === "image") {
    const image = document.createElement("img");
    image.src = source;
    image.alt = `${item.title} certificate`;
    preview.append(image);
  } else {
    const frame = document.createElement("iframe");
    frame.src = source;
    frame.title = `${item.title} certificate preview`;
    preview.append(frame);
  }

  dialog.showModal();
}

search.addEventListener("input", renderCertificates);

document.querySelector(".dialog-close").addEventListener("click", () => dialog.close());

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

dialog.addEventListener("close", () => preview.replaceChildren());
renderCertificates();
}

const contactForm = document.querySelector("#contact-form");

if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(contactForm);
    const subject = `Portfolio message from ${formData.get("name")}`;
    const body = [
      `Name: ${formData.get("name")}`,
      `Email: ${formData.get("email")}`,
      "",
      String(formData.get("message"))
    ].join("\n");
    const params = new URLSearchParams({ subject, body });

    document.querySelector("#contact-form-note").textContent = "Your email app should open with your message ready to send.";
    window.location.href = `mailto:delliganesh2562009@gmail.com?${params}`;
  });
}

const themeToggle = document.querySelector(".theme-toggle");
const themeLabel = document.querySelector(".theme-label");
const themeIcon = document.querySelector(".theme-icon");
const savedTheme = localStorage.getItem("portfolio-theme");

if (savedTheme === "dark") document.body.classList.add("dark");

function updateThemeLabel() {
  const dark = document.body.classList.contains("dark");
  themeLabel.textContent = dark ? "Light mode" : "Dark mode";
  themeIcon.textContent = dark ? "☀" : "☾";
  themeToggle.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
}

updateThemeLabel();

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("portfolio-theme", document.body.classList.contains("dark") ? "dark" : "light");
  updateThemeLabel();
});

const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  siteNav.classList.toggle("open", isOpen);
});

siteNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    siteNav.classList.remove("open");
  });
});

document.querySelector("#year").textContent = new Date().getFullYear();

const progressBar = document.querySelector("#reading-progress-bar");

function updateReadingProgress() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  progressBar.style.width = `${Math.min(progress, 100)}%`;
}

window.addEventListener("scroll", updateReadingProgress, { passive: true });
window.addEventListener("resize", updateReadingProgress);
updateReadingProgress();

if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  document.querySelectorAll("main > section:not(.hero)").forEach((section) => {
    section.classList.add("reveal");
    revealObserver.observe(section);
  });
}