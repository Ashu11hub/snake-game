// =============================================
//   NODE - Each segment of the snake
// =============================================
class Node {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.next = null;
  }
}

// =============================================
//   LINKED LIST - Snake body
// =============================================
class LinkedList {
  constructor() {
    this.head = null;
    this.tail = null;
    this.size = 0;
  }

  addHead(x, y) {
    const node = new Node(x, y);
    if (!this.head) {
      this.head = node;
      this.tail = node;
    } else {
      node.next = this.head;
      this.head = node;
    }
    this.size++;
  }

  removeTail() {
    if (!this.head) return;
    if (this.head === this.tail) {
      this.head = null;
      this.tail = null;
      this.size--;
      return;
    }
    let curr = this.head;
    while (curr.next !== this.tail) {
      curr = curr.next;
    }
    curr.next = null;
    this.tail = curr;
    this.size--;
  }

  toArray() {
    const arr = [];
    let curr = this.head;
    while (curr) {
      arr.push({ x: curr.x, y: curr.y });
      curr = curr.next;
    }
    return arr;
  }
}

// =============================================
//   CANVAS SETUP — 80% of screen
// =============================================
const canvas  = document.getElementById('gameCanvas');
const ctx     = canvas.getContext('2d');
const CELL    = 20;

const size    = Math.floor(Math.min(window.innerWidth, window.innerHeight) * 0.80);
const COLS    = Math.max(20, Math.floor(size / CELL));
const ROWS    = Math.max(20, Math.floor(size / CELL));
const W       = COLS * CELL;
const H       = ROWS * CELL;

canvas.width  = W;
canvas.height = H;
document.querySelector('.canvas-wrapper').style.width  = W + 'px';
document.querySelector('.canvas-wrapper').style.height = H + 'px';

// =============================================
//   GAME STATE
// =============================================
let snake, food;
let dir, nextDir;
let score, level, best;
let loop, running, paused;

best = 0;

// =============================================
//   INIT
// =============================================
function init() {
  snake   = new LinkedList();
  dir     = 'RIGHT';
  nextDir = 'RIGHT';
  score   = 0;
  level   = 1;
  running = false;
  paused  = false;

  const midX = Math.floor(COLS / 2);
  const midY = Math.floor(ROWS / 2);
  snake.addHead(midX,     midY);
  snake.addHead(midX - 1, midY);
  snake.addHead(midX - 2, midY);

  spawnFood();
  updateStats();
  draw();
  showOverlay('🐍 SNAKE', 'Press START to play', '');
}

// =============================================
//   OVERLAY
// =============================================
function showOverlay(title, msg, scoreText) {
  document.getElementById('overlayTitle').textContent = title;
  document.getElementById('overlayMsg').textContent   = msg;
  document.getElementById('finalScore').textContent   = scoreText;
  document.getElementById('overlay').style.display    = 'flex';
}

function hideOverlay() {
  document.getElementById('overlay').style.display = 'none';
}

// =============================================
//   SPAWN FOOD
// =============================================
function spawnFood() {
  const body = snake.toArray();
  const bodySet = new Set(body.map(s => s.x + ',' + s.y));
  const free = [];
  for (let x = 0; x < COLS; x++) {
    for (let y = 0; y < ROWS; y++) {
      if (!bodySet.has(x + ',' + y)) free.push({ x, y });
    }
  }
  food = free[Math.floor(Math.random() * free.length)];
}

// =============================================
//   GET DIRECTION VECTOR
// =============================================
function getVec(d) {
  if (d === 'UP')    return { x: 0,  y: -1 };
  if (d === 'DOWN')  return { x: 0,  y:  1 };
  if (d === 'LEFT')  return { x: -1, y:  0 };
  if (d === 'RIGHT') return { x: 1,  y:  0 };
}

// =============================================
//   OPPOSITE DIRECTION CHECK
// =============================================
function isOpposite(a, b) {
  if (a === 'UP'    && b === 'DOWN')  return true;
  if (a === 'DOWN'  && b === 'UP')    return true;
  if (a === 'LEFT'  && b === 'RIGHT') return true;
  if (a === 'RIGHT' && b === 'LEFT')  return true;
  return false;
}

// =============================================
//   MOVE
// =============================================
function move() {
  dir = nextDir;
  const v    = getVec(dir);
  const newX = snake.head.x + v.x;
  const newY = snake.head.y + v.y;

  // Wall collision
  if (newX < 0 || newX >= COLS || newY < 0 || newY >= ROWS) {
    endGame(); return;
  }

  // Self collision — exclude tail (it moves away)
  const body = snake.toArray();
  for (let i = 0; i < body.length - 1; i++) {
    if (body[i].x === newX && body[i].y === newY) {
      endGame(); return;
    }
  }

  snake.addHead(newX, newY);

  if (newX === food.x && newY === food.y) {
    score += 10 * level;
    updateStats();
    spawnFood();
    levelUp();
  } else {
    snake.removeTail();
  }

  draw();
}

// =============================================
//   LEVEL UP
// =============================================
function levelUp() {
  const nl = Math.floor(score / 50) + 1;
  if (nl > level) {
    level = nl;
    clearInterval(loop);
    loop = setInterval(move, getSpeed());
    updateStats();
  }
}

function getSpeed() {
  return Math.max(60, 180 - (level - 1) * 20);
}

// =============================================
//   STATS
// =============================================
function updateStats() {
  if (score > best) best = score;
  document.getElementById('score').textContent = String(score).padStart(3, '0');
  document.getElementById('level').textContent = String(level).padStart(2, '0');
  document.getElementById('best').textContent  = String(best).padStart(3, '0');
}

// =============================================
//   DRAW
// =============================================
function draw() {
  // Background
  ctx.fillStyle = '#080812';
  ctx.fillRect(0, 0, W, H);

  // Grid dots
  for (let x = 0; x < COLS; x++) {
    for (let y = 0; y < ROWS; y++) {
      ctx.fillStyle = '#0f0f22';
      ctx.fillRect(x * CELL + CELL / 2 - 1, y * CELL + CELL / 2 - 1, 2, 2);
    }
  }

  // Food
  ctx.fillStyle   = '#ff4466';
  ctx.shadowColor = '#ff4466';
  ctx.shadowBlur  = 15;
  ctx.beginPath();
  ctx.arc(
    food.x * CELL + CELL / 2,
    food.y * CELL + CELL / 2,
    CELL / 2 - 2, 0, Math.PI * 2
  );
  ctx.fill();
  ctx.shadowBlur = 0;

  // Snake
  const body = snake.toArray();
  body.forEach((seg, i) => {
    if (i === 0) {
      ctx.fillStyle   = '#00ff88';
      ctx.shadowColor = '#00ff88';
      ctx.shadowBlur  = 14;
    } else {
      const t = i / body.length;
      const g = Math.floor(220 - t * 140);
      ctx.fillStyle  = `rgb(0,${g},70)`;
      ctx.shadowBlur = 0;
    }
    ctx.beginPath();
    ctx.roundRect(
      seg.x * CELL + 2,
      seg.y * CELL + 2,
      CELL - 4,
      CELL - 4,
      i === 0 ? 6 : 3
    );
    ctx.fill();
  });

  ctx.shadowBlur = 0;
}

// =============================================
//   END GAME
// =============================================
function endGame() {
  clearInterval(loop);
  running = false;
  if (score > best) best = score;
  updateStats();
  showOverlay('GAME OVER', 'Press START to play again', 'Score: ' + score);
}

// =============================================
//   KEYBOARD
// =============================================
document.addEventListener('keydown', (e) => {
  const map = {
    ArrowUp:    'UP',
    ArrowDown:  'DOWN',
    ArrowLeft:  'LEFT',
    ArrowRight: 'RIGHT'
  };
  if (map[e.key]) {
    e.preventDefault();
    const wanted = map[e.key];
    if (!isOpposite(dir, wanted)) nextDir = wanted;
  }
});

// =============================================
//   BUTTONS
// =============================================
document.getElementById('startBtn').addEventListener('click', () => {
  clearInterval(loop);
  init();
  hideOverlay();
  running = true;
  paused  = false;
  document.getElementById('pauseBtn').textContent = '⏸ PAUSE';
  // Small delay so canvas & state fully ready before first move
  setTimeout(() => {
    loop = setInterval(move, getSpeed());
  }, 100);
});

document.getElementById('pauseBtn').addEventListener('click', () => {
  if (!running) return;
  if (paused) {
    paused = false;
    loop   = setInterval(move, getSpeed());
    document.getElementById('pauseBtn').textContent = '⏸ PAUSE';
  } else {
    paused = true;
    clearInterval(loop);
    document.getElementById('pauseBtn').textContent = '▶ RESUME';
  }
});

document.getElementById('resetBtn').addEventListener('click', () => {
  clearInterval(loop);
  running = false;
  paused  = false;
  document.getElementById('pauseBtn').textContent = '⏸ PAUSE';
  init();
});

// =============================================
//   TOUCH
// =============================================
let tx = 0, ty = 0;

document.addEventListener('touchstart', (e) => {
  tx = e.touches[0].clientX;
  ty = e.touches[0].clientY;
}, { passive: true });

document.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - tx;
  const dy = e.changedTouches[0].clientY - ty;
  let wanted = null;
  if (Math.abs(dx) > Math.abs(dy)) {
    wanted = dx > 30 ? 'RIGHT' : dx < -30 ? 'LEFT' : null;
  } else {
    wanted = dy > 30 ? 'DOWN' : dy < -30 ? 'UP' : null;
  }
  if (wanted && !isOpposite(dir, wanted)) nextDir = wanted;
}, { passive: true });

// =============================================
//   START
// =============================================
window.onload = () => { init(); };