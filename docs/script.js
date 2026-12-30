(() => {
  const cfg = window.PORTFOLIO_CONFIG || {};
  const username = cfg.githubUsername || "amashaama";

  const LANG_COLORS = {
    JavaScript: "#f1e05a",
    TypeScript: "#3178c6",
    Python: "#3572A5",
    HTML: "#e34c26",
    CSS: "#563d7c",
    Java: "#b07219",
    "C++": "#f34b7d",
    C: "#555555",
    "C#": "#178600",
    Go: "#00ADD8",
    Rust: "#dea584",
    PHP: "#4F5D95",
    Ruby: "#701516",
    Shell: "#89e051",
    Dart: "#00B4AB",
    Kotlin: "#A97BFF",
    Swift: "#F05138",
    Vue: "#41b883",
    Jupyter: "#DA5B0B"
  };

  let allProjects = [];
  let activeFilter = "all";
  let searchQuery = "";

  const $ = (id) => document.getElementById(id);

  function escapeHtml(str = "") {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatRepoName(name = "") {
    return String(name)
      .replace(/[_-]+/g, " ")
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/\s+/g, " ")
      .trim();
  }

  function findProjectOverride(repoName) {
    const overrides = cfg.projectOverrides || {};
    if (overrides[repoName]) return overrides[repoName];
    const lower = String(repoName).toLowerCase();
    const matchKey = Object.keys(overrides).find((k) => k.toLowerCase() === lower);
    return matchKey ? overrides[matchKey] : null;
  }

  function showToast(message) {
    const toast = $("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  function hydrateStaticContent() {
    document.title = `${cfg.name || username} (@${username}) — Developer Portfolio`;

    if ($("nav-handle")) $("nav-handle").textContent = username;
    if ($("nav-github-link")) $("nav-github-link").href = `https://github.com/${username}`;
    if ($("hero-name")) $("hero-name").textContent = cfg.name || username;
    if ($("hero-role") && cfg.role) $("hero-role").textContent = cfg.role;
    if ($("hero-tagline") && cfg.tagline) $("hero-tagline").textContent = cfg.tagline;
    if ($("gh-name")) $("gh-name").textContent = cfg.name || username;
    if ($("gh-handle-link")) {
      $("gh-handle-link").textContent = `@${username}`;
      $("gh-handle-link").href = `https://github.com/${username}`;
    }
    if ($("gh-location") && cfg.location) $("gh-location").textContent = cfg.location;
    if ($("view-all-repos")) $("view-all-repos").href = `https://github.com/${username}?tab=repositories`;
    if ($("footer-name")) $("footer-name").textContent = cfg.name || username;
    if ($("year")) $("year").textContent = new Date().getFullYear();

    // Optional resume button
    if (cfg.resumeUrl && $("hero-resume-btn")) {
      $("hero-resume-btn").href = cfg.resumeUrl;
      $("hero-resume-btn").hidden = false;
    }

    // About paragraphs
    const aboutContainer = $("about-paragraphs");
    if (aboutContainer && Array.isArray(cfg.about)) {
      aboutContainer.innerHTML = cfg.about.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
    }

    // Skills
    const skillsGrid = $("skills-grid");
    if (skillsGrid && Array.isArray(cfg.skills)) {
      skillsGrid.innerHTML = cfg.skills
        .map(
          (group, idx) => `
          <div class="skill-card glow-card reveal" style="transition-delay:${idx * 70}ms">
            <h3>${escapeHtml(group.category)}</h3>
            <div class="skill-pills">
              ${group.items.map((item) => `<span class="skill-pill">${escapeHtml(item)}</span>`).join("")}
            </div>
          </div>`
        )
        .join("");
    }

    // Experience / Education timeline
    const timeline = $("experience-timeline");
    if (timeline && Array.isArray(cfg.experience)) {
      timeline.innerHTML = cfg.experience
        .map(
          (item, idx) => `
          <article class="timeline-item glow-card reveal" style="transition-delay:${idx * 80}ms">
            <div class="timeline-period mono">${escapeHtml(item.period)}</div>
            <h3 class="timeline-role">${escapeHtml(item.role)}</h3>
            <div class="timeline-org">${escapeHtml(item.organization)}</div>
            <p class="timeline-desc">${escapeHtml(item.description)}</p>
          </article>`
        )
        .join("");
    }

    // Certifications
    const certsWrapper = $("certifications-wrapper");
    const certsGrid = $("certifications-grid");
    if (certsWrapper && certsGrid && Array.isArray(cfg.certifications) && cfg.certifications.length) {
      certsWrapper.hidden = false;
      certsGrid.innerHTML = cfg.certifications
        .map(
          (cert, idx) => `
          <article class="cert-card glow-card" style="animation-delay:${idx * 80}ms">
            <span class="cert-badge mono">${escapeHtml(cert.badge || "Certified")}</span>
            <h4 class="cert-title">${escapeHtml(cert.title)}</h4>
            <div class="cert-meta">
              <span>${escapeHtml(cert.issuer)}</span>
              <span class="mono">${escapeHtml(cert.date)}</span>
            </div>
          </article>`
        )
        .join("");
    }

    // Contact & Socials
    if (cfg.email && $("contact-email-btn")) {
      $("contact-email-btn").href = `mailto:${cfg.email}`;
    }

    const socialContainer = $("social-links");
    if (socialContainer && cfg.socials) {
      const entries = [
        { label: "GitHub", url: cfg.socials.github || `https://github.com/${username}` },
        { label: "LinkedIn", url: cfg.socials.linkedin },
        { label: "X / Twitter", url: cfg.socials.twitter },
        { label: "Website", url: cfg.socials.website }
      ].filter((s) => Boolean(s.url));

      socialContainer.innerHTML = entries
        .map(
          (s) =>
            `<a class="social-link" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.label)} ↗</a>`
        )
        .join("");
    }
  }

  function renderFilters(projects) {
    const filterBar = $("project-filters");
    if (!filterBar) return;

    const languages = Array.from(
      new Set(projects.map((p) => p.language).filter(Boolean))
    ).slice(0, 6);

    const buttons = [
      `<button class="filter-pill ${activeFilter === "all" ? "active" : ""}" data-filter="all" role="tab" aria-selected="${activeFilter === "all"}">All</button>`,
      ...languages.map(
        (lang) =>
          `<button class="filter-pill ${activeFilter === lang ? "active" : ""}" data-filter="${escapeHtml(lang)}" role="tab" aria-selected="${activeFilter === lang}">${escapeHtml(lang)}</button>`
      )
    ];

    filterBar.innerHTML = buttons.join("");
    filterBar.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.filter;
        renderFilters(allProjects);
        renderProjects(allProjects);
      });
    });
  }

  function renderProjects(projects) {
    const grid = $("projects-grid");
    if (!grid) return;

    const q = searchQuery.trim().toLowerCase();
    const filtered = projects.filter((p) => {
      const matchesLang = activeFilter === "all" || p.language === activeFilter;
      const matchesQuery =
        !q ||
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.description && p.description.toLowerCase().includes(q)) ||
        (p.language && p.language.toLowerCase().includes(q)) ||
        (Array.isArray(p.topics) && p.topics.some((t) => t.toLowerCase().includes(q)));
      return matchesLang && matchesQuery;
    });

    if (!filtered.length) {
      grid.innerHTML = `<p style="color: var(--text-secondary);">No projects match your filter.</p>`;
      return;
    }

    grid.innerHTML = filtered
      .map((project, idx) => {
        const color = LANG_COLORS[project.language] || "#10b981";
        const topicsHtml =
          project.topics && project.topics.length
            ? `<div class="project-topics">${project.topics
                .slice(0, 4)
                .map((t) => `<span class="topic-tag">${escapeHtml(t)}</span>`)
                .join("")}</div>`
            : "";

        const liveLink = project.homepage
          ? `<a href="${escapeHtml(project.homepage)}" target="_blank" rel="noopener noreferrer" title="Live demo" aria-label="Live demo for ${escapeHtml(project.name)}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            </a>`
          : "";

        return `
          <article class="project-card glow-card card-enter" data-project-idx="${idx}" tabindex="0" style="animation-delay:${idx * 55}ms">
            <div>
              <div class="project-top">
                <h3 class="project-title">
                  <a href="${escapeHtml(project.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(project.name)}</a>
                </h3>
                <div class="project-links">
                  ${liveLink}
                  <a href="${escapeHtml(project.url)}" target="_blank" rel="noopener noreferrer" title="View repository" aria-label="GitHub repository for ${escapeHtml(project.name)}">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.756-1.333-1.756-1.09-.745.083-.73.083-.73 1.205.085 1.84 1.237 1.84 1.237 1.07 1.835 2.807 1.305 3.492.998.108-.776.418-1.305.762-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.468-2.38 1.236-3.22-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.3 1.23a11.5 11.5 0 0 1 3.003-.404c1.02.005 2.047.138 3.006.404 2.29-1.552 3.297-1.23 3.297-1.23.653 1.652.242 2.873.118 3.176.77.84 1.235 1.91 1.235 3.22 0 4.61-2.807 5.625-5.48 5.92.43.372.823 1.102.823 2.222 0 1.606-.014 2.898-.014 3.293 0 .322.216.694.825.576C20.565 21.795 24 17.298 24 12c0-6.63-5.37-12-12-12z"/></svg>
                  </a>
                </div>
              </div>
              <p class="project-desc">${escapeHtml(project.description || "Explore the source code and documentation on GitHub.")}</p>
              ${topicsHtml}
            </div>

            <div class="project-meta mono">
              <span class="lang-badge">
                <span class="lang-dot" style="background:${color}"></span>
                <span>${escapeHtml(project.language || "Code")}</span>
              </span>
              <span class="repo-counts">
                <span title="Stars">★ ${project.stars || 0}</span>
                <span title="Forks">⑂ ${project.forks || 0}</span>
              </span>
            </div>
          </article>
        `;
      })
      .join("");

    // Bind quick-inspect modal on card click
    grid.querySelectorAll(".project-card").forEach((card) => {
      const openHandler = (e) => {
        if (e.target.closest("a")) return;
        const proj = filtered[Number(card.dataset.projectIdx)];
        if (proj) openProjectModal(proj);
      };
      card.addEventListener("click", openHandler);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openHandler(e);
        }
      });
    });
  }

  function renderLanguageBreakdown(repos) {
    const wrap = $("lang-breakdown");
    const bar = $("lang-bar");
    const legend = $("lang-legend");
    if (!wrap || !bar || !legend) return;

    const counts = {};
    repos.forEach((r) => {
      if (r.language) counts[r.language] = (counts[r.language] || 0) + 1;
    });

    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const total = entries.reduce((sum, [, c]) => sum + c, 0);
    if (!total) return;

    bar.innerHTML = entries
      .map(([lang, count]) => {
        const pct = ((count / total) * 100).toFixed(1);
        const color = LANG_COLORS[lang] || "#10b981";
        return `<span class="lang-segment" style="width:${pct}%;background:${color}" title="${escapeHtml(lang)} (${pct}%)"></span>`;
      })
      .join("");

    legend.innerHTML = entries
      .map(([lang, count]) => {
        const pct = Math.round((count / total) * 100);
        const color = LANG_COLORS[lang] || "#10b981";
        return `<span class="lang-legend-item"><span class="lang-legend-dot" style="background:${color}"></span>${escapeHtml(lang)} ${pct}%</span>`;
      })
      .join("");

    wrap.hidden = false;
  }

  function openProjectModal(project) {
    const modal = $("project-modal");
    if (!modal) return;
    if ($("pm-lang")) $("pm-lang").textContent = project.language || "Repository";
    if ($("pm-title")) $("pm-title").textContent = project.name;
    if ($("pm-desc")) $("pm-desc").textContent = project.description || "Explore the source code and documentation on GitHub.";
    if ($("pm-topics")) {
      $("pm-topics").innerHTML = (project.topics || [])
        .map((t) => `<span class="topic-tag">${escapeHtml(t)}</span>`)
        .join("");
    }
    if ($("pm-stats")) {
      const updated = project.updatedAt ? `<span>Updated ${new Date(project.updatedAt).toLocaleDateString()}</span>` : "";
      $("pm-stats").innerHTML = `<span>★ ${project.stars || 0} stars</span><span>⑂ ${project.forks || 0} forks</span>${updated}`;
    }
    if ($("pm-github")) $("pm-github").href = project.url;
    if ($("pm-demo")) {
      if (project.homepage) {
        $("pm-demo").href = project.homepage;
        $("pm-demo").hidden = false;
      } else {
        $("pm-demo").hidden = true;
      }
    }
    modal.hidden = false;
  }

  async function syncWithGitHub() {
    // Load fallback projects immediately so page feels instant
    allProjects = Array.isArray(cfg.featuredProjects) ? cfg.featuredProjects : [];
    renderFilters(allProjects);
    renderProjects(allProjects);

    try {
      const [userRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${encodeURIComponent(username)}`),
        fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=30`)
      ]);

      if (!userRes.ok) throw new Error("GitHub user fetch failed");
      const user = await userRes.json();

      if (user.avatar_url && $("gh-avatar")) $("gh-avatar").src = user.avatar_url;
      if (user.name) {
        if ($("gh-name")) $("gh-name").textContent = user.name;
        if ($("hero-name")) $("hero-name").textContent = user.name;
        if ($("footer-name")) $("footer-name").textContent = user.name;
      }
      if (user.bio && $("gh-bio")) $("gh-bio").textContent = user.bio;
      if (user.location && $("gh-location")) $("gh-location").textContent = user.location;
      animateCount($("stat-repos"), user.public_repos ?? 0);
      animateCount($("stat-followers"), user.followers ?? 0);
      if ($("sync-status")) $("sync-status").textContent = "synced live";

      if (reposRes.ok) {
        const repos = await reposRes.json();
        const nonForks = repos.filter((r) => !r.fork && r.name.toLowerCase() !== username.toLowerCase());
        const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
        animateCount($("stat-stars"), totalStars);

        if (!cfg.preferCustomProjects && nonForks.length > 0) {
          renderLanguageBreakdown(nonForks);
          const sorted = nonForks
            .sort((a, b) => (b.stargazers_count - a.stargazers_count) || (new Date(b.updated_at) - new Date(a.updated_at)))
            .slice(0, cfg.maxGithubRepos || 9);

          allProjects = sorted.map((r) => {
            const override = findProjectOverride(r.name);
            return {
              name: (override && override.title) || formatRepoName(r.name),
              description: r.description || (override && override.description) || "",
              language: r.language,
              topics: (r.topics && r.topics.length ? r.topics : (override && override.topics)) || [],
              url: r.html_url,
              homepage: r.homepage,
              stars: r.stargazers_count,
              forks: r.forks_count,
              updatedAt: r.updated_at
            };
          });

          renderFilters(allProjects);
          renderProjects(allProjects);
        }
      }
    } catch {
      // Offline or rate-limited: graceful fallback to config.js values
      if ($("sync-status")) $("sync-status").textContent = "github.com";
    }
  }

  function setupInteractions() {
    // Copy email button
    const copyBtn = $("copy-email-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const email = cfg.email || "";
        if (!email) return;
        try {
          await navigator.clipboard.writeText(email);
          showToast(`Copied ${email} to clipboard`);
        } catch {
          showToast(`Email: ${email}`);
        }
      });
    }

    // Mobile menu toggle
    const menuToggle = $("menu-toggle");
    const mobileMenu = $("mobile-menu");
    if (menuToggle && mobileMenu) {
      menuToggle.addEventListener("click", () => {
        const isOpen = !mobileMenu.hidden;
        mobileMenu.hidden = isOpen;
        menuToggle.setAttribute("aria-expanded", String(!isOpen));
      });

      mobileMenu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          mobileMenu.hidden = true;
          menuToggle.setAttribute("aria-expanded", "false");
        });
      });
    }

    // Scroll reveal observer
    const reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      reveals.forEach((el) => observer.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add("is-visible"));
    }
  }

  function animateCount(el, target) {
    if (!el) return;
    const end = Number(target) || 0;
    const duration = 650;
    const startTime = performance.now();
    function tick(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * end);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function setupMotionAndUI() {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 1. Scroll progress bar & Back-to-top button
    const progressBar = $("scroll-progress");
    const backToTop = $("back-to-top");
    const updateScrollUI = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (progressBar && docHeight > 0) {
        progressBar.style.width = `${Math.min((scrollTop / docHeight) * 100, 100)}%`;
      }
      if (backToTop) {
        backToTop.hidden = scrollTop < 360;
      }
    };
    window.addEventListener("scroll", updateScrollUI, { passive: true });
    updateScrollUI();

    if (backToTop) {
      backToTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
      });
    }

    // 2. Active nav link scroll-spy
    const navLinks = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
    const sections = navLinks
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
      const spy = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = `#${entry.target.id}`;
              navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === id));
            }
          });
        },
        { rootMargin: "-40% 0px -50% 0px" }
      );
      sections.forEach((sec) => spy.observe(sec));
    }

    if (prefersReduced) return;

    // 3. Ambient cursor spotlight + reactive glow on cards
    const cursorGlow = $("cursor-glow");
    document.addEventListener(
      "pointermove",
      (e) => {
        if (cursorGlow) {
          cursorGlow.classList.add("active");
          cursorGlow.style.transform = `translate3d(${e.clientX - 260}px, ${e.clientY - 260}px, 0)`;
        }
        const card = e.target.closest(".glow-card");
        if (card) {
          const rect = card.getBoundingClientRect();
          card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
          card.style.setProperty("--my", `${e.clientY - rect.top}px`);
        }
      },
      { passive: true }
    );

    // 4. Subtle 3D tilt on Hero Profile Card
    const tiltCard = $("profile-card");
    if (tiltCard) {
      tiltCard.addEventListener("pointermove", (e) => {
        const rect = tiltCard.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        tiltCard.style.transform = `perspective(900px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateY(-2px)`;
      });
      tiltCard.addEventListener("pointerleave", () => {
        tiltCard.style.transform = "";
      });
    }
  }

  function setupCommandPaletteAndModals() {
    const cmdModal = $("cmd-modal");
    const cmdInput = $("cmd-input");
    const cmdResults = $("cmd-results");
    const cmdTrigger = $("cmd-trigger");
    const projectModal = $("project-modal");
    const pmClose = $("pm-close");
    const searchInput = $("project-search");

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        searchQuery = e.target.value;
        renderProjects(allProjects);
      });
    }

    if (pmClose && projectModal) {
      pmClose.addEventListener("click", () => (projectModal.hidden = true));
      projectModal.addEventListener("click", (e) => {
        if (e.target === projectModal) projectModal.hidden = true;
      });
    }

    let selectedIdx = 0;

    function getCommands() {
      const base = [
        { label: "Go to About", tag: "Section", run: () => (location.hash = "#about") },
        { label: "Go to Projects", tag: "Section", run: () => (location.hash = "#projects") },
        { label: "Go to Skills", tag: "Section", run: () => (location.hash = "#skills") },
        { label: "Go to Education & Certifications", tag: "Section", run: () => (location.hash = "#experience") },
        { label: "Go to Contact", tag: "Section", run: () => (location.hash = "#contact") },
        {
          label: `Copy Email (${cfg.email || ""})`,
          tag: "Action",
          run: () => $("copy-email-btn") && $("copy-email-btn").click()
        },
        {
          label: `Open GitHub (@${username})`,
          tag: "External",
          run: () => window.open(`https://github.com/${username}`, "_blank", "noopener")
        }
      ];

      const projItems = allProjects.map((p) => ({
        label: `Inspect ${p.name}`,
        tag: p.language || "Project",
        run: () => openProjectModal(p)
      }));

      return [...base, ...projItems];
    }

    function renderCmdList() {
      if (!cmdResults || !cmdInput) return;
      const q = cmdInput.value.trim().toLowerCase();
      const items = getCommands().filter((c) => !q || c.label.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q));
      selectedIdx = Math.min(selectedIdx, Math.max(items.length - 1, 0));

      cmdResults.innerHTML = items.length
        ? items
            .map(
              (item, idx) =>
                `<button type="button" class="cmd-item ${idx === selectedIdx ? "selected" : ""}" data-idx="${idx}" role="option">
                  <span>${escapeHtml(item.label)}</span>
                  <span class="cmd-item-tag">${escapeHtml(item.tag)}</span>
                </button>`
            )
            .join("")
        : `<div style="padding:14px 12px;color:var(--text-muted);font-size:0.86rem;">No matching commands</div>`;

      cmdResults.querySelectorAll(".cmd-item").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = items[Number(btn.dataset.idx)];
          if (item) {
            cmdModal.hidden = true;
            item.run();
          }
        });
      });

      cmdResults._items = items;
    }

    function openCmd() {
      if (!cmdModal || !cmdInput) return;
      cmdModal.hidden = false;
      cmdInput.value = "";
      selectedIdx = 0;
      renderCmdList();
      cmdInput.focus();
    }

    if (cmdTrigger) cmdTrigger.addEventListener("click", openCmd);
    if (cmdModal) {
      cmdModal.addEventListener("click", (e) => {
        if (e.target === cmdModal) cmdModal.hidden = true;
      });
    }
    if (cmdInput) {
      cmdInput.addEventListener("input", () => {
        selectedIdx = 0;
        renderCmdList();
      });
      cmdInput.addEventListener("keydown", (e) => {
        const items = (cmdResults && cmdResults._items) || [];
        if (e.key === "ArrowDown") {
          e.preventDefault();
          selectedIdx = (selectedIdx + 1) % Math.max(items.length, 1);
          renderCmdList();
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          selectedIdx = (selectedIdx - 1 + Math.max(items.length, 1)) % Math.max(items.length, 1);
          renderCmdList();
        } else if (e.key === "Enter" && items[selectedIdx]) {
          e.preventDefault();
          cmdModal.hidden = true;
          items[selectedIdx].run();
        }
      });
    }

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (cmdModal && !cmdModal.hidden) cmdModal.hidden = true;
        else openCmd();
      } else if (e.key === "Escape") {
        if (cmdModal) cmdModal.hidden = true;
        if (projectModal) projectModal.hidden = true;
      }
    });
  }

  function setupRoleTyper() {
    const el = $("hero-role");
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const roles = [
      cfg.role || "Software Engineering Undergraduate",
      "Java & Android Developer",
      "Full-Stack Web Developer"
    ];
    let roleIdx = 0;
    let charIdx = roles[0].length;
    let deleting = false;

    setTimeout(function loop() {
      const current = roles[roleIdx];
      if (!deleting) {
        charIdx++;
        el.textContent = current.slice(0, charIdx);
        if (charIdx >= current.length) {
          deleting = true;
          setTimeout(loop, 2200);
          return;
        }
        setTimeout(loop, 55);
      } else {
        charIdx--;
        el.textContent = current.slice(0, charIdx);
        if (charIdx <= 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          setTimeout(loop, 350);
          return;
        }
        setTimeout(loop, 32);
      }
    }, 2400);
  }

  function setupConstellationCanvas() {
    const canvas = $("bg-canvas");
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    const mouse = { x: -9999, y: -9999 };
    const nodes = [];

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const targetCount = Math.min(Math.floor((w * h) / 26000), 58);
      nodes.length = 0;
      for (let i = 0; i < targetCount; i++) {
        nodes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          r: Math.random() * 1.4 + 0.8
        });
      }
    }

    window.addEventListener("resize", resize);
    window.addEventListener(
      "pointermove",
      (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      },
      { passive: true }
    );
    resize();

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > w) a.vx *= -1;
        if (a.y < 0 || a.y > h) a.vy *= -1;

        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(167, 243, 208, 0.45)";
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(16, 185, 129, ${(1 - dist / 130) * 0.16})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        const mDist = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (mDist < 170) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - mDist / 170) * 0.28})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  hydrateStaticContent();
  setupInteractions();
  setupMotionAndUI();
  setupCommandPaletteAndModals();
  setupRoleTyper();
  setupConstellationCanvas();
  syncWithGitHub();
})();

