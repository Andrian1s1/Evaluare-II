const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// PLAYER
let player = {
    x: canvas.width / 2,
    y: canvas.height - 100,
    size: 20,
    speed: 8
};

// OBSTACOLE
let obstacles = [];
let score = 0;
let gameSpeed = 4;

// CONTROL
let keys = {};
document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

// spawn control (setTimeout) - we keep id to cancel on pause
let spawnTimeoutId = null;
function spawnObstacle() {
    obstacles.push({
        x: Math.random() * canvas.width,
        y: -20,
        size: 20 + Math.random() * 30
    });

    // next spawn faster as score grows, clamp minimum interval
    const next = Math.max(200, 800 - score * 5);
    spawnTimeoutId = setTimeout(() => { if (running) spawnObstacle(); }, next);
}

// UPDATE
// UPDATE
function update() {

    // mișcare player
    if (keys["ArrowLeft"]) player.x -= player.speed;
    if (keys["ArrowRight"]) player.x += player.speed;

    // limite
    player.x = Math.max(0, Math.min(canvas.width, player.x));

    // update obstacole
    obstacles.forEach(o => {
        o.y += gameSpeed;
    });

    // coliziune
    obstacles.forEach(o => {
        let dx = player.x - o.x;
        let dy = player.y - o.y;
        let dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < player.size + o.size / 2) {
            // collision -> end game
            gameOver();
            return;
        }
    });

    // scor
    score++;
    document.getElementById("score").innerText = score;

    // crește viteza
    if (score % 200 === 0) gameSpeed++;
}

// DRAW (folosește transformări)
function draw() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // efect trail
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // player (neon)
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(Date.now() * 0.005); // transformare
    ctx.fillStyle = "#0ff";
    ctx.shadowBlur = 20;
    ctx.shadowColor = "#0ff";
    ctx.fillRect(-player.size/2, -player.size/2, player.size, player.size);
    ctx.restore();

    // obstacole
    obstacles.forEach(o => {
        ctx.beginPath();
        ctx.fillStyle = "#f0f";
        ctx.shadowBlur = 15;
        ctx.shadowColor = "#f0f";
        ctx.arc(o.x, o.y, o.size, 0, Math.PI * 2);
        ctx.fill();
    });
}

// LOOP (rata cadrelor)
// control loop and state
let running = false;
let animationId = null;

function loop() {
    if (!running) return;
    update();
    draw();
    animationId = requestAnimationFrame(loop);
}

// UI buttons
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const restartBtn = document.getElementById('restartBtn');

function startGame(){
    if (running) return;
    running = true;
    // if no spawn scheduled, start spawning
    if (!spawnTimeoutId) spawnObstacle();
    animationId = requestAnimationFrame(loop);
    startBtn.disabled = true;
}

function pauseGame(){
    if (!running) return;
    running = false;
    if (animationId) cancelAnimationFrame(animationId);
    if (spawnTimeoutId) { clearTimeout(spawnTimeoutId); spawnTimeoutId = null; }
    startBtn.disabled = false;
}

function restartGame(){
    // reset state
    running = false;
    if (animationId) cancelAnimationFrame(animationId);
    if (spawnTimeoutId) { clearTimeout(spawnTimeoutId); spawnTimeoutId = null; }
    obstacles = [];
    score = 0;
    gameSpeed = 4;
    player.x = canvas.width / 2;
    player.y = canvas.height - 100;
    document.getElementById('score').innerText = score;
    // start again
    startGame();
}

function gameOver(){
    // stop everything and show message
    pauseGame();
    // draw overlay
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = '#0ff'; ctx.font = '40px Arial';
    ctx.fillText('GAME OVER', canvas.width/2 - 140, canvas.height/2 - 10);
    ctx.font = '20px Arial'; ctx.fillText('Apasă Restart pentru a juca din nou', canvas.width/2 - 170, canvas.height/2 + 20);
}

// wire UI
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', pauseGame);
restartBtn.addEventListener('click', restartGame);

// auto-resize handler
window.addEventListener('resize', ()=>{ canvas.width = window.innerWidth; canvas.height = window.innerHeight; });

// initial draw
draw();