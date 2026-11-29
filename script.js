/* =========================================
   SOCIAL MEDIA POST MAKER
   Created by Bidyut
   bidyutscreations
========================================= */

(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const byId = (id) => document.getElementById(id);
  const first = (...ids) => ids.map(byId).find(Boolean) || null;

  const canvas = first("designCanvas");
  const canvasWrapper = first("canvasWrapper");

  if (!canvas || !canvasWrapper) {
    console.error("Social Media Post Maker: #designCanvas or #canvasWrapper was not found.");
    return;
  }

  const state = {
    selected: null,
    zoom: 1,
    history: [],
    historyIndex: -1,
    restoring: false,
    language: "en",
    dark: false,
    elementCounter: 0
  };

  const controls = {
    format: first("formatSelect"),
    customSize: first("customSize"),
    width: first("canvasWidth"),
    height: first("canvasHeight"),
    backgroundColor: first("backgroundColor"),
    backgroundGradient: first("backgroundGradient"),
    imageUpload: first("imageUpload"),
    textInput: first("elementText", "textContent", "textInput"),
    fontFamily: first("fontFamily"),
    fontSize: first("fontSize"),
    textColor: first("textColor"),
    textAlign: first("textAlign"),
    opacity: first("opacity"),
    zoomLabel: first("zoomValue", "zoomLabel"),
    layers: first("layersList", "layerList", "layers")
  };

  // Canvas presets
  const formats = {
    facebook: [1080, 1080],
    "facebook-square": [1080, 1080],
    square: [1080, 1080],
    instagram: [1080, 1080],
    "instagram-post": [1080, 1080],
    portrait: [1080, 1350],
    "instagram-portrait": [1080, 1350],
    story: [1080, 1920],
    "instagram-story": [1080, 1920],
    "facebook-story": [1080, 1920],
    youtube: [1280, 720],
    thumbnail: [1280, 720],
    landscape: [1200, 675],
    "facebook-landscape": [1200, 630]
  };

  // Interface translations
  const translations = {
    en: {
      addText: "Add Text",
      addImage: "Add Image",
      addRectangle: "Rectangle",
      addCircle: "Circle",
      delete: "Delete",
      duplicate: "Duplicate",
      download: "Download",
      upload: "Upload Image",
      noLayers: "No layers yet",
      textPlaceholder: "Enter your text",
      selected: "Selected"
    },

    hi: {
      addText: "टेक्स्ट जोड़ें",
      addImage: "चित्र जोड़ें",
      addRectangle: "आयत",
      addCircle: "वृत्त",
      delete: "हटाएं",
      duplicate: "डुप्लिकेट",
      download: "डाउनलोड",
      upload: "चित्र अपलोड करें",
      noLayers: "अभी कोई लेयर नहीं",
      textPlaceholder: "अपना टेक्स्ट लिखें",
      selected: "चयनित"
    },

    as: {
      addText: "লিখনি যোগ কৰক",
      addImage: "ছবি যোগ কৰক",
      addRectangle: "আয়তক্ষেত্ৰ",
      addCircle: "বৃত্ত",
      delete: "মচি পেলাওক",
      duplicate: "নকল কৰক",
      download: "ডাউনলোড",
      upload: "ছবি আপলোড কৰক",
      noLayers: "এতিয়াও কোনো লেয়াৰ নাই",
      textPlaceholder: "আপোনাৰ লিখনি লিখক",
      selected: "নিৰ্বাচিত"
    }
  };

  // Set canvas dimensions
  function setCanvasSize(width, height) {
    width = Math.max(100, Math.min(5000, Number(width) || 1080));
    height = Math.max(100, Math.min(5000, Number(height) || 1080));

    canvas.dataset.designWidth = String(width);
    canvas.dataset.designHeight = String(height);

    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    canvas.style.position = "relative";
    canvas.style.overflow = "hidden";

    fitCanvas();
    saveHistory();
  }

  function getDesignSize() {
    return {
      width: Number(canvas.dataset.designWidth) || 1080,
      height: Number(canvas.dataset.designHeight) || 1080
    };
  }

  // Fit canvas into the workspace
  function fitCanvas() {
    const { width, height } = getDesignSize();

    const maxWidth = Math.max(
      220,
      Math.min(650, canvasWrapper.clientWidth - 32 || 540)
    );

    const maxHeight = Math.max(
      220,
      Math.min(700, window.innerHeight * 0.68)
    );

    const fit = Math.min(
      maxWidth / width,
      maxHeight / height
    );

    canvas.style.transform = `scale(${fit * state.zoom})`;
    canvas.style.transformOrigin = "top left";

    canvasWrapper.style.minHeight =
      `${Math.max(240, height * fit * state.zoom + 28)}px`;

    canvasWrapper.style.position = "relative";

    if (controls.zoomLabel) {
      controls.zoomLabel.textContent =
        `${Math.round(state.zoom * 100)}%`;
    }
  }

  // Create design elements
  function createElement(type, options = {}) {
    const el = document.createElement("div");

    state.elementCounter++;

    el.className = `design-element design-${type}`;
    el.dataset.type = type;
    el.dataset.id = `element-${Date.now()}-${state.elementCounter}`;

    el.style.position = "absolute";
    el.style.left = `${options.left ?? 80}px`;
    el.style.top = `${options.top ?? 80}px`;

    el.style.zIndex = String(
      options.zIndex ?? (canvas.children.length + 1)
    );

    el.style.opacity = String(options.opacity ?? 1);
    el.style.boxSizing = "border-box";
    el.style.cursor = "move";
    el.style.userSelect = "none";

    // Text element
    if (type === "text") {
      el.classList.add("design-text");

      el.textContent = options.text ?? "Your Text";

      el.style.minWidth = "80px";
      el.style.maxWidth = "80%";

      el.style.fontFamily =
        options.fontFamily || "Arial, sans-serif";

      el.style.fontSize =
        `${options.fontSize || 48}px`;

      el.style.fontWeight =
        options.fontWeight || "600";

      el.style.color =
        options.color || "#222222";

      el.style.textAlign =
        options.textAlign || "left";

      el.style.whiteSpace = "pre-wrap";
      el.style.padding = "6px";

      el.contentEditable = "true";
      el.spellcheck = false;

      el.addEventListener("input", () => {
        if (state.selected === el && controls.textInput) {
          controls.textInput.value = el.textContent;
        }

        refreshLayers();
        saveHistorySoon();
      });

      el.addEventListener("keydown", (event) => {
        event.stopPropagation();
      });
    }

    // Image element
    else if (type === "image") {
      el.classList.add("design-image");

      el.style.width = `${options.width || 300}px`;
      el.style.height = `${options.height || 220}px`;
      el.style.overflow = "hidden";

      const img = document.createElement("img");

      img.src = options.src;
      img.alt = "Uploaded design image";
      img.draggable = false;

      img.style.width = "100%";
      img.style.height = "100%";
      img.style.objectFit = "contain";

      el.appendChild(img);
    }

    // Rectangle
    else if (type === "rectangle" || type === "shape") {
      el.classList.add("design-shape");

      el.style.width = `${options.width || 220}px`;
      el.style.height = `${options.height || 130}px`;

      el.style.background =
        options.color || "#4f46e5";

      el.style.borderRadius = "4px";
    }

    // Circle
    else if (type === "circle") {
      el.classList.add("design-shape", "circle");

      el.style.width = `${options.width || 150}px`;
      el.style.height = `${options.height || 150}px`;

      el.style.background =
        options.color || "#f59e0b";

      el.style.borderRadius = "50%";
    }

    canvas.appendChild(el);

    attachElementEvents(el);
    selectElement(el);
    refreshLayers();
    saveHistory();

    return el;
  }

  // History management
  let historyTimer;

  function saveHistorySoon() {
    clearTimeout(historyTimer);

    historyTimer = setTimeout(() => {
      saveHistory();
    }, 250);
  }

  // Drag and move elements
  function attachElementEvents(el) {
    el.addEventListener("pointerdown", (event) => {
      if (event.target.closest("button")) return;

      selectElement(el);

      if (event.target.isContentEditable) return;

      event.preventDefault();

      const startX = event.clientX;
      const startY = event.clientY;

      const originalLeft =
        parseFloat(el.style.left) || 0;

      const originalTop =
        parseFloat(el.style.top) || 0;

      const rect = canvas.getBoundingClientRect();

      const { width } = getDesignSize();

      const scale = rect.width / width || 1;

      const move = (moveEvent) => {
        el.style.left =
          `${Math.max(0, originalLeft +
          (moveEvent.clientX - startX) / scale)}px`;

        el.style.top =
          `${Math.max(0, originalTop +
          (moveEvent.clientY - startY) / scale)}px`;
      };

      const up = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);

        saveHistory();
      };

      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up, { once: true });
    });
  }

  // Select an element
  function selectElement(el) {
    if (state.selected) {
      state.selected.classList.remove("selected");
    }

    state.selected = el || null;

    if (el) {
      el.classList.add("selected");
    }

    loadElementProperties();
    refreshLayers();
  }

  // Load selected element properties
  function loadElementProperties() {
    const el = state.selected;

    const isText =
      !!el && el.dataset.type === "text";

    const isShape =
      !!el &&
      ["rectangle", "shape", "circle"].includes(el.dataset.type);

    const propertyFields = [
      controls.textInput,
      controls.fontFamily,
      controls.fontSize,
      controls.textColor,
      controls.textAlign
    ];

    propertyFields.forEach((field) => {
      if (!field) return;

      const label =
        field.closest("label") || field.parentElement;

      if (label) {
        label.classList.toggle("hidden", !isText);
      }

      field.disabled = !isText;
    });

    if (controls.opacity) {
      const label =
        controls.opacity.closest("label") ||
        controls.opacity.parentElement;

      if (label) {
        label.classList.toggle("hidden", !el);
      }

      controls.opacity.disabled = !el;
    }

    if (!el) return;

    if (controls.textInput && isText) {
      controls.textInput.value = el.textContent;
    }

    if (controls.fontFamily && isText) {
      controls.fontFamily.value =
        el.style.fontFamily.replace(/["']/g, "") || "Arial";
    }

    if (controls.fontSize && isText) {
      controls.fontSize.value =
        parseInt(el.style.fontSize, 10) || 48;
    }

    if (controls.textColor && isText) {
      controls.textColor.value =
        toHex(el.style.color) || "#222222";
    }

    if (controls.textAlign && isText) {
      controls.textAlign.value =
        el.style.textAlign || "left";
    }

    if (controls.opacity) {
      controls.opacity.value =
        Math.round((Number(el.style.opacity) || 1) * 100);
    }

    if (isShape && controls.textColor) {
      // Text colour control is reserved for text elements.
    }
  }

  // Convert colour to hexadecimal
  function toHex(color) {
    if (!color) return "";

    if (color.startsWith("#")) return color;

    const match = color.match(/\d+/g);

    if (!match || match.length < 3) return "";

    return "#" +
      match.slice(0, 3)
        .map(v => Number(v).toString(16).padStart(2, "0"))
        .join("");
  }

  // Refresh layers panel
  function refreshLayers() {
    const list = controls.layers;

    if (!list) return;

    list.innerHTML = "";

    const elements = [
      ...canvas.querySelectorAll(".design-element")
    ].reverse();

    if (!elements.length) {
      const empty = document.createElement("p");

      empty.className = "empty-layers";
      empty.textContent =
        translations[state.language].noLayers;

      list.appendChild(empty);
      return;
    }

    elements.forEach((el) => {
      const item = document.createElement("button");

      item.type = "button";
      item.className = "layer-item";

      item.textContent =
        `${el.dataset.type === "text" ? "T" :
        el.dataset.type === "image" ? "▧" : "◻"}  ${
          el.dataset.type === "text"
            ? (el.textContent.trim().slice(0, 24) || "Text")
            : el.dataset.type
        }`;

      item.classList.toggle(
        "active",
        el === state.selected
      );

      item.addEventListener("click", () => {
        selectElement(el);
      });

      list.appendChild(item);
    });
  }

  // Save undo/redo history
  function saveHistory() {
    if (state.restoring) return;

    const snapshot = {
      html: canvas.innerHTML,
      background: canvas.style.background,
      width: canvas.dataset.designWidth,
      height: canvas.dataset.designHeight
    };

    const current = state.history[state.historyIndex];

    if (
      current &&
      current.html === snapshot.html &&
      current.background === snapshot.background &&
      current.width === snapshot.width &&
      current.height === snapshot.height
    ) {
      return;
    }

    state.history =
      state.history.slice(0, state.historyIndex + 1);

    state.history.push(snapshot);

    if (state.history.length > 60) {
      state.history.shift();
    }

    state.historyIndex = state.history.length - 1;

    updateHistoryButtons();
  }

  // Restore history
  function restoreHistory(index) {
    if (index < 0 || index >= state.history.length) return;

    state.restoring = true;

    const snap = state.history[index];

    canvas.innerHTML = snap.html;
    canvas.style.background = snap.background;

    canvas.dataset.designWidth = snap.width;
    canvas.dataset.designHeight = snap.height;

    $$(".design-element", canvas).forEach(attachElementEvents);

    state.selected = null;
    state.historyIndex = index;

    state.restoring = false;

    fitCanvas();
    refreshLayers();
    loadElementProperties();
    updateHistoryButtons();
  }

  function updateHistoryButtons() {
    const undo = first("undoBtn", "undoButton");
    const redo = first("redoBtn", "redoButton");

    if (undo) {
      undo.disabled = state.historyIndex <= 0;
    }

    if (redo) {
      redo.disabled =
        state.historyIndex >= state.history.length - 1;
    }
  }

  // Add elements
  function addText() {
    createElement("text");
  }

  function addRectangle() {
    createElement("rectangle");
  }

  function addCircle() {
    createElement("circle");
  }

  // Upload image
  function addImage(file) {
    if (!file || !file.type.startsWith("image/")) return;

    const reader = new FileReader();

    reader.onload = () => {
      createElement("image", {
        src: reader.result,
        width: 320,
        height: 240
      });
    };

    reader.readAsDataURL(file);
  }

  // Delete selected element
  function deleteSelected() {
    if (!state.selected) return;

    const el = state.selected;

    state.selected = null;

    el.remove();

    loadElementProperties();
    refreshLayers();
    saveHistory();
  }

  // Duplicate selected element
  function duplicateSelected() {
    if (!state.selected) return;

    const clone = state.selected.cloneNode(true);

    state.elementCounter++;

    clone.dataset.id =
      `element-${Date.now()}-${state.elementCounter}`;

    clone.style.left =
      `${(parseFloat(clone.style.left) || 0) + 24}px`;

    clone.style.top =
      `${(parseFloat(clone.style.top) || 0) + 24}px`;

    clone.classList.remove("selected");

    canvas.appendChild(clone);

    attachElementEvents(clone);
    selectElement(clone);
    saveHistory();
  }

  // Change layer order
  function changeLayer(direction) {
    const el = state.selected;

    if (!el) return;

    const items = [
      ...canvas.querySelectorAll(".design-element")
    ];

    const index = items.indexOf(el);
    const next = index + direction;

    if (next < 0 || next >= items.length) return;

    if (direction > 0) {
      canvas.insertBefore(el, items[next].nextSibling);
    } else {
      canvas.insertBefore(el, items[next]);
    }

    items.forEach((item, i) => {
      item.style.zIndex = String(i + 1);
    });

    refreshLayers();
    saveHistory();
  }

  // Ready-made templates
  function applyTemplate(name) {
    canvas.innerHTML = "";
    state.selected = null;

    canvas.style.background = "#ffffff";

    const { width, height } = getDesignSize();

    const templates = {
      business: {
        bg: "#f3f4f6",
        title: "YOUR BUSINESS",
        subtitle: "A better way to grow",
        titleColor: "#111827",
        accent: "#4f46e5"
      },

      quote: {
        bg: "#111827",
        title: "“Believe in your ideas.”",
        subtitle: "Your daily inspiration",
        titleColor: "#ffffff",
        accent: "#fbbf24"
      },

      birthday: {
        bg: "#fff1f2",
        title: "HAPPY BIRTHDAY!",
        subtitle: "Wishing you a wonderful day",
        titleColor: "#9d174d",
        accent: "#fb7185"
      },

      minimal: {
        bg: "#ffffff",
        title: "MAKE IT SIMPLE.",
        subtitle: "Less, but better.",
        titleColor: "#111827",
        accent: "#111827"
      }
    };

    const t = templates[name] || templates.minimal;

    canvas.style.background = t.bg;

    createElement("rectangle", {
      left: width * 0.08,
      top: height * 0.12,
      width: width * 0.84,
      height: height * 0.76,
      color: "transparent"
    }).style.border = `3px solid ${t.accent}`;

    createElement("text", {
      left: width * 0.13,
      top: height * 0.36,
      text: t.title,
      fontSize: Math.max(32, width * 0.065),
      color: t.titleColor,
      fontWeight: "700"
    });

    createElement("text", {
      left: width * 0.14,
      top: height * 0.53,
      text: t.subtitle,
      fontSize: Math.max(20, width * 0.028),
      color: t.titleColor
    });

    saveHistory();
  }

  // Export design as PNG or JPG
  function downloadDesign(format = "png") {
    const originalTransform = canvas.style.transform;
    const originalPosition = canvas.style.position;

    canvas.style.transform = "none";
    canvas.style.position = "relative";

    const width = getDesignSize().width;
    const height = getDesignSize().height;

    const run = () => {
      if (typeof html2canvas !== "function") {
        alert(
          "The image export library did not load. Please check your internet connection and reload the page."
        );

        canvas.style.transform = originalTransform;
        return;
      }

      html2canvas(canvas, {
        backgroundColor: null,
        scale: 1,
        width,
        height,
        useCORS: true,
        allowTaint: false,
        logging: false
      })
        .then((output) => {
          const mime =
            format === "jpg" || format === "jpeg"
              ? "image/jpeg"
              : "image/png";

          const link = document.createElement("a");

          link.download =
            `social-post-${Date.now()}.${format === "jpeg" ? "jpg" : format}`;

          link.href = output.toDataURL(mime, 0.95);

          link.click();
        })
        .catch((error) => {
          console.error("Export failed:", error);
          alert("Could not export the design. Please try again.");
        })
        .finally(() => {
          canvas.style.transform = originalTransform;
          canvas.style.position = originalPosition;
          fitCanvas();
        });
    };

    requestAnimationFrame(run);
  }

  // Change canvas background
  function setBackground() {
    if (controls.backgroundGradient?.value) {
      canvas.style.background =
        controls.backgroundGradient.value;
    } else if (controls.backgroundColor?.value) {
      canvas.style.background =
        controls.backgroundColor.value;
    }

    saveHistory();
  }

  // Button event helper
  function bindClick(ids, callback) {
    const el = first(...ids);

    if (el) {
      el.addEventListener("click", callback);
    }
  }

  // Add text
  bindClick(
    ["addTextBtn", "addTextButton", "addText"],
    addText
  );

  // Add rectangle
  bindClick(
    ["addRectangleBtn", "addRectBtn", "addRectangle"],
    addRectangle
  );

  // Add circle
  bindClick(
    ["addCircleBtn", "addCircle"],
    addCircle
  );

  // Delete
  bindClick(
    ["deleteBtn", "deleteButton", "deleteElement"],
    deleteSelected
  );

  // Duplicate
  bindClick(
    ["duplicateBtn", "duplicateButton", "duplicateElement"],
    duplicateSelected
  );

  // Layer controls
  bindClick(
    ["bringForwardBtn", "bringForward"],
    () => changeLayer(1)
  );

  bindClick(
    ["sendBackwardBtn", "sendBackward"],
    () => changeLayer(-1)
  );

  // Undo and redo
  bindClick(
    ["undoBtn", "undoButton"],
    () => restoreHistory(state.historyIndex - 1)
  );

  bindClick(
    ["redoBtn", "redoButton"],
    () => restoreHistory(state.historyIndex + 1)
  );

  // Zoom controls
  bindClick(
    ["zoomInBtn", "zoomIn"],
    () => {
      state.zoom = Math.min(2, state.zoom + 0.1);
      fitCanvas();
    }
  );

  bindClick(
    ["zoomOutBtn", "zoomOut"],
    () => {
      state.zoom = Math.max(0.3, state.zoom - 0.1);
      fitCanvas();
    }
  );

  // Download controls
  bindClick(
    ["downloadBtn", "downloadButton", "exportBtn"],
    () => downloadDesign("png")
  );

  bindClick(
    ["downloadJpgBtn", "exportJpgBtn"],
    () => downloadDesign("jpg")
  );

  // Image upload button
  const uploadButton = first(
    "addImageBtn",
    "addImageButton",
    "uploadImageBtn"
  );

  if (uploadButton && controls.imageUpload) {
    uploadButton.addEventListener("click", () => {
      controls.imageUpload.click();
    });
  }

  if (controls.imageUpload) {
    controls.imageUpload.addEventListener("change", (event) => {
      addImage(event.target.files?.[0]);
      event.target.value = "";
    });
  }

  // Canvas format selection
  if (controls.format) {
    controls.format.addEventListener("change", () => {
      const value = controls.format.value.toLowerCase();
      const size = formats[value];

      if (size) {
        setCanvasSize(size[0], size[1]);
      }

      const custom = controls.customSize;

      if (custom) {
        custom.classList.toggle("hidden", !!size);
      }
    });
  }

  // Custom canvas size
  const applyCustomSize = () => {
    if (controls.width && controls.height) {
      setCanvasSize(
        controls.width.value,
        controls.height.value
      );
    }
  };

  bindClick(
    ["applySizeBtn", "customSizeBtn", "resizeCanvasBtn"],
    applyCustomSize
  );

  // Background colour
  if (controls.backgroundColor) {
    controls.backgroundColor.addEventListener("input", () => {
      canvas.style.background =
        controls.backgroundColor.value;

      saveHistorySoon();
    });
  }

  if (controls.backgroundGradient) {
    controls.backgroundGradient.addEventListener(
      "change",
      setBackground
    );
  }

  // Text editing
  if (controls.textInput) {
    controls.textInput.addEventListener("input", () => {
      if (state.selected?.dataset.type === "text") {
        state.selected.textContent =
          controls.textInput.value;

        refreshLayers();
        saveHistorySoon();
      }
    });
  }

  // Font family
  if (controls.fontFamily) {
    controls.fontFamily.addEventListener("change", () => {
      if (state.selected?.dataset.type === "text") {
        state.selected.style.fontFamily =
          controls.fontFamily.value;
      }

      saveHistorySoon();
    });
  }

  // Font size
  if (controls.fontSize) {
    controls.fontSize.addEventListener("input", () => {
      if (state.selected?.dataset.type === "text") {
        state.selected.style.fontSize =
          `${controls.fontSize.value}px`;
      }

      saveHistorySoon();
    });
  }

  // Text colour
  if (controls.textColor) {
    controls.textColor.addEventListener("input", () => {
      if (state.selected?.dataset.type === "text") {
        state.selected.style.color =
          controls.textColor.value;
      }

      saveHistorySoon();
    });
  }

  // Text alignment
  if (controls.textAlign) {
    controls.textAlign.addEventListener("change", () => {
      if (state.selected?.dataset.type === "text") {
        state.selected.style.textAlign =
          controls.textAlign.value;
      }

      saveHistory();
    });
  }

  // Opacity
  if (controls.opacity) {
    controls.opacity.addEventListener("input", () => {
      if (state.selected) {
        state.selected.style.opacity =
          String(Number(controls.opacity.value) / 100);
      }
    });

    controls.opacity.addEventListener("change", saveHistory);
  }

  // Template buttons
  $$("[data-template]").forEach((button) => {
    button.addEventListener("click", () => {
      applyTemplate(button.dataset.template);
    });
  });

  // Buttons using data-action
  $$("[data-action]").forEach((button) => {
    const actions = {
      "add-text": addText,
      "add-rectangle": addRectangle,
      "add-circle": addCircle,
      delete: deleteSelected,
      duplicate: duplicateSelected,
      "bring-forward": () => changeLayer(1),
      "send-backward": () => changeLayer(-1),
      undo: () => restoreHistory(state.historyIndex - 1),
      redo: () => restoreHistory(state.historyIndex + 1),
      download: () => downloadDesign("png"),
      "download-jpg": () => downloadDesign("jpg")
    };

    const action = actions[button.dataset.action];

    if (action) {
      button.addEventListener("click", action);
    }
  });

  // Language selection
  const languageSelect = first("languageSelect", "language");

  function changeLanguage(language) {
    state.language =
      translations[language] ? language : "en";

    const t = translations[state.language];

    const labelMap = {
      addTextBtn: t.addText,
      addTextButton: t.addText,
      addImageBtn: t.addImage,
      addImageButton: t.addImage,
      addRectangleBtn: t.addRectangle,
      addRectBtn: t.addRectangle,
      addCircleBtn: t.addCircle,
      deleteBtn: t.delete,
      duplicateBtn: t.duplicate,
      downloadBtn: t.download
    };

    Object.entries(labelMap).forEach(([id, text]) => {
      const el = byId(id);

      if (el) {
        el.textContent = text;
      }
    });

    const uploadLabel = $(".upload-btn");

    if (uploadLabel) {
      const textNode = [...uploadLabel.childNodes].find(
        node => node.nodeType === Node.TEXT_NODE
      );

      if (textNode) {
        textNode.textContent = ` ${t.upload}`;
      }
    }

    if (controls.textInput) {
      controls.textInput.placeholder = t.textPlaceholder;
    }

    refreshLayers();
  }

  if (languageSelect) {
    languageSelect.addEventListener("change", () => {
      changeLanguage(languageSelect.value);
    });

    changeLanguage(languageSelect.value || "en");
  }

  // Dark mode
  bindClick(
    ["themeToggle", "darkModeToggle", "themeBtn"],
    () => {
      state.dark = !state.dark;

      document.body.classList.toggle(
        "dark-mode",
        state.dark
      );

      document.documentElement.classList.toggle(
        "dark-mode",
        state.dark
      );
    }
  );

  // Deselect when clicking empty canvas
  canvas.addEventListener("pointerdown", (event) => {
    if (event.target === canvas) {
      selectElement(null);
    }
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", (event) => {
    const tag = document.activeElement?.tagName;

    const editing =
      tag === "INPUT" ||
      tag === "TEXTAREA" ||
      document.activeElement?.isContentEditable;

    if (
      (event.key === "Delete" || event.key === "Backspace") &&
      !editing
    ) {
      deleteSelected();
    }

    if (
      (event.ctrlKey || event.metaKey) &&
      event.key.toLowerCase() === "z"
    ) {
      event.preventDefault();

      restoreHistory(
        state.historyIndex + (event.shiftKey ? 1 : -1)
      );
    }

    if (
      (event.ctrlKey || event.metaKey) &&
      event.key.toLowerCase() === "d" &&
      !editing
    ) {
      event.preventDefault();
      duplicateSelected();
    }
  });

  // Refit canvas when window resizes
  window.addEventListener("resize", fitCanvas);

  // Initial setup
  if (!canvas.dataset.designWidth) {
    canvas.dataset.designWidth = "1080";
  }

  if (!canvas.dataset.designHeight) {
    canvas.dataset.designHeight = "1080";
  }

  if (!canvas.style.background) {
    canvas.style.background = "#ffffff";
  }

  canvas.style.position = "relative";
  canvas.style.overflow = "hidden";

  fitCanvas();
  refreshLayers();
  saveHistory();

})();
