const road = document.querySelector('.road');
const scoreDisplay = document.getElementById('score');
const startScreen = document.querySelector('.start-screen');
const gameOverScreen = document.querySelector('.game-over-screen');
const pauseScreen = document.querySelector('.pause-screen');
const startButton = document.getElementById('startButton');
const restartButton = document.getElementById('restartButton');
const pauseButton = document.getElementById('pauseButton');
const resumeButton = document.getElementById('resumeButton');
const finalScoreSpan = document.getElementById('finalScore');

let playerCar;
let gameActive = false;
let gamePaused = false;
let score = 0;
let animationFrameId;

let playerLateralSpeed = 5;
let currentRoadSpeed = 0;
const initialRoadSpeed = 5;
const playerAcceleration = 0.2;
const playerDeceleration = 0.15;
const playerMaxSpeedBonus = 8;
const playerMinSpeedBonus = -3;

const keys = {
    'a': false,
    'd': false,
    'arrowleft': false,
    'arrowright': false,
    's': false,
    'arrowdown': false,
    'w': false,
    'arrowup': false
};

startButton.addEventListener('click', startGame);
restartButton.addEventListener('click', startGame);
pauseButton.addEventListener('click', togglePause);
resumeButton.addEventListener('click', togglePause);

document.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if (keys.hasOwnProperty(key)) {
        keys[key] = true;
        e.preventDefault();
    }
    if (key === 'escape' && gameActive) {
        togglePause();
    }
});

document.addEventListener('keyup', (e) => {
    const key = e.key.toLowerCase();
    if (keys.hasOwnProperty(key)) {
        keys[key] = false;
        e.preventDefault();
    }
});

function togglePause() {
    if (!gameActive) return;

    gamePaused = !gamePaused;

    if (gamePaused) {
        cancelAnimationFrame(animationFrameId);
        pauseScreen.style.display = 'block';
        pauseButton.textContent = 'RESUME';
    } else {
        animationFrameId = requestAnimationFrame(gameLoop);
        pauseScreen.style.display = 'none';
        pauseButton.textContent = 'PAUSE';
    }
}

function setupGame() {
    road.innerHTML = '';
    score = 0;
    scoreDisplay.textContent = 'SCORE: 0';
    gameOverScreen.style.display = 'none';
    pauseScreen.style.display = 'none';
    pauseButton.style.display = 'block';

    currentRoadSpeed = initialRoadSpeed;

    gamePaused = false;
    pauseButton.textContent = 'PAUSE';

    for (const key in keys) {
        keys[key] = false;
    }

    playerCar = document.createElement('div');
    playerCar.setAttribute('class', 'car player');
    road.appendChild(playerCar);

    playerCar.x = (road.offsetWidth / 2) - (playerCar.offsetWidth / 2);
    playerCar.y = road.offsetHeight - playerCar.offsetHeight - 120;
    playerCar.style.left = playerCar.x + 'px';
    playerCar.style.top = playerCar.y + 'px';
}

function startGame() {
    setupGame();
    startScreen.style.display = 'none';
    gameActive = true;
    animationFrameId = requestAnimationFrame(gameLoop);
    addInitialLines();
    addEnemyCars();
}

function endGame() {
    gameActive = false;
    cancelAnimationFrame(animationFrameId);
    finalScoreSpan.textContent = Math.floor(score);
    gameOverScreen.style.display = 'block';
    pauseButton.style.display = 'none';
}

function addInitialLines() {
    document.querySelectorAll('.line').forEach(line => line.remove());

    const numLines = Math.ceil(road.offsetHeight / 150) + 1;
    for (let i = 0; i < numLines; i++) {
        let line = document.createElement('div');
        line.setAttribute('class', 'line');
        line.style.top = (i * 150) - 100 + 'px';
        road.appendChild(line);
    }
}

function moveLines() {
    let lines = document.querySelectorAll('.line');
    lines.forEach((item) => {
        item.style.top = item.offsetTop + currentRoadSpeed + 'px';

        if (item.offsetTop > road.offsetHeight) {
            item.style.top = '-100px';
        }
    });
}

function createEnemyCar() {
    let enemy = document.createElement('div');
    enemy.setAttribute('class', 'car enemy');
    road.appendChild(enemy);

    let minX = 0;
    let maxX = road.offsetWidth - enemy.offsetWidth;
    enemy.x = Math.floor(Math.random() * (maxX - minX + 1)) + minX;
    enemy.y = (Math.random() * road.offsetHeight / 2) * -1 - 100;

    enemy.style.left = enemy.x + 'px';
    enemy.style.top = enemy.y + 'px';
}

function addEnemyCars() {
    document.querySelectorAll('.enemy').forEach(enemy => enemy.remove());

    for (let i = 0; i < 3; i++) {
        createEnemyCar();
    }
}

function moveEnemyCars() {
    let enemies = document.querySelectorAll('.enemy');
    enemies.forEach((enemy) => {
        if (isCollision(playerCar, enemy)) {
            endGame();
        }

        enemy.style.top = enemy.offsetTop + currentRoadSpeed + 'px';

        if (enemy.offsetTop > road.offsetHeight) {
            enemy.remove();
            createEnemyCar();
        }
    });
}

function isCollision(player, enemy) {
    let playerRect = player.getBoundingClientRect();
    let enemyRect = enemy.getBoundingClientRect();

    return !(
        (playerRect.bottom < enemyRect.top) ||
        (playerRect.top > enemyRect.bottom) ||
        (playerRect.right < enemyRect.left) ||
        (playerRect.left > enemyRect.right)
    );
}

function movePlayerCar() {
    if ((keys['a'] || keys['arrowleft']) && playerCar.x > 0) {
        playerCar.x -= playerLateralSpeed;
    }
    if ((keys['d'] || keys['arrowright']) && playerCar.x < (road.offsetWidth - playerCar.offsetWidth)) {
        playerCar.x += playerLateralSpeed;
    }
    playerCar.style.left = playerCar.x + 'px';
}

function gameLoop() {
    if (gameActive && !gamePaused) {
        if (keys['w'] || keys['arrowup']) {
            currentRoadSpeed = Math.min(currentRoadSpeed + playerAcceleration, initialRoadSpeed + playerMaxSpeedBonus);
        } else if (keys['s'] || keys['arrowdown']) {
            currentRoadSpeed = Math.max(currentRoadSpeed - playerDeceleration, initialRoadSpeed + playerMinSpeedBonus);
        } else {
            if (currentRoadSpeed > initialRoadSpeed) {
                currentRoadSpeed = Math.max(currentRoadSpeed - playerDeceleration, initialRoadSpeed);
            } else if (currentRoadSpeed < initialRoadSpeed) {
                currentRoadSpeed = Math.min(currentRoadSpeed + playerDeceleration, initialRoadSpeed);
            }
        }

        movePlayerCar();

        moveLines();
        moveEnemyCars();

        if (currentRoadSpeed > 0) {
            score += (currentRoadSpeed / 10);
            scoreDisplay.textContent = 'SCORE: ' + Math.floor(score);
        }

        if (Math.floor(score) % 500 === 0 && initialRoadSpeed + playerMaxSpeedBonus < 15 && Math.floor(score) > 0) {

        }

        animationFrameId = requestAnimationFrame(gameLoop);
    }
}

setupGame();