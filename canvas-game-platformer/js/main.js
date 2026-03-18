// Platform Jumper — simple platformer demonstrating physics, objects, power-ups
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startBtn = document.getElementById('startBtn');
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');

const WIDTH = canvas.width, HEIGHT = canvas.height;

let running = false, loopHandle = null, fps = 60;
let score = 0, lives = 3;

class Player{
  constructor(){ this.w=40; this.h=48; this.x=80; this.y=HEIGHT - 150; this.vx=0; this.vy=0; this.onGround=false; this.canDoubleJump=false }
  update(keys){ const accel=0.6; if(keys.left) this.vx -= accel; if(keys.right) this.vx += accel; this.vx *= 0.85; this.vy += 0.9; // gravity
    this.x += this.vx; this.y += this.vy;
    if(this.x < 0) this.x=0; if(this.x+this.w>WIDTH) this.x = WIDTH-this.w;
  }
  jump(){ if(this.onGround){ this.vy = -14; this.onGround=false; this.canDoubleJump=true } else if(this.canDoubleJump){ this.vy = -12; this.canDoubleJump=false } }
  draw(){ ctx.fillStyle='#7ef'; ctx.fillRect(this.x,this.y,this.w,this.h); }
}

class Platform{ constructor(x,y,w,h){ this.x=x; this.y=y; this.w=w; this.h=h } draw(){ ctx.fillStyle='#264'; ctx.fillRect(this.x,this.y,this.w,this.h); } }

class Coin{ constructor(x,y){ this.x=x; this.y=y; this.r=10; this.collected=false } draw(){ if(!this.collected){ ctx.fillStyle='#ffd24d'; ctx.beginPath(); ctx.arc(this.x,this.y,this.r,0,Math.PI*2); ctx.fill(); } } }

let player = new Player();
let platforms = [];
let coins = [];

function makeLevel(){ platforms = [new Platform(0, HEIGHT-20, WIDTH, 20), new Platform(140, 380, 140, 14), new Platform(340, 300, 120, 14), new Platform(520, 230, 160, 14), new Platform(720, 340, 120,14)];
  coins = [new Coin(180,360), new Coin(380,280), new Coin(760,320)];
}

function updatePhysics(){
  player.update(keys);
  // platform collision
  player.onGround = false;
  for(const p of platforms){ if(player.x + player.w > p.x && player.x < p.x + p.w){ if(player.y + player.h > p.y && player.y + player.h < p.y + p.h + 20 && player.vy >=0){ player.y = p.y - player.h; player.vy = 0; player.onGround = true; } } }
  // coin collection
  for(const c of coins){ if(!c.collected){ const dx = (player.x + player.w/2) - c.x; const dy = (player.y + player.h/2) - c.y; if(Math.hypot(dx,dy) < c.r + Math.max(player.w,player.h)/3){ c.collected = true; score += 5; updateHUD(); } } }
  // fall death
  if(player.y > HEIGHT + 60){ lives--; updateHUD(); if(lives<=0){ gameOver(); } else { // respawn
      player = new Player(); player.x = 80; player.y = HEIGHT-150;
    } }
}

function draw(){ ctx.clearRect(0,0,WIDTH,HEIGHT); // background gradient
  const g = ctx.createLinearGradient(0,0,0,HEIGHT); g.addColorStop(0,'#071b2b'); g.addColorStop(1,'#03202a'); ctx.fillStyle=g; ctx.fillRect(0,0,WIDTH,HEIGHT);
  // draw platforms and coins
  platforms.forEach(p=>p.draw()); coins.forEach(c=>c.draw()); player.draw();
}

function updateHUD(){ scoreEl.textContent = 'Scor: '+score; livesEl.textContent = 'Vieți: '+lives; }

function gameOver(){ running=false; if(loopHandle) clearInterval(loopHandle); ctx.fillStyle='rgba(0,0,0,0.6)'; ctx.fillRect(0,0,WIDTH,HEIGHT); ctx.fillStyle='white'; ctx.font='36px Arial'; ctx.fillText('Game Over', WIDTH/2-90, HEIGHT/2-10); startBtn.textContent='Restart'; startBtn.disabled=false }

const keys = {left:false,right:false,up:false};
window.addEventListener('keydown', e=>{ if(e.key==='ArrowLeft') keys.left=true; if(e.key==='ArrowRight') keys.right=true; if(e.key==='ArrowUp') keys.up=true; if(e.key===' '){ player.jump(); } });
window.addEventListener('keyup', e=>{ if(e.key==='ArrowLeft') keys.left=false; if(e.key==='ArrowRight') keys.right=false; if(e.key==='ArrowUp') keys.up=false; });

function startGame(){ if(running){ running=false; startBtn.textContent='Start'; if(loopHandle) clearInterval(loopHandle); return; } score=0; lives=3; updateHUD(); player=new Player(); makeLevel(); // power-up example with setTimeout
  startBtn.disabled=true; setTimeout(()=>{ startBtn.disabled=false; running=true; startBtn.textContent='Oprește'; fps = 60; loopHandle = setInterval(()=>{ updatePhysics(); }, 1000/fps); requestAnimationFrame(loop); }, 300);
}

function loop(){ if(running) requestAnimationFrame(loop); draw(); }

startBtn.addEventListener('click', startGame);
updateHUD(); makeLevel(); draw();
