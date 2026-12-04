const certificates = [
  { title: "CSS (Basic)", provider: "HACKERRANK", category: "Web development", file: "css certificate.pdf", kind: "pdf", verifyUrl: "https://www.hackerrank.com/certificates/7db0e50cc021" },
  { title: "JavaScript (Intermediate)", provider: "HACKERRANK", category: "Web development", file: "javascript_intermediate certificate.pdf", kind: "pdf", verifyUrl: "https://www.hackerrank.com/certificates/563964fb1efd" },
  { title: "React (Basic)", provider: "HACKERRANK", category: "Web development", file: "react_basic certificate.pdf", kind: "pdf", verifyUrl: "https://www.hackerrank.com/certificates/256dcd52b756" },
  { title: "REST API (Intermediate)", provider: "HACKERRANK", category: "Web development", file: "rest_api_intermediate certificate.pdf", kind: "pdf", verifyUrl: "https://www.hackerrank.com/certificates/b47c54c5ceb0" },
  { title: "Problem Solving (Basic)", provider: "HACKERRANK", category: "Data & logic", file: "problem_solving_basic certificate.pdf", kind: "pdf", verifyUrl: "https://www.hackerrank.com/certificates/c12ae18943a4" },
  { title: "SQL (Basic)", provider: "HACKERRANK", category: "Data & logic", file: "sql_basic certificate.pdf", kind: "pdf", verifyUrl: "https://www.hackerrank.com/certificates/4a87ecf8e6d3" },
  { title: "SQL (Intermediate)", provider: "HACKERRANK", category: "Data & logic", file: "sql_intermediate certificate.pdf", kind: "pdf", verifyUrl: "https://www.hackerrank.com/certificates/5748fc9bcee4" },
  { title: "SQL (Advanced)", provider: "HACKERRANK", category: "Data & logic", file: "sql_advanced certificate.pdf", kind: "pdf", verifyUrl: "https://www.hackerrank.com/certificates/0112d49d60c7" },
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
const certificateSyncStatus = document.querySelector("#certificate-sync-status");
const profileApiEndpoint = String(window.PORTFOLIO_PROGRESS_API || "").trim();
const profileSyncIntervalMs = 60_000;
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

    const art = document.createElement("div");
    art.className = "card-art";
    if (item.kind === "external") {
      art.classList.add("card-art-external");
      art.textContent = "HACKERRANK · SKILL CERTIFICATE";
    } else {
      const source = `assets/${encodeURIComponent(item.file).replaceAll("%2F", "/")}`;
      const image = document.createElement("img");
      image.src = item.kind === "image" ? source : source.replace(/\.pdf$/i, "-preview.jpg");
      image.alt = `${item.title} certificate`;
      image.loading = "lazy";
      art.append(image);
    }

    const top = document.createElement("div");
    top.className = "card-top";
    const provider = document.createElement("span");
    provider.className = "provider-tag";
    provider.textContent = item.provider;
    const open = document.createElement("span");
    open.className = "card-open";
    open.setAttribute("aria-hidden", "true");
    open.textContent = "↗";
    top.append(provider, open);

    const heading = document.createElement("h3");
    heading.textContent = item.title;
    const category = document.createElement("p");
    category.textContent = item.category;
    const cardNote = document.createElement("p");
    cardNote.className = "card-date";
    cardNote.textContent = item.kind === "external" ? "CERTIFICATE · VERIFY ON HACKERRANK" : "CERTIFICATE · VIEW DETAILS";
    card.append(art, top, heading, category, cardNote);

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
  const source = item.verifyUrl || `assets/${encodeURIComponent(item.file).replaceAll("%2F", "/")}`;

  document.querySelector("#dialog-category").textContent = `${item.provider} / ${item.category}`;
  document.querySelector("#dialog-title").textContent = item.title;

  const openLink = document.querySelector("#dialog-open");
  openLink.href = source;
  openLink.textContent = item.kind === "external" ? "View certificate ↗" : "Open certificate ↗";
  const verifyLink = document.querySelector("#dialog-verify");
  verifyLink.hidden = !item.verifyUrl;
  if (item.verifyUrl) verifyLink.href = item.verifyUrl;
  preview.replaceChildren();

  if (item.kind === "image") {
    const image = document.createElement("img");
    image.src = source;
    image.alt = `${item.title} certificate`;
    preview.append(image);
  } else if (item.kind === "external") {
    const message = document.createElement("p");
    message.className = "external-certificate-note";
    message.textContent = "This certificate is hosted by HackerRank. Open the verification page to view it.";
    preview.append(message);
  } else {
    const image = document.createElement("img");
    image.src = `assets/${encodeURIComponent(item.file).replaceAll("%2F", "/")}`.replace(/\.pdf$/i, "-preview.jpg");
    image.alt = `${item.title} certificate preview`;
    preview.append(image);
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

let certificateSyncInProgress = false;

async function syncHackerRankCertificates() {
  if (!profileApiEndpoint) {
    if (certificateSyncStatus) {
      certificateSyncStatus.textContent = "Live HackerRank sync is not connected. Deploy the progress worker to load new certificates.";
    }
    return;
  }
  if (certificateSyncInProgress) return;
  certificateSyncInProgress = true;
  try {
    const response = await fetch(profileApiEndpoint, { cache: "no-store" });
    if (!response.ok) throw new Error(`The profile service returned ${response.status}.`);
    const data = await response.json();
    if (!Array.isArray(data.certificates)) throw new Error("HackerRank's public certificate list is unavailable.");

    let added = 0;
    data.certificates.forEach((certificate) => {
      const url = new URL(certificate.url);
      if (url.protocol !== "https:" || url.hostname !== "www.hackerrank.com") {
        throw new Error("HackerRank returned an invalid certificate link.");
      }
      if (certificates.some((item) => item.verifyUrl === url.href)) return;

      const category = /SQL|problem solving/i.test(certificate.title) ? "Data & logic" : "Web development";
      certificates.push({
        title: certificate.title,
        provider: "HACKERRANK",
        category,
        kind: "external",
        verifyUrl: url.href
      });
      added += 1;
    });

    if (added) renderCertificates();
    if (certificateSyncStatus) {
      certificateSyncStatus.textContent = added
        ? `${added} new HackerRank certificate${added === 1 ? "" : "s"} added from your public profile.`
        : "HackerRank profile checked. All listed certificates are already shown.";
    }
  } catch (error) {
    if (certificateSyncStatus) {
      certificateSyncStatus.textContent = `Could not sync HackerRank certificates. ${error.message}`;
    }
  } finally {
    certificateSyncInProgress = false;
  }
}

syncHackerRankCertificates();
if (profileApiEndpoint) {
  window.setInterval(() => {
    if (!document.hidden) syncHackerRankCertificates();
  }, profileSyncIntervalMs);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) syncHackerRankCertificates();
  });
}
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

const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (finePointer.matches && !reduceMotion.matches) {
  let pointerFrame = 0;
  let pointerX = 0;
  let pointerY = 0;

  document.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;

    pointerX = event.clientX;
    pointerY = event.clientY;
    const target = event.target.closest(".home-link-card, .certificate-card, .profile-card, .skill-card, .verified-certificates a, .contact-detail-link, .contact-card, .button, .theme-toggle, .menu-toggle, .filter-button, .nav-contact, .scroll-cue");
    if (target) {
      const bounds = target.getBoundingClientRect();
      target.classList.add("cursor-reactive", "cursor-hover");
      target.style.setProperty("--spot-x", `${event.clientX - bounds.left}px`);
      target.style.setProperty("--spot-y", `${event.clientY - bounds.top}px`);
    }

    if (pointerFrame) return;
    pointerFrame = requestAnimationFrame(() => {
      document.body.style.setProperty("--cursor-x", `${pointerX}px`);
      document.body.style.setProperty("--cursor-y", `${pointerY}px`);
      document.body.classList.add("cursor-active");
      pointerFrame = 0;
    });
  });

  document.addEventListener("pointerout", (event) => {
    const target = event.target.closest(".cursor-reactive");
    if (target && (!event.relatedTarget || !target.contains(event.relatedTarget))) {
      target.classList.remove("cursor-hover");
    }
    if (!event.relatedTarget) document.body.classList.remove("cursor-active");
  });
}

let countSyncInProgress = false;

async function syncCertificateCounts() {
  const count = document.querySelector("#certificate-count");
  const aboutCount = document.querySelector("#hackerrank-certificate-count-about");
  const status = document.querySelector("#certificate-count-status");
  const aboutStatus = document.querySelector("#hackerrank-count-status-about");
  if (!count && !aboutCount) return;
  if (!profileApiEndpoint) {
    if (status) status.textContent = "Live HackerRank sync not connected";
    if (aboutStatus) aboutStatus.textContent = "Live HackerRank sync not connected";
    return;
  }
  if (countSyncInProgress) return;
  countSyncInProgress = true;
  try {
    const response = await fetch(profileApiEndpoint, { cache: "no-store" });
    if (!response.ok) throw new Error(`The profile service returned ${response.status}.`);
    const data = await response.json();
    if (!Array.isArray(data.certificates)) throw new Error("HackerRank's public certificate list is unavailable.");
    if (data.errors && data.errors.hackerrank) throw new Error("HackerRank's public profile could not be refreshed.");

    if (count) {
      const nonHackerRankCount = Number(count.dataset.nonHackerRankCount);
      if (!Number.isInteger(nonHackerRankCount) || nonHackerRankCount < 0) {
        throw new Error("The portfolio certificate count is not configured.");
      }
      count.textContent = String(nonHackerRankCount + data.certificates.length);
      if (status) status.textContent = "updated from HackerRank";
    }
    if (aboutCount) {
      aboutCount.textContent = String(data.certificates.length).padStart(2, "0");
      if (aboutStatus) aboutStatus.textContent = "synced";
    }
  } catch (error) {
    if (status) status.textContent = "HackerRank count unavailable";
    if (aboutStatus) aboutStatus.textContent = "HackerRank count unavailable";
  } finally {
    countSyncInProgress = false;
  }
}

syncCertificateCounts();
if (profileApiEndpoint && (
  document.querySelector("#certificate-count") ||
  document.querySelector("#hackerrank-certificate-count-about")
)) {
  window.setInterval(() => {
    if (!document.hidden) syncCertificateCounts();
  }, profileSyncIntervalMs);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) syncCertificateCounts();
  });
}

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