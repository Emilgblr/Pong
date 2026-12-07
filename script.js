const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const playerScoreText = document.getElementById("player-score");
const computerScoreText = document.getElementById("computer-score");
const statusText = document.getElementById("status");

const paddleWidth = 14;
const paddleHeight = 90;
const paddleInset = 24;
const ballSize = 16;

const player = { x: paddleInset, y: canvas.height / 2 - paddleHeight / 2, dy: 0 };
const computer = { x: canvas.width - paddleInset - paddleWidth, y: canvas.height / 2 - paddleHeight / 2, speed: 5 };
const ball = { x: canvas.height / 2, y: canvas.width / 2, dx: 6, dy: 4 };

let playerScore = 0;
let computerScore = 0;
let playing = false;
const keys = { ArrowUp: false, ArrowDown: false };

function resetBall(direction = Math.random() > 0.5 ? 1 : -1) {
  ball.x = canvas.width / 2;
  ball.y = canvas.height / 2;
  ball.dx = 5 * direction;
  ball.dy = (Math.random() * 6 - 3) || 3;
}

function addScore(winner) {
  if (winner === "player") {
    playerScore += 1;
    playerScoreText.textContent = playerScore;
  } else {
    computerScore += 1;
    computerScoreText.textContent = computerScore;
  }

  playing = false;
  statusText.textContent = `${winner === "player" ? "You score!" : "Computer scores!"} Click or press a key to serve.`;
  resetBall(winner === "player" ? 1 : -1);
}

function movePaddleToward(targetY) {
  player.y += (targetY - paddleHeight / 2 - player.y) * 0.32;
}

function update() {
  if (keys.ArrowUp) player.y -= 8;
  if (keys.ArrowDown) player.y += 8;

  player.y = Math.max(0, Math.min(canvas.height - paddleHeight, player.y));

  if (playing) {
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Wall collision
    if (ball.y <= 0) {
      ball.y = 0;
      ball.dy *= -1;
    } else if (ball.y + ballSize >= canvas.height) {
      ball.y = canvas.height - ballSize;
      ball.dy *= -1;
    }

    // Player paddle collision
    if (
      ball.dx < 0 &&
      ball.x <= player.x + paddleWidth &&
      ball.x + ballSize >= player.x &&
      ball.y + ballSize >= player.y &&
      ball.y <= player.y + paddleHeight
    ) {
      ball.x = player.x + paddleWidth;
      const hitPosition = (ball.y + ballSize / 2 - (player.y + paddleHeight / 2)) / (paddleHeight / 2);
      ball.dx = Math.abs(ball.dx) * 1.05;
      ball.dy = hitPosition * 7;
    }

    // Computer paddle collision
    if (
      ball.dx > 0 &&
      ball.x + ballSize >= computer.x &&
      ball.x <= computer.x + paddleWidth &&
      ball.y + ballSize >= computer.y &&
      ball.y <= computer.y + paddleHeight
    ) {
      ball.x = computer.x - ballSize;
      const hitPosition = (ball.y + ballSize / 2 - (computer.y + paddleHeight / 2)) / (paddleHeight / 2);
      ball.dx = -Math.abs(ball.dx) * 1.05;
      ball.dy = hitPosition * 7;
    }

    // Computer movement follows the ball
    const computerCenter = computer.y + paddleHeight / 2;
    if (computerCenter < ball.y + ballSize / 2 - 12) computer.y += computer.speed;
    if (computerCenter > ball.y + ballSize / 2 + 12) computer.y -= computer.speed;
    computer.y = Math.max(0, Math.min(canvas.height - paddleHeight, computer.y));

    // Scoring
    if (ball.x + ballSize < 0) addScore("computer");
    if (ball.x > canvas.width) addScore("player");
  }
}

function drawCenterLine() {
  ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
  const segmentHeight = 18;
  const gap = 14;
  for (let y = 0; y < canvas.height; y += segmentHeight + gap) {
    ctx.fillRect(canvas.width / 2 - 2, y, 4, segmentHeight);
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#11151d";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawCenterLine();

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(player.x, player.y, paddleWidth, paddleHeight);
  ctx.fillRect(computer.x, computer.y, paddleWidth, paddleHeight);
  ctx.fillRect(ball.x, ball.y, ballSize, ballSize);
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

function startGame() {
  if (!playing) {
    playing = true;
    statusText.textContent = "";
  }
}

canvas.addEventListener("mousemove", (event) => {
  const rect = canvas.getBoundingClientRect();
  const mouseY = (event.clientY - rect.top) * (canvas.height / rect.height);
  movePaddleToward(mouseY);
  startGame();
});

canvas.addEventListener("touchmove", (event) => {
  event.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const touchY = (event.touches[0].clientY - rect.top) * (canvas.height / rect.height);
  movePaddleToward(touchY);
  startGame();
}, { passive: false });

window.addEventListener("keydown", (event) => {
  if (event.key === "ArrowUp" || event.key === "ArrowDown") {
    event.preventDefault();
    keys[event.key] = true;
    startGame();
  }
});

window.addEventListener("keyup", (event) => {
  if (event.key === "ArrowUp" || event.key === "ArrowDown") {
    keys[event.key] = false;
  }
});

canvas.addEventListener("click", startGame);

resetBall();
loop();
