
/* =========================================
   SOCIAL MEDIA POST MAKER
   Created by Bidyut
   bidyutscreations
   Copyright 2026
========================================= */

(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const canvas = $("designCanvas");
  const wrapper = $("canvasWrapper");

  if (!canvas || !wrapper) {
    console.error("Canvas elements not found.");
    return;
  }

  const state = {
    selected: null,
    zoom: 1,
    history: [],
    historyIndex: -1,
    restoring: false,
    counter: 0,
    language: "en"
  };

  const el = {
    format: $("formatSelect"),
    custom: $("customSize"),
    width: $("canvasWidth"),
    height: $("canvasHeight"),
    applySize: $("applySize"),
    dimensions: $("canvasDimensions"),

    addText: $("addTextBtn"),
    addRect: $("addRectBtn"),
    addCircle: $("addCircleBtn"),
    imageUpload: $("imageUpload"),

    background: $("backgroundColor"),
    gradient: $("backgroundGradient"),

    undo: $("undoBtn"),
    redo: $("redoBtn"),
    download: $("downloadBtn"),

    zoomIn: $("zoomIn"),
    zoomOut: $("zoomOut"),
    zoomReset: $("resetZoom"),
    zoomLevel: $("zoomLevel"),

    noSelection: $("noSelection"),
    controls: $("elementControls"),
    text: $("elementText"),
    font: $("fontFamily"),
    fontSize: $("fontSize"),
    color: $("textColor"),
    elementBackground: $("elementBackground"),
    alignment: $("textAlign"),
    opacity: $("elementOpacity"),

    duplicate: $("duplicateBtn"),
    delete: $("deleteBtn"),
    forward: $("bringForward"),
    backward: $("sendBackward"),

    layers: $("layersList"),
    language: $("language"),
    theme: $("themeToggle")
  };

  const presets = {
    facebook: [1080, 1080],
    portrait: [1080, 1350],
    story: [1080, 1920],
    youtube: [1280, 720],
    landscape: [1200, 630]
  };

  const gradients = {
    sunset: "linear-gradient(135deg, #ff512f, #f09819)",
    ocean: "linear-gradient(135deg, #2193b0, #6dd5ed)",
    purple: "linear-gradient(135deg, #7f00ff, #e100ff)",
    forest: "linear-gradient(135deg, #134e5e, #71b280)"
  };

  const translations = {
    en: {
      noLayers: "Your design layers will appear here.",
      noSelection: "No element selected",
      placeholder: "Your design starts here",
      helper: "Add text, images or choose a template."
    },
    hi: {
      noLayers: "आपकी डिज़ाइन लेयर्स यहां दिखाई देंगी।",
      noSelection: "कोई एलिमेंट चयनित नहीं है",
      placeholder: "आपका डिज़ाइन यहां शुरू होता है",
      helper: "टेक्स्ट, चित्र जोड़ें या टेम्पलेट चुनें।"
    },
    as: {
      noLayers: "আপোনাৰ ডিজাইনৰ লেয়াৰসমূহ ইয়াত দেখা যাব।",
      noSelection: "কোনো উপাদান নিৰ্বাচিত হোৱা নাই",
      placeholder: "আপোনাৰ ডিজাইন ইয়াত আৰম্ভ হয়",
      helper: "লিখনি, ছবি যোগ কৰক বা টেমপ্লেট বাছনি কৰক।"
    }
  };

  // -----------------------------------------
  // CANVAS DIMENSIONS AND ZOOM
  // -----------------------------------------

  function getSize() {
    return {
      width: Number(canvas.dataset.width) || 1080,
      height: Number(canvas.dataset.height) || 1080
    };
  }

  function updateCanvasSize(width, height, record = true) {
    width = Math.max(100, Math.min(4000, Number(width) || 1080));
    height = Math.max(100, Math.min(4000, Number(height) || 1080));

    canvas.dataset.width = width;
    canvas.dataset.height = height;

    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    if (el.dimensions) {
      el.dimensions.textContent = `${width} × ${height}`;
    }

    fitCanvas();

    if (record) saveHistory();
  }

  function fitCanvas() {
    const { width, height } = getSize();

    const viewport = canvas.closest(".canvas-viewport");

    const availableWidth = Math.max(
      180,
      (viewport?.clientWidth || 600) - 50
    );

    const availableHeight = Math.max(
      200,
      Math.min(650, window.innerHeight * 0.65)
    );

    const fit = Math.min(
      availableWidth / width,
      availableHeight / height
    );

    const scale = fit * state.zoom;

    canvas.style.transform = `scale(${scale})`;
    canvas.style.transformOrigin = "top left";

    wrapper.style.width = `${width * scale}px`;
    wrapper.style.height = `${height * scale}px`;
    wrapper.style.position = "relative";
    wrapper.style.flex = "0 0 auto";

    if (el.zoomLevel) {
      el.zoomLevel.textContent =
        Math.round(state.zoom * 100) + "%";
    }
  }

  function changeZoom(amount) {
    state.zoom = Math.max(
      0.25,
      Math.min(2, state.zoom + amount)
    );
    fitCanvas();
  }

  el.zoomIn?.addEventListener("click", () => changeZoom(0.1));
  el.zoomOut?.addEventListener("click", () => changeZoom(-0.1));

  el.zoomReset?.addEventListener("click", () => {
    state.zoom = 1;
    fitCanvas();
  });

  window.addEventListener("resize", fitCanvas);

  // -----------------------------------------
  // PLACEHOLDER
  // -----------------------------------------

  function updatePlaceholder() {
    let placeholder = $("canvasPlaceholder");

    if (canvas.querySelector(".design-element")) {
      placeholder?.remove();
      return;
    }

    if (!placeholder) {
      placeholder = document.createElement("div");
      placeholder.id = "canvasPlaceholder";

      const t = translations[state.language];

      placeholder.innerHTML = `
        <span>✦</span>
        <h3></h3>
        <p></p>
      `;

      canvas.appendChild(placeholder);
    }

    const t = translations[state.language];

    placeholder.querySelector("h3").textContent = t.placeholder;
    placeholder.querySelector("p").textContent = t.helper;
  }

  // -----------------------------------------
  // HISTORY: UNDO AND REDO
  // -----------------------------------------

  function saveHistory() {
    if (state.restoring) return;

    const snapshot = {
      html: canvas.innerHTML,
      background: canvas.style.background,
      width: canvas.dataset.width,
      height: canvas.dataset.height
    };

    const previous = state.history[state.historyIndex];

    if (
      previous &&
      previous.html === snapshot.html &&
      previous.background === snapshot.background &&
      previous.width === snapshot.width &&
      previous.height === snapshot.height
    ) {
      return;
    }

    state.history = state.history.slice(
      0,
      state.historyIndex + 1
    );

    state.history.push(snapshot);

    if (state.history.length > 50) {
      state.history.shift();
    }

    state.historyIndex = state.history.length - 1;

    updateHistoryButtons();
  }

  function restoreHistory(index) {
    if (index < 0 || index >= state.history.length) return;

    state.restoring = true;

    const snapshot = state.history[index];

    canvas.innerHTML = snapshot.html;
    canvas.style.background = snapshot.background;
    canvas.dataset.width = snapshot.width;
    canvas.dataset.height = snapshot.height;

    canvas.style.width = snapshot.width + "px";
    canvas.style.height = snapshot.height + "px";

    state.selected = null;

    canvas.querySelectorAll(".design-element").forEach(
      attachElementEvents
    );

    state.historyIndex = index;
    state.restoring = false;

    updateCanvasSize(
      snapshot.width,
      snapshot.height,
      false
    );

    updatePlaceholder();
    refreshLayers();
    updatePropertiesPanel();
    updateHistoryButtons();
  }

  function updateHistoryButtons() {
    if (el.undo) {
      el.undo.disabled = state.historyIndex <= 0;
    }

    if (el.redo) {
      el.redo.disabled =
        state.historyIndex >= state.history.length - 1;
    }
  }

  el.undo?.addEventListener("click", () => {
    restoreHistory(state.historyIndex - 1);
  });

  el.redo?.addEventListener("click", () => {
    restoreHistory(state.historyIndex + 1);
  });

  // -----------------------------------------
  // ELEMENT CREATION
  // -----------------------------------------

  function createElement(type, options = {}) {
    const item = document.createElement("div");

    state.counter++;

    item.className = `design-element design-${type}`;
    item.dataset.type = type;
    item.dataset.id = "element-" + state.counter;

    item.style.position = "absolute";
    item.style.left = (options.left ?? 80) + "px";
    item.style.top = (options.top ?? 80) + "px";
    item.style.zIndex = String(canvas.querySelectorAll(
      ".design-element"
    ).length + 1);

    item.style.opacity = options.opacity ?? 1;
    item.style.boxSizing = "border-box";

    // TEXT
    if (type === "text") {
      item.textContent = options.text || "Your Text";

      item.style.minWidth = "35px";
      item.style.minHeight = "25px";
      item.style.padding = "5px";
      item.style.fontFamily = options.font || "Arial";
      item.style.fontSize = (options.fontSize || 48) + "px";
      item.style.fontWeight = options.fontWeight || "600";
      item.style.color = options.color || "#111111";
      item.style.textAlign = options.align || "left";
      item.style.whiteSpace = "pre-wrap";
      item.style.wordBreak = "break-word";
      item.style.background = options.background || "transparent";

      item.contentEditable = "true";
      item.spellcheck = false;

      item.addEventListener("input", () => {
        if (state.selected === item && el.text) {
          el.text.value = item.textContent;
        }
        refreshLayers();
      });

      item.addEventListener("keydown", event => {
        event.stopPropagation();
      });
    }

    // IMAGE
    if (type === "image") {
      item.style.width = (options.width || 300) + "px";
      item.style.height = (options.height || 220) + "px";
      item.style.overflow = "hidden";

      const image = document.createElement("img");

      image.src = options.src;
      image.alt = "Design image";
      image.draggable = false;

      image.style.width = "100%";
      image.style.height = "100%";
      image.style.objectFit = "contain";
      image.style.display = "block";

      item.appendChild(image);
    }

    // RECTANGLE
    if (type === "rectangle") {
      item.style.width = (options.width || 180) + "px";
      item.style.height = (options.height || 110) + "px";
      item.style.background = options.color || "#6c63ff";
    }

    // CIRCLE
    if (type === "circle") {
      item.style.width = (options.width || 120) + "px";
      item.style.height = (options.height || 120) + "px";
      item.style.background = options.color || "#f59e0b";
      item.style.borderRadius = "50%";
    }

    canvas.appendChild(item);

    attachElementEvents(item);
    updatePlaceholder();
    selectElement(item);
    refreshLayers();
    saveHistory();

    return item;
  }

  // -----------------------------------------
  // DRAG AND DROP ELEMENTS
  // -----------------------------------------

  function attachElementEvents(item) {
    item.addEventListener("pointerdown", event => {
      if (event.button !== 0) return;

      selectElement(item);

      if (event.target.isContentEditable) return;

      event.preventDefault();

      const startX = event.clientX;
      const startY = event.clientY;

      const startLeft = parseFloat(item.style.left) || 0;
      const startTop = parseFloat(item.style.top) || 0;

      const scale =
        canvas.getBoundingClientRect().width /
        getSize().width || 1;

      function move(moveEvent) {
        const { width, height } = getSize();

        const nextLeft = startLeft +
          (moveEvent.clientX - startX) / scale;

        const nextTop = startTop +
          (moveEvent.clientY - startY) / scale;

        const maxLeft = Math.max(
          0,
          width - item.offsetWidth
        );

        const maxTop = Math.max(
          0,
          height - item.offsetHeight
        );

        item.style.left =
          Math.max(0, Math.min(maxLeft, nextLeft)) + "px";

        item.style.top =
          Math.max(0, Math.min(maxTop, nextTop)) + "px";
      }

      function finish() {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", finish);
        saveHistory();
      }

      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", finish, { once: true });
    });
  }

  function selectElement(item) {
    if (state.selected) {
      state.selected.classList.remove("selected");
    }

    state.selected = item || null;

    if (item) {
      item.classList.add("selected");
    }

    updatePropertiesPanel();
    refreshLayers();
  }

  // -----------------------------------------
  // ELEMENT PROPERTIES
  // -----------------------------------------

  function updatePropertiesPanel() {
    const item = state.selected;

    if (el.noSelection) {
      el.noSelection.classList.toggle("hidden", !!item);
    }

    if (el.controls) {
      el.controls.classList.toggle("hidden", !item);
    }

    if (!item) return;

    const type = item.dataset.type;
    const isText = type === "text";
    const isShape = type === "rectangle" || type === "circle";

    if (el.text) {
      el.text.disabled = !isText;
      el.text.value = isText ? item.textContent : "";
    }

    if (el.font) {
      el.font.disabled = !isText;
      if (isText) {
        el.font.value = item.style.fontFamily || "Arial";
      }
    }

    if (el.fontSize) {
      el.fontSize.disabled = !isText;
      if (isText) {
        el.fontSize.value =
          parseInt(item.style.fontSize, 10) || 48;
      }
    }

    if (el.color) {
      el.color.value = isText
        ? toHex(item.style.color) || "#111111"
        : isShape
          ? toHex(item.style.backgroundColor) || "#6c63ff"
          : "#111111";
    }

    if (el.elementBackground) {
      el.elementBackground.value =
        toHex(item.style.backgroundColor) || "#ffffff";
    }

    if (el.alignment) {
      el.alignment.disabled = !isText;
      if (isText) {
        el.alignment.value = item.style.textAlign || "left";
      }
    }

    if (el.opacity) {
      el.opacity.value = Math.round(
        Number(item.style.opacity || 1) * 100
      );
    }
  }

  function toHex(value) {
    if (!value) return "";

    if (value.startsWith("#")) return value;

    const values = value.match(/\d+/g);

    if (!values || values.length < 3) return "";

    return "#" + values.slice(0, 3).map(number =>
      Number(number).toString(16).padStart(2, "0")
    ).join("");
  }

  function recordAfterChange() {
    clearTimeout(recordAfterChange.timer);
    recordAfterChange.timer = setTimeout(saveHistory, 300);
  }

  el.text?.addEventListener("input", () => {
    if (state.selected?.dataset.type !== "text") return;

    state.selected.textContent = el.text.value;
    refreshLayers();
    recordAfterChange();
  });

  el.font?.addEventListener("change", () => {
    if (state.selected?.dataset.type !== "text") return;

    state.selected.style.fontFamily = el.font.value;
    saveHistory();
  });

  el.fontSize?.addEventListener("input", () => {
    if (state.selected?.dataset.type !== "text") return;

    const size = Math.max(8, Math.min(300, Number(el.fontSize.value) || 48));

    state.selected.style.fontSize = size + "px";
    recordAfterChange();
  });

  el.color?.addEventListener("input", () => {
    if (!state.selected) return;

    if (state.selected.dataset.type === "text") {
      state.selected.style.color = el.color.value;
    } else if (
      ["rectangle", "circle"].includes(state.selected.dataset.type)
    ) {
      state.selected.style.background = el.color.value;
    }

    recordAfterChange();
  });

  el.elementBackground?.addEventListener("input", () => {
    if (!state.selected) return;

    state.selected.style.background = el.elementBackground.value;
    recordAfterChange();
  });

  el.alignment?.addEventListener("change", () => {
    if (state.selected?.dataset.type !== "text") return;

    state.selected.style.textAlign = el.alignment.value;
    saveHistory();
  });

  el.opacity?.addEventListener("input", () => {
    if (!state.selected) return;

    state.selected.style.opacity =
      Number(el.opacity.value) / 100;

    recordAfterChange();
  });

  // -----------------------------------------
  // ADD ELEMENT BUTTONS
  // -----------------------------------------

  el.addText?.addEventListener("click", () => {
    createElement("text");
  });

  el.addRect?.addEventListener("click", () => {
    createElement("rectangle");
  });

  el.addCircle?.addEventListener("click", () => {
    createElement("circle");
  });

  // -----------------------------------------
  // IMAGE UPLOAD
  // -----------------------------------------

  el.imageUpload?.addEventListener("change", event => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      createElement("image", {
        src: reader.result,
        width: 300,
        height: 220
      });
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  });

  // -----------------------------------------
  // DELETE AND DUPLICATE
  // -----------------------------------------

  function deleteSelected() {
    if (!state.selected) return;

    state.selected.remove();
    state.selected = null;

    updatePlaceholder();
    updatePropertiesPanel();
    refreshLayers();
    saveHistory();
  }

  function duplicateSelected() {
    if (!state.selected) return;

    const original = state.selected;
    const clone = original.cloneNode(true);

    state.counter++;
    clone.dataset.id = "element-" + state.counter;

    clone.style.left =
      (parseFloat(original.style.left) + 25) + "px";

    clone.style.top =
      (parseFloat(original.style.top) + 25) + "px";

    clone.classList.remove("selected");

    canvas.appendChild(clone);
    attachElementEvents(clone);
    selectElement(clone);

    saveHistory();
  }

  el.delete?.addEventListener("click", deleteSelected);
  el.duplicate?.addEventListener("click", duplicateSelected);

  // -----------------------------------------
  // LAYER ORDER
  // -----------------------------------------

  function changeLayer(direction) {
    const item = state.selected;
    if (!item) return;

    const elements = [
      ...canvas.querySelectorAll(".design-element")
    ];

    const index = elements.indexOf(item);
    const next = index + direction;

    if (next < 0 || next >= elements.length) return;

    if (direction > 0) {
      canvas.insertBefore(item, elements[next].nextSibling);
    } else {
      canvas.insertBefore(item, elements[next]);
    }

    elements.forEach((element, i) => {
      element.style.zIndex = i + 1;
    });

    refreshLayers();
    saveHistory();
  }

  el.forward?.addEventListener("click", () => changeLayer(1));
  el.backward?.addEventListener("click", () => changeLayer(-1));

  // -----------------------------------------
  // LAYERS PANEL
  // -----------------------------------------

  function refreshLayers() {
    if (!el.layers) return;

    el.layers.innerHTML = "";

    const items = [
      ...canvas.querySelectorAll(".design-element")
    ].reverse();

    if (!items.length) {
      const message = document.createElement("p");
      message.className = "helper-text";
      message.textContent =
        translations[state.language].noLayers;

      el.layers.appendChild(message);
      return;
    }

    items.forEach(item => {
      const button = document.createElement("button");

      button.type = "button";
      button.className = "layer-item";

      const name =
        item.dataset.type === "text"
          ? item.textContent.trim().slice(0, 25) || "Text"
          : item.dataset.type;

      button.textContent = name;

      if (item === state.selected) {
        button.classList.add("active");
      }

      button.addEventListener("click", () => {
        selectElement(item);
      });

      el.layers.appendChild(button);
    });
  }

  // -----------------------------------------
  // CANVAS FORMAT AND CUSTOM SIZE
  // -----------------------------------------

  el.format?.addEventListener("change", () => {
    const value = el.format.value;

    if (value === "custom") {
      el.custom?.classList.remove("hidden");
      return;
    }

    el.custom?.classList.add("hidden");

    if (presets[value]) {
      updateCanvasSize(...presets[value]);
    }
  });

  el.applySize?.addEventListener("click", () => {
    updateCanvasSize(el.width.value, el.height.value);
  });

  // -----------------------------------------
  // BACKGROUND COLOUR AND GRADIENT
  // -----------------------------------------

  el.background?.addEventListener("input", () => {
    canvas.style.background = el.background.value;
    recordAfterChange();
  });

  el.gradient?.addEventListener("change", () => {
    const value = el.gradient.value;

    if (value && gradients[value]) {
      canvas.style.background = gradients[value];
    } else {
      canvas.style.background =
        el.background?.value || "#ffffff";
    }

    saveHistory();
  });

  // -----------------------------------------
  // TEMPLATES
  // -----------------------------------------

  const templates = {
    business: {
      background: "#fff7ed",
      title: "SPECIAL OFFER",
      subtitle: "Grow your business with us",
      color: "#9a3412",
      accent: "#f97316"
    },

    quote: {
      background: "#1e1b4b",
      title: "“Believe in yourself.”",
      subtitle: "Every day is a new beginning.",
      color: "#ffffff",
      accent: "#facc15"
    },

    birthday: {
      background: "#fff1f2",
      title: "HAPPY BIRTHDAY!",
      subtitle: "Wishing you a wonderful day",
      color: "#9d174d",
      accent: "#ec4899"
    },

    minimal: {
      background: "#f8fafc",
      title: "MAKE IT SIMPLE.",
      subtitle: "Less, but better.",
      color: "#0f172a",
      accent: "#0f172a"
    }
  };

  function applyTemplate(name) {
    const template = templates[name];
    if (!template) return;

    canvas.querySelectorAll(".design-element").forEach(
      item => item.remove()
    );

    state.selected = null;
    canvas.style.background = template.background;

    const { width, height } = getSize();

    createElement("rectangle", {
      left: width * 0.08,
      top: height * 0.12,
      width: width * 0.84,
      height: height * 0.76,
      color: "transparent"
    }).style.border = `3px solid ${template.accent}`;

    createElement("text", {
      left: width * 0.13,
      top: height * 0.36,
      text: template.title,
      fontSize: Math.max(28, width * 0.065),
      color: template.color,
      fontWeight: "bold"
    });

    createElement("text", {
      left: width * 0.14,
      top: height * 0.54,
      text: template.subtitle,
      fontSize: Math.max(18, width * 0.028),
      color: template.color
    });

    updatePlaceholder();
    saveHistory();
  }

  document.querySelectorAll("[data-template]").forEach(button => {
    button.addEventListener("click", () => {
      applyTemplate(button.dataset.template);
    });
  });

  // -----------------------------------------
  // DOWNLOAD PNG / JPG
  // -----------------------------------------

  function downloadDesign(format = "png") {
    if (typeof window.html2canvas !== "function") {
      alert("Image export library did not load. Please refresh the page.");
      return;
    }

    const selected = state.selected;
    const oldTransform = canvas.style.transform;

    if (selected) selected.classList.remove("selected");

    canvas.style.transform = "none";

    const { width, height } = getSize();

    window.html2canvas(canvas, {
      backgroundColor: null,
      scale: 1,
      width,
      height,
      useCORS: true,
      allowTaint: false,
      logging: false
    })
    .then(output => {
      const isJpg = format === "jpg";

      const link = document.createElement("a");

      link.download =
        `bidyutscreations-design-${Date.now()}.${isJpg ? "jpg" : "png"}`;

      link.href = output.toDataURL(
        isJpg ? "image/jpeg" : "image/png",
        0.95
      );

      link.click();
    })
    .catch(error => {
      console.error("Download error:", error);
      alert("Unable to download. Please try again.");
    })
    .finally(() => {
      canvas.style.transform = oldTransform;

      if (selected) selected.classList.add("selected");

      fitCanvas();
    });
  }

  el.download?.addEventListener("click", () => {
    downloadDesign("png");
  });

  // -----------------------------------------
  // LANGUAGE SELECTION
  // -----------------------------------------

  function changeLanguage(language) {
    state.language =
      translations[language] ? language : "en";

    updatePlaceholder();
    refreshLayers();

    if (el.noSelection && !state.selected) {
      const paragraph = el.noSelection.querySelector("p");

      if (paragraph) {
        paragraph.textContent =
          translations[state.language].noSelection;
      }
    }
  }

  el.language?.addEventListener("change", () => {
    changeLanguage(el.language.value);
  });

  changeLanguage(el.language?.value || "en");

  // -----------------------------------------
  // DARK MODE
  // -----------------------------------------

  el.theme?.addEventListener("click", () => {
    document.body.classList.toggle("dark-theme");

    const dark = document.body.classList.contains("dark-theme");

    el.theme.textContent = dark ? "☀️" : "🌙";
  });

  // -----------------------------------------
  // CANVAS DESELECTION
  // -----------------------------------------

  canvas.addEventListener("pointerdown", event => {
    if (event.target === canvas) {
      selectElement(null);
    }
  });

  // -----------------------------------------
  // KEYBOARD SHORTCUTS
  // -----------------------------------------

  document.addEventListener("keydown", event => {
    const target = document.activeElement;

    const editing =
      target?.tagName === "INPUT" ||
      target?.tagName === "TEXTAREA" ||
      target?.isContentEditable;

    if (editing) return;

    if (event.key === "Delete" || event.key === "Backspace") {
      deleteSelected();
    }

    if (event.ctrlKey || event.metaKey) {
      if (event.key.toLowerCase() === "z") {
        event.preventDefault();

        restoreHistory(
          state.historyIndex + (event.shiftKey ? 1 : -1)
        );
      }

      if (event.key.toLowerCase() === "d") {
        event.preventDefault();
        duplicateSelected();
      }
    }
  });

  // -----------------------------------------
  // INITIALISE APPLICATION
  // -----------------------------------------

  canvas.dataset.width = canvas.dataset.width || "1080";
  canvas.dataset.height = canvas.dataset.height || "1080";

  canvas.style.position = "relative";
  canvas.style.overflow = "hidden";
  canvas.style.background = "#ffffff";

  updateCanvasSize(1080, 1080, false);
  updatePlaceholder();
  refreshLayers();
  updatePropertiesPanel();

  saveHistory();
  fitCanvas();

  console.log(
    "Social Media Post Maker successfully initialised."
  );

})();
