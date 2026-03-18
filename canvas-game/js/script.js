const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startBtn = document.getElementById('startBtn');
const fpsRange = document.getElementById('fpsRange');
const scoreEl = document.getElementById('score');

let score = 0;

// Obiect jucător
let player = {
    x: 250,
    y: 350,
    width: 100,
    height: 20,
    color: "lime"
};

// Obiect minge
let ball = {
    x: Math.random() * 550,
    y: 0,
    radius: 15,
    speed: 3
};

// Import imagine
let img = new Image();
img.src = "assets/ball.svg";

// Mișcare jucător cu mouse
canvas.addEventListener("mousemove", function(e) {
    let rect = canvas.getBoundingClientRect();
    player.x = e.clientX - rect.left - player.width / 2;
});

// Desenare jucător
function drawPlayer() {
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);
}

// Desenare minge (folosește imagine dacă este încărcată, altfel desenează cerc)
function drawBall() {
    if (img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, ball.x, ball.y, 30, 30);
    } else {
        ctx.fillStyle = 'orange';
        ctx.beginPath();
        ctx.arc(ball.x + ball.radius, ball.y + ball.radius, ball.radius, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Actualizare poziții
function update() {
    ball.y += ball.speed;

    // coliziune (folosim raza mingii)
    if (
        ball.y + ball.radius * 2 >= player.y &&
        ball.x + ball.radius > player.x &&
        ball.x + ball.radius < player.x + player.width
    ) {
        score++;
        ball.y = 0;
        ball.x = Math.random() * (canvas.width - ball.radius * 2);
    }

    // dacă ratezi mingea
    if (ball.y > canvas.height) {
        alert("Game Over! Scor: " + score);
        document.location.reload();
    }
}

// Desenare scor
function drawScore() {
    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    ctx.fillText("Scor: " + score, 10, 20);
}

// Loop animație (frame rate)
let running = false;
let loopHandle = null;

function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawPlayer();
    drawBall();
    drawScore();
    if (running) requestAnimationFrame(render);
}

function startGame() {
    if (running) {
        running = false; startBtn.textContent = 'Începe';
        if (loopHandle) clearInterval(loopHandle);
        canvas.classList.remove('paused');
        return;
    }
    // demonstrate setTimeout: start message then begin
    startBtn.disabled = true;
    setTimeout(()=>{
        startBtn.disabled = false;
        running = true; startBtn.textContent = 'Oprește';
        // start update loop at chosen FPS
        const fps = Number(fpsRange.value);
        loopHandle = setInterval(()=>{ update(); }, 1000 / fps);
        requestAnimationFrame(render);
    }, 300);
}

// wire controls
startBtn.addEventListener('click', startGame);
fpsRange.addEventListener('input', ()=>{
    if (running) {
        if (loopHandle) clearInterval(loopHandle);
        loopHandle = setInterval(()=>{ update(); }, 1000 / Number(fpsRange.value));
    }
});

// initial render
render();