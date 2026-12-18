const WHATSAPP_NUMBER = "917676808068";

const SIZE_OPTIONS = {
  local: [
    { id: "1bhk", label: "1 BHK", min: 4200, max: 6200 },
    { id: "2bhk", label: "2 BHK", min: 6800, max: 9800 },
    { id: "3bhk", label: "3 BHK", min: 10500, max: 14800 },
    { id: "villa", label: "4+ BHK / Villa", min: 16000, max: 23500 }
  ],
  intercity: [
    { id: "1bhk", label: "1 BHK", min: 12500, max: 17500 },
    { id: "2bhk", label: "2 BHK", min: 18500, max: 26000 },
    { id: "3bhk", label: "3 BHK", min: 27000, max: 38000 },
    { id: "villa", label: "4+ BHK / Villa", min: 39000, max: 54000 }
  ],
  office: [
    { id: "small", label: "Up to 15 Seats", min: 9500, max: 14500 },
    { id: "medium", label: "15–40 Seats", min: 18000, max: 27000 },
    { id: "large", label: "40+ Seats / IT", min: 32000, max: 48000 }
  ],
  vehicle: [
    { id: "bike", label: "Two-Wheeler", min: 4500, max: 6800 },
    { id: "hatch", label: "Hatchback / Sedan", min: 9500, max: 13800 },
    { id: "suv", label: "SUV / MUV", min: 12000, max: 16800 }
  ]
};

const DROP_OPTIONS = {
  local: [
    "Koramangala / HSR Layout",
    "Indiranagar / Domlur",
    "Whitefield / Marathahalli",
    "Jayanagar / JP Nagar",
    "Electronic City",
    "Yelahanka / Hebbal",
    "Rajajinagar / Malleshwaram",
    "Other Bengaluru Area"
  ],
  intercity: [
    "Delhi NCR / Gurugram / Noida",
    "Mumbai / Navi Mumbai / Thane",
    "Hyderabad",
    "Pune",
    "Chennai",
    "Mysuru / Mangaluru",
    "Kolkata",
    "Other Indian City"
  ],
  office: [
    "MG Road / Central Bengaluru",
    "Outer Ring Road (ORR)",
    "Whitefield ITPL",
    "Electronic City",
    "Manyata Tech Park",
    "Other Commercial Hub"
  ],
  vehicle: [
    "Delhi NCR",
    "Mumbai / Pune",
    "Hyderabad",
    "Chennai",
    "Kolkata",
    "Other Pan-India Destination"
  ]
};

const ADDON_COSTS = {
  crate: 1400,
  insurance: 1200,
  appliance: 900
};

const state = {
  moveType: "local",
  sizeIndex: 1,
  pickup: "Koramangala",
  drop: DROP_OPTIONS.local[0],
  addons: new Set(["crate"]),
  name: "",
  phone: ""
};

const formatINR = (num) => "₹" + num.toLocaleString("en-IN");

function renderSizePills() {
  const container = document.getElementById("sizePills");
  const options = SIZE_OPTIONS[state.moveType];
  if (state.sizeIndex >= options.length) state.sizeIndex = 0;

  container.innerHTML = options
    .map(
      (opt, idx) =>
        `<button type="button" class="pill-btn ${idx === state.sizeIndex ? "active" : ""}" data-size-idx="${idx}">${opt.label}</button>`
    )
    .join("");
}

function renderDropOptions() {
  const select = document.getElementById("dropLocation");
  const list = DROP_OPTIONS[state.moveType];
  select.innerHTML = list.map((city) => `<option value="${city}">${city}</option>`).join("");
  state.drop = list[0];
}

function calculateEstimate() {
  const sizeObj = SIZE_OPTIONS[state.moveType][state.sizeIndex];
  let min = sizeObj.min;
  let max = sizeObj.max;

  // Slightly higher band for distant intercity routes
  if (state.moveType === "intercity" && /Delhi|Mumbai|Kolkata/i.test(state.drop)) {
    min += 3000;
    max += 4500;
  }

  state.addons.forEach((key) => {
    const cost = ADDON_COSTS[key] || 0;
    min += cost;
    max += cost;
  });

  document.getElementById("estimatePrice").textContent = `${formatINR(min)} – ${formatINR(max)}`;

  const typeLabelMap = {
    local: "Local Bengaluru Shift",
    intercity: "Intercity Door-to-Door",
    office: "Office / Commercial Move",
    vehicle: "Dedicated Carrier Transit"
  };

  document.getElementById("estimateMeta").textContent =
    `${typeLabelMap[state.moveType]} · ${sizeObj.label} · ${state.pickup} → ${state.drop}`;

  const breakdown = [
    "Own uniformed crew (zero 3rd-party handoff)",
    "Door-to-door room placement & unloading",
    "Multi-layer bubble, corrugated & stretch wrap"
  ];
  if (state.addons.has("crate")) breakdown.push("Custom LED TV / fragile wooden crating");
  if (state.addons.has("insurance")) breakdown.push("Comprehensive transit insurance coverage");
  if (state.addons.has("appliance")) breakdown.push("AC / geyser / appliance uninstall & pack");

  document.getElementById("estimateBreakdown").innerHTML = breakdown
    .map(
      (item) =>
        `<li><svg class="check-dot" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg><span>${item}</span></li>`
    )
    .join("");
}

function buildWhatsAppUrl() {
  const sizeObj = SIZE_OPTIONS[state.moveType][state.sizeIndex];
  const priceText = document.getElementById("estimatePrice").textContent;
  const addonNames = [];
  if (state.addons.has("crate")) addonNames.push("TV/Fragile Wooden Crate");
  if (state.addons.has("insurance")) addonNames.push("Transit Insurance");
  if (state.addons.has("appliance")) addonNames.push("Appliance Uninstall");

  const lines = [
    "Hello Packers & Movers,",
    "I would like a locked quote for my move:",
    `• Move Type: ${state.moveType.toUpperCase()} (${sizeObj.label})`,
    `• Pickup: ${state.pickup}`,
    `• Drop: ${state.drop}`,
    `• Add-ons: ${addonNames.length ? addonNames.join(", ") : "Standard Packing"}`,
    `• Website Estimate: ${priceText}`
  ];

  if (state.name.trim()) lines.push(`• Name: ${state.name.trim()}`);
  if (state.phone.trim()) lines.push(`• Contact: ${state.phone.trim()}`);

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
}

function initQuoteEstimator() {
  const movePills = document.getElementById("moveTypePills");
  const sizePills = document.getElementById("sizePills");
  const pickupSelect = document.getElementById("pickupLocation");
  const dropSelect = document.getElementById("dropLocation");
  const addonInputs = document.querySelectorAll('input[name="addon"]');
  const nameInput = document.getElementById("customerName");
  const phoneInput = document.getElementById("customerPhone");
  const whatsappBtn = document.getElementById("whatsappQuoteBtn");
  const callbackBtn = document.getElementById("callbackBtn");
  const toast = document.getElementById("callbackToast");

  movePills.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-move-type]");
    if (!btn) return;
    state.moveType = btn.dataset.moveType;
    movePills.querySelectorAll(".pill-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderSizePills();
    renderDropOptions();
    calculateEstimate();
  });

  sizePills.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-size-idx]");
    if (!btn) return;
    state.sizeIndex = Number(btn.dataset.sizeIdx);
    renderSizePills();
    calculateEstimate();
  });

  pickupSelect.addEventListener("change", (e) => {
    state.pickup = e.target.value;
    calculateEstimate();
  });

  dropSelect.addEventListener("change", (e) => {
    state.drop = e.target.value;
    calculateEstimate();
  });

  addonInputs.forEach((input) => {
    input.addEventListener("change", () => {
      if (input.checked) state.addons.add(input.value);
      else state.addons.delete(input.value);
      calculateEstimate();
    });
  });

  nameInput.addEventListener("input", (e) => {
    state.name = e.target.value;
  });

  phoneInput.addEventListener("input", (e) => {
    state.phone = e.target.value;
  });

  whatsappBtn.addEventListener("click", () => {
    window.open(buildWhatsAppUrl(), "_blank", "noopener,noreferrer");
  });

  callbackBtn.addEventListener("click", () => {
    const phoneVal = phoneInput.value.trim();
    if (!phoneVal || phoneVal.replace(/\D/g, "").length < 10) {
      phoneInput.focus();
      toast.textContent = "Please enter a valid 10-digit mobile number for a 5-minute callback.";
      toast.classList.add("visible");
      return;
    }
    const refId = "MOVE-" + Math.floor(1000 + Math.random() * 9000);
    toast.textContent = `Callback booked (${refId})! Our Bengaluru dispatch team will call ${phoneVal} within 5 minutes.`;
    toast.classList.add("visible");
  });

  // Corridor quick-fill buttons
  document.querySelectorAll("[data-corridor-type]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const targetType = chip.dataset.corridorType;
      const targetDrop = chip.dataset.corridorDrop;
      state.moveType = targetType;

      movePills.querySelectorAll(".pill-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.moveType === targetType);
      });

      renderSizePills();
      renderDropOptions();

      const matchingOpt = Array.from(dropSelect.options).find((o) => o.value === targetDrop);
      if (matchingOpt) {
        dropSelect.value = targetDrop;
        state.drop = targetDrop;
      }

      calculateEstimate();
      document.getElementById("quote").scrollIntoView({ behavior: "smooth" });
    });
  });

  renderSizePills();
  renderDropOptions();
  calculateEstimate();
}

function initUI() {
  // Demo ribbon close
  const ribbon = document.getElementById("demoRibbon");
  const closeBtn = document.getElementById("closeDemoRibbon");
  if (ribbon && closeBtn) {
    closeBtn.addEventListener("click", () => {
      ribbon.style.display = "none";
    });
  }

  // Mobile nav toggle
  const menuBtn = document.getElementById("menuToggle");
  const nav = document.getElementById("mainNav");
  if (menuBtn && nav) {
    const iconMenu = menuBtn.querySelector(".icon-menu");
    const iconClose = menuBtn.querySelector(".icon-close");
    const setMenuOpen = (isOpen) => {
      nav.classList.toggle("open", isOpen);
      menuBtn.setAttribute("aria-expanded", String(isOpen));
      if (iconMenu && iconClose) {
        iconMenu.style.display = isOpen ? "none" : "block";
        iconClose.style.display = isOpen ? "block" : "none";
      }
    };
    menuBtn.addEventListener("click", () => {
      setMenuOpen(!nav.classList.contains("open"));
    });
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });
  }

  // FAQ accordion
  document.querySelectorAll(".faq-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const wasOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item").forEach((el) => el.classList.remove("open"));
      if (!wasOpen) item.classList.add("open");
    });
  });
}

function initHeroFlip() {
  const el = document.getElementById("heroFlipWord");
  if (!el) return;

  const phrases = [
    "Your Home.",
    "Office & IT.",
    "Cars & Bikes.",
    "Pan-India Moves."
  ];
  let idx = 0;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  setInterval(() => {
    el.classList.remove("is-active");
    el.classList.add("is-out");

    setTimeout(() => {
      idx = (idx + 1) % phrases.length;
      el.textContent = phrases[idx];
      el.classList.remove("is-out");
      el.classList.add("is-in");

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          el.classList.remove("is-in");
          el.classList.add("is-active");
        });
      });
    }, 280);
  }, 2600);
}

document.addEventListener("DOMContentLoaded", () => {
  initUI();
  initHeroFlip();
  initQuoteEstimator();
});
