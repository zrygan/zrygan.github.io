// Builds the home page tabs from the TOML files in /content:
// tabs.toml lists them, and each one has its own <name>.toml.
import { parse } from "https://cdn.jsdelivr.net/npm/smol-toml@1.9.1/+esm";
import { marked } from "https://cdn.jsdelivr.net/npm/marked@18.3.0/+esm";

const MONTHS = [
  "Jan.", "Feb.", "Mar.", "Apr.", "May", "Jun.",
  "Jul.", "Aug.", "Sep.", "Oct.", "Nov.", "Dec.",
];

export async function loadToml(url) {
  // "no-cache" revalidates, so edits show up without a hard refresh
  const response = await fetch(url, { cache: "no-cache" });
  if (!response.ok) {
    throw new Error(`${url}: HTTP ${response.status}`);
  }
  return parse(await response.text());
}

// A TOML date, or a "YYYY-MM" string when the day is unknown
function dateKey(date) {
  return typeof date === "string" ? date : date.toISOString().slice(0, 10);
}

// 2025-09-30 -> "30 Sep. 2025", "2025-09" -> "Sep. 2025"
function formatDate(date) {
  const [year, month, day] = dateKey(date).split("-").map(Number);
  return [day, MONTHS[month - 1], year].filter(Boolean).join(" ");
}

function newsTable(entries) {
  const rows = [...entries]
    .sort((a, b) => dateKey(b.date).localeCompare(dateKey(a.date)))
    .map(
      (entry) =>
        `<tr><td>${formatDate(entry.date)}</td><td>${marked.parseInline(entry.text)}</td></tr>`
    )
    .join("");

  return `<table class="event-table">
    <thead><tr><th>Date</th><th>What Happened?</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>`;
}

// "all_news" -> "All News"
export function tabName(id) {
  return id
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

async function buildSection(folder, id) {
  const { title = tabName(id), body, entry } = await loadToml(`${folder}/${id}.toml`);
  const section = document.createElement("div");
  section.id = id;
  section.style.display = "none";

  let html = `<h1>${title}</h1>`;
  if (body) {
    html += marked.parse(body);
  }
  if (entry) {
    html += newsTable(entry);
  }
  section.innerHTML = html;

  // open links to other sites in a new tab
  section.querySelectorAll('a[href^="http"]').forEach((link) => {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  });

  return section;
}

export async function renderContent(folder, container) {
  const { tabs } = await loadToml(`${folder}/tabs.toml`);
  const nodes = await Promise.all(tabs.map((id) => buildSection(folder, id)));
  container.replaceChildren(...nodes);
  return nodes;
}
