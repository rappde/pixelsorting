let img;
let fileInput;
let slider;
let playButton, stopButton, downloadButton, recordButton;
let directionCheckbox;
let sortSelect;
let statusText;
let hasImage = false;
let originalRows = [];
let sortedRows = [];
let outImg;
let isPlaying = false;
let sortedCount = 0;
let sortByColumns = false;

// Recording
let isRecording = false;
let recordedFrames = [];

// Control containers
let controlsDiv;
let sliderRow;
let buttonRow;
let optionsRow;

function setup() {
  createCanvas(800, 600);
  background(30);
  textAlign(CENTER, CENTER);
  textSize(16);
  fill(255);
  text("Bild hochladen um Pixel-Sorting zu starten", width / 2, height / 2);

  createControls();
}

function createControls() {
  // Create main controls container
  controlsDiv = createDiv();
  controlsDiv.class("controls-container");

  // Slider row
  sliderRow = createDiv();
  sliderRow.class("control-row");
  sliderRow.parent(controlsDiv);

  slider = createSlider(0, 100, 0, 1);
  slider.parent(sliderRow);
  slider.input(() => {
    sortedCount = slider.value();
  });

  statusText = createDiv("Bereit");
  statusText.class("status-text");
  statusText.parent(sliderRow);

  // Button row
  buttonRow = createDiv();
  buttonRow.class("control-row");
  buttonRow.parent(controlsDiv);

  let buttonGroup = createDiv();
  buttonGroup.class("button-group");
  buttonGroup.parent(buttonRow);

  playButton = createButton("▶ Play");
  playButton.parent(buttonGroup);
  playButton.mousePressed(() => {
    isPlaying = true;
  });

  stopButton = createButton("■ Stop");
  stopButton.parent(buttonGroup);
  stopButton.mousePressed(() => {
    isPlaying = false;
  });

  recordButton = createButton("⬤ Aufnahme");
  recordButton.parent(buttonGroup);
  recordButton.mousePressed(toggleRecording);

  downloadButton = createButton("💾 Download");
  downloadButton.parent(buttonGroup);
  downloadButton.mousePressed(downloadImage);

  // Options row
  optionsRow = createDiv();
  optionsRow.class("control-row");
  optionsRow.parent(controlsDiv);

  fileInput = createFileInput(handleFile);
  fileInput.parent(optionsRow);

  let checkboxLabel = createDiv();
  checkboxLabel.parent(optionsRow);
  checkboxLabel.html(
    '<label><input type="checkbox" id="directionCheck"> Spalten sortieren (Y–X)</label>'
  );
  directionCheckbox = select("#directionCheck");
  directionCheckbox.changed(() => {
    sortByColumns = directionCheckbox.checked();
    if (hasImage) safeRebuildBuffers();
  });

  sortSelect = createSelect();
  sortSelect.parent(optionsRow);
  sortSelect.option("Average");
  sortSelect.option("Random");
  sortSelect.changed(() => {
    if (hasImage) safeRebuildBuffers();
  });
}

function handleFile(file) {
  if (file.type === "image") {
    img = loadImage(file.data, () => {
      prepareImage();
      updateSlider();
    });
  }
}

function updateSlider() {
  let maxVal = sortByColumns ? img.width : img.height;
  slider.attribute("max", maxVal);
  slider.value(0);
}

function safeRebuildBuffers() {
  isPlaying = false;
  sortedCount = 0;
  originalRows = [];
  sortedRows = [];
  sortByColumns ? prepareColumns() : prepareRows();
  updateSlider();
}

function prepareImage() {
  let targetW = min(800, img.width);
  img.resize(targetW, 0);
  resizeCanvas(img.width, img.height);

  sortedCount = 0;
  originalRows = [];
  sortedRows = [];
  outImg = createImage(img.width, img.height);

  sortByColumns ? prepareColumns() : prepareRows();
  hasImage = true;
  updateSlider();
}

function prepareRows() {
  img.loadPixels();
  for (let y = 0; y < img.height; y++) {
    let row = [];
    for (let x = 0; x < img.width; x++) {
      let idx = 4 * (x + y * img.width);
      row.push({
        r: img.pixels[idx],
        g: img.pixels[idx + 1],
        b: img.pixels[idx + 2],
        a: img.pixels[idx + 3],
      });
    }

    let origFlat = new Uint8ClampedArray(img.width * 4);
    let sortedFlat = new Uint8ClampedArray(img.width * 4);

    let sorted = row.slice().sort((a, b) => {
      if (sortSelect.value() === "Random") return random() - 0.5;
      let avgA = (a.r + a.g + a.b) / 3;
      let avgB = (b.r + b.g + b.b) / 3;
      return avgA - avgB;
    });

    for (let x = 0; x < img.width; x++) {
      let i = 4 * x;
      origFlat[i] = row[x].r;
      origFlat[i + 1] = row[x].g;
      origFlat[i + 2] = row[x].b;
      origFlat[i + 3] = row[x].a;
      sortedFlat[i] = sorted[x].r;
      sortedFlat[i + 1] = sorted[x].g;
      sortedFlat[i + 2] = sorted[x].b;
      sortedFlat[i + 3] = sorted[x].a;
    }
    originalRows.push(origFlat);
    sortedRows.push(sortedFlat);
  }
}

function prepareColumns() {
  img.loadPixels();
  for (let x = 0; x < img.width; x++) {
    let col = [];
    for (let y = 0; y < img.height; y++) {
      let idx = 4 * (x + y * img.width);
      col.push({
        r: img.pixels[idx],
        g: img.pixels[idx + 1],
        b: img.pixels[idx + 2],
        a: img.pixels[idx + 3],
      });
    }

    let origFlat = new Uint8ClampedArray(img.height * 4);
    let sortedFlat = new Uint8ClampedArray(img.height * 4);

    let sorted = col.slice().sort((a, b) => {
      if (sortSelect.value() === "Random") return random() - 0.5;
      let avgA = (a.r + a.g + a.b) / 3;
      let avgB = (b.r + b.g + b.b) / 3;
      return avgA - avgB;
    });

    for (let y = 0; y < img.height; y++) {
      let i = 4 * y;
      origFlat[i] = col[y].r;
      origFlat[i + 1] = col[y].g;
      origFlat[i + 2] = col[y].b;
      origFlat[i + 3] = col[y].a;
      sortedFlat[i] = sorted[y].r;
      sortedFlat[i + 1] = sorted[y].g;
      sortedFlat[i + 2] = sorted[y].b;
      sortedFlat[i + 3] = sorted[y].a;
    }
    originalRows.push(origFlat);
    sortedRows.push(sortedFlat);
  }
}

function draw() {
  background(30);

  if (!hasImage) {
    fill(255);
    text("Bild hochladen um Pixel-Sorting zu starten", width / 2, height / 2);
    return;
  }

  if (isPlaying) {
    sortedCount++;
    let maxSorted = sortByColumns ? img.width : img.height;
    if (sortedCount > maxSorted) {
      sortedCount = maxSorted;
      isPlaying = false;
      if (isRecording) toggleRecording();
    }
    slider.value(sortedCount);
  }

  outImg.loadPixels();

  if (!sortByColumns) {
    for (let y = 0; y < outImg.height; y++) {
      let src = y < sortedCount ? sortedRows[y] : originalRows[y];
      let start = 4 * y * outImg.width;
      for (let i = 0; i < outImg.width * 4; i++) {
        outImg.pixels[start + i] = src[i];
      }
    }
  } else {
    for (let x = 0; x < outImg.width; x++) {
      let src = x < sortedCount ? sortedRows[x] : originalRows[x];
      for (let y = 0; y < outImg.height; y++) {
        let i = 4 * (x + y * outImg.width);
        let j = 4 * y;
        outImg.pixels[i] = src[j];
        outImg.pixels[i + 1] = src[j + 1];
        outImg.pixels[i + 2] = src[j + 2];
        outImg.pixels[i + 3] = src[j + 3];
      }
    }
  }

  outImg.updatePixels();
  image(outImg, 0, 0);

  if (isRecording && frameCount % 2 === 0) {
    let frameImg = createImage(outImg.width, outImg.height);
    frameImg.copy(
      outImg,
      0,
      0,
      outImg.width,
      outImg.height,
      0,
      0,
      outImg.width,
      outImg.height
    );
    recordedFrames.push(frameImg);
  }

  // Update status text
  let maxSorted = sortByColumns ? img.width : img.height;
  let status =
    "Sortiert: " +
    sortedCount +
    " / " +
    maxSorted +
    " (" +
    (sortByColumns ? "Spalten" : "Zeilen") +
    ")";
  if (isRecording) status += " | ⬤ AUFNAHME";
  statusText.html(status);
}

function toggleRecording() {
  if (!isRecording) {
    recordedFrames = [];
    isRecording = true;
    isPlaying = true;
    sortedCount = 0;
    recordButton.html("⬛ Stop Aufnahme");
  } else {
    isRecording = false;
    isPlaying = false;
    recordButton.html("⬤ Aufnahme");
    if (recordedFrames.length > 0) {
      saveRecording();
    }
  }
}

function saveRecording() {
  console.log("Speichere " + recordedFrames.length + " Frames als GIF...");

  let gif = new GIF({
    workers: 2,
    quality: 10,
    width: outImg.width,
    height: outImg.height,
    workerScript:
      "https://cdnjs.cloudflare.com/ajax/libs/gif.js/0.2.0/gif.worker.js",
  });

  recordedFrames.forEach((frame) => {
    frame.loadPixels();
    gif.addFrame(frame.canvas, { delay: 50 });
  });

  gif.on("finished", (blob) => {
    saveAs(blob, "pixel_sort_animation.gif");
    console.log("GIF gespeichert!");
  });

  gif.render();
  recordedFrames = [];
}

function downloadImage() {
  let gfx = createGraphics(outImg.width, outImg.height);
  gfx.image(outImg, 0, 0);
  save(gfx, "pixel_sorted.png");
  gfx.remove();
}
