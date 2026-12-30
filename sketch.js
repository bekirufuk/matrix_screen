let streams = [];
let symbolSize = 26;
let live = false;
let paused = false;
let speedScale = 1.0;
let controlHeld = false;
let controlFrame = 0;

function buildStreams() {
  streams = [];
  for (let x = 0; x <= width; x += symbolSize) {
    const stream = new Stream();
    stream.generateSymbols(x, random(-1000, 0));
    streams.push(stream);
  }
}

function renderIntro() {
  background(0);
  textFont('monospace');
  fill(0, 255, 70);
  textSize(20);
  text('Wake Up, Neo...', Math.min(100, width * 0.08), Math.min(110, height * 0.18));

  fill(0, 170, 55);
  textSize(13);
  text(
    'Press Enter (or click / tap) to start  ·  Space to pause  ·  +/- speed  ·  Esc to reset',
    Math.min(100, width * 0.08),
    Math.min(142, height * 0.18 + 32)
  );
  textSize(symbolSize);
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  buildStreams();
  renderIntro();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  buildStreams();
  if (!live) {
    renderIntro();
  }
}

function mousePressed() {
  if (!live) {
    live = true;
    paused = false;
  }
}

function touchStarted() {
  if (!live) {
    live = true;
    paused = false;
    return false;
  }
}

function keyPressed(event) {
  const k = event.key;
  if (k === 'Control') {
    controlHeld = true;
    controlFrame = frameCount;
    return;
  }
  if ((k === 'x' || k === 'X') && controlHeld && controlFrame + 40 > frameCount) {
    controlHeld = false;
    live = true;
    paused = false;
    return;
  }
  controlHeld = false;

  if (k === 'Enter') {
    live = true;
    paused = false;
  } else if (k === ' ' && live) {
    paused = !paused;
  } else if (k === '+' || k === '=') {
    speedScale = constrain(speedScale + 0.2, 0.2, 3.0);
  } else if (k === '-' || k === '_') {
    speedScale = constrain(speedScale - 0.2, 0.2, 3.0);
  } else if (k === 'Escape') {
    live = false;
    paused = false;
    speedScale = 1.0;
    buildStreams();
    renderIntro();
  }
}

function draw() {
  if (!live || paused) {
    return;
  }
  background(15, 150);
  textSize(symbolSize);
  for (let s = 0; s < streams.length; s++) {
    streams[s].render();
  }
}

function MatrixSymbol(x, y, speed, first) {
  this.x = x;
  this.y = y;
  this.speed = speed;
  this.switchInterval = round(random(2, 20));
  this.first = first;
  this.value = '';

  this.setRandomSymbol = function () {
    if (frameCount % this.switchInterval === 0 || this.value === '') {
      const chance = round(random(0, 106));
      if (chance <= 96) {
        this.value = String.fromCharCode(0x30A0 + chance);
      } else {
        this.value = String(chance % 97);
      }
    }
  };

  this.rain = function () {
    const step = this.speed * speedScale;
    this.y = this.y >= height ? 0 : this.y + step;
  };
}

function Stream() {
  this.symbols = [];
  this.totalSymbols = round(random(height / symbolSize / 2, height / symbolSize));
  this.speed = random(4, 18);

  this.generateSymbols = function (x, y) {
    let first = round(random(0, 3)) === 0;
    let cursorY = y;
    for (let i = 0; i <= this.totalSymbols; i++) {
      const sym = new MatrixSymbol(x, cursorY, this.speed, first);
      sym.setRandomSymbol();
      this.symbols.push(sym);
      cursorY -= symbolSize;
      first = false;
    }
  };

  this.render = function () {
    for (let i = 0; i < this.symbols.length; i++) {
      const sym = this.symbols[i];
      if (sym.first) {
        fill(180, 255, 220);
      } else {
        fill(0, 255, 70);
      }
      text(sym.value, sym.x, sym.y);
      sym.rain();
      sym.setRandomSymbol();
    }
  };
}
