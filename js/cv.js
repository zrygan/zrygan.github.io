import { renderCv } from "./cv_content.js";

window.onscroll = function () { scrollFunction() };

function scrollFunction() {
    const backToTopBtn = document.getElementById("back-to-top");

    if (document.body.scrollTop > 300 || document.documentElement.scrollTop > 300) {
        backToTopBtn.style.display = "block";
    } else {
        backToTopBtn.style.display = "none";
    }
}

document.getElementById("back-to-top").addEventListener("click", function (e) {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

const contentsBtn = document.getElementById("contents-btn");
const contentsModal = document.getElementById("contents-modal");
const closeContentsModal = document.getElementById("closeContentsModal");

contentsBtn.addEventListener("click", function (e) {
    e.preventDefault();
    contentsModal.style.display = "flex";
    setTimeout(() => {
        contentsModal.classList.add("active");
    }, 10);
});

closeContentsModal.addEventListener("click", function () {
    contentsModal.classList.remove("active");
    setTimeout(() => {
        contentsModal.style.display = "none";
    }, 500);
});

window.addEventListener("click", function (e) {
    if (e.target === contentsModal) {
        contentsModal.classList.remove("active");
        setTimeout(() => {
            contentsModal.style.display = "none";
        }, 500);
    }
});

// Firefox print footer — Chrome/Edge use @page @bottom-center instead.
// Firefox doesn't support @page margin boxes, so we inject total-page count
// into a position:fixed element. We can't get the *current* page number from
// JS/CSS without full CSS Paged Media support, so we show "page N of M" where
// N is estimated from scroll height and M is the same estimate.
(function () {
  let footerEl = null;

  function updateFooter() {
    if (!footerEl) footerEl = document.querySelector('.print-footer-text');
    if (!footerEl) return;
    // Letter paper: 11 in. @page margins: 0.5 in top + 0.5 in bottom.
    // Use 96 px/in as the baseline screen resolution estimate.
    const contentPerPagePx = (11 - 0.5 - 0.5) * 96;
    let height = document.documentElement.scrollHeight;
    document.querySelectorAll(".print-skip").forEach((s) => {
      if (!s.parentElement?.closest(".print-skip")) height -= s.offsetHeight;
    });
    const total = Math.max(1, Math.ceil(height / contentPerPagePx));
    footerEl.textContent = `of ${total}`;
  }

  window.addEventListener('beforeprint', updateFooter);
})();

const printModal = document.getElementById("print-modal");
const printSections = document.getElementById("print-sections");

function openPrintModal() {
  printModal.style.display = "flex";
  setTimeout(() => printModal.classList.add("active"), 10);
}

// hides at once, so the dialog is gone before the browser's own print dialog
function closePrintModal() {
  printModal.classList.remove("active");
  printModal.style.display = "none";
}

document.getElementById("print-btn").addEventListener("click", function (e) {
  e.preventDefault();
  openPrintModal();
});

document.getElementById("closePrintModal").addEventListener("click", closePrintModal);

document.querySelectorAll('input[name="print-spacing"]').forEach((radio) => {
  radio.addEventListener("change", () => {
    document.body.classList.toggle("print-tight", radio.value === "1");
  });
});

document.getElementById("print-confirm").addEventListener("click", function () {
  closePrintModal();
  window.print();
});

window.addEventListener("click", function (e) {
  if (e.target === printModal) closePrintModal();
});

// Ctrl+P / Cmd+P opens the section picker first. Printing from the browser menu
// skips it, but still uses the boxes as they were last ticked.
window.addEventListener("keydown", function (e) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "p") {
    e.preventDefault();
    openPrintModal();
  } else if (e.key === "Escape") {
    closePrintModal();
  }
});

function entryPrintLabel(el) {
  const title = el.querySelector("strong, b")?.textContent?.trim();
  if (title) return title;
  const date = el.querySelector(".entry-date")?.textContent?.trim();
  if (date) return date;
  const text = el.textContent.trim();
  return text.length > 60 ? `${text.slice(0, 57)}...` : text;
}

function buildPrintOptions() {
  document.querySelectorAll("section").forEach((section) => {
    const h2 = section.querySelector("h2");
    if (!h2) return;

    const label = document.createElement("label");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = true;
    label.append(box, h2.textContent);
    printSections.appendChild(label);

    const entries = [...section.querySelectorAll(".entry-row, .pub-list > li")];
    if (entries.length > 1) {
      const sublist = document.createElement("div");
      sublist.className = "print-sublist";
      entries.forEach((entry) => {
        const subLabel = document.createElement("label");
        const subBox = document.createElement("input");
        subBox.type = "checkbox";
        subBox.checked = true;
        subBox.addEventListener("change", () => {
          entry.classList.toggle("print-skip", !subBox.checked);
        });
        subLabel.append(subBox, entryPrintLabel(entry));
        sublist.appendChild(subLabel);
      });
      box.addEventListener("change", () => {
        section.classList.toggle("print-skip", !box.checked);
        sublist.classList.toggle("disabled", !box.checked);
      });
      printSections.appendChild(sublist);
    } else {
      box.addEventListener("change", () => {
        section.classList.toggle("print-skip", !box.checked);
      });
    }
  });
}

function buildContents() {
  const modalToc = document.querySelector("#modal-toc");
  if (!modalToc) return;

  const tocList = document.createElement("ol");

  document.querySelectorAll("section").forEach((section, idx) => {
    const h2 = section.querySelector("h2");
    if (!h2) return;

    if (!section.id) {
      section.id = `section-${idx + 1}`;
    }

    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = `#${section.id}`;
    a.textContent = h2.textContent;

    a.addEventListener("click", function() {
      contentsModal.classList.remove("active");
      setTimeout(() => {
        contentsModal.style.display = "none";
      }, 500);
    });

    li.appendChild(a);
    tocList.appendChild(li);
  });

  modalToc.appendChild(tocList);
}

async function init() {
  const container = document.querySelector(".container");
  try {
    await renderCv("/content/cv", container);
  } catch (error) {
    console.error(error);
    container.textContent = `Could not load the CV. ${error.message}`;
    return;
  }

  buildContents();
  buildPrintOptions();

  // a link such as #section-3 can only be followed once the section exists
  if (window.location.hash) {
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }
}

init();
