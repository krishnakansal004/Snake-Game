const board = document.querySelector(".board");
const blockHeight = 50;
const blockWidth = 50;
let intervalId = null;
let timerIntervalId = null;
const startGameBtn = document.querySelector(".btn-start");
const modal = document.querySelector(".modal");
const cols = Math.floor(board.clientWidth / blockWidth);
const rows = Math.floor(board.clientHeight / blockHeight);
const startGameModal = document.querySelector(".start-game");
const gameOverModal = document.querySelector(".game-over");
const restartButton = document.querySelector(".btn-restart");
const highScoreElement = document.querySelector("#high-score");
const currentScoreElement = document.querySelector("#score");
const timeElement = document.querySelector("#time");
let highScore = localStorage.getItem("highScore") || 0;
highScoreElement.innerText = highScore;
let currentScore = 0;
let startTime = '00:00';
let food = {
  x: Math.floor(Math.random() * rows),
  y: Math.floor(Math.random() * cols),
};
let blocks = [];
let snake = [
  {
    x: 1,
    y: 3,
  },
];
let direction = "left";
for (let row = 0; row < rows; row++) {
  for (let col = 0; col < cols; col++) {
    const block = document.createElement("div");
    block.classList.add("block");
    board.appendChild(block);
    block.innerText = `${row},${col}`;
    blocks[`${row}-${col}`] = block;
  }
}

function render() {
  let head = null;
  blocks[`${food.x}-${food.y}`].classList.add("food");
  if (direction === "left") {
    head = {
      x: snake[0].x,
      y: snake[0].y - 1,
    };
  } else if (direction === "right") {
    head = {
      x: snake[0].x,
      y: snake[0].y + 1,
    };
  } else if (direction === "up") {
    head = {
      x: snake[0].x - 1,
      y: snake[0].y,
    };
  } else if (direction === "down") {
    head = {
      x: snake[0].x + 1,
      y: snake[0].y,
    };
  }
  if (head.x < 0 || head.x >= rows || head.y < 0 || head.y >= cols) {
    clearInterval(intervalId);
    modal.style.display = "flex";
    startGameModal.style.display = "none";
    gameOverModal.style.display = "flex";
    return;
  }
  if (head.x === food.x && head.y === food.y) {
    blocks[`${food.x}-${food.y}`].classList.remove("food");
    food = {
      x: Math.floor(Math.random() * rows),
      y: Math.floor(Math.random() * cols),
    };
    blocks[`${food.x}-${food.y}`].classList.add("food");
    snake.unshift(head);
    currentScore += 10;
    currentScoreElement.innerText = currentScore;
    if(currentScore > highScore) {
        highScore = currentScore;
        localStorage.setItem("highScore", highScore.toString());
    }
  }
  snake.forEach((segment) => {
    blocks[`${segment.x}-${segment.y}`].classList.remove("fill");
  });
  snake.unshift(head);
  snake.pop();

  snake.forEach((segment) => {
    blocks[`${segment.x}-${segment.y}`].classList.add("fill");
  });
}
// intervalId = setInterval(() => {
//   render();
// }, 300);

startGameBtn.addEventListener("click", () => {
  modal.style.display = "none";
  intervalId = setInterval(() => {
    render();
  }, 300);
  timerIntervalId = setInterval(() => {
    let [min,sec] = startTime.split("-").map(Number);
    if(sec === 59) {
        min+=1;
        sec = 0;
    } else {
        sec+=1;
    }
    let time = `${min}-${sec}`
    timeElement.innerText = time;
    startTime = time;  
},1000);
});

restartButton.addEventListener("click", restartGame);
function restartGame() {
    direction = "down";
    blocks[`${food.x}-${food.y}`].classList.remove("food");
    snake.forEach((segment) => {
        blocks[`${segment.x}-${segment.y}`].classList.remove("fill");
      });
  modal.style.display = "none";
  snake = [
    {
      x: 1,
      y: 3,
    },
  ];
  food = {
    x: Math.floor(Math.random() * rows),
    y: Math.floor(Math.random() * cols),
  };
  intervalId = setInterval(() => {
    render();
  }, 300);
  currentScore = 0;
  startTime = '00-00';
  timeElement.innerHTML = startTime;
  currentScoreElement.innerText = currentScore;
  timeElement.innerText = timeElement;
  highScoreElement.innerText = highScore;
}

addEventListener("keydown", (event) => {
  if (event.key == "ArrowUp") {
    direction = "up";
  } else if (event.key == "ArrowDown") {
    direction = "down";
  } else if (event.key == "ArrowLeft") {
    direction = "left";
  } else if (event.key == "ArrowRight") {
    direction = "right";
  }
});
