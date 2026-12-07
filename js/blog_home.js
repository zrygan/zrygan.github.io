document.addEventListener("DOMContentLoaded", function () {
  const blogList = document.getElementById("blog-list");
  const searchInput = document.getElementById("search-input");
  const searchButton = document.getElementById("search-button");

  let blogPosts = [];
  let currentPosts = [];
  let activeCategory = ""; // "" shows every main keyword
  const filterMenu = document.getElementById("category-filter");

  async function fetchBlogPosts() {
    try {
      let allPosts = [];

      for (let i = 1; i <= 9999; i++) {
        const id = i.toString().padStart(4, "0");
        const url = `/pages/blog/zrygan_${id}.html`; // Added .html extension here

        try {
          const response = await fetch(url);
          if (!response.ok) {
            if (i === 1) {
              blogList.innerHTML =
                '<div class="no-results">No knowledge base entries found.</div>';
            }
            break;
          }

          const html = await response.text();

          const parser = new DOMParser();
          const doc = parser.parseFromString(html, "text/html");

          const title =
            doc.querySelector(".post-title")?.textContent || `Entry ${id}`;
          const date =
            doc.querySelector(".post-date")?.textContent || "No date";

          const category =
            doc.querySelector(".main-keyword")?.textContent.trim() || "";
          const keywords =
            doc
              .querySelector(".post-tags i")
              ?.textContent.replace(/\s+/g, " ")
              .trim() || "";

          const firstParagraph =
            doc.querySelector(".content p")?.textContent || "";
          const excerpt = firstParagraph;

          allPosts.push({
            id,
            title,
            date,
            category,
            keywords,
            excerpt,
            url: `/pages/blog/zrygan_${id}.html`, // Added .html extension here too
          });
        } catch (error) {
          console.error(`Error fetching entry ${id}:`, error);
          break;
        }
      }

      allPosts.sort((a, b) => {
        const dateA = new Date(a.date);
        const dateB = new Date(b.date);
        return dateB - dateA;
      });

      return allPosts;
    } catch (error) {
      console.error("Error fetching knowledge base entries:", error);
      return [];
    }
  }

  function renderBlogPosts(posts) {
    if (posts.length === 0) {
      blogList.innerHTML =
        '<div class="no-results">No knowledge base entries found matching your search.</div>';
      return;
    }

    const html = posts
      .map(
        (post) => `
    <div class="blog-entry">
  <h3 class="blog-title"><a href="${post.url}" target="_blank" rel="noopener noreferrer">${post.title}</a></h3>
  <details class="blog-excerpt">
    <summary>What's this about?</summary>
    <p>${post.excerpt}</p>
  </details>
  <div class="blog-keywords"><u class="main-keyword">${post.category}</u>, <em>${post.keywords}</em></div>
</div>
  `
      )
      .join("");

    blogList.innerHTML = html;
  }

  // Applies the main keyword filter and the search box together
  function searchPosts(query) {
    query = query.toLowerCase();

    currentPosts = blogPosts.filter(
      (post) =>
        (!activeCategory || post.category === activeCategory) &&
        [post.title, post.excerpt, post.category, post.keywords, post.date].some(
          (field) => field.toLowerCase().includes(query)
        )
    );

    renderBlogPosts(currentPosts);
  }

  function renderFilterMenu() {
    const categories = [
      ...new Set(blogPosts.map((post) => post.category).filter(Boolean)),
    ].sort();

    filterMenu.replaceChildren(
      ...["", ...categories].map((category) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "filter-button";
        button.textContent = category || "All";
        button.setAttribute("aria-pressed", category === activeCategory);
        button.addEventListener("click", function () {
          activeCategory = category;
          filterMenu
            .querySelectorAll("button")
            .forEach((other) => other.setAttribute("aria-pressed", other === button));
          searchPosts(searchInput.value);
        });
        return button;
      })
    );
  }

  searchButton.addEventListener("click", function () {
    searchPosts(searchInput.value);
  });

  searchInput.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
      searchPosts(searchInput.value);
    }
  });

  (async function init() {
    blogList.innerHTML =
      '<div class="loading">Loading knowledge base entries...</div>';
    blogPosts = await fetchBlogPosts();
    renderFilterMenu();
    searchPosts(searchInput.value);
  })();
});
