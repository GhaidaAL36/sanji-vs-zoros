let blockSize = 32;
let rows = 16;
let colums = 16;

const board = document.getElementById("board");
let boardWidth = blockSize * colums;
let boardHeight = blockSize * rows;
let context;

let sanjiWidth = blockSize * 2;
let sanjiHeight = blockSize;
let sanjiX = (blockSize * colums) / 2 - blockSize;
let sanjiY = blockSize * rows - blockSize * 2;

let sanji = {
  x: sanjiX,
  y: sanjiY,
  width: sanjiWidth,
  height: sanjiHeight,
};

let sanjiImg;
let sanjiVelocityX = blockSize;

let zoroArray = [];
let zoroWidth = blockSize * 2;
let zoroHeight = blockSize;
let zoroX = blockSize;
let zoroY = blockSize;
let zoroImg;

let zoroRows = 2;
let zoroColums = 3;
let zoroCount = 0;
let zoroVelocityX = 1;

let bulletArray = [];
let bulletVelocityY = -10;

let score = 0;
let gameOver = false;

window.onload = function () {
  board.width = boardWidth;
  board.height = boardHeight;
  context = board.getContext("2d");

  sanjiImg = new Image();
  sanjiImg.src = "assets/sanji.png";
  sanjiImg.onload = function () {
    context.drawImage(sanjiImg, sanji.x, sanji.y, sanji.width, sanji.height);
  };

  zoroImg = new Image();
  zoroImg.src = "assets/zoro.png";
  createZoro();
  requestAnimationFrame(updateMove);

  document.addEventListener("keydown", moveSanji);
  document.addEventListener("keyup", shoot);
};

function updateMove() {
  requestAnimationFrame(updateMove);

  if (gameOver) {
    return;
  }
  context.clearRect(0, 0, board.width, board.height);
  context.drawImage(sanjiImg, sanji.x, sanji.y, sanji.width, sanji.height);

  for (let i = 0; i < zoroArray.length; i++) {
    let zoro = zoroArray[i];
    if (zoro.alive) {
      zoro.x += zoroVelocityX;

      if (zoro.x + zoro.width >= board.width || zoro.x <= 0) {
        zoroVelocityX *= -1;
        zoro.x += zoroVelocityX * 2;

        for (let j = 0; j < zoroArray.length; j++) {
          zoroArray[j].y += zoroHeight;
        }
      }
      context.drawImage(zoroImg, zoro.x, zoro.y, zoro.width, zoro.height);

      if(zoro.y >= sanji.y) {
        gameOver = true;
      }
    }
  }

  for (let i = 0; i < bulletArray.length; i++) {
    let bullet = bulletArray[i];
    bullet.y += bulletVelocityY;
    context.fillStyle = "red";
    context.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);

    for (let j = 0; j < zoroArray.length; j++) {
      let zoro = zoroArray[j];
      if (!bullet.used && zoro.alive && datectCollision(bullet, zoro)) {
        bullet.used = true;
        zoro.alive = false;
        zoroCount--;
        score +=100
      }
    }
  }

  while (
    bulletArray.length > 0 &&
    (bulletArray[0].used || bulletArray[0].y < 0)
  ) {
    bulletArray.shift();
  }
  if (zoroCount == 0) {
    zoroColums = Math.min(zoroColums + 1, colums / 2 - 2);
    zoroRows = Math.min(zoroRows + 1, rows - 4);
    zoroVelocityX += 0.2;
    zoroArray = [];
    bulletArray = [];
    createZoro();
  }
  context.fillStyle = 'red'; 
  context.font = "16px 'Press Start 2P'";
  context.fillText(score, 5, 20);
}

function moveSanji(e) {
  if (gameOver) {
    return;
  }
  if (e.code == "ArrowLeft" && sanji.x - sanjiVelocityX >= 0) {
    sanji.x -= sanjiVelocityX;
  } else if (
    e.code == "ArrowRight" &&
    sanji.x + sanjiVelocityX + sanji.width <= board.width
  ) {
    sanji.x += sanjiVelocityX;
  }
}

function createZoro() {
  for (let c = 0; c < zoroColums; c++) {
    for (let r = 0; r < zoroRows; r++) {
      let zoro = {
        img: zoroImg,
        x: zoroX + c * zoroWidth,
        y: zoroY + r * zoroHeight,
        width: zoroWidth,
        height: zoroHeight,
        alive: true,
      };
      zoroArray.push(zoro);
    }
  }
  zoroCount = zoroArray.length;
}

function shoot(e) {
  if (gameOver) {
    return;
  }
  if (e.code == "Space") {
    let bullet = {
      x: sanji.x + (sanjiWidth * 15) / 32,
      y: sanji.y,
      width: blockSize / 8,
      height: blockSize / 2,
      used: false,
    };
    bulletArray.push(bullet);
  }
}

function datectCollision(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}
