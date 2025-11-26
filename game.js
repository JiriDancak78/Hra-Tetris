// ==========================
//  game.js – Logika hry Tetris (rozšířená verze)
// ==========================

export const scale = 30;              // velikost jednoho čtverce v px
export const boardWidth = 12;
export const boardHeight = 18;

export let gameOver = false;
export let level = 1;
export let dropInterval = 1000;

export const arena = createMatrix(boardWidth, boardHeight);

// --- Vytvoření prázdné arény ---
function createMatrix(w, h) {
  const matrix = [];
  while (h--) matrix.push(new Array(w).fill(0));
  return matrix;
}

// --- Náhodný typ kostky ---
function randomPieceType() {
  const types = 'TJLOSZIU'; // přidány nové typy U a Q (+)
  return types[(types.length * Math.random()) | 0];
}

// --- Definice kostek a jejich barev ---
export function createPiece(type) {
  const pieces = {
    T: [
      [0, 1, 0],
      [1, 1, 1],
    ],
    O: [
      [1, 1],
      [1, 1],
    ],
    L: [
      [0, 0, 1],
      [1, 1, 1],
    ],
    J: [
      [1, 0, 0],
      [1, 1, 1],
    ],
    I: [
      [1, 1, 1, 1],
    ],
    S: [
      [0, 1, 1],
      [1, 1, 0],
    ],
    Z: [
      [1, 1, 0],
      [0, 1, 1],
    ],
    // 🟪 Nová U-kostka
    U: [
      [1, 0, 1],
      [1, 1, 1],
    ],
  };

  const colorMap = {
    T: '#f0f',
    O: '#ff0',
    L: '#f90',
    J: '#00f',
    I: '#0ff',
    S: '#0f0',
    Z: '#f00',
    U: '#a0f', // fialová
    Q: '#0a0', // zelená
  };

  return { matrix: pieces[type], color: colorMap[type] };
}

// --- Hráč ---
export const player = {
  pos: { x: 0, y: 0 },
  matrix: null,
  color: null,
};

let nextPiece = null;

// --- Reset hráče (nová kostka) ---
export function playerReset() {
  if (!nextPiece) nextPiece = createPiece(randomPieceType());

  const current = nextPiece;
  nextPiece = createPiece(randomPieceType());

  player.matrix = current.matrix.map(r => r.slice());
  player.color = current.color;
  player.pos.y = 0;
  player.pos.x = (arena[0].length / 2 | 0) - (player.matrix[0].length / 2 | 0);

  if (collide(arena, player)) {
    gameOver = true;
  }
}

export function getNextPiece() {
  return nextPiece;
}

// --- Kolize ---
export function collide(arena, player) {
  const m = player.matrix;
  const o = player.pos;
  for (let y = 0; y < m.length; ++y) {
    for (let x = 0; x < m[y].length; ++x) {
      if (m[y][x] !== 0 &&
        (arena[y + o.y] && arena[y + o.y][x + o.x]) !== 0) {
        return true;
      }
    }
  }
  return false;
}

// --- Sloučení do arény ---
export function merge(arena, player) {
  player.matrix.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value !== 0) {
        arena[y + player.pos.y][x + player.pos.x] = player.color;
      }
    });
  });
}

export function rotate(matrix, dir) {
  if (!matrix || !Array.isArray(matrix)) return;

  // Vytvoříme novou transponovanou matici (kopii)
  const rotated = matrix[0].map((_, i) => matrix.map(row => row[i]));

  // Pokud dir > 0 → doprava, jinak doleva
  if (dir > 0) {
    rotated.forEach(row => row.reverse());
  } else {
    rotated.reverse();
  }

  // Nahradíme původní hodnoty (zachováme referenci na původní objekt)
  matrix.length = 0;
  rotated.forEach(row => matrix.push(row));
}


// --- Odstranění plných řad ---
let score = 0;

export function arenaSweep() {
  outer: for (let y = arena.length - 1; y >= 0; --y) {
    if (arena[y].every(value => value !== 0)) {
      const row = arena.splice(y, 1)[0].fill(0);
      arena.unshift(row);
      y++;
      score += 10;
    }
  }
}

// --- Aktualizace skóre a levelu ---
export function updateScore(newScore = null) {
  if (typeof newScore === 'number') score = newScore;

  const scoreElement = document.getElementById('score');
  if (scoreElement) scoreElement.innerText = "SCORE: " + String(score).padStart(4, "0");

  const levelElement = document.getElementById('level');
  const newLevel = Math.floor(score / 100) + 1;
  if (newLevel > level) {
    level = newLevel;
    dropInterval = Math.max(200, 1000 - (level - 1) * 100);
  }
  if (levelElement) levelElement.innerText = "LEVEL: " + level;
}

export function resetGame() {
  gameOver = false;
  level = 1;
  dropInterval = 1000;
}

