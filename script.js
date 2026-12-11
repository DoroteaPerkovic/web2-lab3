var c = document.getElementById("gameCanvas"); //dohvacanje platna
var ctx = c.getContext("2d"); //dohvacanje konteksta
let gameStarted = false; //var koja prati je li igra zapocela
let gameOver = false;
let gameWon = false;

if (localStorage.getItem("highScore") === null) {
  // na pocetku highScore je 0
  localStorage.setItem("highScore", "0");
}

max_score = 50; //maksimalni broj bodoa
curr_score = 0; //trenutni broj bodova

//simbolicke konstante
var rows = 5; //br redova
var column = 10; //br stupaca
var total = rows * column; //50 cigli
var b_width = 60; //sirina cigle
var b_height = 25; //visina cigle
var b_gap_x = 30; //horizontalna udaljenost dvije susjedne cigle
var b_gap_y = 15; //vertikalna udaljenost

var brick_colors = [
  //boje cigli po redovima
  "rgb(153, 51, 0)",
  "rgb(255, 0, 0)",
  "rgb(255, 153, 204)",
  "rgb(0, 255, 0)",
  "rgb(255, 255, 153)",
];

let bricks = []; //matrica cigli

for (let r = 0; r < rows; r++) {
  bricks[r] = [];
  for (let c = 0; c < column; c++) {
    bricks[r][c] = {
      x: 40 + c * (b_width + b_gap_x),
      y: 70 + r * (b_height + b_gap_y),
      color: brick_colors[r],
      broken: false,
    };
  }
}

//parametri za palicu
var paddle_width = 250;
var paddle_height = 30;
var paddle_color = "#bcb8b8";
var paddleX = (c.width - paddle_width) / 2; //palica tocno na sredini po sirini
var paddleY = c.height - paddle_height - 25; //25px od dna ekrana
let leftPressed = false; //pokretanje lijevo
let rightPressed = false; //pokretanje desno
var paddle_speed = 7;

//parametri za lopticu
var ball_size = 30;
var ball_color = "#ffffff";
var ballX = paddleX + (paddle_width - ball_size) / 2; //loptica se nalazi na sredini palice
var ballY = paddleY - ball_size;
var ball_speed = 4;
var ball_max_speed = 9;
var ball_speed_boost = 0.7;
var dx = 0;
var dy = 0;
resetDirection();

function resetShadow() {
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
}

function drawBall() {
  ctx.shadowColor = "rgba(255, 255, 255, 0.5)"; //sjena
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 3; //pomak sjene udesno
  ctx.shadowOffsetY = 3; //pomak sjene prema dolje
  ctx.fillStyle = ball_color;
  ctx.fillRect(ballX, ballY, ball_size, ball_size);
}

function drawPaddle() {
  ctx.shadowColor = "rgba(255, 255, 255, 0.5)"; //sjena
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 3; //pomak sjene udesno
  ctx.shadowOffsetY = 3; //pomak sjene prema dolje
  ctx.fillStyle = paddle_color;
  ctx.fillRect(paddleX, paddleY, paddle_width, paddle_height);
}

function drawBrick(b) {
  if (b.broken != true) {
    ctx.shadowColor = "rgba(255, 255, 255, 0.5)"; //sjena
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 3; //pomak sjene udesno
    ctx.shadowOffsetY = 3; //pomak sjene prema dolje

    ctx.fillStyle = b.color;
    ctx.fillRect(b.x, b.y, b_width, b_height);
  }
}

function drawBricks() {
  //crtanje svih cigli
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < column; c++) {
      drawBrick(bricks[r][c]);
    }
  }
}

function drawScores() {
  resetShadow(); //resetiram sjene da mi scorovi nemaju sjene
  ctx.fillStyle = "#ff0000"; //boja teksta
  ctx.font = "bold 20px Helvetica, Verdana"; //font
  ctx.textAlign = "right"; //poravnavanje
  ctx.fillText(max_score, c.width - 100, 20); //tekst breakout

  ctx.textAlign = "left"; //poravnavanje
  ctx.fillText(curr_score, 20, 20); //tekst breakout

  ctx.fillStyle = "#fbef1b"; //boja teksta
  ctx.font = "bold 20px Helvetica, Verdana"; //font
  ctx.fillText("High Score = " + localStorage.getItem("highScore"), 390, 20);
}

function drawStartScreen() {
  //funkcija za crtanje pocetnog ekrana
  const centerX = c.width / 2; //horizontalno centrirano
  const centerY = c.height / 2; //vertikalno centrirano
  ctx.fillStyle = "#ffffff"; //boja teksta
  ctx.font = "bold 36px Helvetica, Verdana"; //font
  ctx.textBaseline = "middle"; //zadavanje osnovice
  ctx.textAlign = "center"; //poravnavanje
  ctx.fillText("BREAKOUT", centerX, centerY); //tekst breakout

  ctx.font = "italic bold 18px Helvetica, Verdana"; //font
  //breakout je visok 36px (18 gore 18 dolje, znaci da bi drugi tekst bio ispod njega 10px mora se pomaknuti 10+18 = 28)
  ctx.fillText("Press SPACE to begin", centerX, centerY + 28); //tekst
}

function darwGameFinished() {
  //funkcija za crtanje zavrsetka igre
  if (gameOver) {
    const centerX = c.width / 2; //horizontalno centrirano
    const centerY = c.height / 2; //vertikalno centrirano
    ctx.fillStyle = "#fbef1b"; //boja teksta
    ctx.font = "bold 40px Helvetica, Verdana"; //font
    ctx.textAlign = "center"; //poravnavanje
    ctx.fillText("GAME OVER", centerX, centerY); //tekst
    ctx.font = "italic bold 20px Helvetica, Verdana"; //font
    ctx.fillText("Press R to restart", centerX, centerY + 30); //tekst
  } else {
    const centerX = c.width / 2; //horizontalno centrirano
    const centerY = c.height / 2; //vertikalno centrirano
    ctx.fillStyle = "#fbef1b"; //boja teksta
    ctx.font = "bold 40px Helvetica, Verdana"; //font
    ctx.textAlign = "center"; //poravnavanje
    ctx.fillText("YOU WON", centerX, centerY); //tekst
    ctx.font = "italic bold 20px Helvetica, Verdana"; //font
    ctx.fillText("Press R to restart", centerX, centerY + 30); //tekst
  }
}

function ballMovement() {
  if (gameOver || gameWon) return;

  ballX += dx;
  ballY += dy;

  if (ballX <= 0 || ballX + ball_size >= c.width) {
    //odbijanje od desnog ili lijevog ruba
    dx = -dx;
  }

  if (ballY <= 0) {
    //odbijanje od gornjeg ruba
    dy = -dy;
  }
  //kada loptica pada onda se moze sudariti s palicom, kada se sudari ponovno se pocne kretati prema gore
  if (
    dy > 0 &&
    collision(
      ballX,
      ballY,
      ball_size,
      ball_size,
      paddleX,
      paddleY,
      paddle_width,
      paddle_height,
    )
  ) {
    dy = -dy;
    //ballY = paddleY - ball_size;
  }
}

function paddleMovement() {
  if(gameOver || gameWon) return; //onemogucavanje pokretanje palice kad igra zavrsi
  if (leftPressed) {
    paddleX -= paddle_speed;
  }
  if (rightPressed) {
    paddleX += paddle_speed;
  }
  if (paddleX < 0) {
    paddleX = 0;
  }
  if (paddleX + paddle_width > c.width) {
    paddleX = c.width - paddle_width;
  }
}
//kolizije, dva elementa se  sijeku kada je lijevi rub jednog elementa lijevo od desnog ruba drugog elm.
// I kada je desni rub prvog elm desno od lijevog ruba drugog elm
// I kada je gornji rub prvog elm iznad donjeg ruba drugog elm
// I kada je donji rub prvog elm ispod gornjeg ruba drugog elm
function collision(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function ballAndBrickColl() {
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < column; c++) {
      const brick = bricks[r][c];
      if (
        !brick.broken &&
        collision(
          ballX,
          ballY,
          ball_size,
          ball_size,
          brick.x,
          brick.y,
          b_width,
          b_height,
        )
      ) {

        //ako je doslo do kolizije mora se provjeriti jesu li se presjekli u kutu cigle
        
        const overlapLeft = ballX + ball_size - brick.x;
        const overlapRight = brick.x + b_width - ballX;
        const overlapTop = ballY + ball_size - brick.y;
        const overlapBottom = brick.y + b_height - ballY;

        const overlapX = Math.min(overlapLeft, overlapRight);
        const overlapY = Math.min(overlapTop, overlapBottom);
        //ako je doslo do kolizije u kutu cigle onda se povecava brzina loptice
        if (Math.abs(overlapX - overlapY) < 5) {
          increaseBallSpeed();
        }

        brick.broken = true;
        dy = -dy;
        curr_score += 1;
        return;
      }
    }
  }
}
//update najboljeg ostvarenog rezultata pomocu localstorage
function updateHS() {
  var best = Number(localStorage.getItem("highScore")) || 0;
  if (curr_score > best) {
    localStorage.setItem("highScore", String(curr_score));
  }
}

//resetiranje cigli da se opet pokazu ako se igrica resetira
function resetBricks() {
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < column; c++) {
      bricks[r][c].broken = false;
    }
  }
}

//resetiranje parametara igre kada se igra resetira
function resetGame() {
  gameOver = false;
  gameWon = false;
  gameStarted = false;
  curr_score = 0;
  ball_speed =4;
  paddleX = (c.width - paddle_width) / 2;
  ballX = paddleX + (paddle_width - ball_size) / 2;
  ballY = paddleY - ball_size;
  resetDirection();
  resetBricks();
}
//funkcija koja random odlucuje koji ce biti smjer loptice
function resetDirection() {
  dx = Math.random() < 0.5 ? -ball_speed : ball_speed;
  dy = -ball_speed;
}
//funkcija za povecavanje brzine loptice
function increaseBallSpeed() {
  if (ball_speed < ball_max_speed) {
    ball_speed += ball_speed_boost;
    dx = Math.sign(dx) * ball_speed;
    dy = Math.sign(dy) * ball_speed;
  }
}

function main() {
  ctx.clearRect(0, 0, c.width, c.height);
  if (!gameStarted) {
    //ako igra nije zapocela iscrtava se pocetni screen
    drawStartScreen();
  } else {
    //ako je igra zapocela onda zapocinjem crtanje
    paddleMovement();
    ballMovement();
    ballAndBrickColl();
    drawBricks();
    drawBall();
    drawPaddle();
    drawScores();
  }
  if (!gameOver && !gameWon && ballY > c.height) {
    gameOver = true;
    updateHS();
  }
  if (!gameOver && !gameWon && curr_score == 50) {
    gameWon = true;
    updateHS();
  }

  if (gameOver || gameWon) {
    darwGameFinished();
  }
  requestAnimationFrame(main);
}

window.addEventListener("keydown", function (event) {
  if (event.code === "Space" && !gameStarted) {
    gameStarted = true; //ako je space pritisnut i igra nije jos zapocela onda igra zapocinje
  }
  if (event.code === "KeyA") {
    leftPressed = true;
  }
  if (event.code === "KeyD") {
    rightPressed = true;
  }
  if (event.code === "KeyR") {
    resetGame();
  }
});

window.addEventListener("keyup", function (event) {
  if (event.code === "KeyA") {
    leftPressed = false;
  }
  if (event.code === "KeyD") {
    rightPressed = false;
  }
});

main();
