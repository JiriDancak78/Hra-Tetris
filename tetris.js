 /*
console.log('Script se načetl!');

// 1. Získání reference na canvas
const canvas = document.getElementById('tetris-canvas');
// 2. Získání 2D vykreslovacího kontextu
const context = canvas.getContext('2d');

context.canvas.width = 300;
context.canvas.height = 600;

const scale = 30; // Velikost čtverce v px
let score = 0;

const scoreElement = document.getElementById('score');

// Rozměry hrací plochy
const boardWidth = 12;
const boardHeight = 20;

// Funkce pro vytvoření matice
function createMatrix(w, h) {
    const matrix = [];
    while (h--) {
        matrix.push(new Array(w).fill(0));
    }
    return matrix;
}

const colors = [
    null,
    '#FF0D72', //I
    '#0DC2FF', //J
    '#0DFF72', //L
    '#F538FF', //O
    '#FF8E0D', //S
    '#FFE138', //T
    '#3877FF', //Z
];

// Tvary kostek
const tetrominos = [
    // I
    [[0, 1, 0, 0],
     [0, 1, 0, 0],
     [0, 1, 0, 0],
     [0, 1, 0, 0]],
    // J
    [[0, 1, 0],
     [0, 1, 0],
     [1, 1, 0]],
    // L
    [[0, 1, 0],
     [0, 1, 0],
     [0, 1, 1]],
    // O
    [[1, 1],
     [1, 1]],
    // S
    [[0, 1, 1],
     [1, 1, 0],
     [0, 0, 0]],
    // T
    [[1, 1, 1],
     [0, 1, 0],
     [0, 0, 0]],
    // Z
    [[1, 1, 0],
     [0, 1, 1],
     [0, 0, 0]]
];

const player = {
    pos: { x: 0, y: 0 },
    matrix: null,
    color: 1,
};

const arena = createMatrix(boardWidth, boardHeight);

function collide(arena, player) {
    const [m, o] = [player.matrix, player.pos];
    for (let y = 0; y < m.length; ++y) {
        for (let x = 0; x < m[y].length; ++x) {
            if (m[y][x] !== 0) {
                if (
                    y + o.y >= arena.length ||
                    x + o.x < 0 ||
                    x + o.x >= arena[0].length ||
                    arena[y + o.y][x + o.x] !== 0
                ) {
                return true;
                }
            }
        }
    }
    return false;
}

function merge(arena, player) {
    player.matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                arena[y + player.pos.y][x + player.pos.x] = player.color;
            }
        });
    });
}


function playerReset() {
    const index = Math.floor(Math.random() * tetrominos.length);
    player.matrix = tetrominos[index];
    player.color = index + 1;
    player.pos.y = 0;
    player.pos.x = (arena[0].length / 2 | 0) - (player.matrix[0].length / 2 | 0);
    if (collide(arena, player)) {
        arena.forEach(row => row.fill(0));
        score = 0;
        updateScore();
    }
}

function rotate(matrix, dir) {
    for (let y = 0; y < matrix.length; ++y) {
        for (let x = 0; x < y; ++x) {
            [matrix[x][y], matrix[y][x]] = [matrix[y][x], matrix[x][y]];
        }
    }
    if (dir > 0) {
        matrix.forEach(row => row.reverse());
    } else {
        matrix.reverse();
    }
}

function arenaSweep() {
    let rowCount = 1;
    outer: for (let y = arena.length - 1; y >= 0; --y) {
        for (let x = 0; x < arena[y].length; ++x) {
            if (arena[y][x] === 0) {
                continue outer;
            }
        }
        arena.splice(y, 1); // Odstraní řádek
        arena.unshift(new Array(boardWidth).fill(0)); // Přidá prázdný řádek nahoře
        ++y; // kontrola znovu na stejném řádku
        score += rowCount * 10;
        rowCount *= 2;  
    }
}

function updateScore() {
    scoreElement.innerText = score;
}


function drawMatrix(matrix, offset, colorIndex) {
    matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                context.fillStyle = colors[colorIndex || value];
                context.fillRect((x + offset.x) * scale, (y + offset.y) * scale, scale, scale);
            }
        });
    });
}


//function drawMatrix(matrix, offset, colorIndex) {
//    matrix.forEach((row, y) => {
  //      row.forEach((value, x) => {
    //        if (value !== 0) {
      //          context.fillStyle = colors[value];
        //        context.fillRect((x + offset.x) * scale, (y + offset.y) * scale, scale, scale);
          //  }
       // });
  //  });
//}

function draw() {
    context.fillStyle = '#000';
    context.fillRect(0, 0, canvas.width, canvas.height);
    drawMatrix(arena, { x: 0, y: 0 });
    drawMatrix(player.matrix, player.pos, player.color);
}

let dropCounter = 0;
const dropInterval = 1000;
let lastTime = 0;

function update(time = 0) {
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

document.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') {
        player.pos.x--;
        if (collide(arena, player)) {
            player.pos.x++;
        }
    } else if (event.key === 'ArrowRight') {
        player.pos.x++;
        if (collide(arena, player)) {
            player.pos.x--;
        }
    } else if (event.key === 'ArrowDown') {
        player.pos.y++;
        dropCounter = 0;
        if (collide(arena, player)) {
            player.pos.y--;
            merge(arena, player);
            arenaSweep();
            updateScore();
            playerReset();
        }
    } else if (event.key === 'q') {
        rotate(player.matrix, -1);
        if (collide(arena, player)) {
            rotate(player.matrix, 1);
        }
    } else if (event.key === 'w') {
        rotate(player.matrix, 1);
        if (collide(arena, player)) {
            rotate(player.matrix, -1);
        }
    }
});

playerReset();
update();
updateScore();
*/

console.log('Script se načetl!');

const canvas = document.getElementById('tetris-canvas');
const context = canvas.getContext('2d');

const scale = 30;
const boardWidth = 12;
const boardHeight = 16;

let score = 0;

context.canvas.width = boardWidth * scale;
context.canvas.height = boardHeight * scale;

const scoreElement = document.getElementById('score');


let soundEnabled = true;

function playSound(path) {          //zvuk
    if (!soundEnabled) return;       //zvuk
    const sound = new Audio(path);   //zvuk
    sound.play();                    //zvuk
}



const bgMusic = document.getElementById("bg-music");
bgMusic.volume = 0.2; // jemná hlasitost


let musicStarted = false; // spuštění hudby

document.addEventListener('keydown', () => {
    if (!musicStarted) {
        bgMusic.play().catch(err => {
            console.warn("Hudbu nelze přehrát automaticky:", err);
        });
        musicStarted = true;
    }
}); // spuštění hudby


const musicButton = document.getElementById("toggle-music");

musicButton.addEventListener("click", () => {   //tlačítko hudba
   if (bgMusic.paused) {
        bgMusic.play().catch(err => {
           console.warn("Nelze přehrát hudbu:", err);
        });
      musicButton.innerText = "Hudba: Zapnutá";
    } else {
        bgMusic.pause();
        musicButton.innerText = "Hudba: Vypnutá";
    }
}); // tlačítko hudba




function createMatrix(w, h) {
    const matrix = [];
    while (h--) {
        matrix.push(new Array(w).fill(0));
    }
    return matrix;
}

const colors = [
    null,
    '#FF0D72',
    '#0DC2FF',
    '#0DFF72',
    '#F538FF',
    '#FF8E0D',
    '#FFE138',
    '#3877FF',
];

const tetrominos = [
    [[0, 1, 0, 0],
     [0, 1, 0, 0],
     [0, 1, 0, 0],
     [0, 1, 0, 0]],
    [[0, 1, 0],
     [0, 1, 0],
     [1, 1, 0]],
    [[0, 1, 0],
     [0, 1, 0],
     [0, 1, 1]],
    [[1, 1],
     [1, 1]],
    [[0, 1, 1],
     [1, 1, 0],
     [0, 0, 0]],
    [[1, 1, 1],
     [0, 1, 0],
     [0, 0, 0]],
    [[1, 1, 0],
     [0, 1, 1],
     [0, 0, 0]]
];

const player = {
    pos: { x: 0, y: 0 },
    matrix: null,
    color: 1,
};

const arena = createMatrix(boardWidth, boardHeight);

function collide(arena, player) {
    const [m, o] = [player.matrix, player.pos];
    for (let y = 0; y < m.length; ++y) {
        for (let x = 0; x < m[y].length; ++x) {
            if (m[y][x] !== 0) {
                if (
                    y + o.y >= arena.length ||
                    x + o.x < 0 ||
                    x + o.x >= arena[0].length ||
                    arena[y + o.y][x + o.x] !== 0
                ) {
                    return true;
                }
            }
        }
    }
    return false;
}

function merge(arena, player) {
    console.log("Spojuji tetromino s arénou..");
    
    playSound('sounds/drop.mp3');         //zvuk novy
    player.matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                arena[y + player.pos.y][x + player.pos.x] = player.color;
            }
        });
    });
}

function playerReset() {
    const index = Math.floor(Math.random() * tetrominos.length);
    player.matrix = tetrominos[index];
    player.color = index + 1;
    player.pos.y = 0;
    player.pos.x = (arena[0].length / 2 | 0) - (player.matrix[0].length / 2 | 0);
    if (collide(arena, player)) {

    playSound('sounds/gameover.mp3'); //zvuk nový
        arena.forEach(row => row.fill(0));
        score = 0;
        updateScore();
    }
}

function rotate(matrix, dir) {
    for (let y = 0; y < matrix.length; ++y) {
        for (let x = 0; x < y; ++x) {
            [matrix[x][y], matrix[y][x]] = [matrix[y][x], matrix[x][y]];
        }
    }
    if (dir > 0) {
        matrix.forEach(row => row.reverse());
    } else {
        matrix.reverse();
    }
}

function arenaSweep() {
    console.log("Kontroluji řádky...");
    let rowCount = 1;
    outer: for (let y = arena.length - 1; y >= 0; --y) {
        for (let x = 0; x < arena[y].length; ++x) {
            if (arena[y][x] === 0) {
                continue outer;
            }
        }

        playSound('sounds/clear.mp3'); //zvuk nový
        console.log("Odstraňuji řádek:", y);
        arena.splice(y, 1);
        arena.unshift(new Array(boardWidth).fill(0));
        ++y;
        score += rowCount * 10;
        rowCount *= 2;
    }
}

function updateScore() {
    scoreElement.innerText = score;
}

function drawMatrix(matrix, offset, colorIndex = null) {
    matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                context.fillStyle = colors[colorIndex || value];
                context.fillRect((x + offset.x) * scale, (y + offset.y) * scale, scale, scale);
            }
        });
    });
}

function draw() {
    context.fillStyle = '#000';
    context.fillRect(0, 0, canvas.width, canvas.height);
    drawMatrix(arena, { x: 0, y: 0 });
    drawMatrix(player.matrix, player.pos, player.color);
}

let dropCounter = 0;
const dropInterval = 1000;
let lastTime = 0;

function update(time = 0) {
    if (paused) {
        requestAnimationFrame(update);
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

let paused = false;

document.addEventListener('keydown', event => {
    if (event.code === 'Space') { // pauza
        paused = !paused;         // pauza
    }                             // pauza
    if (paused) return;           // pauza

    
//document.addEventListener('keydown', () => {
//    if (bgMusic.paused) {
//        bgMusic.play();
//    }
//});
  
    if (event.key === 'm') { // zapínání a vypínání zvuku
    soundEnabled = !soundEnabled;// zapínání a vypínání zvuku
    console.log("Zvuk:", soundEnabled ? "Zapnutý" : "Vypnutý");// zapínání a vypínání zvuku
    }// zapínání a vypínání zvuku

    if (event.key === 'ArrowLeft') {
        player.pos.x--;
        if(collide(arena, player)) {
            player.pos.x++;
        }
    } else if (event.key === 'ArrowRight') {
        player.pos.x++;
        if (collide(arena, player)) {
            player.pos.x--;
        }
    } else if (event.key === 'ArrowUp') { //zrychlení
        while (!collide(arena, player)) { 
            player.pos.y++;              
        }                                 
        player.pos.y--;                   
        merge(arena, player);             
        arenaSweep();                     
        updateScore();                    
        playerReset();                    
        dropCounter = 0;                  //zrychlení
    } else if (event.key === 'ArrowDown') {
        player.pos.y++;
        dropCounter = 0;
        if (collide(arena, player)) {
            player.pos.y--;
            merge(arena, player);
            arenaSweep();
            updateScore();
            playerReset();
        }
    } else if (event.key === 'q') {
        rotate(player.matrix, -1);
      
        playSound('sounds/rotate.mp3'); //zvuk nový
        if (collide(arena, player)) {
            rotate(player.matrix, 1);
        }
    } else if (event.key === 'w') {
        rotate(player.matrix, 1);
           playSound('sounds/rotate.mp3'); //zvuk nový
        if (collide(arena, player)) {
            rotate(player.matrix, -1);
        }
    }
});
      
playerReset();
update();
updateScore();









   












