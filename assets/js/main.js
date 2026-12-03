(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const copyright = $("[data-year]");
  if (copyright) copyright.textContent = new Date().getFullYear();

  const menuToggle = $("[data-menu-toggle]");
  const mobileNav = $("[data-mobile-nav]");
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mobileNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
    $$("a", mobileNav).forEach((link) => {
      link.addEventListener("click", () => {
        mobileNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  const tabLists = $$("[data-tabs]");
  tabLists.forEach((list) => {
    const panels = $$("[data-panel]");
    list.addEventListener("click", (event) => {
      const button = event.target.closest("[data-tab]");
      if (!button) return;
      const group = button.dataset.tabGroup;
      $$("[data-tab]", list).forEach((tab) => {
        tab.setAttribute("aria-selected", String(tab === button));
      });
      panels.forEach((panel) => {
        panel.setAttribute("data-active", String(panel.dataset.panel === group));
      });
    });
  });

  const selectForm = $("[data-selector-form]");
  if (selectForm) {
    const densityInput = $("[data-field='density']", selectForm);
    const volumeInput = $("[data-field='volume']", selectForm);
    const stackInput = $("[data-field='stack']", selectForm);
    const exportInput = $("[data-field='export']", selectForm);
    const modelEl = $("[data-result-model]", selectForm);
    const modelNoteEl = $("[data-result-note]", selectForm);
    const weightEl = $("[data-result-weight]", selectForm);
    const loadEl = $("[data-result-load]", selectForm);
    const stackEl = $("[data-result-stack]", selectForm);
    const stackOutput = $("[data-stack-output]", selectForm);

    const specs = {
      "IBC-6S": { note: "6 层标载型（保留规格），适合轻质液体（≤1.05 g/cm³），额定载重与抗压参数 On request。", bct: "On request" },
      "IBC-6P": { note: "6 层旗舰型（保留规格），适合果汁浓缩液等轻质液体（≤1.1 g/cm³），额定载重与抗压参数 On request。", bct: "On request" },
      "IBC-7S": { note: "7 层中重载型（对应主推液体 7P 平台，≤1.2 g/cm³），额定载重与抗压参数 On request。", bct: "On request" },
      "IBC-8P（原 8MAX）": { note: "8 层主力特重型（原 IBC-8MAX 升级编号），适合糖浆等高比重液体（≤1.4 g/cm³），额定载重与抗压参数 On request。", bct: "On request" },
    };

    const update = () => {
      const density = Number(densityInput.value) || 1;
      const volume = Number(volumeInput.value) || 1000;
      const stack = Number(stackInput.value) || 1;
      let model = "IBC-8P（原 8MAX）";
      if (density <= 1.05) model = "IBC-6S";
      else if (density <= 1.1) model = "IBC-6P";
      else if (density <= 1.2) model = "IBC-7S";
      const spec = specs[model];
      const gross = Math.round(volume * density + 60);
      const notes = [spec.note];
      if (volume <= 750) notes.push("750L 固体/粉料散货亦可参考固体 5P/6P 或 MF-750-5S-S220 规格书。");
      if (stack >= 3) notes.push("高堆码工况建议评估摩垒 9P / 10P，具体堆码层数按工况核算（On request）。");
      if (exportInput && exportInput.checked) notes.push("20FT 柜整柜可装 20 箱。");
      modelEl.textContent = model;
      modelNoteEl.textContent = notes.join(" ");
      weightEl.textContent = `${gross.toLocaleString()} kg`;
      loadEl.textContent = spec.bct;
      stackEl.textContent = "On request";
      if (stackOutput) stackOutput.textContent = `${stack} 层`;
    };

    [densityInput, volumeInput, stackInput, exportInput].forEach((input) => {
      if (input) input.addEventListener("input", update);
    });
    update();
  }

  const resourcePage = $("[data-resource-page]");
  if (resourcePage && window.RESOURCES) {
    const isEn = (document.documentElement.lang || "").toLowerCase().startsWith("en");
    const list = $("[data-resource-list]", resourcePage);
    const countEl = $("[data-resource-count]", resourcePage);
    const searchInput = $("[data-resource-search]", resourcePage);
    const filterWrap = $("[data-resource-filters]", resourcePage);
    const base = resourcePage.dataset.resourceBase || (window.location.pathname.includes("/en/") ? ".." : ".");
    let activeCategory = "全部";

    const categoryLabelsEn = {
      "全部": "All",
      "产品手册": "Catalogs",
      "产品规格书": "Spec Sheets",
      "测试报告": "Test Reports",
      "产品白皮书": "Whitepaper",
      "视频资料": "Videos",
      "知识产权": "Patents",
    };

    const typeInfo = (resource) => {
      const ext = resource.path.split(".").pop().toLowerCase();
      if (["mp4", "webm", "mov", "avi"].includes(ext)) return { label: isEn ? "Video" : "视频", cls: "video" };
      if (ext === "pdf") return { label: "PDF", cls: "pdf" };
      if (["png", "jpg", "jpeg", "gif", "webp"].includes(ext)) return { label: isEn ? "Image" : "图片", cls: "image" };
      if (["doc", "docx", "xls", "xlsx", "ppt", "pptx"].includes(ext)) return { label: isEn ? "Doc" : "文档", cls: "file" };
      if (["sldprt", "sldasm", "stp", "step", "dwg", "dxf"].includes(ext)) return { label: "CAD", cls: "file" };
      if (["html", "htm"].includes(ext)) return { label: isEn ? "Web" : "网页", cls: "file" };
      return { label: isEn ? "File" : "文件", cls: "file" };
    };

    const humanSize = (kb) => {
      if (!kb) return "";
      if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
      return `${Math.round(kb)} KB`;
    };

    const resourceHref = (path) => {
      const encoded = path.split("/").map((part) => encodeURIComponent(part)).join("/");
      return base === "." ? encoded : `${base.replace(/\/+$/, "")}/${encoded}`;
    };

    const categories = [...new Set(window.RESOURCES.map((item) => item.category))].sort();
    const categoryParam = new URLSearchParams(window.location.search).get("category");
    if (categoryParam && categories.includes(categoryParam)) {
      activeCategory = categoryParam;
    }
    const chips = [
      { label: isEn ? "All" : "全部", value: "全部" },
      ...categories.map((category) => ({
        label: isEn ? (categoryLabelsEn[category] || category) : category,
        value: category,
      })),
    ];

    if (filterWrap) {
      chips.forEach((chip) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "filter-chip";
        button.textContent = chip.label;
        button.dataset.category = chip.value;
        button.setAttribute("aria-pressed", String(chip.value === activeCategory));
        button.addEventListener("click", () => {
          activeCategory = chip.value;
          $$(".filter-chip", filterWrap).forEach((el) => {
            el.setAttribute("aria-pressed", String(el.dataset.category === activeCategory));
          });
          render();
        });
        filterWrap.appendChild(button);
      });
    }

    const render = () => {
      const query = searchInput ? (searchInput.value || "").trim().toLowerCase() : "";
      const rows = window.RESOURCES.filter((resource) => {
        const categoryMatch = activeCategory === "全部" || resource.category === activeCategory;
        const haystack = `${resource.name} ${resource.note || ""} ${resource.source || ""} ${resource.path}`.toLowerCase();
        return categoryMatch && (!query || haystack.includes(query));
      });
      if (countEl) {
        countEl.textContent = isEn ? `${rows.length} resources available` : `共 ${rows.length} 项资料`;
      }
      if (!list) return;
      list.innerHTML = "";

      if (!rows.length) {
        const empty = document.createElement("div");
        empty.className = "resource-empty";
        empty.textContent = isEn
          ? "No matching resources found. Try another keyword or category."
          : "没有匹配的资料，请调整关键词或分类。";
        list.appendChild(empty);
        return;
      }

      rows.forEach((resource) => {
        const t = typeInfo(resource);
        const catDisplay = isEn
          ? (categoryLabelsEn[resource.category] || resource.category || "Other")
          : (resource.category || "其他");
        const row = document.createElement("div");
        row.className = "resource-row";
        row.innerHTML = `
          <div>
            <a href="${resourceHref(resource.path)}" target="_blank" rel="noopener">${resource.name}</a>
            <div class="resource-meta">${resource.note || ""}${resource.source ? ` · ${resource.source}` : ""}</div>
          </div>
          <div class="resource-meta">${catDisplay}</div>
          <div><span class="resource-type resource-type--${t.cls}">${t.label}</span></div>
          <div class="resource-row-actions">
            <span class="resource-meta">${humanSize(resource.size)}</span>
            <a href="${resourceHref(resource.path)}" target="_blank" rel="noopener">${isEn ? "Open" : "打开"}</a>
          </div>
        `;
        list.appendChild(row);
      });
    };

    if (searchInput) searchInput.addEventListener("input", render);
    render();
  }

  const contactForm = $("[data-contact-form]");
  const contactStatus = $("[data-contact-status]");
  if (contactForm && contactStatus) {
    const isEn = (document.documentElement.lang || "").toLowerCase().startsWith("en");
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const companyInput = $("#contact-company, #en-name", contactForm);
      const emailInput = $("#contact-email, #en-email", contactForm);
      const productInput = $("#contact-product, #en-product", contactForm);
      const messageInput = $("#contact-message, #en-message", contactForm);
      const company = (companyInput ? companyInput.value.trim() : "") || (isEn ? "Not provided" : "未填写");
      const email = emailInput ? emailInput.value.trim() : "";
      const product = (productInput ? productInput.value.trim() : "") || (isEn ? "General Inquiry" : "全部产品");
      const message = (messageInput ? messageInput.value.trim() : "") || (isEn ? "Not provided" : "未填写");

      if (!email && (!messageInput || !messageInput.value.trim())) {
        contactStatus.textContent = isEn
          ? "Please enter your work email or inquiry details before submitting."
          : "请至少填写联系邮箱或需求描述后再提交。";
        return;
      }

      const subject = encodeURIComponent(
        isEn ? `Mofort Paper IBC Inquiry - ${company}` : `Mofort 摩垒产品咨询 - ${company}`
      );
      const body = encodeURIComponent(
        isEn
          ? `Name / Company: ${company}\nWork Email: ${email || "Not provided"}\nProduct Interest: ${product}\nMessage:\n${message}`
          : `公司/姓名：${company}\n联系邮箱：${email || "未填写"}\n关注产品：${product}\n需求：${message}`
      );
      contactStatus.textContent = isEn
        ? "Opening your email client. Please send the pre-filled message to tengchengibc@gmail.com."
        : "已打开邮件客户端，请发送以完成提交（收件邮箱：tengchengibc@gmail.com）。";
      window.location.href = `mailto:tengchengibc@gmail.com?subject=${subject}&body=${body}`;
    });
  }
})();
