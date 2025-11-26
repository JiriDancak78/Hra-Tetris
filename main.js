import { arena, player, collide, merge, rotate, arenaSweep, playerReset, updateScore, scale, boardWidth, boardHeight, gameOver, level, dropInterval, getNextPiece, resetGame } from './game.js';
// --- Zvuky ---
const sounds = {
  drop: new Audio('./sounds/drop.mp3'),
  clear: new Audio('./sounds/clear.mp3'),
  move: new Audio('./sounds/move.mp3'),
  rotate: new Audio('./sounds/rotate.mp3'),
};

let ghostEnabled = true;

export function playSound(name) {
  const sound = sounds[name];
  if (sound) {
    sound.currentTime = 0; // přehraje od začátku
    sound.play().catch(() => {}); // ošetření autoplay blokace
  }
}

// Zvuky
const dropSound = new Audio('./sounds/drop.mp3');
const clearSound = new Audio('./sounds/clear.mp3');
const moveSound = new Audio('./sounds/move.mp3');
const rotateSound = new Audio('./sounds/rotate.mp3');

// Hudba na pozadí
// --- Music setup (vlož místo kde máš definici music/bgMusic) ---
const music = new Audio('./sounds/music.mp3'); // nebo použij existující bgMusic
music.loop = true;
music.volume = 0.3;

// bezpečně získat tlačítko až po DOM
function setupMusicToggle() {
  const musicButton = document.getElementById('toggle-music');
  if (!musicButton) {
    console.warn('toggle-music button not found in DOM.');
    return;
  }

  // inicializovat text tlačítka podle stavu
  function updateMusicButton() {
    musicButton.innerText = music.paused ? 'Hudba: Vypnutá' : 'Hudba: Zapnutá';
  }

  // kliknutí tlačítko: přehrát/pauza
  musicButton.addEventListener('click', () => {
    if (music.paused) {
      music.play().catch(err => {
        // Autoplay zablokován — uživatel musí provést interakci (klik/klávesa)
        console.warn('Hudbu nelze spustit automaticky:', err);
      }).finally(updateMusicButton);
    } else {
      music.pause();
      updateMusicButton();
    }
  });

  // zajisti, aby se hudba při první interakci spustila (pokud chci)
  document.addEventListener('click', function startMusicOnce() {
    if (music.paused) {
      music.play().catch(() => {});
      updateMusicButton();
    }
    document.removeEventListener('click', startMusicOnce);
  }, { once: true });

  // inicializace textu
  updateMusicButton();
}

// Pokud už je DOM načtený:
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', setupMusicToggle);
} else {
  setupMusicToggle();
}


const canvas = document.getElementById('tetris-canvas');
const context = canvas.getContext('2d');

// Širší canvas kvůli náhledu
canvas.width = boardWidth * scale + 200;
canvas.height = boardHeight * scale;

let dropCounter = 0;
let lastTime = 0;
let paused = false;

// Klávesy
document.addEventListener('keydown', event => {
  // Pauza
  if (event.code === 'Space') { 
    paused = !paused; 
    return; 
  }
  if (paused) return;

  if (event.key.toLowerCase() === 'g') {
  ghostEnabled = !ghostEnabled;
  playSound && playSound('toggle'); // pokud máš systém zvuků
}


  // Zvuk on/off
  if (event.key === 'm') soundEnabled.value = !soundEnabled.value;

  // Restart po Game Over
  if (event.code === 'Enter' && gameOver) {
  arena.forEach(row => row.fill(0));
  resetGame();
  playerReset();
  updateScore(0);
  lastTime = 0;
  requestAnimationFrame(update);
  return;
}


  // Pohyb doleva / doprava / dolů / tvrdý drop
  if (event.key === 'ArrowLeft') {
    player.pos.x--;
    if (collide(arena, player)) player.pos.x++;
  } 
  else if (event.key === 'ArrowRight') {
    player.pos.x++;
    if (collide(arena, player)) player.pos.x--;
  } 
  else if (event.key === 'ArrowDown') {
    player.pos.y++;
    dropCounter = 0;
    if (collide(arena, player)) {
      player.pos.y--;
      merge(arena, player);
      arenaSweep();
      updateScore();
      playerReset();
    }
  } 
  else if (event.key === 'ArrowUp') {
    while (!collide(arena, player)) player.pos.y++;
    player.pos.y--;
    merge(arena, player);
    arenaSweep();
    updateScore();
    playerReset();
    dropCounter = 0;
  }

  // Rotace (Q = vlevo, W = vpravo)
  else if (event.key === 'q') {
    rotate(player.matrix, -1);
    if (collide(arena, player)) {
      // Pokud koliduje, vrátíme otočení zpět
      rotate(player.matrix, 1);
    } else {
      playSound('rotate');
    }
  } 
  else if (event.key === 'w') {
    rotate(player.matrix, 1);
    if (collide(arena, player)) {
      rotate(player.matrix, -1);
    } else {
      playSound('rotate');
    }
  }
});
function drawMatrix(matrix, offset, color) {
  matrix.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value !== 0) {
        const cellX = (x + offset.x) * scale;
        const cellY = (y + offset.y) * scale;

        context.fillStyle = color;
        context.fillRect(cellX, cellY, scale, scale);

        context.strokeStyle = "rgba(0,0,0,0.6)";
        context.lineWidth = 1;
        context.strokeRect(cellX, cellY, scale, scale);
      }
    });
  });
}

// pomocník: převod hex -> rgba
function hexToRgba(hex, alpha = 0.3) {
  if (!hex) return `rgba(255,255,255,${alpha})`;
  // podpora #RRGGBB nebo #RGB
  let h = hex.replace('#','');
  if (h.length === 3) {
    h = h.split('').map(ch => ch+ch).join('');
  }
  const num = parseInt(h, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

// vykreslí ghost (stín) - nezmění player.pos
function drawGhost() {
  if (!player.matrix) return;
  // alias pro kompatibilitu — některé části kódu volají drawGhostPiece()

  // zkopíruj pozici
  const ghostPos = { x: player.pos.x, y: player.pos.y };

  // posuň ghost dolů dokud nekoliduje
  while (!collide(arena, { matrix: player.matrix, pos: ghostPos })) {
    ghostPos.y++;
  }
  // poslední krok zpět, protože jsme skončili v kolizi
  ghostPos.y--;

  // vykresli ghost jako průhledný
  const ghostColor = hexToRgba(player.color, 0.25);
  // drawMatrix očekává pole čísel; player.matrix máme jako 1/0 matice
  drawMatrix(player.matrix, ghostPos, ghostColor);
}



function drawGrid() {
  context.strokeStyle = 'rgba(255,255,255,0.1)';
  for (let x = 0; x <= boardWidth; x++) {
    context.beginPath();
    context.moveTo(x * scale, 0);
    context.lineTo(x * scale, boardHeight * scale);
    context.stroke();
  }
  for (let y = 0; y <= boardHeight; y++) {
    context.beginPath();
    context.moveTo(0, y * scale);
    context.lineTo(boardWidth * scale, y * scale);
    context.stroke();
  }
}

function drawNextPiece() {
  const next = getNextPiece();
  if (!next) return;

  const previewScale = scale * 0.8;
  const startX = boardWidth * scale + 30;
  const startY = 50;

  context.fillStyle = "#222";
  context.fillRect(startX - 10, startY - 20, previewScale * 5, previewScale * 5);

  next.matrix.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value !== 0) {
        context.fillStyle = next.color;
        context.fillRect(startX + x * previewScale, startY + y * previewScale, previewScale, previewScale);
        context.strokeStyle = "rgba(0,0,0,0.5)";
        context.strokeRect(startX + x * previewScale, startY + y * previewScale, previewScale, previewScale);
      }
    });
  });

  context.fillStyle = "#fff";
  context.font = `${scale * 0.6}px Arial`;
  context.fillText("NEXT:", startX - 5, startY - 25);
}

function drawGameOver() {
  context.fillStyle = 'rgba(0,0,0,0.7)';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#ff3333';
  context.font = `${scale * 1.2}px Arial Black`;
  context.textAlign = 'center';
  context.fillText("GAME OVER", canvas.width / 2, canvas.height / 2);
  context.fillStyle = '#fff';
  context.font = `${scale * 0.7}px Arial`;
  context.fillText("Stiskni Enter pro restart", canvas.width / 2, canvas.height / 2 + scale * 2);
}

function draw() {
  // Vyčištění plátna
  context.fillStyle = '#000';
  context.fillRect(0, 0, canvas.width, canvas.height);

  // Kreslení herních prvků
  drawGrid();
  drawMatrix(arena, { x: 0, y: 0 }, '#555');
  if (ghostEnabled) drawGhost();  // ✅ správně
  drawMatrix(player.matrix, player.pos, player.color);
  drawNextPiece();

  // --- Dynamický plazmový rámeček ---
  const levelColors = [
    ['#00ffff', '#0099ff', '#0066ff'],
    ['#00ff00', '#66ff00', '#ccff00'],
    ['#ff9900', '#ff3300', '#ff0000'],
    ['#ff00ff', '#9900ff', '#6600ff'],
  ];

  const colorSet =
    level < 4 ? levelColors[0] :
    level < 7 ? levelColors[1] :
    level < 10 ? levelColors[2] :
    levelColors[3];

  const plasma = context.createLinearGradient(0, 0, 0, boardHeight * scale);
  plasma.addColorStop(0, colorSet[0]);
  plasma.addColorStop(0.5, colorSet[1]);
  plasma.addColorStop(1, colorSet[2]);

  const pulse = Math.sin(performance.now() / 500) * 10 + 30;
  context.lineWidth = 6;
  context.strokeStyle = plasma;
  context.shadowBlur = pulse;
  context.shadowColor = colorSet[1];

  // Ohraničení hracího pole (12 kostek na šířku)
  context.strokeRect(0, 0, boardWidth * scale, boardHeight * scale);

  context.shadowBlur = 0;
}


function update(time = 0) {
  if (paused) {
    requestAnimationFrame(update);
    return;
  }

  if (gameOver) {
    drawGameOver();
    return;
  }

  const deltaTime = time - lastTime;
  lastTime = time;

  dropCounter += deltaTime;
  if (dropCounter > dropInterval) {
    player.pos.y++;
    if (collide(arena, player)) {
      player.pos.y--;
      merge(arena, player);
      arenaSweep();
      updateScore();
      playerReset();
    }
    dropCounter = 0;
  }

  draw();
  requestAnimationFrame(update);
}

// START
playerReset();
update();
updateScore();
