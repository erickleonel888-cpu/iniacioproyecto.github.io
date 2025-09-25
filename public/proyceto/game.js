// game.js
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;

// HUD elements
const scoreEl = document.getElementById('score');
const levelEl = document.getElementById('level');
const highscoreEl = document.getElementById('highscore');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const finalScoreEl = document.getElementById('final-score');
const btnRestart = document.getElementById('btn-restart');

// Game state
let running = false;
let gameSpeed = 4;
let gravity = 0.8;
let spawnTimer = 0;
let spawnInterval = 90;
let obstacles = [];
let frameCount = 0;
let score = 0;
let level = 1;
let highscore = Number(localStorage.getItem('runner_highscore') || 0);
highscoreEl.textContent = 'Mejor: ' + highscore;

// --- helper para cargar imágenes
function loadImage(path){
  const img = new Image();
  img.loaded = false;
  img.onload = () => { img.loaded = true; };
  img.onerror = () => { img.loaded = false; };
  img.src = path;
  return img;
}

// Ajusta rutas según tu estructura
const playerImg = loadImage('img/crash.png');
const obstacleImg1 = loadImage('img/obstacle1.png');
const obstacleImg2 = loadImage('img/obstacle2.png');

const player = { x: 60, y: 0, w: 40, h: 40, vy: 0, onGround: false };
player.y = H - player.h - 30;

function resetGame(){
  running = true;
  obstacles = [];
  gameSpeed = 4;
  spawnInterval = 90;
  score = 0;
  level = 1;
  frameCount = 0;
  player.y = H - player.h - 30;
  player.vy = 0;
  hideOverlay();
}

function showOverlay(title){
  overlayTitle.textContent = title;
  finalScoreEl.textContent = score;
  overlay.classList.remove('hidden');

  if (title === 'Game Over'){
    submitScoreIfNeeded();
    loadLeaderboard();
  }
}
function hideOverlay(){ overlay.classList.add('hidden'); }

// Input
let keys = {};
window.addEventListener('keydown', e=>{
  keys[e.code] = true;
  if ((e.code === 'Space' || e.code === 'ArrowUp') && !running){
    resetGame();
  }
});
window.addEventListener('keyup', e=>{ keys[e.code] = false; });
btnRestart.addEventListener('click', ()=> resetGame());

// Obstáculo
function Obstacle(x,w,h,speed,type){
  this.x = x;
  this.y = H - h - 30;
  this.w = w;
  this.h = h;
  this.speed = speed;
  this.type = type;
}
Obstacle.prototype.update = function(){ this.x -= this.speed; };
Obstacle.prototype.draw = function(ctx){
  if (this.type === 1 && obstacleImg1.loaded){
    ctx.drawImage(obstacleImg1, this.x, this.y, this.w, this.h);
  } else if (this.type === 2 && obstacleImg2.loaded){
    ctx.drawImage(obstacleImg2, this.x, this.y, this.w, this.h);
  } else {
    ctx.fillStyle = '#333';
    ctx.fillRect(this.x, this.y, this.w, this.h);
  }
};

// Colisión
function collide(a,b){
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function update(){
  frameCount++;
  spawnTimer++;
  if (spawnTimer > spawnInterval){
    spawnTimer = 0;
    const type = Math.random();
    if (type < 0.6){
      obstacles.push(new Obstacle(W + 20, 28, 40, gameSpeed,1));
    } else if (type < 0.9){
      obstacles.push(new Obstacle(W + 20, 20, 30, gameSpeed,2));
    } else {
      obstacles.push(new Obstacle(W + 20, 50, 20, gameSpeed,1));
    }
  }

  // Player
  player.vy += gravity;
  player.y += player.vy;
  if (player.y + player.h >= H - 30){
    player.y = H - player.h - 30;
    player.vy = 0;
    player.onGround = true;
  } else player.onGround = false;

  if ((keys['Space'] || keys['ArrowUp']) && player.onGround){
    player.vy = -14;
    player.onGround = false;
  }

  // Obstacles
  for (let i = obstacles.length -1; i >= 0; i--){
    const ob = obstacles[i];
    ob.speed = gameSpeed;
    ob.update();
    if (ob.x + ob.w < -50) obstacles.splice(i,1);
    if (collide(player, ob)){
      running = false;
      if (score > highscore){
        highscore = score;
        localStorage.setItem('runner_highscore', String(highscore));
        highscoreEl.textContent = 'Mejor: ' + highscore;
      }
      showOverlay('Game Over');
      break;
    }
  }

  if (running) score += 1;

  if (frameCount % 600 === 0){
    level++;
    gameSpeed += 1;
    spawnInterval = Math.max(35, spawnInterval - 8);
  }

  scoreEl.textContent = 'Puntuación: ' + score;
  levelEl.textContent = 'Nivel: ' + level;
}

function draw(){
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle = '#dfe6ea';
  ctx.fillRect(0,H-30,W,30);

  if (playerImg.loaded){
    ctx.drawImage(playerImg, player.x, player.y, player.w, player.h);
  } else {
    ctx.fillStyle = '#f2efef';
    ctx.fillRect(player.x, player.y, player.w, player.h);
  }
  for (const ob of obstacles) ob.draw(ctx);
}

function loop(){
  if (running) update();
  draw();
  requestAnimationFrame(loop);
}

// start paused
running = false;
showOverlay('Pulsa Espacio para iniciar');
overlay.addEventListener('click', ()=>{ if (!running){ resetGame(); }});
loop();

// --- API integration
function submitScoreIfNeeded(){
  if (typeof window.apiSubmitScore === 'function'){
    const playerName = prompt("Escribe tu nombre para guardar tu score:") || "Jugador";
    window.apiSubmitScore({name: playerName, score, level});
  }
}

async function loadLeaderboard(){
  if (typeof window.apiGetTopScores === 'function'){
    const scores = await window.apiGetTopScores();
    const list = document.getElementById('leaderboard');
    if (!list) return;
    list.innerHTML = scores
      .map(s => `<li>${s.name} — ${s.score} (Nivel ${s.level})</li>`)
      .join('');
  }
}
