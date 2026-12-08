// Variabel Global
// 0: Initial Screen
// 1: Game Screen
// 2: Game-over Screen

var gameScreen = 0;
var ballX, ballY; // koordinat bola di sumbu x dan y
var ballSize = 20;
var ballColor;
var gravity = 1; // nilai gravitasi awal
var ballSpeedVert = 0; // kecepatan bola di sumbu vertikal
var airfriction = 0.0001; // gerakan yang terjadi di udara
var friction = 0.1; // gesekan yang terjadi di permukaan
var racketColor; // atur warna raket
var racketWidth = 100; // atur lebar raket
var racketHeight = 10; // atur tinggi raket
var racketBounceRate = 20; // atur rate pantulan raket
var ballSpeedHorizon = 10; // bisa mulai dengan 0, tapi untuk test kita beri nilai 10

// skor
var score = 0;

// nyawa (health)
var maxHealth = 5;       // jumlah nyawa awal
var health = maxHealth;  // nyawa saat ini
var lastHitTime = -10000; // waktu terakhir bola terkena dinding
var hitCooldown = 1000;  // jeda kebal (ms) setelah terkena dinding

// dinding
var wallSpeed = 5;
var wallInterval = 1000;
var lastAddTime = 0;
var minGapHeight = 200;
var maxGapHeight = 300;
var wallWidth = 80;
var wallRadius = 20; // radius sudut dinding (rounded)
var wallColors;
// Daftar array ini menyimpan data celah antara dinding.
// [gapWallX, gapWallY, gapWallWidth, gapWallHeight, scored]
var walls = [];

function setup() {
  createCanvas(500, 500);
  // color() baru bisa dipakai setelah setup() dipanggil
  ballColor = color(0);
  racketColor = color(0);
  wallColors = color(0, 150, 136); // warna dinding: teal
  ballX = width / 4;  // mengatur posisi bola di sumbu x
  ballY = height / 5; // mengatur posisi bola di sumbu y
}

function draw() {
  if (gameScreen == 0) {
    initScreen();
  } else if (gameScreen == 1) {
    gamePlayScreen();
  } else if (gameScreen == 2) {
    gameOverScreen();
  }
}

// SCREEN CONTENTS
function initScreen() {
  background(0);
  fill(255);
  textSize(20);
  textAlign(CENTER);
  text("Klik untuk memulai", width / 2, height / 2);
}

function gamePlayScreen() {
  background(255);
  drawBall();
  drawRacket();
  watchRacketBounce(); // memanggil metode melihat bola memantul di raket
  applyHorizontalSpeed(); // memanggil metode yang mengontrol kecepatan bola
  applyGravity(); // memanggil metode implementasi gravitasi
  keepInScreen(); // memanggil metode menjaga bola tetap di layar
  wallAdder();
  wallHandler();
  drawScore(); // menampilkan skor di layar game
  drawHealth(); // menampilkan nyawa di layar game
}

// Menampilkan nyawa dalam bentuk hati
function drawHealth() {
  noStroke();
  for (var i = 0; i < maxHealth; i++) {
    if (i < health) {
      fill(229, 57, 53); // hati penuh (merah)
    } else {
      fill(200); // hati kosong (abu-abu)
    }
    drawHeart(28 + i * 30, 28, 18);
  }
  stroke(0);
}

// Menggambar satu hati dengan pusat (x, y)
function drawHeart(x, y, size) {
  beginShape();
  vertex(x, y + size * 0.35);
  bezierVertex(x - size * 0.7, y - size * 0.15, x - size * 0.35, y - size * 0.6, x, y - size * 0.2);
  bezierVertex(x + size * 0.35, y - size * 0.6, x + size * 0.7, y - size * 0.15, x, y + size * 0.35);
  endShape(CLOSE);
}

// Bola kehilangan 1 nyawa saat terkena dinding (ada jeda kebal sebentar)
function takeDamage() {
  if (millis() - lastHitTime > hitCooldown) {
    health--;
    lastHitTime = millis();
    if (health <= 0) {
      gameOver();
    }
  }
}

// Apakah bola sedang dalam masa kebal?
function isInvincible() {
  return millis() - lastHitTime <= hitCooldown;
}

// Menampilkan skor saat bermain
function drawScore() {
  fill(0);
  textAlign(CENTER);
  textSize(28);
  text("Skor: " + score, width / 2, 40);
}

// Menambah skor
function addScore() {
  score++;
}

// Implementasi Gravitasi
function applyGravity() {
  ballSpeedVert += gravity;
  ballY += ballSpeedVert;
  ballSpeedVert -= (ballSpeedVert * airfriction);
}

function applyHorizontalSpeed() {
  ballX += ballSpeedHorizon;
  ballSpeedHorizon -= (ballSpeedHorizon * airfriction);
}

function makeBounceBottom(surface) {
  ballY = surface - (ballSize / 2);
  ballSpeedVert *= -1;
  ballSpeedVert -= (ballSpeedVert * friction);
}

function makeBounceTop(surface) {
  ballY = surface + (ballSize / 2);
  ballSpeedVert *= -1;
  ballSpeedVert -= (ballSpeedVert * friction);
}

function makeBounceLeft(surface) {
  ballX = surface + (ballSize / 2);
  ballSpeedHorizon *= -1;
  ballSpeedHorizon -= (ballSpeedHorizon * airfriction);
}

function makeBounceRight(surface) {
  ballX = surface - (ballSize / 2);
  ballSpeedHorizon *= -1;
  ballSpeedHorizon -= (ballSpeedHorizon * friction);
}

// Menjaga bola tetap berada di layar
function keepInScreen() {
  // jika bola menabrak bagian bawah layar
  if (ballY + (ballSize / 2) > height) {
    makeBounceBottom(height);
  }
  // jika bola menabrak bagian atas layar
  if (ballY - (ballSize / 2) < 0) {
    makeBounceTop(0);
  }
  // jika bola menabrak bagian kiri layar
  if (ballX - (ballSize / 2) < 0) {
    makeBounceLeft(0);
  }
  // jika bola menabrak bagian kanan layar
  if (ballX + (ballSize / 2) > width) {
    makeBounceRight(width);
  }
}

// Buat Bola
function drawBall() {
  if (isInvincible() && floor(millis() / 100) % 2 == 0) {
    fill(229, 57, 53); // berkedip merah saat baru terkena dinding
  } else {
    fill(ballColor); // memberikan warna pada bola
  }
  ellipse(ballX, ballY, ballSize, ballSize); // membuat bola
}

// Buat Raket
function drawRacket() {
  fill(racketColor); // mengisi warna raket
  rectMode(CENTER); // mengatur perataan raket
  rect(mouseX, mouseY, racketWidth, racketHeight); // posisi kotak berdasarkan posisi mouse
}

// Raket dapat memantul bola
function watchRacketBounce() {
  var overhead = mouseY - pmouseY;
  if ((ballX + (ballSize / 2) > mouseX - (racketWidth / 2)) && (ballX - (ballSize / 2) < mouseX + (racketWidth / 2))) {
    if (dist(ballX, ballY, ballX, mouseY) <= (ballSize / 2) + abs(overhead)) {
      makeBounceBottom(mouseY);
      ballSpeedHorizon = (ballX - mouseX) / 5;
      // racket moving up
      if (overhead < 0) {
        ballY += overhead;
        ballSpeedVert += overhead;
      }
    }
  }
}

// Implementasi dinding
function wallAdder() {
  if (millis() - lastAddTime > wallInterval) {
    var randHeight = round(random(minGapHeight, maxGapHeight));
    var randY = round(random(0, height - randHeight));

    // [gapWallX, gapWallY, gapWallWidth, gapWallHeight, scored]
    var randWall = [width, randY, wallWidth, randHeight, 0];
    walls.push(randWall);
    lastAddTime = millis();
  }
}

function wallHandler() {
  // loop dari belakang agar aman saat ada dinding yang dihapus (splice)
  for (var i = walls.length - 1; i >= 0; i--) {
    wallMover(i);
    wallDrawer(i);
    watchWallCollision(i);
    wallRemover(i);
  }
}

function wallDrawer(index) {
  var wall = walls[index];
  // get gap wall settings
  var gapWallX = wall[0];
  var gapWallY = wall[1];
  var gapWallWidth = wall[2];
  var gapWallHeight = wall[3];
  // draw actual walls (semua sudut rounded)
  rectMode(CORNER);
  fill(wallColors);
  rect(gapWallX, 0, gapWallWidth, gapWallY, wallRadius);
  rect(gapWallX, gapWallY + gapWallHeight, gapWallWidth, height - (gapWallY + gapWallHeight), wallRadius);
}

function wallMover(index) {
  var wall = walls[index];
  wall[0] -= wallSpeed;
}

function wallRemover(index) {
  var wall = walls[index];
  if (wall[0] + wall[2] <= 0) {
    walls.splice(index, 1);
  }
}

function watchWallCollision(index) {
  var wall = walls[index];
  // get gap wall settings
  var gapWallX = wall[0];
  var gapWallY = wall[1];
  var gapWallWidth = wall[2];
  var gapWallHeight = wall[3];
  var wallTopX = gapWallX;
  var wallTopY = 0;
  var wallTopWidth = gapWallWidth;
  var wallTopHeight = gapWallY;
  var wallBottomX = gapWallX;
  var wallBottomY = gapWallY + gapWallHeight;
  var wallBottomWidth = gapWallWidth;
  var wallBottomHeight = height - (gapWallY + gapWallHeight);

  if (
    (ballX + (ballSize / 2) > wallTopX) &&
    (ballX - (ballSize / 2) < wallTopX + wallTopWidth) &&
    (ballY + (ballSize / 2) > wallTopY) &&
    (ballY - (ballSize / 2) < wallTopY + wallTopHeight)
  ) {
    // collides with upper wall
    takeDamage();
  }

  if (
    (ballX + (ballSize / 2) > wallBottomX) &&
    (ballX - (ballSize / 2) < wallBottomX + wallBottomWidth) &&
    (ballY + (ballSize / 2) > wallBottomY) &&
    (ballY - (ballSize / 2) < wallBottomY + wallBottomHeight)
  ) {
    // collides with lower wall
    takeDamage();
  }

  // Skor bertambah 1 saat bola berhasil melewati dinding
  if (wall[4] == 0 && ballX - (ballSize / 2) > wall[0] + wall[2]) {
    wall[4] = 1;
    addScore();
  }
}

function gameOverScreen() {
  background(0);
  fill(255);
  textAlign(CENTER);
  textSize(30);
  text("Game Over", width / 2, height / 2 - 40);
  textSize(24);
  text("Skor Akhir: " + score, width / 2, height / 2);
  textSize(16);
  text("Klik untuk bermain lagi", width / 2, height / 2 + 40);
}

// INPUTS
function mousePressed() {
  // Jika pemain mengklik layar awal maka game dimulai
  if (gameScreen == 0) {
    startGame();
  } else if (gameScreen == 2) {
    restartGame();
  }
}

// Metode ini mengatur variabel-variabel yang diperlukan untuk memulai game
function startGame() {
  gameScreen = 1;
}

function gameOver() {
  gameScreen = 2;
}

// Reset semua variabel untuk bermain lagi
function restartGame() {
  score = 0;
  health = maxHealth;
  lastHitTime = -10000;
  lastAddTime = 0;
  ballX = width / 4;
  ballY = height / 5;
  ballSpeedVert = 0;
  ballSpeedHorizon = 10;
  walls = [];
  gameScreen = 1;
}