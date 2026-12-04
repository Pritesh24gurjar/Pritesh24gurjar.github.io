import { SITE_CONFIG } from "./config.js";
import { CASE_STUDIES, WORKBENCH_BLUEPRINTS } from "./projects.js";

const VALID_THEMES = ["pine", "oxblood", "vermilion", "mint", "obsidian"];
let redrawFieldColors = null;

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function bindSiteConfig() {
  document.title = `${SITE_CONFIG.brandName} — ${SITE_CONFIG.brandTagline}`;

  document.querySelectorAll("[data-bind]").forEach((el) => {
    const key = el.getAttribute("data-bind");
    if (key && SITE_CONFIG[key] !== undefined) {
      el.textContent = SITE_CONFIG[key];
    }
  });

  document.querySelectorAll("[data-bind-href]").forEach((el) => {
    const key = el.getAttribute("data-bind-href");
    if (key && SITE_CONFIG[key]) {
      el.setAttribute("href", SITE_CONFIG[key]);
      const isExternal = /^https?:\/\//i.test(SITE_CONFIG[key]);
      if (isExternal) {
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      } else {
        el.removeAttribute("target");
        el.removeAttribute("rel");
      }
    }
  });

  document.querySelectorAll("[data-bind-email]").forEach((el) => {
    const key = el.getAttribute("data-bind-email");
    if (key && SITE_CONFIG[key]) {
      el.textContent = SITE_CONFIG[key];
      el.setAttribute("href", `mailto:${SITE_CONFIG[key]}`);
    }
  });

  const yearEl = document.getElementById("copyright-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

/* ==========================================================================
   Live Multi-Theme Previewer (pine | oxblood | vermilion | mint | obsidian)
   ========================================================================== */
function initThemeSwitcher() {
  const menu = document.getElementById("theme-menu");
  const orbBtn = document.getElementById("theme-orb-btn");
  const buttons = document.querySelectorAll("[data-set-theme]");

  const params = new URLSearchParams(window.location.search);
  const urlTheme = params.get("theme");
  const savedTheme = (() => {
    try {
      return window.localStorage.getItem("pg-portfolio-theme");
    } catch (_e) {
      return null;
    }
  })();

  const initial =
    (urlTheme && VALID_THEMES.includes(urlTheme) && urlTheme) ||
    (savedTheme && VALID_THEMES.includes(savedTheme) && savedTheme) ||
    (VALID_THEMES.includes(SITE_CONFIG.defaultTheme) ? SITE_CONFIG.defaultTheme : "pine");

  function setMenuOpen(open) {
    if (!menu || !orbBtn) return;
    menu.classList.toggle("is-open", open);
    orbBtn.setAttribute("aria-expanded", String(open));
  }

  function applyTheme(theme, persist = false) {
    if (!VALID_THEMES.includes(theme)) return;
    document.documentElement.setAttribute("data-theme", theme);

    buttons.forEach((btn) => {
      const active = btn.getAttribute("data-set-theme") === theme;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-checked", String(active));
    });

    if (persist) {
      try {
        window.localStorage.setItem("pg-portfolio-theme", theme);
      } catch (_e) {
        /* ignore storage errors */
      }
    }

    if (typeof redrawFieldColors === "function") {
      redrawFieldColors();
    }
  }

  applyTheme(initial, false);

  if (menu && SITE_CONFIG.showThemePreviewer) {
    menu.hidden = false;

    if (orbBtn) {
      orbBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        setMenuOpen(!menu.classList.contains("is-open"));
      });
    }

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        applyTheme(btn.getAttribute("data-set-theme"), true);
        setMenuOpen(false);
        if (document.activeElement && menu.contains(document.activeElement)) {
          document.activeElement.blur();
        }
      });
    });

    document.addEventListener("click", (event) => {
      if (!menu.contains(event.target)) {
        setMenuOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menu.classList.contains("is-open")) {
        setMenuOpen(false);
        if (orbBtn) orbBtn.focus();
      }
    });
  }
}

function initHeaderScroll() {
  const header = document.getElementById("site-header");
  if (!header) return;

  const update = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 10);
  };
  update();
  window.addEventListener("scroll", update, { passive: true });
}

function initMobileMenu() {
  const toggleBtn = document.getElementById("mobile-menu-toggle");
  const drawer = document.getElementById("mobile-drawer");
  if (!toggleBtn || !drawer) return;

  const setOpen = (open) => {
    toggleBtn.setAttribute("aria-expanded", String(open));
    toggleBtn.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    drawer.hidden = !open;
  };

  toggleBtn.addEventListener("click", () => {
    const isOpen = toggleBtn.getAttribute("aria-expanded") === "true";
    setOpen(!isOpen);
  });

  drawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !drawer.hidden) {
      setOpen(false);
      toggleBtn.focus();
    }
  });
}

/* ==========================================================================
   Subtle Interactive Mouse-Reactive Background (CSS Mask + Magnetic Vector Field)
   ========================================================================== */
function initInteractiveBackground() {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  if (reduced || coarse) return;

  // Subtle CSS spotlight tracking on dark bands
  document.querySelectorAll(".section-dark, .contact-card").forEach((panel) => {
    panel.addEventListener(
      "pointermove",
      (event) => {
        const rect = panel.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        panel.style.setProperty("--sx", `${x.toFixed(1)}%`);
        panel.style.setProperty("--sy", `${y.toFixed(1)}%`);
      },
      { passive: true }
    );
  });

  const hero = document.getElementById("top");
  const canvas = document.getElementById("hero-field-canvas");
  if (!hero || !canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let targetX = -999;
  let targetY = -999;
  let currentX = -999;
  let currentY = -999;
  let pointerInside = false;
  let influence = 0;
  let rafId = null;

  let palette = {
    rest: "rgba(15, 36, 29, 0.13)",
    active: "rgba(19, 111, 78, 0.56)",
    hot: "rgba(217, 78, 48, 0.48)"
  };

  function readThemePalette() {
    const styles = getComputedStyle(document.documentElement);
    palette = {
      rest: styles.getPropertyValue("--field-rest").trim() || palette.rest,
      active: styles.getPropertyValue("--field-active").trim() || palette.active,
      hot: styles.getPropertyValue("--field-hot").trim() || palette.hot
    };
  }

  function resize() {
    const rect = hero.getBoundingClientRect();
    width = Math.max(1, Math.floor(rect.width));
    height = Math.max(1, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    readThemePalette();
    drawFrame();
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);

    const spacing = 46;
    const radius = 230;
    const cols = Math.ceil(width / spacing) + 1;
    const rows = Math.ceil(height / spacing) + 1;
    const offsetX = (width - (cols - 1) * spacing) / 2;
    const offsetY = 44;

    ctx.lineCap = "round";

    for (let r = 0; r < rows; r++) {
      const py = offsetY + r * spacing;
      if (py > height - 12) continue;

      // Fade ticks smoothly toward the bottom so the workbench stays ultra-clean
      const verticalFade = Math.max(0.18, 1 - (py / height) * 0.72);

      for (let c = 0; c < cols; c++) {
        const px = offsetX + c * spacing;
        const dx = currentX - px;
        const dy = currentY - py;
        const dist = Math.hypot(dx, dy);

        const rawProx = dist < radius ? 1 - dist / radius : 0;
        const prox = rawProx * rawProx * influence; // Smooth quadratic falloff

        // Subtle resting 45-deg drafting tick that rotates gently toward pointer
        const baseAngle = -Math.PI / 4;
        const targetAngle = Math.atan2(dy, dx);
        const angle = prox > 0.005 ? baseAngle + (targetAngle - baseAngle) * prox : baseAngle;

        const halfLen = 2.6 + prox * 5.2;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);

        ctx.save();
        ctx.globalAlpha = verticalFade * (0.65 + prox * 0.35);
        ctx.lineWidth = 1 + prox * 0.65;
        ctx.strokeStyle = prox > 0.45 ? palette.hot : prox > 0.1 ? palette.active : palette.rest;

        ctx.beginPath();
        ctx.moveTo(px - cos * halfLen, py - sin * halfLen);
        ctx.lineTo(px + cos * halfLen, py + sin * halfLen);
        ctx.stroke();

        // Precision cross-tick right inside the immediate focus zone
        if (prox > 0.32) {
          const crossLen = halfLen * 0.42;
          ctx.beginPath();
          ctx.moveTo(px + sin * crossLen, py - cos * crossLen);
          ctx.lineTo(px - sin * crossLen, py + cos * crossLen);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }

  function tick() {
    const targetInfluence = pointerInside ? 1 : 0;
    influence += (targetInfluence - influence) * 0.08;

    if (pointerInside) {
      if (currentX < -500) {
        currentX = targetX;
        currentY = targetY;
      } else {
        currentX += (targetX - currentX) * 0.1;
        currentY += (targetY - currentY) * 0.1;
      }
      hero.style.setProperty("--mx", `${currentX.toFixed(1)}px`);
      hero.style.setProperty("--my", `${currentY.toFixed(1)}px`);
    }

    drawFrame();

    const posDelta = pointerInside ? Math.hypot(targetX - currentX, targetY - currentY) : 0;
    const infDelta = Math.abs(targetInfluence - influence);

    if (posDelta > 0.35 || infDelta > 0.008) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  function wake() {
    if (rafId === null) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  hero.addEventListener(
    "pointermove",
    (event) => {
      const rect = hero.getBoundingClientRect();
      targetX = event.clientX - rect.left;
      targetY = event.clientY - rect.top;
      if (!pointerInside) {
        pointerInside = true;
        hero.style.setProperty("--cursor-active", "1");
      }
      wake();
    },
    { passive: true }
  );

  hero.addEventListener("pointerleave", () => {
    pointerInside = false;
    hero.style.setProperty("--cursor-active", "0");
    wake();
  });

  window.addEventListener("resize", resize, { passive: true });
  redrawFieldColors = () => {
    readThemePalette();
    drawFrame();
  };

  resize();
}

/* ==========================================================================
   Interactive Hero System Architecture Workbench (SVG Topology + Inspector)
   ========================================================================== */
function initWorkbench() {
  const svg = document.getElementById("workbench-svg");
  const mobileStages = document.getElementById("workbench-mobile-stages");
  const titleEl = document.getElementById("workbench-title");
  const subtitleEl = document.getElementById("workbench-subtitle");
  const canvasPanel = document.getElementById("workbench-canvas-panel");
  const tabs = document.querySelectorAll("[data-blueprint-tab]");

  const specRole = document.getElementById("spec-role");
  const specLatency = document.getElementById("spec-latency");
  const specResilience = document.getElementById("spec-resilience");
  const specStack = document.getElementById("spec-stack");

  if (!svg || !titleEl) return;

  let activeBlueprintKey = "ai-agent";
  let selectedNodeId = "orchestrator";

  function updateInspector(node) {
    if (!node) return;
    if (specRole) specRole.textContent = node.specs.role;
    if (specLatency) specLatency.textContent = node.specs.latency;
    if (specResilience) specResilience.textContent = node.specs.resilience;
    if (specStack) specStack.textContent = node.specs.stack;
  }

  function renderBlueprint() {
    const bp = WORKBENCH_BLUEPRINTS[activeBlueprintKey];
    if (!bp) return;

    titleEl.textContent = bp.title;
    if (subtitleEl) subtitleEl.textContent = bp.subtitle;

    const currentSelected =
      bp.nodes.find((n) => n.id === selectedNodeId) ||
      bp.nodes.find((n) => n.highlight) ||
      bp.nodes[0];
    selectedNodeId = currentSelected.id;
    updateInspector(currentSelected);

    const edgesMarkup = bp.edges
      .map((edge) => {
        const linked = edge.from === selectedNodeId || edge.to === selectedNodeId;
        return `
          <path class="wb-edge-base" d="${edge.path}" marker-end="url(#wb-arrow)" />
          <path class="wb-edge-flow ${linked ? "is-linked" : ""}" d="${edge.path}" />
        `;
      })
      .join("");

    const nodesMarkup = bp.nodes
      .map((node) => {
        const isSelected = node.id === selectedNodeId;
        const emeraldClass = node.accent === "emerald" ? "is-emerald" : "";
        return `
          <g
            class="wb-node ${isSelected ? "is-selected" : ""} ${emeraldClass}"
            data-node-id="${escapeHtml(node.id)}"
            role="button"
            tabindex="0"
            aria-pressed="${String(isSelected)}"
            aria-label="${escapeHtml(node.label)}: ${escapeHtml(node.specs.role)}"
          >
            <rect
              class="wb-node-rect"
              x="${node.x}"
              y="${node.y}"
              width="${node.w}"
              height="${node.h}"
              rx="10"
            />
            <text class="wb-node-tag" x="${node.x + 16}" y="${node.y + 26}">${escapeHtml(node.tag)}</text>
            <text class="wb-node-title" x="${node.x + 16}" y="${node.y + 52}">${escapeHtml(node.label)}</text>
            <text class="wb-node-sub" x="${node.x + 16}" y="${node.y + 74}">${escapeHtml(node.sub)}</text>
          </g>
        `;
      })
      .join("");

    svg.innerHTML = `
      <defs>
        <marker id="wb-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path class="wb-arrow-path" d="M 0 1.5 L 9 5 L 0 8.5 z" />
        </marker>
      </defs>
      <g class="wb-edges">${edgesMarkup}</g>
      <g class="wb-nodes">${nodesMarkup}</g>
    `;

    if (mobileStages) {
      mobileStages.innerHTML = bp.nodes
        .map((node) => {
          const isSelected = node.id === selectedNodeId;
          const emeraldClass = node.accent === "emerald" ? "is-emerald" : "";
          return `
            <button
              type="button"
              class="mobile-stage-btn ${isSelected ? "is-selected" : ""} ${emeraldClass}"
              data-node-id="${escapeHtml(node.id)}"
              aria-pressed="${String(isSelected)}"
            >
              <span class="mobile-stage-tag">${escapeHtml(node.tag)}</span>
              <span class="mobile-stage-title">${escapeHtml(node.label)}</span>
              <span class="mobile-stage-sub">${escapeHtml(node.sub)}</span>
            </button>
          `;
        })
        .join("");
    }
  }

  function selectNode(nodeId) {
    if (!nodeId || nodeId === selectedNodeId) return;
    selectedNodeId = nodeId;
    renderBlueprint();
  }

  svg.addEventListener("click", (event) => {
    const nodeGroup = event.target.closest(".wb-node");
    if (!nodeGroup) return;
    selectNode(nodeGroup.getAttribute("data-node-id"));
  });

  svg.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const nodeGroup = event.target.closest(".wb-node");
    if (!nodeGroup) return;
    event.preventDefault();
    selectNode(nodeGroup.getAttribute("data-node-id"));
  });

  if (mobileStages) {
    mobileStages.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-node-id]");
      if (!btn) return;
      selectNode(btn.getAttribute("data-node-id"));
    });
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const nextKey = tab.getAttribute("data-blueprint-tab");
      if (!nextKey || !WORKBENCH_BLUEPRINTS[nextKey]) return;

      activeBlueprintKey = nextKey;
      const defaultNode =
        WORKBENCH_BLUEPRINTS[nextKey].nodes.find((n) => n.highlight) ||
        WORKBENCH_BLUEPRINTS[nextKey].nodes[0];
      selectedNodeId = defaultNode.id;

      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });

      if (canvasPanel) {
        canvasPanel.setAttribute("aria-labelledby", tab.id);
      }

      renderBlueprint();
    });
  });

  renderBlueprint();
}

/* ==========================================================================
   Theme-Aware Per-Project Mini Architecture Topologies
   ========================================================================== */
function getCaseTint(category) {
  if (category === "AI & Agents") return "ai";
  if (category === "ML & Security") return "security";
  if (category === "IoT & Cloud") return "iot";
  return "data";
}

function renderMiniTopology(kind) {
  switch (kind) {
    case "dual-path":
      return `
        <svg class="case-mini-svg" viewBox="0 0 460 62" fill="none" aria-hidden="true">
          <rect class="ms-box" x="2" y="16" width="84" height="30" rx="6"/>
          <text class="ms-text" x="44" y="34.5" text-anchor="middle">IoT Streams</text>
          <path class="ms-line-hot" d="M86 25 C114 25, 114 14, 144 14"/>
          <path class="ms-line" d="M86 37 C114 37, 114 48, 144 48"/>
          <rect class="ms-box-hot" x="144" y="2" width="130" height="24" rx="6"/>
          <text class="ms-text-hot" x="209" y="17.5" text-anchor="middle">Hot · Kafka Alerts</text>
          <rect class="ms-box" x="144" y="36" width="130" height="24" rx="6"/>
          <text class="ms-text" x="209" y="51.5" text-anchor="middle">Warm · Spark ETL</text>
          <path class="ms-line-hot" d="M274 14 C308 14, 314 25, 344 25"/>
          <path class="ms-line" d="M274 48 C308 48, 314 37, 344 37"/>
          <rect class="ms-box-solid" x="344" y="16" width="114" height="30" rx="6"/>
          <text class="ms-text-solid" x="401" y="34.5" text-anchor="middle">S3 / Athena</text>
        </svg>
      `;
    case "agent-rag":
      return `
        <svg class="case-mini-svg" viewBox="0 0 460 62" fill="none" aria-hidden="true">
          <rect class="ms-box-solid" x="2" y="16" width="96" height="30" rx="6"/>
          <text class="ms-text-solid" x="50" y="34.5" text-anchor="middle">LLM Agent</text>
          <path class="ms-line" d="M98 25 C124 25, 126 14, 152 14"/>
          <path class="ms-line-ink" d="M98 37 C124 37, 126 48, 152 48"/>
          <rect class="ms-box" x="152" y="2" width="128" height="24" rx="6"/>
          <text class="ms-text" x="216" y="17.5" text-anchor="middle">Hybrid Vector RAG</text>
          <rect class="ms-box-accent" x="152" y="36" width="128" height="24" rx="6"/>
          <text class="ms-text" x="216" y="51.5" text-anchor="middle">88-Node DAG Graph</text>
          <path class="ms-line" d="M280 14 C308 14, 314 25, 344 25"/>
          <path class="ms-line-ink" d="M280 48 C308 48, 314 37, 344 37"/>
          <rect class="ms-box" x="344" y="16" width="114" height="30" rx="6"/>
          <text class="ms-text" x="401" y="34.5" text-anchor="middle">Cited Output</text>
        </svg>
      `;
    case "gnn-graph":
      return `
        <svg class="case-mini-svg" viewBox="0 0 460 62" fill="none" aria-hidden="true">
          <rect class="ms-box" x="2" y="16" width="90" height="30" rx="6"/>
          <text class="ms-text" x="47" y="34.5" text-anchor="middle">C/C++ AST</text>
          <line class="ms-line-ink" x1="92" y1="31" x2="136" y2="31"/>
          <line class="ms-line-ink" x1="150" y1="16" x2="210" y2="14"/>
          <line class="ms-line" x1="150" y1="16" x2="190" y2="46"/>
          <line class="ms-line-ink" x1="210" y1="14" x2="246" y2="34"/>
          <line class="ms-line-hot" x1="190" y1="46" x2="246" y2="34"/>
          <circle class="ms-dot-solid" cx="150" cy="16" r="7"/>
          <circle class="ms-box" cx="210" cy="14" r="7"/>
          <circle class="ms-dot-accent" cx="190" cy="46" r="7"/>
          <circle class="ms-dot-hot" cx="246" cy="34" r="8"/>
          <line class="ms-line-ink" x1="254" y1="34" x2="314" y2="31"/>
          <rect class="ms-box-solid" x="314" y="16" width="144" height="30" rx="6"/>
          <text class="ms-text-solid" x="386" y="34.5" text-anchor="middle">GGNN · CWE Class</text>
        </svg>
      `;
    case "diffusion":
      return `
        <svg class="case-mini-svg" viewBox="0 0 460 62" fill="none" aria-hidden="true">
          <rect class="ms-box" x="2" y="16" width="104" height="30" rx="6"/>
          <text class="ms-text" x="54" y="34.5" text-anchor="middle">Brand Brief</text>
          <line class="ms-line" x1="106" y1="31" x2="140" y2="31"/>
          <rect class="ms-box-muted" x="140" y="11" width="44" height="40" rx="6" stroke-dasharray="3 2"/>
          <rect class="ms-box-accent" x="196" y="11" width="44" height="40" rx="6"/>
          <rect class="ms-box-accent" x="252" y="11" width="44" height="40" rx="6"/>
          <text class="ms-text" x="218" y="34.5" text-anchor="middle">SDXL</text>
          <line class="ms-line-ink" x1="296" y1="31" x2="332" y2="31"/>
          <rect class="ms-box-solid" x="332" y="16" width="126" height="30" rx="6"/>
          <text class="ms-text-solid" x="395" y="34.5" text-anchor="middle">Studio Catalog</text>
        </svg>
      `;
    case "mqtt-mesh":
      return `
        <svg class="case-mini-svg" viewBox="0 0 460 62" fill="none" aria-hidden="true">
          <rect class="ms-box" x="2" y="4" width="104" height="22" rx="5"/>
          <text class="ms-text" x="54" y="18.5" text-anchor="middle">Broker SSL/TLS</text>
          <rect class="ms-box" x="2" y="36" width="104" height="22" rx="5"/>
          <text class="ms-text" x="54" y="50.5" text-anchor="middle">Broker WS/WSS</text>
          <path class="ms-line-hot" d="M106 15 L178 31 M106 47 L178 31"/>
          <rect class="ms-box-solid" x="178" y="15" width="114" height="32" rx="6"/>
          <text class="ms-text-solid" x="235" y="34.5" text-anchor="middle">Mqtt-Falcon</text>
          <line class="ms-line" x1="292" y1="31" x2="342" y2="31"/>
          <rect class="ms-box-accent" x="342" y="16" width="116" height="30" rx="6"/>
          <text class="ms-text" x="400" y="34.5" text-anchor="middle">Live Controls</text>
        </svg>
      `;
    default:
      return `
        <svg class="case-mini-svg" viewBox="0 0 460 62" fill="none" aria-hidden="true">
          <rect class="ms-box" x="2" y="16" width="106" height="30" rx="6"/>
          <text class="ms-text" x="55" y="34.5" text-anchor="middle">URL + Frames</text>
          <line class="ms-line-ink" x1="108" y1="31" x2="152" y2="31"/>
          <rect class="ms-box-accent" x="152" y="14" width="144" height="34" rx="6"/>
          <text class="ms-text" x="224" y="34.5" text-anchor="middle">Ensemble + YOLOv4</text>
          <line class="ms-line" x1="296" y1="31" x2="342" y2="31"/>
          <rect class="ms-box-solid" x="342" y="16" width="116" height="30" rx="6"/>
          <text class="ms-text-solid" x="400" y="34.5" text-anchor="middle">99.7% Score</text>
        </svg>
      `;
  }
}

/* ==========================================================================
   Selected Case Studies + Accessible Architecture Detail Modal
   ========================================================================== */
function initCaseStudiesAndModal() {
  const grid = document.getElementById("case-studies-grid");
  const filterTabs = document.querySelectorAll("#project-filters [data-filter]");
  const modal = document.getElementById("architecture-modal");
  const modalDialog = modal ? modal.querySelector(".modal-dialog") : null;
  const modalCategory = document.getElementById("modal-category");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  const modalFooter = document.getElementById("modal-footer");
  const closeBtn = document.getElementById("modal-close-btn");

  if (!grid || !modal) return;

  let activeFilter = "All";
  let lastFocusedTrigger = null;

  function renderCases() {
    const visible =
      activeFilter === "All"
        ? CASE_STUDIES
        : CASE_STUDIES.filter((item) => item.filters.includes(activeFilter));

    grid.innerHTML = visible
      .map((project) => {
        const repoLinkHtml = project.repoUrl
          ? `<a href="${escapeHtml(project.repoUrl)}" target="_blank" rel="noopener noreferrer" class="case-repo-link">
               GitHub Repo
               <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                 <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                 <polyline points="15 3 21 3 21 9"/>
                 <line x1="10" y1="14" x2="21" y2="3"/>
               </svg>
             </a>`
          : `<span class="case-private-note">Anonymized Enterprise Case</span>`;

        return `
          <article class="case-item">
            <div class="case-visual-strip" data-tint="${getCaseTint(project.category)}">
              <div class="case-visual-top">
                <span class="case-domain">${escapeHtml(project.category)}</span>
                <span class="case-metric">${escapeHtml(project.metric)}</span>
              </div>
              ${renderMiniTopology(project.diagramKind)}
            </div>

            <div class="case-body">
              <h3>${escapeHtml(project.title)}</h3>
              <div class="case-pair">
                <span class="case-pair-label">Business Challenge</span>
                <p>${escapeHtml(project.challenge)}</p>
              </div>
              <div class="case-pair">
                <span class="case-pair-label">Architecture &amp; Outcome</span>
                <p>${escapeHtml(project.outcome)}</p>
              </div>
              <div class="case-stack-line">${project.techStack.map(escapeHtml).join(" · ")}</div>
              <div class="case-footer-actions">
                <button type="button" class="btn btn-secondary" data-open-architecture="${escapeHtml(project.id)}">
                  View Architecture
                </button>
                ${repoLinkHtml}
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function openModal(projectId, triggerEl) {
    const project = CASE_STUDIES.find((p) => p.id === projectId);
    if (!project) return;

    lastFocusedTrigger = triggerEl || null;
    modalCategory.textContent = `${project.category} · ${project.metric}`;
    modalTitle.textContent = project.title;

    const flowHtml = project.architecture.flowSteps
      .map(
        (step) => `
          <li>
            <span class="modal-flow-stage">${escapeHtml(step.stage)}</span>
            <span>${escapeHtml(step.detail)}</span>
          </li>
        `
      )
      .join("");

    const decisionsHtml = project.architecture.decisions
      .map((item) => `<li>${escapeHtml(item)}</li>`)
      .join("");

    const deliverablesHtml = project.architecture.deliverables
      .map((item) => `<li>${escapeHtml(item)}</li>`)
      .join("");

    modalBody.innerHTML = `
      <div class="modal-section">
        <h3>Problem Statement</h3>
        <p>${escapeHtml(project.architecture.problemStatement)}</p>
      </div>
      <div class="modal-section">
        <h3>Architecture Flow</h3>
        <ol class="modal-flow-list">${flowHtml}</ol>
      </div>
      <div class="modal-section">
        <h3>Key Technical Decisions</h3>
        <ul class="modal-bullets">${decisionsHtml}</ul>
      </div>
      <div class="modal-section">
        <h3>Deliverables</h3>
        <ul class="modal-bullets">${deliverablesHtml}</ul>
      </div>
    `;

    const repoAction = project.repoUrl
      ? `<a href="${escapeHtml(project.repoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">View GitHub Repository</a>`
      : `<span class="case-private-note">Private enterprise architecture (anonymized)</span>`;

    modalFooter.innerHTML = `
      ${repoAction}
      <a href="#contact" class="btn btn-primary" data-modal-consult>Discuss a Similar System</a>
    `;

    const consultLink = modalFooter.querySelector("[data-modal-consult]");
    if (consultLink) {
      consultLink.addEventListener("click", () => closeModal());
    }

    modal.hidden = false;
    document.body.classList.add("modal-open");
    if (modalDialog) {
      modalDialog.focus();
    }
  }

  function closeModal() {
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
    }
  }

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeFilter = tab.getAttribute("data-filter") || "All";
      filterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      renderCases();
    });
  });

  grid.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-open-architecture]");
    if (!btn) return;
    openModal(btn.getAttribute("data-open-architecture"), btn);
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", closeModal);
  }

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) {
      closeModal();
    }
  });

  renderCases();
}

function initEngagementSelection() {
  const selectEl = document.getElementById("engagement-type");
  if (!selectEl) return;

  document.querySelectorAll("[data-engagement]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.getAttribute("data-engagement");
      if (value) {
        selectEl.value = value;
      }
    });
  });
}

function initContactForm() {
  const form = document.getElementById("contact-form");
  const toast = document.getElementById("form-toast");
  const submitBtn = document.getElementById("contact-submit-btn");
  if (!form || !toast) return;

  function showToast(message, isError = false) {
    toast.textContent = message;
    toast.classList.toggle("is-error", isError);
    toast.hidden = false;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = form.elements.namedItem("name")?.value.trim() || "";
    const email = form.elements.namedItem("email")?.value.trim() || "";
    const company = form.elements.namedItem("company")?.value.trim() || "Not specified";
    const engagement = form.elements.namedItem("engagement")?.value || "End-to-End Project Delivery";
    const brief = form.elements.namedItem("brief")?.value.trim() || "";
    const honey = form.elements.namedItem("_honey")?.value.trim() || "";

    if (honey) {
      form.reset();
      showToast("Inquiry received. You will get a direct response within 1 business day.");
      return;
    }

    if (!name || !email || !brief) {
      showToast("Please complete your name, work email, and a brief project summary.", true);
      return;
    }

    if (SITE_CONFIG.formEndpoint) {
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending Inquiry...";
      }
      try {
        const response = await fetch(SITE_CONFIG.formEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            name,
            email,
            company,
            engagement,
            message: brief,
            _subject: `[${engagement}] Project Inquiry from ${name} (${company})`,
            _template: "table",
            _captcha: "false"
          })
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || data.success === "false" || data.success === false) {
          throw new Error(data.message || "Submission failed");
        }
        form.reset();
        showToast("Inquiry sent! You will get a direct response within 1 business day.");
      } catch (_err) {
        showToast(`Could not submit right now. Please email ${SITE_CONFIG.contactEmail} directly.`, true);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Send Project Inquiry";
        }
      }
      return;
    }

    const subject = encodeURIComponent(`[${engagement}] Project Inquiry from ${name} (${company})`);
    const body = encodeURIComponent(
      `Name: ${name}\nWork Email: ${email}\nCompany: ${company}\nEngagement Type: ${engagement}\n\nProject Brief:\n${brief}`
    );

    window.location.href = `mailto:${SITE_CONFIG.contactEmail}?subject=${subject}&body=${body}`;
    showToast(`Opening your email client with a pre-filled inquiry to ${SITE_CONFIG.contactEmail}.`);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  bindSiteConfig();
  initThemeSwitcher();
  initHeaderScroll();
  initMobileMenu();
  initInteractiveBackground();
  initWorkbench();
  initCaseStudiesAndModal();
  initEngagementSelection();
  initContactForm();
});
