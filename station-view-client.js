(() => {
  const stationPath = window.location.pathname.replace(/\.html$/i, "").replace(/\/$/, "");

  // 駅ページ専用アクセス解析スクリプトを読み込む
  if (/^\/stations\/[a-z0-9-]+$/i.test(stationPath)) {
    const analyticsScript = document.createElement("script");
    analyticsScript.src = "../station-analytics-client.js";
    analyticsScript.defer = true;
    document.head.appendChild(analyticsScript);
  }
  const majorStationSlugs = new Set([
    "tokyo",
    "shinjuku",
    "omiya",
    "yokohama",
    "nagoya",
    "kashiwa",
    "ikebukuro",
    "akabane",
    "ueno",
    "shinagawa",
    "shibuya",
    "shimbashi",
    "osaki",
    "ebisu",
    "kanda",
    "urawa",
    "musashikosugi",
    "totsuka",
    "ofuna",
    "kasukabe",
    "iwatsuki",
    "sayamashi",
    "machida",
    "musashikoyama",
    "higashimatsudo"
  ]);

  const stationSlug = stationPath.split("/").pop()?.replace(/\.html$/i, "") || "";
  // New stations can opt into the shared layout without changing this list.
  const isMajorStationPage = () =>
    majorStationSlugs.has(stationSlug) ||
    document.body?.dataset.stationLayout === "modern";

  const simplifyMajorCandidateCount = () => {
    if (!isMajorStationPage()) return;

    const countBox = document.querySelector(".overview-count");
    const count = countBox?.querySelector("strong");
    const cards = Array.from(document.querySelectorAll(".container > .card"));

    if (!countBox || !count || cards.length === 0) return;

    countBox.querySelector("span")?.remove();
    countBox.querySelector("p")?.remove();
    count.textContent = `${cards.length}ヶ所`;

    countBox.style.display = "flex";
    countBox.style.alignItems = "center";
    countBox.style.justifyContent = "center";
    countBox.style.minHeight = "0";
    countBox.style.padding = "8px 14px";

    count.style.margin = "0";
    count.style.fontSize = "0.9rem";
    count.style.lineHeight = "1.2";
    count.style.letterSpacing = "0.02em";
  };

  const compactMajorSiteHeader = () => {
    if (!isMajorStationPage()) return;

    const siteHeader = document.querySelector(".site-header");
    const headerInner = document.querySelector(".header-inner");
    const brand = document.querySelector(".brand");
    const brandIcon = document.querySelector(".brand-icon");
    const brandSmall = document.querySelector(".brand-copy small");
    const brandTitle = document.querySelector(".brand-copy strong");
    const nav = document.querySelector(".nav");

    if (!siteHeader || !headerInner) return;

    nav?.remove();

    siteHeader.style.borderBottomWidth = "3px";
    headerInner.style.minHeight = "58px";
    headerInner.style.gap = "0";
    headerInner.style.justifyContent = "flex-start";

    if (brand) brand.style.gap = "9px";

    if (brandIcon) {
      brandIcon.style.width = "38px";
      brandIcon.style.height = "38px";
      brandIcon.style.flexBasis = "38px";
    }

    if (brandSmall) {
      brandSmall.style.fontSize = "0.48rem";
      brandSmall.style.letterSpacing = "0.12em";
    }

    if (brandTitle) {
      brandTitle.style.fontSize = "0.82rem";
      brandTitle.style.letterSpacing = "0.04em";
    }
  };

  const simplifyMajorStationTitle = () => {
    if (!isMajorStationPage()) return;

    const title = document.querySelector(".section-head.station-title");
    const plaque = title?.querySelector(".station-plaque");
    const label = plaque?.querySelector(":scope > span");
    const stationName = plaque?.querySelector("h2");
    const code = plaque?.querySelector("b");

    if (!title || !plaque || !stationName) return;

    document.querySelector(".breadcrumb")?.remove();
    const shortcuts = document.querySelector(".station-shortcuts");
    const heading = title.querySelector(".station-title-copy h1");
    if (shortcuts && heading) shortcuts.prepend(heading);
    title.querySelector(".station-title-copy")?.remove();
    title.querySelector(".back-to-search")?.remove();

    title.style.display = "block";
    title.style.minHeight = "0";
    title.style.marginTop = "0";
    title.style.marginBottom = "0";
    title.style.borderTopWidth = "0";
    // Exclude the vertical scrollbar from the full-width station banner.
    title.style.maxWidth = "none";
    const fitBanner = () => {
      const width = document.documentElement.clientWidth;
      title.style.width = width + "px";
      title.style.marginInline = "calc(50% - " + width / 2 + "px)";
    };
    fitBanner();
    window.addEventListener("resize", fitBanner);

    plaque.style.display = "grid";
    plaque.style.gridTemplateColumns = "auto 1fr auto";
    plaque.style.alignItems = "center";
    plaque.style.gap = "14px";
    plaque.style.minHeight = "64px";
    plaque.style.padding = "10px 16px";
    plaque.style.background = "#617b5e";

    if (label) {
      label.style.fontSize = "0.52rem";
      label.style.letterSpacing = "0.14em";
      label.style.whiteSpace = "nowrap";
    }

    stationName.style.margin = "0";
    stationName.style.fontSize = "1.35rem";
    stationName.style.lineHeight = "1.2";
    stationName.style.writingMode = "horizontal-tb";
    stationName.style.letterSpacing = "0.08em";
    stationName.style.textAlign = "center";

    if (code) {
      code.style.fontSize = "0.78rem";
      code.style.letterSpacing = "0.12em";
      code.style.whiteSpace = "nowrap";
    }

    let reSearch = title.nextElementSibling;
    if (!reSearch || !reSearch.classList.contains("station-research")) {
      reSearch = document.createElement("a");
      reSearch.className = "station-research";
      reSearch.href = "../index.html";
      reSearch.innerHTML = '<span>再検索</span><b aria-hidden="true">→</b>';
      title.insertAdjacentElement("afterend", reSearch);
    }

    reSearch.style.display = "flex";
    reSearch.style.alignItems = "center";
    reSearch.style.justifyContent = "space-between";
    reSearch.style.minHeight = "44px";
    reSearch.style.margin = "0 0 14px";
    reSearch.style.border = "1px solid #858b81";
    reSearch.style.borderTop = "0";
    reSearch.style.background = "rgba(255, 253, 247, 0.84)";
    reSearch.style.color = "#173c31";
    reSearch.style.padding = "0 16px";
    reSearch.style.fontSize = "0.78rem";
    reSearch.style.fontWeight = "900";
  };

  const removeMajorSectionNumbers = () => {
    if (!isMajorStationPage()) return;

    document
      .querySelectorAll(".list-number, .section-number")
      .forEach((number) => number.remove());

    document.querySelectorAll(".list-heading").forEach((heading) => {
      heading.style.gap = "0";
    });
  };

  const setupMajorTicketGateButtons = () => {
    if (!isMajorStationPage()) return;

    const toolbar = document.querySelector("#toilet-list.list-toolbar");
    const heading = toolbar?.querySelector(".list-heading h2");
    const sortControls = toolbar?.querySelector(".sort-controls");
    const cards = Array.from(
      document.querySelectorAll(".container > .card[data-ticket-gate]")
    );

    if (!toolbar || !heading || !sortControls || cards.length === 0) return;

    toolbar.style.position = "relative";
    toolbar.style.top = "auto";
    toolbar.style.zIndex = "30";
    toolbar.style.overflow = "visible";

    sortControls.style.position = "relative";
    sortControls.style.zIndex = "31";
    sortControls.style.overflow = "visible";

    const sortWrap = sortControls.querySelector(".sort-menu-wrap");
    const sortMenu = sortControls.querySelector(".sort-menu-dropdown");
    if (sortWrap) {
      sortWrap.style.zIndex = "32";
      sortWrap.style.overflow = "visible";
    }
    if (sortMenu) sortMenu.style.zIndex = "40";

    heading.textContent = "一覧";

    document
      .querySelector("#ticket-gate-filter-button")
      ?.closest(".ticket-gate-filter-wrap")
      ?.remove();
    document.querySelector("#ticket-gate-filter-button")?.remove();
    document.querySelector("#ticket-gate-filter-menu")?.remove();

    const availableGates = ["inside", "outside"].filter((gate) =>
      cards.some((card) => card.dataset.ticketGate === gate)
    );

    const terminal = document.getElementById("terminal-gates");
    if (terminal) {
      heading.setAttribute("aria-live", "polite");
      const route = document.querySelector(".route-picker");
      route.addEventListener("toggle", () => {
        const current = route.querySelector(".srn-station.is-current");
        const track = route.querySelector(".srn-scroll");
        if (route.open && current && track) {
          track.scrollLeft = current.offsetLeft + (current.offsetWidth - track.clientWidth) / 2;
        }
      });
    }

    let controls = toolbar.querySelector(".station-gate-buttons");
    if (!controls) {
      controls = document.createElement("div");
      controls.className = "station-gate-buttons";
      controls.setAttribute("aria-label", "改札内外フィルター");

      const gateLabels = {
        all: "すべて",
        inside: "改札内",
        outside: "改札外"
      };

      (terminal ? ["all", ...availableGates] : availableGates).forEach((gate) => {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.gate = gate;
        button.textContent = gateLabels[gate];
        button.setAttribute("aria-pressed", "true");
        controls.appendChild(button);
      });

      (terminal || sortControls).prepend(controls);
    }

    const buttons = Array.from(controls.querySelectorAll("button[data-gate]"));
    let selected = new Set(availableGates);

    const sync = () => {
      buttons.forEach((button) => {
        const active = terminal && selected.size === availableGates.length
          ? button.dataset.gate === "all"
          : selected.has(button.dataset.gate);
        button.setAttribute("aria-pressed", active ? "true" : "false");
        button.style.background = active ? "#173c31" : "transparent";
        button.style.color = active ? "#ffffff" : "#173c31";
        button.style.border = "1px solid #173c31";
        button.style.minHeight = "38px";
        button.style.padding = "0 12px";
        button.style.fontSize = "0.72rem";
        button.style.fontWeight = "900";
        button.style.cursor = "pointer";
      });

      cards.forEach((card) => {
        card.hidden = !selected.has(card.dataset.ticketGate);
      });
      if (terminal) {
        heading.textContent = "案内 " + cards.filter(card => !card.hidden).length + "件";
        document.querySelectorAll("[data-area]").forEach(group => {
          group.hidden = !selected.has(group.dataset.area);
        });
      }
    };

    controls.style.display = "inline-flex";
    controls.style.gap = "6px";
    controls.style.flexShrink = "0";

    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        const value = button.dataset.gate;
        const isOnlySelected = selected.size === 1 && selected.has(value);

        if (terminal) {
          selected = new Set(value === "all" ? availableGates : [value]);
        } else if (selected.size === availableGates.length && availableGates.length > 1) {
          selected = new Set([value]);
        } else if (isOnlySelected) {
          selected = new Set(availableGates);
        } else {
          selected = new Set([value]);
        }

        sync();
      });
    });

    if (terminal || document.querySelector('.station-next a[href^="#"], .station-shortcuts')) {
      // A direct link or browser history may point to a filtered-out card.
      const reveal = hash => {
        const target = cards.find(card => "#" + card.id === hash);
        if (!target?.hidden) return;
        selected = new Set([target.dataset.ticketGate]);
        sync();
        target.scrollIntoView();
      };
      document.querySelectorAll(".gate-hint, .station-next, .station-shortcuts").forEach(nav => nav.addEventListener("click", event => {
        reveal(event.target.closest("a")?.hash);
      }));
      window.addEventListener("hashchange", () => reveal(location.hash));
    }
    sync();
  };

  const emphasizeMajorBestPick = () => {
    if (!isMajorStationPage()) return;

    const bestPick = document.querySelector(".best-pick");
    const inner = bestPick?.querySelector(".best-pick-inner");
    const labelRow = bestPick?.querySelector(".best-pick-label");
    const label = labelRow?.querySelector("span");
    const badge = labelRow?.querySelector("em");
    const mainTitle = bestPick?.querySelector(".best-pick-main strong");
    const action = bestPick?.querySelector(".best-pick-action");

    if (!bestPick || !inner || !labelRow || !label) return;

    bestPick.style.border = "2px solid #bd86eb";
    bestPick.style.boxShadow = "0 8px 22px rgba(189, 134, 235, 0.2)";
    bestPick.style.background = "#fffdf7";

    inner.style.borderLeftWidth = "9px";
    inner.style.borderLeftColor = "#bd86eb";
    inner.style.background =
      "linear-gradient(90deg, rgba(189, 134, 235, 0.16), rgba(255, 253, 247, 0.98) 48%)";

    labelRow.style.background = "#bd86eb";
    labelRow.style.borderBottom = "0";
    labelRow.style.padding = "12px 14px";

    label.textContent = "まず確認したい候補";
    label.style.color = "#ffffff";
    label.style.fontSize = "0.86rem";
    label.style.fontWeight = "900";
    label.style.letterSpacing = "0.04em";

    if (badge) {
      badge.textContent = "おすすめ";
      badge.style.border = "1px solid rgba(255,255,255,0.82)";
      badge.style.background = "rgba(255,255,255,0.16)";
      badge.style.color = "#ffffff";
      badge.style.fontSize = "0.62rem";
      badge.style.fontWeight = "900";
      badge.style.padding = "4px 8px";
    }

    if (mainTitle) {
      mainTitle.style.fontSize = "1.35rem";
      mainTitle.style.lineHeight = "1.45";
      mainTitle.style.fontWeight = "900";
    }

    action?.remove();
  };

  const compactMajorRatings = () => {
    if (!isMajorStationPage()) return;

    const ratingLabels = new Map([
      ["おすすめ度", "おすすめ度"],
      ["トイレのきれい度", "きれい度"],
      ["大期待値", "大期待値"],
      ["小期待値", "小期待値"],
      ["トイレの新しさ", "新しさ"]
    ]);

    document.querySelectorAll(".card .kv").forEach((kv) => {
      kv.style.display = "block";

      Array.from(kv.children).forEach((row) => {
        const dt = row.querySelector("dt");
        const dd = row.querySelector("dd");
        if (!dt || !dd) return;

        const rawLabel = dt.textContent.replace(/\s+/g, "");
        const shortLabel = ratingLabels.get(rawLabel);
        if (!shortLabel) return;

        dt.textContent = shortLabel;
        row.style.display = "grid";
        row.style.gridTemplateColumns = "5.8em minmax(0, 1fr)";
        row.style.alignItems = "center";
        row.style.columnGap = "10px";
        row.style.minHeight = "0";
        row.style.margin = "0";
        row.style.padding = "4px 0 4px 14px";
        row.style.border = "0";
        row.style.background = "transparent";

        dt.style.margin = "0";
        dt.style.padding = "0";
        dt.style.fontSize = "0.74rem";
        dt.style.lineHeight = "1.35";
        dt.style.fontWeight = "800";
        dt.style.whiteSpace = "nowrap";
        dt.style.textAlign = "left";

        dd.style.margin = "0";
        dd.style.padding = "0";
        dd.style.fontSize = "0.82rem";
        dd.style.lineHeight = "1.35";
        dd.style.whiteSpace = "nowrap";
        dd.style.letterSpacing = "0.02em";
      });
    });
  };

  const cleanMajorPublicCopy = () => {
    if (!isMajorStationPage()) return;

    const footerDetail = document.querySelector("footer span");
    if (
      footerDetail &&
      (footerDetail.textContent.includes("駅案内") ||
        footerDetail.textContent.includes("日本庭園"))
    ) {
      footerDetail.remove();
    }
  };

  const simplifyMajorReport = () => {
    if (!isMajorStationPage()) return;

    const report = document.querySelector("#station-report.station-report");
    if (!report) return;

    report.querySelector(".seal")?.remove();

    const copy = report.querySelector(":scope > div");
    copy?.querySelector(":scope > span")?.remove();

    const eyebrow = copy?.querySelector(":scope > p");
    const heading = copy?.querySelector("h2");
    const link = report.querySelector(".report-link");

    report.style.display = "grid";
    report.style.gridTemplateColumns = "1fr";
    report.style.gap = "14px";
    report.style.alignItems = "stretch";
    report.style.padding = "20px 18px 18px";

    if (copy) {
      copy.style.width = "100%";
      copy.style.minWidth = "0";
    }

    if (eyebrow) {
      eyebrow.style.margin = "0 0 5px";
      eyebrow.style.fontSize = "0.58rem";
      eyebrow.style.letterSpacing = "0.14em";
    }

    if (heading) {
      heading.style.margin = "0";
      heading.style.fontSize = "1.18rem";
      heading.style.lineHeight = "1.35";
      heading.style.writingMode = "horizontal-tb";
      heading.style.whiteSpace = "normal";
      heading.style.letterSpacing = "0.02em";
    }

    if (link) {
      link.style.width = "100%";
      link.style.minHeight = "46px";
      link.style.display = "flex";
      link.style.alignItems = "center";
      link.style.justifyContent = "center";
      link.style.margin = "0";
      link.style.padding = "10px 14px";
      link.style.fontSize = "0.82rem";
    }
  };

  simplifyMajorCandidateCount();
  compactMajorSiteHeader();
  simplifyMajorStationTitle();
  removeMajorSectionNumbers();
  setupMajorTicketGateButtons();
  emphasizeMajorBestPick();
  compactMajorRatings();
  cleanMajorPublicCopy();
  simplifyMajorReport();

  const stationName =
    document.querySelector(".station-title h2")?.textContent.trim();

  if (!stationName) return;

  const sessionKey = `station-viewed:${stationPath}`;
  if (sessionStorage.getItem(sessionKey)) return;

  fetch("/api/station-view", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      stationPath,
      stationName
    }),
    keepalive: true
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`閲覧数APIエラー: ${response.status}`);
      }
      sessionStorage.setItem(sessionKey, "1");
    })
    .catch((error) => {
      console.warn("閲覧数の記録に失敗しました。", error);
    });
})();
