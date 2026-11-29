
/* =========================================
   SOCIAL MEDIA POST MAKER
   Created by Bidyut
   bidyutscreations
========================================= */

const canvas = document.getElementById("designCanvas");
const canvasWrapper = document.getElementById("canvasWrapper");
const placeholder = document.getElementById("canvasPlaceholder");

const elementsPanel = document.getElementById("elementControls");
const noSelection = document.getElementById("noSelection");
const layersList = document.getElementById("layersList");

const $ = (id) => document.getElementById(id);

let selectedElement = null;
let elements = [];
let elementCounter = 0;

let canvasWidth = 1080;
let canvasHeight = 1080;
let displayScale = 0.5;
let zoom = 1;

let undoStack = [];
let redoStack = [];

let dragData = null;
let historyTimer = null;

/* =========================================
   CANVAS SIZE AND DISPLAY
========================================= */

function updateCanvasSize() {
  const maxDisplay = 540;

  displayScale = Math.min(
    maxDisplay / canvasWidth,
    maxDisplay / canvasHeight
  );

  const displayWidth = canvasWidth * displayScale;
  const displayHeight = canvasHeight * displayScale;

  canvas.style.width = displayWidth + "px";
  canvas.style.height = displayHeight + "px";

  canvasWrapper.style.width = displayWidth + "px";
  canvasWrapper.style.height = displayHeight + "px";

  $("canvasDimensions").textContent =
    `${canvasWidth} × ${canvasHeight} px`;

  updateZoom();
}

function updateZoom() {
  canvas.style.transform = `scale(${zoom})`;
  $("zoomLevel").textContent = Math.round(zoom * 100) + "%";
}

/* =========================================
   HISTORY: UNDO AND REDO
========================================= */

function getSnapshot() {
  return {
    canvasWidth,
    canvasHeight,
    background: canvas.style.background,
    backgroundColor: canvas.style.backgroundColor,
    elements: elements.map(element => ({
      id: element.id,
      type: element.type,
      text: element.textContent,
      style: element.getAttribute("style"),
      src: element.dataset.src || "",
      shape: element.dataset.shape || ""
    }))
  };
}

function saveHistory() {
  const snapshot = JSON.stringify(getSnapshot());

  if (undoStack[undoStack.length - 1] === snapshot) return;

  undoStack.push(snapshot);

  if (undoStack.length > 50) {
    undoStack.shift();
  }

  redoStack = [];
}

function restoreSnapshot(snapshotString) {
  const snapshot = JSON.parse(snapshotString);

  canvasWidth = snapshot.canvasWidth;
  canvasHeight = snapshot.canvasHeight;

  canvas.style.background = snapshot.background || "";
  canvas.style.backgroundColor = snapshot.backgroundColor || "";

  elements.forEach(element => element.remove());
  elements = [];
  selectedElement = null;

  snapshot.elements.forEach(item => {
    const element = document.createElement("div");

    element.id = item.id;
    element.className = "design-element";
    element.dataset.type = item.type;
    element.dataset.shape = item.shape || "";
    element.dataset.src = item.src || "";

    if (item.style) {
      element.setAttribute("style", item.style);
    }

    if (item.type === "image") {
      const image = document.createElement("img");
      image.src = item.src;
      image.alt = "Uploaded design image";
      image.className = "design-image";
      image.draggable = false;
      image.style.width = "100%";
      image.style.height = "100%";
      image.style.display = "block";
      element.appendChild(image);
    } else {
      element.textContent = item.text;
    }

    canvas.appendChild(element);
    elements.push(element);
    attachElementEvents(element);
  });

  updateCanvasSize();
  updatePlaceholder();
  updateLayers();
  updateProperties();
}

function undo() {
  if (undoStack.length <= 1) return;

  redoStack.push(undoStack.pop());

  restoreSnapshot(undoStack[undoStack.length - 1]);
}

function redo() {
  if (!redoStack.length) return;

  const snapshot = redoStack.pop();
  undoStack.push(snapshot);

  restoreSnapshot(snapshot);
}

$("undoBtn").addEventListener("click", undo);
$("redoBtn").addEventListener("click", redo);

/* =========================================
   PLACEHOLDER
========================================= */

function updatePlaceholder() {
  placeholder.style.display =
    elements.length === 0 ? "flex" : "none";
}

/* =========================================
   CREATE TEXT
========================================= */

function addText(text = "Your text here", options = {}) {
  const element = document.createElement("div");

  elementCounter++;

  element.id = "element-" + elementCounter;
  element.className = "design-element design-text";
  element.dataset.type = "text";

  element.textContent = text;

  element.style.left = (options.x ?? canvas.clientWidth * 0.15) + "px";
  element.style.top = (options.y ?? canvas.clientHeight * 0.4) + "px";

  element.style.width = (options.width ?? canvas.clientWidth * 0.7) + "px";
  element.style.minHeight = "30px";

  element.style.fontFamily = options.font || "Arial";
  element.style.fontSize = (options.size ?? 28) + "px";
  element.style.fontWeight = options.weight || "700";
  element.style.color = options.color || "#222222";
  element.style.textAlign = options.align || "center";
  element.style.backgroundColor = options.background || "transparent";
  element.style.opacity = options.opacity ?? "1";
  element.style.padding = options.padding || "5px";
  element.style.zIndex = options.zIndex || elements.length + 1;

  canvas.appendChild(element);
  elements.push(element);

  attachElementEvents(element);
  selectElement(element);

  updatePlaceholder();
  updateLayers();

  saveHistory();

  return element;
}

$("addTextBtn").addEventListener("click", () => {
  addText("Your text here");
});

$("placeholderAddText").addEventListener("click", () => {
  addText("Your text here");
});

/* =========================================
   CREATE SHAPES
========================================= */

function addShape(shape) {
  const element = document.createElement("div");

  elementCounter++;

  element.id = "element-" + elementCounter;
  element.className = "design-element design-shape";
  element.dataset.type = "shape";
  element.dataset.shape = shape;

  const size = Math.min(
    130,
    canvas.clientWidth * 0.28
  );

  element.style.width = size + "px";
  element.style.height = size + "px";
  element.style.left = (canvas.clientWidth - size) / 2 + "px";
  element.style.top = (canvas.clientHeight - size) / 2 + "px";
  element.style.backgroundColor = "#6957e8";
  element.style.opacity = "1";
  element.style.zIndex = elements.length + 1;

  if (shape === "circle") {
    element.style.borderRadius = "50%";
  } else {
    element.style.borderRadius = "5px";
  }

  canvas.appendChild(element);
  elements.push(element);

  attachElementEvents(element);
  selectElement(element);

  updatePlaceholder();
  updateLayers();
  saveHistory();
}

$("addRectBtn").addEventListener("click", () => addShape("rectangle"));
$("addCircleBtn").addEventListener("click", () => addShape("circle"));

/* =========================================
   UPLOAD IMAGE
========================================= */

$("imageUpload").addEventListener("change", function(event) {
  const file = event.target.files[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Please select an image file.");
    this.value = "";
    return;
  }

  const reader = new FileReader();

  reader.onload = function(e) {
    const image = new Image();

    image.onload = function() {
      const element = document.createElement("div");

      elementCounter++;

      element.id = "element-" + elementCounter;
      element.className = "design-element";
      element.dataset.type = "image";
      element.dataset.src = e.target.result;

      const maxWidth = canvas.clientWidth * 0.65;
      const maxHeight = canvas.clientHeight * 0.65;

      const ratio = Math.min(
        maxWidth / image.width,
        maxHeight / image.height,
        1
      );

      const width = image.width * ratio;
      const height = image.height * ratio;

      element.style.width = width + "px";
      element.style.height = height + "px";
      element.style.left = (canvas.clientWidth - width) / 2 + "px";
      element.style.top = (canvas.clientHeight - height) / 2 + "px";
      element.style.opacity = "1";
      element.style.zIndex = elements.length + 1;

      const img = document.createElement("img");

      img.src = e.target.result;
      img.alt = "Uploaded image";
      img.className = "design-image";
      img.draggable = false;
      img.style.width = "100%";
      img.style.height = "100%";
      img.style.display = "block";

      element.appendChild(img);

      canvas.appendChild(element);
      elements.push(element);

      attachElementEvents(element);
      selectElement(element);

      updatePlaceholder();
      updateLayers();
      saveHistory();
    };

    image.onerror = () => alert("Could not load this image.");

    image.src = e.target.result;
  };

  reader.readAsDataURL(file);
  this.value = "";
});

/* =========================================
   ELEMENT SELECTION AND DRAGGING
========================================= */

function attachElementEvents(element) {
  element.addEventListener("pointerdown", function(event) {
    if (event.button !== 0) return;

    event.preventDefault();

    selectElement(element);

    const canvasRect = canvas.getBoundingClientRect();

    const currentX = parseFloat(element.style.left) || 0;
    const currentY = parseFloat(element.style.top) || 0;

    dragData = {
      element,
      startX: event.clientX,
      startY: event.clientY,
      originalX: currentX,
      originalY: currentY,
      moved: false,
      scaleX: canvasRect.width / canvas.clientWidth,
      scaleY: canvasRect.height / canvas.clientHeight
    };

    element.setPointerCapture(event.pointerId);
  });
}

document.addEventListener("pointermove", function(event) {
  if (!dragData) return;

  const dx = (event.clientX - dragData.startX) / dragData.scaleX;
  const dy = (event.clientY - dragData.startY) / dragData.scaleY;

  if (Math.abs(dx) + Math.abs(dy) > 2) {
    dragData.moved = true;
  }

  const element = dragData.element;

  const maxX = Math.max(0, canvas.clientWidth - element.offsetWidth);
  const maxY = Math.max(0, canvas.clientHeight - element.offsetHeight);

  const newX = Math.min(
    maxX,
    Math.max(0, dragData.originalX + dx)
  );

  const newY = Math.min(
    maxY,
    Math.max(0, dragData.originalY + dy)
  );

  element.style.left = newX + "px";
  element.style.top = newY + "px";
});

document.addEventListener("pointerup", function() {
  if (!dragData) return;

  if (dragData.moved) {
    saveHistory();
  }

  dragData = null;
});

/* =========================================
   SELECT ELEMENT
========================================= */

function selectElement(element) {
  if (selectedElement) {
    selectedElement.classList.remove("selected");
  }

  selectedElement = element;

  if (selectedElement) {
    selectedElement.classList.add("selected");
  }

  updateProperties();
  updateLayers();
}

canvas.addEventListener("pointerdown", function(event) {
  if (event.target === canvas || event.target === placeholder) {
    if (selectedElement) {
      selectedElement.classList.remove("selected");
    }

    selectedElement = null;
    updateProperties();
    updateLayers();
  }
});

/* =========================================
   PROPERTIES PANEL
========================================= */

function updateProperties() {
  if (!selectedElement) {
    elementsPanel.classList.add("hidden");
    noSelection.classList.remove("hidden");
    return;
  }

  elementsPanel.classList.remove("hidden");
  noSelection.classList.add("hidden");

  const isText = selectedElement.dataset.type === "text";
  const isImage = selectedElement.dataset.type === "image";
  const isShape = selectedElement.dataset.type === "shape";

  $("elementText").parentElement.style.display = isText ? "" : "none";

  $("fontFamily").parentElement.style.display = isText ? "" : "none";
  $("fontSize").parentElement.style.display = isText ? "" : "none";

  $("textColor").parentElement.style.display =
    isText || isShape ? "" : "none";

  $("elementBackground").parentElement.style.display =
    isText || isShape ? "" : "none";

  $("textAlign").parentElement.style.display = isText ? "" : "none";

  $("elementText").value = isText
    ? selectedElement.textContent
    : "";

  $("fontFamily").value =
    selectedElement.style.fontFamily.replaceAll('"', "") || "Arial";

  $("fontSize").value =
    parseInt(selectedElement.style.fontSize) || 28;

  $("textColor").value = rgbToHex(
    isText
      ? selectedElement.style.color
      : selectedElement.style.backgroundColor
  );

  $("elementBackground").value = rgbToHex(
    selectedElement.style.backgroundColor
  );

  $("textAlign").value =
    selectedElement.style.textAlign || "center";

  $("elementOpacity").value =
    selectedElement.style.opacity || "1";
}

function rgbToHex(color) {
  if (!color || color === "transparent") return "#ffffff";

  if (color.startsWith("#")) return color;

  const values = color.match(/\d+/g);

  if (!values || values.length < 3) return "#ffffff";

  return "#" + values.slice(0, 3)
    .map(value => Number(value).toString(16).padStart(2, "0"))
    .join("");
}

function updateSelectedStyle() {
  if (!selectedElement) return;

  const isText = selectedElement.dataset.type === "text";
  const isShape = selectedElement.dataset.type === "shape";

  if (isText) {
    selectedElement.style.fontFamily = $("fontFamily").value;
    selectedElement.style.fontSize = $("fontSize").value + "px";
    selectedElement.style.color = $("textColor").value;
    selectedElement.style.backgroundColor = $("elementBackground").value;
    selectedElement.style.textAlign = $("textAlign").value;
  }

  if (isShape) {
    selectedElement.style.backgroundColor = $("textColor").value;
  }

  selectedElement.style.opacity = $("elementOpacity").value;

  updateLayers();
}

function savePropertyHistory() {
  clearTimeout(historyTimer);

  historyTimer = setTimeout(() => {
    saveHistory();
  }, 400);
}

$("elementText").addEventListener("input", function() {
  if (!selectedElement || selectedElement.dataset.type !== "text") return;

  selectedElement.textContent = this.value;
  savePropertyHistory();
  updateLayers();
});

["fontFamily", "fontSize", "textColor", "elementBackground",
 "textAlign", "elementOpacity"].forEach(id => {
  $(id).addEventListener("input", function() {
    updateSelectedStyle();
    savePropertyHistory();
  });

  $(id).addEventListener("change", function() {
    updateSelectedStyle();
    saveHistory();
  });
});

/* =========================================
   DUPLICATE AND DELETE
========================================= */

$("duplicateBtn").addEventListener("click", function() {
  if (!selectedElement) return;

  const original = selectedElement;
  const clone = original.cloneNode(true);

  elementCounter++;

  clone.id = "element-" + elementCounter;
  clone.classList.remove("selected");

  clone.style.left =
    (parseFloat(original.style.left) + 20) + "px";

  clone.style.top =
    (parseFloat(original.style.top) + 20) + "px";

  clone.style.zIndex = elements.length + 1;

  canvas.appendChild(clone);
  elements.push(clone);

  attachElementEvents(clone);
  selectElement(clone);

  updateLayers();
  saveHistory();
});

$("deleteBtn").addEventListener("click", deleteSelected);

function deleteSelected() {
  if (!selectedElement) return;

  selectedElement.remove();

  elements = elements.filter(
    element => element !== selectedElement
  );

  selectedElement = null;

  updateProperties();
  updateLayers();
  updatePlaceholder();

  saveHistory();
}

/* =========================================
   LAYER ARRANGEMENT
========================================= */

function arrangeElement(direction) {
  if (!selectedElement) return;

  const current = parseInt(selectedElement.style.zIndex) || 1;

  if (direction === "forward") {
    selectedElement.style.zIndex = current + 1;
  } else {
    selectedElement.style.zIndex = Math.max(1, current - 1);
  }

  updateLayers();
  saveHistory();
}

$("bringForward").addEventListener("click", () => {
  arrangeElement("forward");
});

$("sendBackward").addEventListener("click", () => {
  arrangeElement("backward");
});

function updateLayers() {
  layersList.innerHTML = "";

  if (!elements.length) {
    layersList.innerHTML =
      '<p class="no-layers">Your design layers will appear here.</p>';
    return;
  }

  [...elements].reverse().forEach(element => {
    const item = document.createElement("div");

    item.className = "layer-item";

    if (element === selectedElement) {
      item.classList.add("active");
    }

    const icon = document.createElement("b");
    const name = document.createElement("span");

    const type = element.dataset.type;

    icon.textContent =
      type === "text" ? "T" :
      type === "image" ? "▧" :
      element.dataset.shape === "circle" ? "●" : "▰";

    name.textContent =
      type === "text"
        ? element.textContent.slice(0, 25) || "Text"
        : type === "image"
          ? "Uploaded image"
          : element.dataset.shape;

    item.appendChild(icon);
    item.appendChild(name);

    item.addEventListener("click", () => {
      selectElement(element);
    });

    layersList.appendChild(item);
  });
}

/* =========================================
   BACKGROUND COLOUR AND GRADIENT
========================================= */

$("backgroundColor").addEventListener("input", function() {
  canvas.style.background = this.value;
  $("backgroundGradient").value = "";
});

$("backgroundColor").addEventListener("change", saveHistory);

const gradients = {
  sunset: "linear-gradient(135deg, #ff9966, #ff5e62)",
  ocean: "linear-gradient(135deg, #2193b0, #6dd5ed)",
  purple: "linear-gradient(135deg, #667eea, #764ba2)",
  forest: "linear-gradient(135deg, #134e5e, #71b280)",
  peach: "linear-gradient(135deg, #f6d365, #fda085)"
};

$("backgroundGradient").addEventListener("change", function() {
  const value = this.value;

  if (value && gradients[value]) {
    canvas.style.background = gradients[value];
  } else {
    canvas.style.background = $("backgroundColor").value;
  }

  saveHistory();
});

/* =========================================
   CANVAS SIZE OPTIONS
========================================= */

$("formatSelect").addEventListener("change", function() {
  if (this.value === "custom") {
    $("customSize").classList.remove("hidden");
    return;
  }

  $("customSize").classList.add("hidden");

  const dimensions = this.value.split("x");

  canvasWidth = Number(dimensions[0]);
  canvasHeight = Number(dimensions[1]);

  updateCanvasSize();
  saveHistory();
});

$("applySize").addEventListener("click", function() {
  const width = Number($("canvasWidth").value);
  const height = Number($("canvasHeight").value);

  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 100 || height < 100 ||
    width > 3000 || height > 3000
  ) {
    alert("Please enter a width and height between 100 and 3000 pixels.");
    return;
  }

  canvasWidth = width;
  canvasHeight = height;

  updateCanvasSize();
  saveHistory();
});

/* =========================================
   ZOOM
========================================= */

$("zoomIn").addEventListener("click", function() {
  zoom = Math.min(2, zoom + 0.1);
  updateZoom();
});

$("zoomOut").addEventListener("click", function() {
  zoom = Math.max(0.3, zoom - 0.1);
  updateZoom();
});

$("resetZoom").addEventListener("click", function() {
  zoom = 1;
  updateZoom();
});

/* =========================================
   TEMPLATES
========================================= */

function clearDesign() {
  elements.forEach(element => element.remove());

  elements = [];
  selectedElement = null;

  updateProperties();
  updateLayers();
  updatePlaceholder();

  canvas.style.background = "#ffffff";
}

function createTemplate(type) {
  clearDesign();

  if (type === "business") {
    canvas.style.background =
      "linear-gradient(135deg, #151b36, #6651d9)";

    addText("SPECIAL OFFER", {
      y: canvas.clientHeight * 0.20,
      size: 24,
      color: "#f9d976",
      weight: "700"
    });

    addText("BIG SALE", {
      y: canvas.clientHeight * 0.34,
      size: 60,
      color: "#ffffff",
      weight: "800"
    });

    addText("UP TO 50% OFF", {
      y: canvas.clientHeight * 0.54,
      size: 32,
      color: "#ffffff"
    });

    addText("SHOP NOW", {
      y: canvas.clientHeight * 0.72,
      size: 20,
      color: "#151b36",
      background: "#f9d976",
      padding: "12px"
    });
  }

  if (type === "quote") {
    canvas.style.background =
      "linear-gradient(135deg, #e88a69, #b34e76)";

    addText("“", {
      y: canvas.clientHeight * 0.16,
      size: 85,
      color: "#ffe2d6",
      font: "Georgia"
    });

    addText("DREAM BIG.\nWORK HARD.\nSTAY HUMBLE.", {
      y: canvas.clientHeight * 0.36,
      size: 37,
      color: "#ffffff",
      font: "Georgia",
      weight: "700"
    });

    addText("YOUR DAILY INSPIRATION", {
      y: canvas.clientHeight * 0.75,
      size: 14,
      color: "#ffe2d6"
    });
  }

  if (type === "birthday") {
    canvas.style.background =
      "linear-gradient(135deg, #ffe6a8, #f4a9d2)";

    addText("IT'S YOUR DAY!", {
      y: canvas.clientHeight * 0.20,
      size: 26,
      color: "#7044a5"
    });

    addText("HAPPY\nBIRTHDAY!", {
      y: canvas.clientHeight * 0.36,
      size: 55,
      color: "#5633a8",
      weight: "800"
    });

    addText("WISHING YOU JOY & HAPPINESS", {
      y: canvas.clientHeight * 0.72,
      size: 15,
      color: "#7044a5"
    });
  }

  if (type === "minimal") {
    canvas.style.background = "#e8edf1";

    addText("HELLO THERE.", {
      y: canvas.clientHeight * 0.34,
      size: 55,
      color: "#25263c",
      weight: "800"
    });

    addText("A LITTLE SPACE FOR BIG IDEAS.", {
      y: canvas.clientHeight * 0.50,
      size: 17,
      color: "#65687c"
    });

    addText("CREATED WITH LOVE", {
      y: canvas.clientHeight * 0.75,
      size: 12,
      color: "#6957e8"
    });
  }

  if (selectedElement) {
    selectedElement.classList.remove("selected");
  }

  selectedElement = null;

  updateProperties();
  updateLayers();
  updatePlaceholder();

  saveHistory();
}

document.querySelectorAll("[data-template]").forEach(button => {
  button.addEventListener("click", function() {
    createTemplate(this.dataset.template);
  });
});

/* =========================================
   DOWNLOAD PNG
========================================= */

$("downloadBtn").addEventListener("click", async function() {
  if (typeof html2canvas !== "function") {
    alert("The download library could not load. Please check your internet connection and reload the page.");
    return;
  }

  const button = this;
  const oldText = button.innerHTML;

  button.disabled = true;
  button.textContent = "Preparing...";

  if (selectedElement) {
    selectedElement.classList.remove("selected");
  }

  try {
    const output = await html2canvas(canvas, {
      backgroundColor: null,
      scale: 1 / displayScale,
      useCORS: true,
      logging: false
    });

    const link = document.createElement("a");

    link.download = "bidyutscreations-social-post.png";
    link.href = output.toDataURL("image/png");

    link.click();

  } catch (error) {
    console.error("Download error:", error);
    alert("Unable to download the design. Please try again.");
  } finally {
    if (selectedElement) {
      selectedElement.classList.add("selected");
    }

    button.disabled = false;
    button.innerHTML = oldText;
  }
});

/* =========================================
   DARK MODE
========================================= */

$("themeToggle").addEventListener("click", function() {
  document.body.classList.toggle("dark-theme");

  this.textContent =
    document.body.classList.contains("dark-theme") ? "☀" : "☾";
});

/* =========================================
   KEYBOARD SHORTCUTS
========================================= */

document.addEventListener("keydown", function(event) {
  const tag = document.activeElement.tagName;

  const editing =
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    document.activeElement.isContentEditable;

  if (editing) return;

  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
    event.preventDefault();
    undo();
  }

  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "y") {
    event.preventDefault();
    redo();
  }

  if (event.key === "Delete" || event.key === "Backspace") {
    deleteSelected();
  }

  if (event.key === "Escape" && selectedElement) {
    selectedElement.classList.remove("selected");
    selectedElement = null;
    updateProperties();
    updateLayers();
  }
});

/* =========================================
   INITIALISE EDITOR
========================================= */

updateCanvasSize();
updatePlaceholder();
updateLayers();
updateProperties();

saveHistory();

console.log("Social Media Post Maker loaded successfully.");
