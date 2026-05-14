const board = document.querySelector(".board");

const startGameBtn = document.querySelector(".btn-start");
const modal = document.querySelector(".modal");
const startGameModal = document.querySelector(".start-game");
const gameOverModal = document.querySelector(".game-over");
const restartButton = document.querySelector(".btn-restart");

const highScoreElement = document.querySelector("#high-score");
const currentScoreElement = document.querySelector("#score");
const timeElement = document.querySelector("#time");

const BLOCK_SIZE = 50;
const GAME_SPEED = 250;
const TIMER_SPEED = 1000;
const FOOD_SCORE = 10;

const rows = Math.floor(board.clientHeight / BLOCK_SIZE);
const cols = Math.floor(board.clientWidth / BLOCK_SIZE);

let intervalId = null;
let timerIntervalId = null;

let blocks = {};

let currentScore = 0;
let highScore = localStorage.getItem("highScore") || 0;

let minutes = 0;
let seconds = 0;

let direction = "right";
let gameStarted = false;

highScoreElement.innerText = highScore;

let snake = [
  { x: 1, y: 3 },
  { x: 1, y: 2 },
  { x: 1, y: 1 },
];

let food = generateFood();



// ======================
// CREATE BOARD
// ======================

for (let row = 0; row < rows; row++) {
  for (let col = 0; col < cols; col++) {
    const block = document.createElement("div");

    block.classList.add("block");

    board.appendChild(block);

    blocks[`${row}-${col}`] = block;
  }
}



// ======================
// INITIAL RENDER
// ======================

renderSnake();
renderFood();



// ======================
// FUNCTIONS
// ======================

function renderSnake() {
  snake.forEach((segment) => {
    blocks[`${segment.x}-${segment.y}`].classList.add("fill");
  });
}

function clearSnake() {
  snake.forEach((segment) => {
    blocks[`${segment.x}-${segment.y}`].classList.remove("fill");
  });
}

function renderFood() {
  blocks[`${food.x}-${food.y}`].classList.add("food");
}

function clearFood() {
  blocks[`${food.x}-${food.y}`].classList.remove("food");
}

function generateFood() {
  let newFood;

  do {
    newFood = {
      x: Math.floor(Math.random() * rows),
      y: Math.floor(Math.random() * cols),
    };
  } while (
    snake.some(
      (segment) =>
        segment.x === newFood.x && segment.y === newFood.y
    )
  );

  return newFood;
}

function updateTimer() {
  seconds++;

  if (seconds === 60) {
    minutes++;
    seconds = 0;
  }

  const formattedMinutes =
    minutes < 10 ? `0${minutes}` : minutes;

  const formattedSeconds =
    seconds < 10 ? `0${seconds}` : seconds;

  timeElement.innerText =
    `${formattedMinutes}:${formattedSeconds}`;
}

function getNewHeadPosition() {
  let head = {
    x: snake[0].x,
    y: snake[0].y,
  };

  if (direction === "left") {
    head.y -= 1;
  } else if (direction === "right") {
    head.y += 1;
  } else if (direction === "up") {
    head.x -= 1;
  } else if (direction === "down") {
    head.x += 1;
  }

  return head;
}

function isWallCollision(head) {
  return (
    head.x < 0 ||
    head.x >= rows ||
    head.y < 0 ||
    head.y >= cols
  );
}

function isSelfCollision(head) {
  return snake.some(
    (segment) =>
      segment.x === head.x &&
      segment.y === head.y
  );
}

function gameOver() {
  clearInterval(intervalId);
  clearInterval(timerIntervalId);

  modal.style.display = "flex";
  startGameModal.style.display = "none";
  gameOverModal.style.display = "flex";

  gameStarted = false;
}

function updateHighScore() {
  if (currentScore > highScore) {
    highScore = currentScore;

    localStorage.setItem(
      "highScore",
      highScore.toString()
    );

    highScoreElement.innerText = highScore;
  }
}



// ======================
// MAIN GAME LOOP
// ======================

function render() {
  const head = getNewHeadPosition();

  // WALL COLLISION
  if (isWallCollision(head)) {
    gameOver();
    return;
  }

  // SELF COLLISION
  if (isSelfCollision(head)) {
    gameOver();
    return;
  }

  let ateFood = false;

  // FOOD COLLISION
  if (head.x === food.x && head.y === food.y) {
    ateFood = true;

    clearFood();

    currentScore += FOOD_SCORE;

    currentScoreElement.innerText = currentScore;

    updateHighScore();

    food = generateFood();
  }

  clearSnake();

  snake.unshift(head);

  if (!ateFood) {
    snake.pop();
  }

  renderSnake();

  renderFood();
}



// ======================
// START GAME
// ======================

function startGame() {
  if (gameStarted) return;

  gameStarted = true;

  modal.style.display = "none";

  intervalId = setInterval(render, GAME_SPEED);

  timerIntervalId = setInterval(
    updateTimer,
    TIMER_SPEED
  );
}

startGameBtn.addEventListener(
  "click",
  startGame
);



// ======================
// RESTART GAME
// ======================

function restartGame() {
  clearInterval(intervalId);
  clearInterval(timerIntervalId);

  clearSnake();
  clearFood();

  snake = [
    { x: 1, y: 3 },
    { x: 1, y: 2 },
    { x: 1, y: 1 },
  ];

  direction = "right";

  currentScore = 0;

  minutes = 0;
  seconds = 0;

  currentScoreElement.innerText = currentScore;

  timeElement.innerText = "00:00";

  food = generateFood();

  renderSnake();
  renderFood();

  modal.style.display = "none";

  gameStarted = true;

  intervalId = setInterval(render, GAME_SPEED);

  timerIntervalId = setInterval(
    updateTimer,
    TIMER_SPEED
  );
}

restartButton.addEventListener(
  "click",
  restartGame
);



// ======================
// KEYBOARD CONTROLS
// ======================

window.addEventListener(
  "keydown",
  (event) => {

    // PREVENT PAGE SCROLL
    if (
      [
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
      ].includes(event.key)
    ) {
      event.preventDefault();
    }

    // PREVENT OPPOSITE DIRECTIONS

    if (
      event.key === "ArrowUp" &&
      direction !== "down"
    ) {
      direction = "up";
    }

    else if (
      event.key === "ArrowDown" &&
      direction !== "up"
    ) {
      direction = "down";
    }

    else if (
      event.key === "ArrowLeft" &&
      direction !== "right"
    ) {
      direction = "left";
    }

    else if (
      event.key === "ArrowRight" &&
      direction !== "left"
    ) {
      direction = "right";
    }
  }
);



// ======================
// OPTIONAL FEATURES
// ======================

// PRESS SPACE TO PAUSE / RESUME

window.addEventListener(
  "keydown",
  (event) => {

    if (event.code === "Space") {

      event.preventDefault();

      if (!gameStarted) return;

      if (intervalId) {

        clearInterval(intervalId);
        clearInterval(timerIntervalId);

        intervalId = null;
        timerIntervalId = null;
      }

      else {

        intervalId = setInterval(
          render,
          GAME_SPEED
        );

        timerIntervalId = setInterval(
          updateTimer,
          TIMER_SPEED
        );
      }
    }
  }
);