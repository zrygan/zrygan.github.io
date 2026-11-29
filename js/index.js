import { renderContent, tabName } from "./content.js";

function updateManilaTime() {
  const manilaTime = new Date().toLocaleTimeString("en-US", {
    timeZone: "Asia/Manila",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  document.getElementById("manila-time").textContent = manilaTime;
}

function updateDetroitTime() {
  const detroitTime = new Date().toLocaleTimeString("en-US", {
    timeZone: "America/Detroit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  document.getElementById("nyc-time").textContent = detroitTime;
}

setInterval(updateManilaTime, 1000);
updateManilaTime();

setInterval(updateDetroitTime, 1000);
updateDetroitTime();

const sectionNav = document.getElementById("section-nav");
const contentBox = document.querySelector("#display-box .content");
let sectionNodes = [];
let sections = {};

function renderSectionButtons() {
  if (!sectionNav) {
    return;
  }

  sectionNav.innerHTML = "";
  sectionNodes.forEach((section) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn";
    button.dataset.target = section.id;
    button.textContent = tabName(section.id);
    sectionNav.appendChild(button);
  });
}

const displayBox = document.getElementById("display-box");

function openSection(targetId, updateHash = true) {
  let shown = false;

  for (const id in sections) {
    sections[id].style.display = "none";
  }

  if (sections[targetId]) {
    sections[targetId].style.display = "block";
    shown = true;
  }

  if (shown) {
    displayBox.classList.remove("empty");
    if (updateHash) {
      history.replaceState(null, "", `#${targetId}`);
    }
  } else {
    displayBox.classList.add("empty");
    if (updateHash && !window.location.hash) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }
}

sectionNav.addEventListener("click", (event) => {
  const button = event.target.closest(".btn");
  if (button) {
    openSection(button.dataset.target);
  }
});

function openSectionFromHash() {
  const targetId = decodeURIComponent(window.location.hash.replace("#", ""));
  if (targetId) {
    openSection(targetId, false);
  }
}

// MathJax is loaded only after the content exists, so it typesets all of it
function loadMathJax() {
  const script = document.createElement("script");
  script.id = "MathJax-script";
  script.async = true;
  script.src = "https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js";
  document.body.appendChild(script);
}

async function init() {
  try {
    sectionNodes = await renderContent("/content", contentBox);
  } catch (error) {
    console.error(error);
    contentBox.textContent = `Could not load the page content. ${error.message}`;
    displayBox.classList.remove("empty");
    return;
  }

  sections = Object.fromEntries(sectionNodes.map((section) => [section.id, section]));
  renderSectionButtons();
  openSectionFromHash();
  window.addEventListener("hashchange", openSectionFromHash);
  loadMathJax();
}

init();
