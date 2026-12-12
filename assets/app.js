(function () {
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const savedTheme = localStorage.getItem("fqjc_theme");

  if (savedTheme === "dark") {
    root.setAttribute("data-theme", "dark");
  }

  if (themeBtn) {
    const syncLabel = () => {
      const isDark = root.getAttribute("data-theme") === "dark";
      themeBtn.textContent = isDark ? "☀️ 浅色" : "🌙 深色";
    };
    syncLabel();
    themeBtn.addEventListener("click", () => {
      const isDark = root.getAttribute("data-theme") === "dark";
      if (isDark) {
        root.removeAttribute("data-theme");
        localStorage.setItem("fqjc_theme", "light");
      } else {
        root.setAttribute("data-theme", "dark");
        localStorage.setItem("fqjc_theme", "dark");
      }
      syncLabel();
    });
  }

  // Table filter + search
  const filterBtns = document.querySelectorAll(".filter-btn");
  const rows = document.querySelectorAll("#compare-table tbody tr");
  const searchInput = document.getElementById("brand-search");
  let activeTag = "all";

  const applyFilters = () => {
    const q = (searchInput ? searchInput.value : "").trim().toLowerCase();
    rows.forEach((row) => {
      const tags = (row.getAttribute("data-tags") || "").split(",");
      const text = row.textContent.toLowerCase();
      const matchTag = activeTag === "all" || tags.includes(activeTag);
      const matchSearch = !q || text.includes(q);
      row.style.display = matchTag && matchSearch ? "" : "none";
    });
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeTag = btn.getAttribute("data-filter");
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", applyFilters);
  }

  // Back to top
  const topBtn = document.getElementById("back-to-top");
  if (topBtn) {
    window.addEventListener("scroll", () => {
      topBtn.style.display = window.scrollY > 360 ? "block" : "none";
    });
    topBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // FAQ expand/collapse all
  const faqOpenAll = document.getElementById("faq-open-all");
  const faqCloseAll = document.getElementById("faq-close-all");
  if (faqOpenAll && faqCloseAll) {
    faqOpenAll.addEventListener("click", () => {
      document.querySelectorAll("#faq .faq-item").forEach(d => d.setAttribute("open", ""));
    });
    faqCloseAll.addEventListener("click", () => {
      document.querySelectorAll("#faq .faq-item").forEach(d => d.removeAttribute("open"));
    });
  }

  // Mobile menu toggle
  const mobileBtn = document.getElementById("mobile-menu-btn");
  const mobileNav = document.getElementById("mobile-nav");
  if (mobileBtn && mobileNav) {
    mobileBtn.addEventListener("click", () => {
      mobileNav.classList.toggle("open");
    });
    mobileNav.querySelectorAll("a").forEach(a => {
      a.addEventListener("click", () => mobileNav.classList.remove("open"));
    });
  }

  // Table column sorting
  document.querySelectorAll("table th.sortable").forEach(th => {
    th.addEventListener("click", () => {
      const table = th.closest("table");
      const tbody = table.querySelector("tbody");
      const key = th.getAttribute("data-sort");
      const isAsc = !th.classList.contains("asc");
      table.querySelectorAll("th.sortable").forEach(h => h.classList.remove("asc", "desc"));
      th.classList.add(isAsc ? "asc" : "desc");
      const trs = Array.from(tbody.querySelectorAll("tr"));
      trs.sort((a, b) => {
        const va = parseFloat(a.getAttribute("data-" + key)) || 0;
        const vb = parseFloat(b.getAttribute("data-" + key)) || 0;
        return isAsc ? va - vb : vb - va;
      });
      trs.forEach(tr => tbody.appendChild(tr));
    });
  });

  // Global Ctrl+K / Cmd+K Quick Search Modal
  const quickItems = (window.FQJC_SEARCH_ITEMS && window.FQJC_SEARCH_ITEMS.length)
    ? window.FQJC_SEARCH_ITEMS.map(x => ({ title: x.t, url: x.u, cat: x.c }))
    : [
      { title: "2027 精选翻墙机场 Top 4 榜单", url: "/#ranking", cat: "榜单" },
      { title: "35 家翻墙机场横向对比（每 10GB 折算）", url: "/#compare", cat: "对比" },
      { title: "25 家 × 60 节点晚高峰实测数据矩阵", url: "/#speedtests", cat: "测速" },
      { title: "全部 100 篇翻墙机场深度技术专栏", url: "/articles/index.html", cat: "专栏" },
      { title: "关于我们与评测透明披露声明", url: "/about.html", cat: "关于" }
    ];

  const backdrop = document.createElement("div");
  backdrop.className = "cmd-modal-backdrop";
  backdrop.innerHTML = `<div class="cmd-modal" role="dialog" aria-label="全站快速检索"><input type="search" id="cmd-input" placeholder="输入关键词快速跳转（如：计算器、隐形人、Apple ID、ChatGPT）..."><div class="cmd-results" id="cmd-results"></div></div>`;
  document.body.appendChild(backdrop);

  const cmdInput = backdrop.querySelector("#cmd-input");
  const cmdResults = backdrop.querySelector("#cmd-results");

  const renderCmd = (q = "") => {
    const key = q.trim().toLowerCase();
    const list = quickItems.filter(it => !key || it.title.toLowerCase().includes(key) || it.cat.toLowerCase().includes(key));
    cmdResults.innerHTML = list.length
      ? list.map(it => `<a class="cmd-item" href="${it.url}"><span>${it.title}</span><small>${it.cat}</small></a>`).join("")
      : `<div style="padding:14px;color:var(--text-muted);font-size:0.9rem;">未找到匹配项，可前往 <a href="/articles/index.html">全部 100 篇文章</a> 检索。</div>`;
  };

  const openCmd = () => {
    backdrop.classList.add("open");
    renderCmd("");
    setTimeout(() => cmdInput.focus(), 20);
  };
  const closeCmd = () => backdrop.classList.remove("open");

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      backdrop.classList.contains("open") ? closeCmd() : openCmd();
    } else if (e.key === "Escape") {
      closeCmd();
    }
  });
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeCmd();
  });
  cmdInput.addEventListener("input", () => renderCmd(cmdInput.value));

  const searchTrigger = document.getElementById("cmd-trigger");
  if (searchTrigger) searchTrigger.addEventListener("click", openCmd);
})();
