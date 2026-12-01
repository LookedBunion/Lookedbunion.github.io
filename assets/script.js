
const labs = [
  { group: "Advanced Networking", title: "Advanced Networking Lab", file: "assets/pdfs/advanced-networking-lab.pdf" },
  { group: "Fortinet", title: "Fortinet VPN Lab", file: "assets/pdfs/fortinet-vpn-lab.pdf" },
  { group: "Fortinet", title: "Fortinet Firewall AP Lab", file: "assets/pdfs/fortinet-firewall-ap-lab.pdf" },
  { group: "Fortinet", title: "Fortinet SOHO Configuration Lab", file: "assets/pdfs/fortinet-soho-configuration-lab.pdf" },
  { group: "Palo Alto", title: "Palo Alto VPN Lab", file: "assets/pdfs/paloalto-vpn-lab.pdf" },
  { group: "Palo Alto", title: "Palo Alto SOHO Configuration Lab", file: "assets/pdfs/paloalto-soho-configuration-lab.pdf" },
  { group: "Palo Alto", title: "Palo Alto PA-220 Initial Wipe / Password Reset Lab", file: "assets/pdfs/paloalto-pa220-initial-wipe-password-reset-lab.pdf" },
  { group: "Other", title: "URL Filtering Lab", file: "assets/pdfs/url-filtering-lab.pdf" }
];

/* highlight link*/

(function () {
  const links = document.querySelectorAll(".topnav nav a");
  if (!("IntersectionObserver" in window)) return;
  const byId = {};
  links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      const link = byId[entry.target.id];
      if (link) link.classList.toggle("is-current", entry.isIntersecting);
    });
  }, { rootMargin: "-45% 0px -50% 0px" });

  Object.keys(byId).forEach(function (id) {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  });
})();

/* pdf viewing */

const overlay = document.getElementById("viewer-overlay");
const viewerFrame = document.getElementById("viewer-frame");
const viewerTitle = document.getElementById("viewer-title");
const viewerNewTab = document.getElementById("viewer-new-tab");
const closeBtn = document.getElementById("viewer-close");
let lastCard = null;

function openViewer(lab, card) {
  lastCard = card;
  viewerTitle.textContent = lab.title;
  viewerFrame.src = lab.file;
  viewerNewTab.href = lab.file;
  overlay.classList.add("open");
  document.body.style.overflow = "hidden";
  closeBtn.focus();
}

function closeViewer() {
  overlay.classList.remove("open");
  viewerFrame.src = "";
  document.body.style.overflow = "";
  if (lastCard) lastCard.focus();
}

closeBtn.addEventListener("click", closeViewer);

overlay.addEventListener("click", function (e) {
  if (e.target === overlay) closeViewer();
});

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && overlay.classList.contains("open")) closeViewer();
});

/* Lab groups/cards/thumbnail system */

const pdfReady = typeof pdfjsLib !== "undefined";
if (pdfReady) {
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
}

const groupsEl = document.getElementById("lab-groups");
const groupOrder = [];
const groups = {};
labs.forEach(function (lab) {
  const g = lab.group || "Labs";
  if (!groups[g]) { groups[g] = []; groupOrder.push(g); }
  groups[g].push(lab);
});

groupOrder.forEach(function (name) {
  const list = groups[name];

  const section = document.createElement("div");
  section.className = "lab-group";

  const head = document.createElement("div");
  head.className = "lab-group-head";
  const h3 = document.createElement("h3");
  h3.textContent = name;
  const count = document.createElement("span");
  count.textContent = list.length + (list.length === 1 ? " lab" : " labs");
  head.appendChild(h3);
  head.appendChild(count);

  const grid = document.createElement("div");
  grid.className = "lab-grid";

  list.forEach(function (lab) {
    grid.appendChild(makeCard(lab));
  });

  section.appendChild(head);
  section.appendChild(grid);
  groupsEl.appendChild(section);
});

function makeCard(lab) {
  const card = document.createElement("button");
  card.className = "lab-card";
  card.type = "button";
  card.setAttribute("aria-label", "View write-up: " + lab.title);

  const thumb = document.createElement("div");
  thumb.className = "thumb-frame";
  thumb.innerHTML = '<span class="thumb-loading">Loading preview…</span>';

  const label = document.createElement("div");
  label.className = "card-label";

  const title = document.createElement("h3");
  title.textContent = lab.title;
  label.appendChild(title);

  if (lab.date) {
    const date = document.createElement("span");
    date.className = "card-date";
    date.textContent = lab.date;
    label.appendChild(date);
  }

  const cta = document.createElement("span");
  cta.className = "card-cta";
  cta.textContent = "View write-up →";
  label.appendChild(cta);

  card.appendChild(thumb);
  card.appendChild(label);
  card.addEventListener("click", function () { openViewer(lab, card); });

  if (pdfReady) {
    renderThumbnail(lab.file, thumb);
  } else {
    thumb.innerHTML = '<span class="thumb-loading">Preview unavailable</span>';
  }
  return card;
}

function renderThumbnail(fileUrl, container) {
  pdfjsLib.getDocument(fileUrl).promise
    .then(function (pdf) { return pdf.getPage(1); })
    .then(function (page) {
      const targetWidth = (container.clientWidth || 220) * (window.devicePixelRatio || 1);
      const baseViewport = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: targetWidth / baseViewport.width });

      const canvas = document.createElement("canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;

      return page.render({ canvasContext: canvas.getContext("2d"), viewport: viewport }).promise
        .then(function () {
          container.innerHTML = "";
          container.appendChild(canvas);
        });
    })
    .catch(function (err) {
      container.innerHTML = '<span class="thumb-loading">Preview unavailable</span>';
      console.error("Thumbnail render failed for " + fileUrl, err);
    });
}
