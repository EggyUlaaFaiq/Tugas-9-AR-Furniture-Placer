let selected = 'meja';
let items = [];

const EYE_Y = -300; // di p5.js, sumbu Y negatif berarti ke atas
const EYE_Z = 500;

function setup() {
  const cnv = createCanvas(windowWidth, windowHeight, WEBGL);
  cnv.mousePressed(placeItem);

  makeButton('Meja', 10, () => selected = 'meja');
  makeButton('Kursi', 90, () => selected = 'kursi');
  makeButton('Hapus semua', 170, () => items = []);
}

function makeButton(label, x, action) {
  const b = createButton(label);
  b.position(x, 10);
  b.style('padding', '10px 16px');
  b.mousePressed(action);
}

function draw() {
  background(25, 45, 40);
  perspective(PI / 3, width / height, 1, 5000);
  camera(0, EYE_Y, EYE_Z, 0, 0, 0, 0, 1, 0);
  ambientLight(130);
  directionalLight(200, 200, 200, -0.3, 1, -0.5);
  noStroke();

  // lantai
  push();
  translate(0, 2, 0);
  fill(90);
  box(600, 2, 600);
  pop();

  // furnitur scale dan fade-in
  for (const item of items) {
    const t = min((millis() - item.born) / 600, 1);
    push();
    translate(item.x, 0, item.z);
    scale(max(t, 0.001));
    if (item.type === 'meja') drawMeja(255 * t);
    else drawKursi(255 * t);
    pop();
  }

  // reticle hijau
  const p = floorPoint();
  if (p) {
    push();
    translate(p.x, -2, p.z);
    rotateX(HALF_PI);
    fill(57, 255, 20);
    torus(30, 3, 40, 8);
    pop();
  }
}

// titik lantai 
function floorPoint() {
  const focal = (height / 2) / tan(PI / 6);
  const len = sqrt(EYE_Y * EYE_Y + EYE_Z * EYE_Z);
  const fy = -EYE_Y / len;
  const fz = -EYE_Z / len;
  const nx = mouseX - width / 2;
  const ny = mouseY - height / 2;

  const dy = fy * focal - fz * ny;
  const dz = fz * focal + fy * ny;
  if (dy <= 0) return null;

  const t = -EYE_Y / dy;
  const x = nx * t;
  const z = EYE_Z + dz * t;
  if (abs(x) > 300 || abs(z) > 300) return null;
  return { x, z };
}

function placeItem() {
  const p = floorPoint();
  if (p) items.push({ type: selected, x: p.x, z: p.z, born: millis() });
}

function part(x, y, z, w, h, d) {
  push();
  translate(x, y, z);
  box(w, h, d);
  pop();
}

function drawMeja(alpha) {
  fill(160, 97, 47, alpha);
  push();
  translate(0, -60, 0);
  cylinder(50, 8);
  pop();
  push();
  translate(0, -30, 0);
  cylinder(8, 52);
  pop();
  push();
  translate(0, -3, 0);
  cylinder(25, 6);
  pop();
}

function drawKursi(alpha) {
  fill(47, 111, 176, alpha);
  part(0, -34, 0, 46, 7, 46);    // dudukan
  part(0, -60, -20, 46, 46, 6);  // sandaran
  for (const x of [-18, 18]) {
    for (const z of [-18, 18]) {
      part(x, -15, z, 6, 30, 6); // kaki
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}