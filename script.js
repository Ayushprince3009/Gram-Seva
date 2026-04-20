const services = [
  {
    icon: "⌂",
    title: "Residence Certificate",
    days: 7,
    description: "Proof of address for school, college, banking, and public schemes."
  },
  {
    icon: "☷",
    title: "Income Certificate",
    days: 10,
    description: "Income proof for scholarships, welfare benefits, and subsidy requests."
  },
  {
    icon: "✓",
    title: "Birth Certificate",
    days: 12,
    description: "Request a local birth record extract from the Panchayat register."
  },
  {
    icon: "◈",
    title: "Caste Certificate",
    days: 15,
    description: "Apply for caste verification support and local residence endorsement."
  },
  {
    icon: "⌑",
    title: "Property Tax Receipt",
    days: 3,
    description: "Get a receipt copy for paid property tax or house assessment dues."
  },
  {
    icon: "☘",
    title: "Agriculture Certificate",
    days: 9,
    description: "Local farmer and land-use certificate for agriculture department work."
  },
  {
    icon: "☰",
    title: "NOC Request",
    days: 8,
    description: "No-objection request for water, road, electricity, or small construction."
  },
  {
    icon: "●",
    title: "Grievance / Work Request",
    days: 5,
    description: "Report road, drain, streetlight, water supply, or sanitation work."
  }
];

const defaultApplications = [
  {
    id: "GP-2026-1042",
    name: "Suresh Kumar",
    document: "Property Tax Receipt",
    ward: "Ward 4 - Market Area",
    statusIndex: 3,
    submitted: "2026-04-15",
    note: "Ready at the Citizen Service Counter."
  },
  {
    id: "GP-2026-1087",
    name: "Meena Devi",
    document: "Residence Certificate",
    ward: "Ward 2 - School Road",
    statusIndex: 2,
    submitted: "2026-04-18",
    note: "Secretary approval is in progress."
  },
  {
    id: "GP-2026-1110",
    name: "Arjun Patel",
    document: "Grievance / Work Request",
    ward: "Ward 1 - Main Village",
    statusIndex: 1,
    submitted: "2026-04-19",
    note: "Field staff visit has been assigned."
  }
];

const steps = [
  "Submitted",
  "Field Verification",
  "Secretary Approval",
  "Completed"
];

const storageKey = "gram-seva-applications";

const serviceGrid = document.querySelector("#serviceGrid");
const documentType = document.querySelector("#documentType");
const applicationForm = document.querySelector("#applicationForm");
const trackForm = document.querySelector("#trackForm");
const trackId = document.querySelector("#trackId");
const trackResult = document.querySelector("#trackResult");
const toast = document.querySelector("#toast");
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector("[data-nav-links]");
const supportFile = document.querySelector("#supportFile");
const fileName = document.querySelector("#fileName");

function loadApplications() {
  const saved = localStorage.getItem(storageKey);
  if (!saved) {
    localStorage.setItem(storageKey, JSON.stringify(defaultApplications));
    return [...defaultApplications];
  }

  try {
    return JSON.parse(saved);
  } catch {
    localStorage.setItem(storageKey, JSON.stringify(defaultApplications));
    return [...defaultApplications];
  }
}

function saveApplications(applications) {
  localStorage.setItem(storageKey, JSON.stringify(applications));
}

function renderServices() {
  serviceGrid.innerHTML = services.map((service) => `
    <article class="service-card">
      <span class="icon" aria-hidden="true">${service.icon}</span>
      <h3>${service.title}</h3>
      <p>${service.description}</p>
      <button class="btn secondary service-apply" type="button" data-service="${service.title}">
        Apply
      </button>
    </article>
  `).join("");

  documentType.innerHTML = `
    <option value="">Select document</option>
    ${services.map((service) => `<option>${service.title}</option>`).join("")}
  `;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 4200);
}

function makeId() {
  const year = new Date().getFullYear();
  const apps = loadApplications();
  const next = apps.length + 1040 + Math.floor(Math.random() * 80);
  return `GP-${year}-${next}`;
}

function formatDate(dateString) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(dateString));
}

function renderTrackResult(application) {
  if (!application) {
    trackResult.innerHTML = `
      <div class="empty-state">
        <p>No application found. Check the ID or submit a new request.</p>
      </div>
    `;
    return;
  }

  const progress = Math.round(((application.statusIndex + 1) / steps.length) * 100);
  const stepMarkup = steps.map((step, index) => {
    const state = index < application.statusIndex ? "done" : index === application.statusIndex ? "active" : "";
    const symbol = index <= application.statusIndex ? "✓" : index + 1;
    const helper = index <= application.statusIndex
      ? index === application.statusIndex ? application.note : "Finished"
      : "Pending";

    return `
      <div class="step ${state}">
        <span class="step-dot">${symbol}</span>
        <div>
          <strong>${step}</strong>
          <small>${helper}</small>
        </div>
      </div>
    `;
  }).join("");

  trackResult.innerHTML = `
    <div class="status-card">
      <div class="status-top">
        <div>
          <h3>${application.id}</h3>
          <p>${application.name} • ${application.document}</p>
          <p>${application.ward} • Submitted ${formatDate(application.submitted)}</p>
        </div>
        <span class="badge">${steps[application.statusIndex]}</span>
      </div>
      <div class="progress" aria-label="Application progress">
        <span style="--progress: ${progress}%"></span>
      </div>
      <div class="steps">${stepMarkup}</div>
    </div>
  `;
}

function trackApplication(id) {
  const applications = loadApplications();
  const normalized = id.trim().toUpperCase();
  const application = applications.find((item) => item.id.toUpperCase() === normalized);
  renderTrackResult(application);
}

renderServices();
renderTrackResult(loadApplications()[0]);

serviceGrid.addEventListener("click", (event) => {
  const button = event.target.closest(".service-apply");
  if (!button) return;

  documentType.value = button.dataset.service;
  document.querySelector("#apply").scrollIntoView({ behavior: "smooth", block: "start" });
  document.querySelector("#applicantName").focus({ preventScroll: true });
});

applicationForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(applicationForm);
  const application = {
    id: makeId(),
    name: formData.get("applicantName").trim(),
    document: formData.get("documentType"),
    ward: formData.get("ward"),
    statusIndex: 0,
    submitted: new Date().toISOString().slice(0, 10),
    note: "Application received by the Panchayat office."
  };

  const applications = loadApplications();
  applications.unshift(application);
  saveApplications(applications);

  applicationForm.reset();
  fileName.textContent = "PDF, JPG, or PNG up to local browser limits";
  trackId.value = application.id;
  renderTrackResult(application);
  showToast(`Application submitted. Your ID is ${application.id}`);
  document.querySelector("#track").scrollIntoView({ behavior: "smooth", block: "start" });
});

trackForm.addEventListener("submit", (event) => {
  event.preventDefault();
  trackApplication(trackId.value);
});

supportFile.addEventListener("change", () => {
  fileName.textContent = supportFile.files[0]?.name || "PDF, JPG, or PNG up to local browser limits";
});

navToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.addEventListener("click", () => {
  navLinks.classList.remove("open");
  navToggle.setAttribute("aria-expanded", "false");
});
