
/* ==========================================
   SOCIAL MEDIA CREATOR STUDIO
   by bidyutscreations
   Main Application Engine
========================================== */

"use strict";

/* ==========================================
   1. ELEMENT REFERENCES
========================================== */

const $ = (id) => document.getElementById(id);

const canvasElement = $("designCanvas");

const canvas = new fabric.Canvas("designCanvas", {
  preserveObjectStacking: true,
  selection: true,
  backgroundColor: "#ffffff",
  stopContextMenu: true,
  fireRightClick: true
});

const stage = $("canvasStage");
const canvasArea = $("canvasArea");

let currentZoom = 1;
let selectedObject = null;
let history = [];
let historyIndex = -1;
let restoringHistory = false;
let notificationTimer = null;
let objectCounter = 0;
let activeLanguage = "en";

const MAX_HISTORY = 40;


/* ==========================================
   2. LANGUAGE SYSTEM
========================================== */

const translations = {
  en: {
    tools: "Tools",
    select: "Select",
    text: "Text",
    heading: "Heading",
    image: "Image",
    rectangle: "Rectangle",
    circle: "Circle",
    triangle: "Triangle",
    line: "Line",
    background: "Background",
    delete: "Delete",
    forward: "Forward",
    backward: "Backward",
    format: "Canvas Format",
    properties: "Properties",
    nothingSelected: "Nothing selected",
    selectElement: "Select an element on the canvas to edit its properties.",
    textSettings: "Text Settings",
    textContent: "Text Content",
    fontFamily: "Font Family",
    fontSize: "Font Size",
    textColor: "Text Colour",
    textAlign: "Alignment",
    fontStyle: "Font Style",
    opacity: "Opacity",
    imageSettings: "Image Settings",
    imageWidth: "Image Width",
    imageHeight: "Image Height",
    positionSize: "Position & Size",
    width: "Width",
    height: "Height",
    rotation: "Rotation",
    fillColor: "Fill Colour",
    borderColor: "Border Colour",
    layers: "Layers",
    canvasBackground: "Canvas Background",
    backgroundColor: "Background Colour",
    videoEditor: "Video Editor",
    videoDescription: "Create videos using images, clips, text and audio.",
    videoPreview: "Your video preview will appear here.",
    exportDesign: "Export Design",
    fileFormat: "File Format",
    quality: "Quality",
    transparentExport: "Transparent background (PNG only)",
    videoNotReady: "Video export will be implemented in the next stage.",
    saved: "Project saved.",
    opened: "Project opened successfully.",
    exported: "Design exported successfully.",
    deleted: "Object deleted.",
    copied: "Object duplicated.",
    noSelection: "Please select an object first.",
    imageAdded: "Image added.",
    textAdded: "Text added.",
    shapeAdded: "Shape added.",
    customApplied: "Custom canvas size applied.",
    invalidSize: "Enter a valid width and height.",
    transparent: "Transparent background enabled.",
    reset: "Canvas reset."
  },

  hi: {
    tools: "टूल्स",
    select: "चुनें",
    text: "टेक्स्ट",
    heading: "शीर्षक",
    image: "इमेज",
    rectangle: "आयत",
    circle: "वृत्त",
    triangle: "त्रिभुज",
    line: "रेखा",
    background: "बैकग्राउंड",
    delete: "हटाएँ",
    forward: "आगे",
    backward: "पीछे",
    format: "कैनवास आकार",
    properties: "प्रॉपर्टीज",
    nothingSelected: "कुछ भी चयनित नहीं",
    selectElement: "प्रॉपर्टीज बदलने के लिए कैनवास पर कोई ऑब्जेक्ट चुनें।",
    textSettings: "टेक्स्ट सेटिंग",
    textContent: "टेक्स्ट",
    fontFamily: "फॉन्ट",
    fontSize: "फॉन्ट आकार",
    textColor: "टेक्स्ट रंग",
    textAlign: "अलाइनमेंट",
    fontStyle: "फॉन्ट स्टाइल",
    opacity: "अपारदर्शिता",
    imageSettings: "इमेज सेटिंग",
    imageWidth: "इमेज चौड़ाई",
    imageHeight: "इमेज ऊँचाई",
    positionSize: "स्थान और आकार",
    width: "चौड़ाई",
    height: "ऊँचाई",
    rotation: "घुमाव",
    fillColor: "भराव रंग",
    borderColor: "बॉर्डर रंग",
    layers: "लेयर्स",
    canvasBackground: "कैनवास बैकग्राउंड",
    backgroundColor: "बैकग्राउंड रंग",
    videoEditor: "वीडियो एडिटर",
    videoDescription: "इमेज, वीडियो, टेक्स्ट और ऑडियो से वीडियो बनाएँ।",
    videoPreview: "वीडियो प्रीव्यू यहाँ दिखाई देगा।",
    exportDesign: "डिजाइन एक्सपोर्ट",
    fileFormat: "फाइल फॉर्मेट",
    quality: "क्वालिटी",
    transparentExport: "पारदर्शी बैकग्राउंड (केवल PNG)",
    videoNotReady: "वीडियो एक्सपोर्ट अगले चरण में बनाया जाएगा।",
    saved: "प्रोजेक्ट सेव हो गया।",
    opened: "प्रोजेक्ट खुल गया।",
    exported: "डिजाइन एक्सपोर्ट हो गया।",
    deleted: "ऑब्जेक्ट हटा दिया गया।",
    copied: "ऑब्जेक्ट की कॉपी बनाई गई।",
    noSelection: "पहले कोई ऑब्जेक्ट चुनें।",
    imageAdded: "इमेज जोड़ दी गई।",
    textAdded: "टेक्स्ट जोड़ दिया गया।",
    shapeAdded: "शेप जोड़ दिया गया।",
    customApplied: "कस्टम कैनवास आकार लागू हुआ।",
    invalidSize: "सही चौड़ाई और ऊँचाई दर्ज करें।",
    transparent: "पारदर्शी बैकग्राउंड चालू हुआ।",
    reset: "कैनवास रीसेट हो गया।"
  },

  as: {
    tools: "সঁজুলি",
    select: "নিৰ্বাচন",
    text: "লিখনি",
    heading: "শিৰোনাম",
    image: "ছবি",
    rectangle: "আয়তক্ষেত্ৰ",
    circle: "বৃত্ত",
    triangle: "ত্ৰিভুজ",
    line: "ৰেখা",
    background: "পটভূমি",
    delete: "মচি পেলাওক",
    forward: "আগলৈ",
    backward: "পিছলৈ",
    format: "কেনভাছৰ আকাৰ",
    properties: "বৈশিষ্ট্য",
    nothingSelected: "একো নিৰ্বাচিত হোৱা নাই",
    selectElement: "বৈশিষ্ট্য সলনি কৰিবলৈ কেনভাছৰ পৰা এটা বস্তু নিৰ্বাচন কৰক।",
    textSettings: "লিখনিৰ ছেটিংছ",
    textContent: "লিখনি",
    fontFamily: "ফণ্ট",
    fontSize: "ফণ্টৰ আকাৰ",
    textColor: "লিখনিৰ ৰং",
    textAlign: "সংৰেখন",
    fontStyle: "ফণ্টৰ শৈলী",
    opacity: "স্বচ্ছতা",
    imageSettings: "ছবিৰ ছেটিংছ",
    imageWidth: "ছবিৰ প্ৰস্থ",
    imageHeight: "ছবিৰ উচ্চতা",
    positionSize: "অৱস্থান আৰু আকাৰ",
    width: "প্ৰস্থ",
    height: "উচ্চতা",
    rotation: "ঘূৰ্ণন",
    fillColor: "ভৰ্তি ৰং",
    borderColor: "সীমাৰ ৰং",
    layers: "স্তৰসমূহ",
    canvasBackground: "কেনভাছৰ পটভূমি",
    backgroundColor: "পটভূমিৰ ৰং",
    videoEditor: "ভিডিঅ' এডিটৰ",
    videoDescription: "ছবি, ক্লিপ, লিখনি আৰু অডিঅ'ৰে ভিডিঅ' বনাওক।",
    videoPreview: "আপোনাৰ ভিডিঅ'ৰ পূৰ্বদৰ্শন ইয়াত দেখা যাব।",
    exportDesign: "ডিজাইন এক্সপৰ্ট",
    fileFormat: "ফাইলৰ ফৰ্মেট",
    quality: "মান",
    transparentExport: "স্বচ্ছ পটভূমি (কেৱল PNG)",
    videoNotReady: "ভিডিঅ' এক্সপৰ্ট পৰৱৰ্তী পৰ্যায়ত যোগ কৰা হ'ব।",
    saved: "প্ৰজেক্ট সংৰক্ষণ কৰা হ'ল।",
    opened: "প্ৰজেক্ট খোলা হ'ল।",
    exported: "ডিজাইন এক্সপৰ্ট কৰা হ'ল।",
    deleted: "বস্তুটো মচি পেলোৱা হ'ল।",
    copied: "বস্তুটোৰ নকল কৰা হ'ল।",
    noSelection: "প্ৰথমে এটা বস্তু নিৰ্বাচন কৰক।",
    imageAdded: "ছবি যোগ কৰা হ'ল।",
    textAdded: "লিখনি যোগ কৰা হ'ল।",
    shapeAdded: "আকৃতি যোগ কৰা হ'ল।",
    customApplied: "নিজৰ পছন্দৰ কেনভাছৰ আকাৰ প্ৰয়োগ কৰা হ'ল।",
    invalidSize: "শুদ্ধ প্ৰস্থ আৰু উচ্চতা দিয়ক।",
    transparent: "স্বচ্ছ পটভূমি সক্ৰিয় কৰা হ'ল।",
    reset: "কেনভাছ পুনৰ ছেট কৰা হ'ল।"
  }
};

function t(key) {
  return translations[activeLanguage]?.[key] ||
         translations.en[key] ||
         key;
}

function changeLanguage(language) {
  activeLanguage = translations[language] ? language : "en";

  document.documentElement.lang = activeLanguage;

  document.querySelectorAll("[data-i18n]").forEach(element => {
    const key = element.dataset.i18n;

    if (translations[activeLanguage][key]) {
      element.textContent = t(key);
    }
  });

  showNotification(
    activeLanguage === "as" ? "ভাষা সলনি কৰা হ'ল।" :
    activeLanguage === "hi" ? "भाषा बदल दी गई।" :
    "Language changed."
  );
}

$("languageSelect").addEventListener("change", event => {
  changeLanguage(event.target.value);
});


/* ==========================================
   3. NOTIFICATIONS
========================================== */

function showNotification(message) {
  const notification = $("notification");

  notification.textContent = message;
  notification.classList.add("show");

  clearTimeout(notificationTimer);

  notificationTimer = setTimeout(() => {
    notification.classList.remove("show");
  }, 2500);
}


/* ==========================================
   4. OBJECT IDENTIFICATION
========================================== */

function identifyObject(object) {
  if (!object) return;

  if (!object.objectId) {
    objectCounter++;
    object.objectId = "object-" + objectCounter;
  }

  if (!object.objectName) {
    object.objectName =
      object.type === "image" ? "Image" :
      object.type === "textbox" || object.type === "i-text" ?
        "Text" :
      object.type === "rect" ? "Rectangle" :
      object.type === "circle" ? "Circle" :
      object.type === "triangle" ? "Triangle" :
      object.type === "line" ? "Line" :
      "Object";
  }
}

function getObjectName(object) {
  identifyObject(object);
  return object.objectName;
}

function getSelected() {
  return canvas.getActiveObject();
}


/* ==========================================
   5. CANVAS SIZE AND ZOOM
========================================== */

const formats = {
  "1080x1080": [1080, 1080],
  "1080x1350": [1080, 1350],
  "1080x1920": [1080, 1920],
  "1280x720": [1280, 720],
  "1200x630": [1200, 630],
  "1640x624": [1640, 624],
  "1000x1500": [1000, 1500]
};

function resizeCanvas(width, height) {
  width = Math.round(Number(width));
  height = Math.round(Number(height));

  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width < 100 ||
    height < 100 ||
    width > 5000 ||
    height > 5000
  ) {
    showNotification(t("invalidSize"));
    return false;
  }

  canvas.setDimensions({
    width,
    height
  });

  $("canvasDimensions").textContent =
    `${width} × ${height} px`;

  updateCanvasZoom();
  canvas.requestRenderAll();
  saveHistory();

  return true;
}

function updateCanvasZoom() {
  const availableWidth = Math.max(150, canvasArea.clientWidth - 80);
  const availableHeight = Math.max(150, canvasArea.clientHeight - 80);

  const fitZoom = Math.min(
    availableWidth / canvas.getWidth(),
    availableHeight / canvas.getHeight(),
    1
  );

  currentZoom = Math.max(0.05, Math.min(2, fitZoom));

  applyZoom();
}

function applyZoom() {
  const displayWidth = canvas.getWidth() * currentZoom;
  const displayHeight = canvas.getHeight() * currentZoom;

  const container = canvas.wrapperEl;

  if (container) {
    container.style.width = displayWidth + "px";
    container.style.height = displayHeight + "px";

    container.style.transform = "none";

    const lower = canvas.lowerCanvasEl;
    const upper = canvas.upperCanvasEl;

    [lower, upper].forEach(element => {
      element.style.width = displayWidth + "px";
      element.style.height = displayHeight + "px";
    });

    canvas.calcOffset();
  }

  stage.style.width = displayWidth + "px";
  stage.style.height = displayHeight + "px";

  $("zoomLabel").textContent =
    Math.round(currentZoom * 100) + "%";
}

function setZoom(value) {
  currentZoom = Math.max(0.05, Math.min(2, value));
  applyZoom();
}

$("formatSelect").addEventListener("change", event => {
  const value = event.target.value;

  if (formats[value]) {
    resizeCanvas(...formats[value]);
  }
});

$("applyCustomSizeBtn").addEventListener("click", () => {
  const width = $("customWidth").value;
  const height = $("customHeight").value;

  if (resizeCanvas(width, height)) {
    $("formatSelect").value = "custom";
    showNotification(t("customApplied"));
  }
});

$("zoomInBtn").addEventListener("click", () => {
  setZoom(currentZoom + 0.1);
});

$("zoomOutBtn").addEventListener("click", () => {
  setZoom(currentZoom - 0.1);
});

$("fitCanvasBtn").addEventListener("click", updateCanvasZoom);

window.addEventListener("resize", updateCanvasZoom);


/* ==========================================
   6. HISTORY: UNDO AND REDO
========================================== */

function saveHistory() {
  if (restoringHistory) return;

  const state = JSON.stringify(canvas.toJSON([
    "objectId",
    "objectName",
    "lockMovementX",
    "lockMovementY",
    "lockScalingX",
    "lockScalingY",
    "visible"
  ]));

  if (historyIndex >= 0 && history[historyIndex] === state) {
    return;
  }

  history = history.slice(0, historyIndex + 1);
  history.push(state);

  if (history.length > MAX_HISTORY) {
    history.shift();
  }

  historyIndex = history.length - 1;
}

function restoreHistory(index) {
  if (index < 0 || index >= history.length) return;

  restoringHistory = true;

  const state = history[index];

  canvas.discardActiveObject();

  canvas.loadFromJSON(state, () => {
    historyIndex = index;
    restoringHistory = false;

    canvas.getObjects().forEach(identifyObject);

    canvas.requestRenderAll();
    updateProperties();
    refreshLayers();
    updateCanvasZoom();
  });
}

function undo() {
  if (historyIndex > 0) {
    restoreHistory(historyIndex - 1);
  }
}

function redo() {
  if (historyIndex < history.length - 1) {
    restoreHistory(historyIndex + 1);
  }
}

$("undoBtn").addEventListener("click", undo);
$("redoBtn").addEventListener("click", redo);


/* ==========================================
   7. ADD TEXT
========================================== */

function addText(text = "Your Text Here", heading = false) {
  const object = new fabric.IText(text, {
    left: canvas.getWidth() / 2,
    top: canvas.getHeight() / 2,
    originX: "center",
    originY: "center",
    fontFamily: "Arial",
    fontSize: heading ? 100 : 60,
    fill: "#111111",
    fontWeight: heading ? "bold" : "normal",
    textAlign: "center",
    editable: true,
    padding: 5,
    cornerStyle: "circle",
    cornerColor: "#6c5ce7",
    transparentCorners: false
  });

  identifyObject(object);
  object.objectName = heading ? "Heading" : "Text";

  canvas.add(object);
  canvas.setActiveObject(object);
  canvas.requestRenderAll();

  updateProperties();
  refreshLayers();
  saveHistory();

  showNotification(t("textAdded"));
}

$("addTextBtn").addEventListener("click", () => addText());
$("addHeadingBtn").addEventListener("click", () => {
  addText("Your Heading", true);
});


/* ==========================================
   8. ADD SHAPES
========================================== */

function addShape(type) {
  const centerX = canvas.getWidth() / 2;
  const centerY = canvas.getHeight() / 2;

  let object;

  const common = {
    left: centerX,
    top: centerY,
    originX: "center",
    originY: "center",
    fill: "#6c5ce7",
    stroke: "#4030b0",
    strokeWidth: 2,
    cornerColor: "#6c5ce7",
    transparentCorners: false
  };

  if (type === "rect") {
    object = new fabric.Rect({
      ...common,
      width: 300,
      height: 180,
      rx: 8,
      ry: 8
    });
    object.objectName = "Rectangle";
  }

  if (type === "circle") {
    object = new fabric.Circle({
      ...common,
      radius: 110
    });
    object.objectName = "Circle";
  }

  if (type === "triangle") {
    object = new fabric.Triangle({
      ...common,
      width: 230,
      height: 210
    });
    object.objectName = "Triangle";
  }

  if (type === "line") {
    object = new fabric.Line(
      [-130, 0, 130, 0],
      {
        ...common,
        fill: "transparent",
        stroke: "#111111",
        strokeWidth: 8
      }
    );
    object.objectName = "Line";
  }

  if (!object) return;

  identifyObject(object);

  canvas.add(object);
  canvas.setActiveObject(object);
  canvas.requestRenderAll();

  updateProperties();
  refreshLayers();
  saveHistory();

  showNotification(t("shapeAdded"));
}

$("addRectBtn").addEventListener("click", () => addShape("rect"));
$("addCircleBtn").addEventListener("click", () => addShape("circle"));
$("addTriangleBtn").addEventListener("click", () => addShape("triangle"));
$("addLineBtn").addEventListener("click", () => addShape("line"));


/* ==========================================
   9. IMAGE UPLOAD
========================================== */

$("uploadImageBtn").addEventListener("click", () => {
  $("imageInput").click();
});

$("imageInput").addEventListener("change", event => {
  const files = Array.from(event.target.files || []);

  files.forEach(file => {
    if (!file.type.startsWith("image/")) return;

    const reader = new FileReader();

    reader.onload = result => {
      fabric.Image.fromURL(result.target.result, image => {
        const maxWidth = canvas.getWidth() * 0.75;
        const maxHeight = canvas.getHeight() * 0.75;

        const scale = Math.min(
          maxWidth / image.width,
          maxHeight / image.height,
          1
        );

        image.set({
          left: canvas.getWidth() / 2,
          top: canvas.getHeight() / 2,
          originX: "center",
          originY: "center",
          scaleX: scale,
          scaleY: scale,
          cornerStyle: "circle",
          cornerColor: "#6c5ce7",
          transparentCorners: false
        });

        identifyObject(image);
        image.objectName = file.name || "Image";

        canvas.add(image);
        canvas.setActiveObject(image);

        canvas.requestRenderAll();
        updateProperties();
        refreshLayers();
        saveHistory();

        showNotification(t("imageAdded"));
      });
    };

    reader.readAsDataURL(file);
  });

  event.target.value = "";
});


/* ==========================================
   10. SELECTION AND PROPERTY PANELS
========================================== */

function updateProperties() {
  selectedObject = getSelected();

  const object = selectedObject;

  $("noSelectionMessage").hidden = !!object;
  $("textProperties").hidden = true;
  $("imageProperties").hidden = true;
  $("transformProperties").hidden = !object;

  $("selectionStatus").textContent = object
    ? getObjectName(object)
    : t("nothingSelected");

  if (!object) {
    refreshLayers();
    return;
  }

  if (
    object.type === "i-text" ||
    object.type === "textbox" ||
    object.type === "text"
  ) {
    $("textProperties").hidden = false;

    $("textContent").value = object.text || "";
    $("fontFamily").value = object.fontFamily || "Arial";
    $("fontSize").value = object.fontSize || 60;
    $("textColor").value = safeColor(object.fill, "#111111");
    $("textAlign").value = object.textAlign || "left";
    $("textOpacity").value = Math.round((object.opacity ?? 1) * 100);
  }

  if (object.type === "image") {
    $("imageProperties").hidden = false;

    $("imageWidth").value = Math.round(object.getScaledWidth());
    $("imageHeight").value = Math.round(object.getScaledHeight());
    $("imageOpacity").value = Math.round((object.opacity ?? 1) * 100);
  }

  $("objectX").value = Math.round(object.left || 0);
  $("objectY").value = Math.round(object.top || 0);

  $("objectWidth").value = Math.round(object.getScaledWidth());
  $("objectHeight").value = Math.round(object.getScaledHeight());

  $("objectRotation").value = Math.round(object.angle || 0);

  $("objectFill").value = safeColor(object.fill, "#6c5ce7");
  $("objectStroke").value = safeColor(object.stroke, "#000000");

  refreshLayers();
}

function safeColor(color, fallback) {
  if (typeof color !== "string") return fallback;

  if (/^#[0-9a-f]{6}$/i.test(color)) {
    return color;
  }

  return fallback;
}

canvas.on("selection:created", updateProperties);
canvas.on("selection:updated", updateProperties);

canvas.on("selection:cleared", () => {
  selectedObject = null;
  updateProperties();
});

canvas.on("object:modified", () => {
  updateProperties();
  refreshLayers();
  saveHistory();
});

canvas.on("text:changed", () => {
  saveHistory();
  refreshLayers();
});


/* ==========================================
   11. TEXT PROPERTY CONTROLS
========================================== */

function updateSelected(property, value) {
  const object = getSelected();

  if (!object) {
    showNotification(t("noSelection"));
    return;
  }

  object.set(property, value);
  object.setCoords();

  canvas.requestRenderAll();
  updateProperties();
  refreshLayers();
  saveHistory();
}

$("textContent").addEventListener("input", event => {
  const object = getSelected();

  if (object && ["i-text", "textbox", "text"].includes(object.type)) {
    object.set("text", event.target.value);
    canvas.requestRenderAll();
    saveHistory();
  }
});

$("fontFamily").addEventListener("change", event => {
  updateSelected("fontFamily", event.target.value);
});

$("fontSize").addEventListener("change", event => {
  const size = Math.max(1, Math.min(500, Number(event.target.value)));
  updateSelected("fontSize", size);
});

$("textColor").addEventListener("input", event => {
  updateSelected("fill", event.target.value);
});

$("textAlign").addEventListener("change", event => {
  updateSelected("textAlign", event.target.value);
});

$("textOpacity").addEventListener("input", event => {
  updateSelected("opacity", Number(event.target.value) / 100);
});

$("boldBtn").addEventListener("click", () => {
  const object = getSelected();
  if (!object) return;

  updateSelected(
    "fontWeight",
    object.fontWeight === "bold" ? "normal" : "bold"
  );
});

$("italicBtn").addEventListener("click", () => {
  const object = getSelected();
  if (!object) return;

  updateSelected(
    "fontStyle",
    object.fontStyle === "italic" ? "normal" : "italic"
  );
});

$("underlineBtn").addEventListener("click", () => {
  const object = getSelected();
  if (!object) return;

  updateSelected("underline", !object.underline);
});


/* ==========================================
   12. IMAGE PROPERTY CONTROLS
========================================== */

$("imageWidth").addEventListener("change", event => {
  const object = getSelected();
  if (!object || object.type !== "image") return;

  const width = Number(event.target.value);
  if (width <= 0) return;

  object.scaleToWidth(width);
  object.setCoords();

  canvas.requestRenderAll();
  updateProperties();
  saveHistory();
});

$("imageHeight").addEventListener("change", event => {
  const object = getSelected();
  if (!object || object.type !== "image") return;

  const height = Number(event.target.value);
  if (height <= 0) return;

  object.scaleToHeight(height);
  object.setCoords();

  canvas.requestRenderAll();
  updateProperties();
  saveHistory();
});

$("imageOpacity").addEventListener("input", event => {
  updateSelected("opacity", Number(event.target.value) / 100);
});

$("rotateLeftBtn").addEventListener("click", () => {
  const object = getSelected();
  if (!object) return;

  object.rotate((object.angle || 0) - 90);
  object.setCoords();
  canvas.requestRenderAll();
  updateProperties();
  saveHistory();
});

$("rotateRightBtn").addEventListener("click", () => {
  const object = getSelected();
  if (!object) return;

  object.rotate((object.angle || 0) + 90);
  object.setCoords();
  canvas.requestRenderAll();
  updateProperties();
  saveHistory();
});

$("flipHorizontalBtn").addEventListener("click", () => {
  const object = getSelected();
  if (!object || object.type !== "image") return;

  object.set("flipX", !object.flipX);
  canvas.requestRenderAll();
  saveHistory();
});

$("flipVerticalBtn").addEventListener("click", () => {
  const object = getSelected();
  if (!object || object.type !== "image") return;

  object.set("flipY", !object.flipY);
  canvas.requestRenderAll();
  saveHistory();
});

$("cropImageBtn").addEventListener("click", () => {
  const object = getSelected();

  if (!object || object.type !== "image") {
    showNotification(t("noSelection"));
    return;
  }

  showNotification(
    "Crop mode is planned for a later editing update."
  );
});


/* ==========================================
   13. POSITION AND SIZE CONTROLS
========================================== */

$("objectX").addEventListener("change", event => {
  updateSelected("left", Number(event.target.value));
});

$("objectY").addEventListener("change", event => {
  updateSelected("top", Number(event.target.value));
});

$("objectWidth").addEventListener("change", event => {
  const object = getSelected();
  if (!object) return;

  const width = Number(event.target.value);
  if (width <= 0) return;

  object.scaleToWidth(width);
  object.setCoords();

  canvas.requestRenderAll();
  updateProperties();
  saveHistory();
});

$("objectHeight").addEventListener("change", event => {
  const object = getSelected();
  if (!object) return;

  const height = Number(event.target.value);
  if (height <= 0) return;

  object.scaleToHeight(height);
  object.setCoords();

  canvas.requestRenderAll();
  updateProperties();
  saveHistory();
});

$("objectRotation").addEventListener("change", event => {
  updateSelected("angle", Number(event.target.value));
});

$("objectFill").addEventListener("input", event => {
  updateSelected("fill", event.target.value);
});

$("objectStroke").addEventListener("input", event => {
  updateSelected("stroke", event.target.value);
});


/* ==========================================
   14. DUPLICATE AND DELETE
========================================== */

function deleteSelected() {
  const object = getSelected();

  if (!object) {
    showNotification(t("noSelection"));
    return;
  }

  if (object.type === "activeSelection") {
    object.getObjects().forEach(item => canvas.remove(item));
  } else {
    canvas.remove(object);
  }

  canvas.discardActiveObject();
  canvas.requestRenderAll();

  updateProperties();
  refreshLayers();
  saveHistory();

  showNotification(t("deleted"));
}

function duplicateSelected() {
  const object = getSelected();

  if (!object) {
    showNotification(t("noSelection"));
    return;
  }

  object.clone(clone => {
    clone.set({
      left: (object.left || 0) + 25,
      top: (object.top || 0) + 25
    });

    clone.setCoords();
    identifyObject(clone);
    clone.objectName = getObjectName(object) + " Copy";

    canvas.add(clone);
    canvas.setActiveObject(clone);
    canvas.requestRenderAll();

    updateProperties();
    refreshLayers();
    saveHistory();

    showNotification(t("copied"));
  });
}

$("deleteSelectedBtn").addEventListener("click", deleteSelected);


/* ==========================================
   15. LAYER ORDER
========================================== */

$("bringForwardBtn").addEventListener("click", () => {
  const object = getSelected();
  if (!object) return;

  canvas.bringForward(object);
  canvas.requestRenderAll();
  refreshLayers();
  saveHistory();
});

$("sendBackwardBtn").addEventListener("click", () => {
  const object = getSelected();
  if (!object) return;

  canvas.sendBackwards(object);
  canvas.requestRenderAll();
  refreshLayers();
  saveHistory();
});

function refreshLayers() {
  const list = $("layersList");
  list.innerHTML = "";

  const objects = canvas.getObjects().slice().reverse();

  if (!objects.length) {
    list.innerHTML = '<p class="muted">No layers yet</p>';
    return;
  }

  objects.forEach(object => {
    identifyObject(object);

    const item = document.createElement("div");
    item.className = "layer-item";

    if (object === getSelected()) {
      item.classList.add("selected");
    }

    const name = document.createElement("span");
    name.className = "layer-name";
    name.textContent = getObjectName(object);

    const visibility = document.createElement("button");
    visibility.className = "layer-action";
    visibility.type = "button";
    visibility.textContent = object.visible ? "◉" : "○";
    visibility.title = "Show / Hide";

    visibility.addEventListener("click", event => {
      event.stopPropagation();

      object.visible = !object.visible;

      canvas.requestRenderAll();
      refreshLayers();
      saveHistory();
    });

    const lock = document.createElement("button");
    lock.className = "layer-action";
    lock.type = "button";
    lock.textContent = object.lockMovementX ? "🔒" : "🔓";
    lock.title = "Lock / Unlock";

    lock.addEventListener("click", event => {
      event.stopPropagation();

      const locked = !object.lockMovementX;

      object.set({
        lockMovementX: locked,
        lockMovementY: locked,
        lockScalingX: locked,
        lockScalingY: locked,
        lockRotation: locked,
        selectable: !locked,
        evented: !locked
      });

      refreshLayers();
      canvas.requestRenderAll();
      saveHistory();
    });

    item.addEventListener("click", () => {
      canvas.setActiveObject(object);
      canvas.requestRenderAll();
      updateProperties();
    });

    item.append(name, visibility, lock);
    list.appendChild(item);
  });
}

$("refreshLayersBtn").addEventListener("click", refreshLayers);


/* ==========================================
   16. BACKGROUND COLOUR
========================================== */

$("canvasBackground").addEventListener("input", event => {
  canvas.backgroundColor = event.target.value;
  canvas.requestRenderAll();
  saveHistory();
});

$("transparentBackgroundBtn").addEventListener("click", () => {
  canvas.backgroundColor = null;
  canvas.requestRenderAll();
  saveHistory();

  showNotification(t("transparent"));
});


/* ==========================================
   17. PROJECT SAVE AND OPEN
========================================== */

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function saveProject() {
  const project = {
    application: "Social Media Creator Studio",
    version: 1,
    width: canvas.getWidth(),
    height: canvas.getHeight(),
    language: activeLanguage,
    canvas: canvas.toJSON([
      "objectId",
      "objectName",
      "lockMovementX",
      "lockMovementY",
      "lockScalingX",
      "lockScalingY",
      "visible"
    ])
  };

  const blob = new Blob(
    [JSON.stringify(project, null, 2)],
    { type: "application/json" }
  );

  downloadBlob(blob, "creator-studio-project.json");

  showNotification(t("saved"));
}

function openProjectFile(file) {
  if (!file) return;

  const reader = new FileReader();

  reader.onload = event => {
    try {
      const project = JSON.parse(event.target.result);

      if (
        !project.canvas ||
        !project.width ||
        !project.height
      ) {
        throw new Error("Invalid project file");
      }

      restoringHistory = true;

      canvas.discardActiveObject();

      canvas.setDimensions({
        width: project.width,
        height: project.height
      });

      canvas.loadFromJSON(project.canvas, () => {
        restoringHistory = false;

        if (project.language && translations[project.language]) {
          $("languageSelect").value = project.language;
          changeLanguage(project.language);
        }

        $("canvasDimensions").textContent =
          `${project.width} × ${project.height} px`;

        canvas.getObjects().forEach(identifyObject);

        canvas.requestRenderAll();
        updateCanvasZoom();
        updateProperties();
        refreshLayers();

        history = [];
        historyIndex = -1;
        saveHistory();

        showNotification(t("opened"));
      });
    } catch (error) {
      console.error(error);
      showNotification("Unable to open this project file.");
    }
  };

  reader.readAsText(file);
}

$("saveProjectBtn").addEventListener("click", saveProject);

$("openProjectBtn").addEventListener("click", () => {
  $("projectFileInput").click();
});

$("projectFileInput").addEventListener("change", event => {
  openProjectFile(event.target.files[0]);
  event.target.value = "";
});


/* ==========================================
   18. DESIGN EXPORT
========================================== */

$("exportBtn").addEventListener("click", () => {
  $("exportModal").hidden = false;
});

$("closeExportModal").addEventListener("click", () => {
  $("exportModal").hidden = true;
});

$("downloadDesignBtn").addEventListener("click", () => {
  const format = $("exportFormat").value;
  const quality = Number($("exportQuality").value);
  const transparent = $("transparentExport").checked;

  const background = canvas.backgroundColor;

  if (transparent && format !== "png") {
    showNotification("Transparent export requires PNG.");
    return;
  }

  if (transparent) {
    canvas.backgroundColor = null;
  }

  const dataURL = canvas.toDataURL({
    format,
    quality,
    multiplier: 1,
    enableRetinaScaling: false
  });

  canvas.backgroundColor = background;
  canvas.requestRenderAll();

  const extension = format === "jpeg" ? "jpg" : "png";

  const link = document.createElement("a");
  link.href = dataURL;
  link.download = `creator-studio-design.${extension}`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  $("exportModal").hidden = true;

  showNotification(t("exported"));
});


/* ==========================================
   19. VIDEO EDITOR PANEL
========================================== */

$("toggleVideoEditorBtn").addEventListener("click", () => {
  const content = $("videoEditorContent");

  content.hidden = !content.hidden;

  $("toggleVideoEditorBtn").textContent =
    content.hidden ? "Open Video Editor" : "Close Video Editor";
});


/* ==========================================
   20. VIDEO MEDIA IMPORT
========================================== */

const videoMedia = [];
const audioMedia = [];

function addMediaToTrack(file, type) {
  const url = URL.createObjectURL(file);

  const item = {
    file,
    url,
    type,
    name: file.name
  };

  if (type === "audio") {
    audioMedia.push(item);
  } else {
    videoMedia.push(item);
  }

  renderMediaTracks();

  if (type === "video") {
    const preview = $("videoPreview");

    if (file.type.startsWith("video/")) {
      preview.src = url;
      preview.load();
    } else if (file.type.startsWith("image/")) {
      preview.poster = url;
    }
  }
}

function renderMediaTracks() {
  $("mediaTrack").innerHTML = "";
  $("audioTrack").innerHTML = "";

  if (!videoMedia.length) {
    $("mediaTrack").textContent = "Add media to begin";
  }

  videoMedia.forEach(item => {
    const chip = document.createElement("span");
    chip.textContent = item.name;
    chip.style.display = "inline-block";
    chip.style.padding = "5px 8px";
    chip.style.margin = "3px";
    chip.style.background = "#eeeaff";
    chip.style.borderRadius = "5px";
    chip.style.color = "#5545d0";

    $("mediaTrack").appendChild(chip);
  });

  if (!audioMedia.length) {
    $("audioTrack").textContent = "Audio clips";
  }

  audioMedia.forEach(item => {
    const chip = document.createElement("span");
    chip.textContent = item.name;
    chip.style.display = "inline-block";
    chip.style.padding = "5px 8px";
    chip.style.margin = "3px";
    chip.style.background = "#e0f2fe";
    chip.style.borderRadius = "5px";

    $("audioTrack").appendChild(chip);
  });
}

$("videoMediaInput").addEventListener("change", event => {
  Array.from(event.target.files || []).forEach(file => {
    if (
      file.type.startsWith("image/") ||
      file.type.startsWith("video/")
    ) {
      addMediaToTrack(file, "video");
    }
  });

  event.target.value = "";
});

$("audioInput").addEventListener("change", event => {
  Array.from(event.target.files || []).forEach(file => {
    if (file.type.startsWith("audio/")) {
      addMediaToTrack(file, "audio");
    }
  });

  event.target.value = "";
});

$("addVideoTextBtn").addEventListener("click", () => {
  addText("Video Text");
  $("textTrack").textContent = "Text added to design canvas";
});

$("exportVideoBtn").addEventListener("click", () => {
  showNotification(t("videoNotReady"));
});


/* ==========================================
   21. KEYBOARD SHORTCUTS
========================================== */

document.addEventListener("keydown", event => {
  const tag = event.target.tagName;

  const typing =
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    event.target.isContentEditable;

  if (typing) return;

  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
    event.preventDefault();
    undo();
  }

  if (
    (event.ctrlKey || event.metaKey) &&
    event.key.toLowerCase() === "y"
  ) {
    event.preventDefault();
    redo();
  }

  if (
    (event.ctrlKey || event.metaKey) &&
    event.key.toLowerCase() === "d"
  ) {
    event.preventDefault();
    duplicateSelected();
  }

  if (
    (event.ctrlKey || event.metaKey) &&
    event.key.toLowerCase() === "s"
  ) {
    event.preventDefault();
    saveProject();
  }

  if (event.key === "Delete" || event.key === "Backspace") {
    event.preventDefault();
    deleteSelected();
  }

  if (event.key === "Escape") {
    canvas.discardActiveObject();
    canvas.requestRenderAll();
    updateProperties();
  }
});


/* ==========================================
   22. CANVAS EVENTS
========================================== */

canvas.on("object:added", event => {
  if (restoringHistory) return;

  if (event.target) {
    identifyObject(event.target);
  }

  refreshLayers();
});

canvas.on("object:removed", () => {
  if (!restoringHistory) {
    refreshLayers();
  }
});


/* ==========================================
   23. INITIAL APPLICATION SETUP
========================================== */

function initializeApp() {
  canvas.setDimensions({
    width: 1080,
    height: 1920
  });

  canvas.backgroundColor = "#ffffff";

  $("canvasDimensions").textContent = "1080 × 1920 px";
  $("formatSelect").value = "1080x1920";

  $("languageSelect").value = "en";

  canvas.requestRenderAll();

  updateCanvasZoom();
  updateProperties();
  refreshLayers();

  saveHistory();

  console.log("Social Media Creator Studio initialized.");
}

initializeApp();
