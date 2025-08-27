const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// UI Elements
const startButton = document.getElementById('startButton');
const replayButton = document.getElementById('replayButton');
const nextLevelButton = document.getElementById('nextLevelButton');
const restartFromLevel1Button = document.getElementById('restartFromLevel1Button');
const levelDisplay = document.getElementById('levelDisplay');
const messageDisplay = document.getElementById('messageDisplay');
const endLevelScreen = document.getElementById('endLevelScreen');

// --- Asset Pre-loader ---
const assets = {
    building1: 'assets/building1.png',
    building2: 'assets/building2.png',
    building3: 'assets/building3.png',
    tree: 'assets/tree_64.png',
    player: 'assets/dino-spaceship-flying-game-character.png',
    cloud: 'assets/Clouds.svg'
};
const images = {};

// --- Level Configuration ---
const levels = [
    { // Level 1
        minGap: 250,
        maxGap: 350,
        normalSpeed: 5,
        gameTimer: 60
    },
    { // Level 2
        minGap: 150,
        maxGap: 200,
        normalSpeed: 5,
        gameTimer: 60
    },
    { // Level 3
        minGap: 150,
        maxGap: 200,
        normalSpeed: 7,
        gameTimer: 60
    }
];
let currentLevel = 0;

// Game State
let player;
let obstacles = [];
let gameStarted = false;
let gameOver = false;
let countdown = 5;
let gameTimer;
let score = 0;
let keys = {};
let cloudX = 0;

// Interval IDs
let countdownInterval;
let gameTimerInterval;
let returnToNormalSpeedInterval;

// --- Core Game Logic ---

function loadAssets() {
    // ... (Asset loading logic remains the same)
    const promises = Object.keys(assets).map(key => new Promise((resolve, reject) => {
        images[key] = new Image();
        images[key].onload = () => resolve(images[key]);
        images[key].onerror = () => reject(new Error(`Failed to load asset: ${assets[key]}`));
        images[key].src = assets[key];
    }));
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'black';
    ctx.font = '30px Arial';
    ctx.fillText('Loading assets...', canvas.width / 2 - 100, canvas.height / 2);
    startButton.style.display = 'none';
    Promise.all(promises).then(() => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        startButton.style.display = 'block';
    }).catch(error => {
        console.error(error);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'red';
        ctx.font = '20px Arial';
        ctx.fillText('Error loading assets. Check file paths in console.', 50, 50);
    });
}

function Player(x, y, width, height) {
    this.x = x; this.y = y; this.width = width; this.height = height;
    this.speedX = levels[currentLevel].normalSpeed;
    this.speedY = 0;
    this.draw = () => ctx.drawImage(images.player, this.x, this.y, this.width, this.height);
    this.update = () => {
        this.y += this.speedY;
        if (this.y < 0) this.y = 0;
        if (this.y + this.height > canvas.height) this.y = canvas.height - this.height;
    };
}

function Obstacle(x, y, width, height, type, buildingType) {
    // ... (Obstacle drawing logic remains the same)
    this.x = x; this.y = y; this.width = width; this.height = height;
    this.type = type; this.passed = false;
    this.buildingType = buildingType;
    this.draw = () => {
        if (this.y === 0) {
            ctx.save();
            ctx.translate(this.x, this.height);
            ctx.scale(1, -1);
            const imageToDraw = this.type === 'building' ? images[this.buildingType] : images.tree;
            ctx.drawImage(imageToDraw, 0, 0, this.width, this.height);
            ctx.restore();
        } else {
            const imageToDraw = this.type === 'building' ? images[this.buildingType] : images.tree;
            ctx.drawImage(imageToDraw, this.x, this.y, this.width, this.height);
        }
    };
}

function generateObstacles() {
    const level = levels[currentLevel];
    let gap = Math.floor(Math.random() * (level.maxGap - level.minGap + 1)) + level.minGap;
    let minWidth = 40, maxWidth = 150;
    let obstacleWidth = Math.floor(Math.random() * (maxWidth - minWidth + 1)) + minWidth;
    let minHeight = 75;
    let availableHeight = canvas.height - gap - minHeight;
    let obstacleHeight = Math.floor(Math.random() * availableHeight) + minHeight;
    let obstacleType = Math.random() > 0.5 ? 'building' : 'tree';
    let buildingType = 'building' + (Math.floor(Math.random() * 3) + 1);
    obstacles.push(new Obstacle(canvas.width, 0, obstacleWidth, obstacleHeight, obstacleType, buildingType));
    obstacles.push(new Obstacle(canvas.width, obstacleHeight + gap, obstacleWidth, canvas.height - obstacleHeight - gap, obstacleType, buildingType));
}

function gameLoop() {
    if (gameOver || gameTimer <= 0) {
        handleLevelEnd(gameTimer <= 0);
        return;
    }
    // ... (Rest of gameLoop is mostly the same)
    drawBackground();
    handleInput();
    player.update();
    player.draw();
    for (let i = obstacles.length - 1; i >= 0; i--) {
        let o = obstacles[i];
        o.x -= player.speedX;
        o.draw();
        if (!o.passed && o.x + o.width < player.x) {
            o.passed = true;
            if (i % 2 === 0) score++;
        }
        if (o.x + o.width < 0) obstacles.splice(i, 1);
    }
    if (obstacles.length === 0 || obstacles[obstacles.length - 1].x < canvas.width - 300) {
        generateObstacles();
    }
    checkCollision();
    drawHUD();
    requestAnimationFrame(gameLoop);
}

// --- Game State & UI Management ---

function startGame() {
    resetGameState();
    levelDisplay.textContent = `Level ${currentLevel + 1}`;
    player = new Player(50, canvas.height / 2 - 25, 64, 64);
    drawCountdown();
    countdownInterval = setInterval(() => {
        countdown--;
        drawCountdown();
        if (countdown <= 0) {
            clearInterval(countdownInterval);
            gameStarted = true;
            gameTimerInterval = setInterval(() => {
                if (player && player.speedX > 0) { // Only decrease timer if player is moving
                    gameTimer -= 1 / 60;
                }
                if (gameTimer <= 0 || gameOver) {
                    clearInterval(gameTimerInterval);
                }
            }, 1000 / 60);
            gameLoop();
        }
    }, 1000);
}

function resetGameState() {
    const level = levels[currentLevel];
    clearInterval(countdownInterval);
    clearInterval(gameTimerInterval);
    clearInterval(returnToNormalSpeedInterval);
    
    obstacles = [];
    gameStarted = false;
    gameOver = false;
    countdown = 5;
    gameTimer = level.gameTimer;
    score = 0;
    keys = {};
    
    endLevelScreen.style.display = 'none';
    canvas.style.display = 'block';
}

function handleLevelEnd(isWin) {
    clearInterval(gameTimerInterval);
    canvas.style.display = 'none';
    endLevelScreen.style.display = 'block';

    if (!isWin) {
        messageDisplay.textContent = 'Game Over';
        nextLevelButton.style.display = 'none';
        replayButton.style.display = 'inline-block';
        restartFromLevel1Button.style.display = 'inline-block';
    } else {
        if (currentLevel === levels.length - 1) { // Last level
            messageDisplay.textContent = 'Congratulations! You are a master flyer!';
            nextLevelButton.style.display = 'none';
            replayButton.style.display = 'inline-block';
            restartFromLevel1Button.style.display = 'inline-block';
        } else {
            messageDisplay.textContent = `Level ${currentLevel + 1} Complete!`;
            nextLevelButton.style.display = 'inline-block';
            replayButton.style.display = 'inline-block';
            restartFromLevel1Button.style.display = 'none';
        }
    }
}

function startNextLevel() {
    if (currentLevel < levels.length - 1) {
        currentLevel++;
        startGame();
    }
}

function replayLevel() {
    startGame();
}

function restartFromLevel1() {
    currentLevel = 0;
    startGame();
}

// --- Event Listeners ---
startButton.addEventListener('click', () => {
    startButton.style.display = 'none';
    startGame();
});
replayButton.addEventListener('click', replayLevel);
nextLevelButton.addEventListener('click', startNextLevel);
restartFromLevel1Button.addEventListener('click', restartFromLevel1);

// --- Drawing & Input (mostly unchanged) ---
function drawBackground() { /* ... */ }
function handleInput() { /* ... */ }
function returnToNormalSpeed() { /* ... */ }
function checkCollision() { /* ... */ }
function drawHUD() { /* ... */ }
function drawCountdown() { /* ... */ }

// Initial Load
window.onload = loadAssets;

// (Copying the unchanged functions here for completeness)
function drawBackground() {
    ctx.fillStyle = '#81c9f9';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    cloudX -= (player ? player.speedX : levels[currentLevel].normalSpeed) * 0.1;
    let cloudWidth = images.cloud.width;
    let cloudHeight = images.cloud.height;
    for (let i = 0; i < Math.ceil(canvas.width / cloudWidth) + 1; i++) {
        ctx.drawImage(images.cloud, cloudX + i * cloudWidth, 0, cloudWidth, cloudHeight);
    }
    if (cloudX <= -cloudWidth) {
        cloudX = 0;
    }
}
function handleInput() {
    player.speedY = 0;
    if (keys['ArrowUp']) player.speedY = -5;
    if (keys['ArrowDown']) player.speedY = 5;
    if (keys['ArrowRight']) player.speedX += 0.1;
    if (keys['ArrowLeft']) player.speedX = Math.max(0, player.speedX - 0.2);
}
function returnToNormalSpeed() {
    clearInterval(returnToNormalSpeedInterval);
    returnToNormalSpeedInterval = setInterval(() => {
        const levelSpeed = levels[currentLevel].normalSpeed;
        if (Math.abs(player.speedX - levelSpeed) < 0.1) {
            player.speedX = levelSpeed;
            clearInterval(returnToNormalSpeedInterval);
        } else if (player.speedX < levelSpeed) {
            player.speedX += 0.1;
        } else {
            player.speedX -= 0.1;
        }
    }, 10);
}
document.addEventListener('keydown', e => {
    keys[e.code] = true;
    if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') clearInterval(returnToNormalSpeedInterval);
});
document.addEventListener('keyup', e => {
    keys[e.code] = false;
    if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') returnToNormalSpeed();
});
function checkCollision() {
    for (const obstacle of obstacles) {
        if (player.x < obstacle.x + obstacle.width && player.x + player.width > obstacle.x &&
            player.y < obstacle.y + obstacle.height && player.y + player.height > obstacle.y) {
            gameOver = true;
        }
    }
}
function drawHUD() {
    ctx.fillStyle = 'black';
    ctx.font = '20px Arial';
    ctx.fillText(`Time: ${Math.ceil(gameTimer)}`, 10, 20);
    ctx.fillText(`Speed: ${player.speedX.toFixed(2)}`, 10, 50);
    ctx.fillText(`Score: ${score}`, 10, 80);
}
function drawCountdown() {
    drawBackground();
    ctx.fillStyle = 'black';
    ctx.font = '50px Arial';
    ctx.fillText(countdown, canvas.width / 2 - 15, canvas.height / 2);
}
