// Space Defender - advanced canvas shooter
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startBtn = document.getElementById('startBtn');
const fpsRange = document.getElementById('fpsRange');
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');

let WIDTH = canvas.width, HEIGHT = canvas.height;
let running = false, loopHandle = null, fps = Number(fpsRange.value);

// game state
let score = 0, lives = 3;

// resources
const imgs = {};
function loadSprites(cb){
  const list = { ship: 'assets/ship.svg', enemy: 'assets/enemy-ship.svg', bullet: 'assets/bullet.svg' };
  let toLoad = Object.keys(list).length;
  for(const k in list){
    const img = new Image(); img.src = list[k]; img.onload = ()=>{ imgs[k]=img; if(--toLoad===0) cb(); };
  }
}

// Classes
class Entity{ constructor(x,y,w,h){ this.x=x; this.y=y; this.w=w; this.h=h } }

class Player extends Entity{
  constructor(){ super(WIDTH/2-28, HEIGHT-80, 56, 56); this.speed=5; this.cool=0 }
  update(keys){ if(keys.left) this.x -= this.speed; if(keys.right) this.x += this.speed; if(keys.up) this.y -= this.speed; if(keys.down) this.y += this.speed; this.x = Math.max(0, Math.min(WIDTH-this.w, this.x)); this.y = Math.max(0, Math.min(HEIGHT-this.h, this.y)); if(this.cool>0) this.cool--; }
  draw(){ if(imgs.ship) ctx.drawImage(imgs.ship, this.x, this.y, this.w, this.h); else { ctx.fillStyle='cyan'; ctx.fillRect(this.x,this.y,this.w,this.h);} }
}

class Enemy extends Entity{ constructor(x,y,s){ super(x,y,48,48); this.vy=s } update(){ this.y += this.vy } draw(){ if(imgs.enemy) ctx.drawImage(imgs.enemy,this.x,this.y,this.w,this.h); else { ctx.fillStyle='orange'; ctx.fillRect(this.x,this.y,this.w,this.h);} }
}

class Bullet{ constructor(x,y,vy){ this.x=x; this.y=y; this.vy=vy; this.w=6; this.h=12 } update(){ this.y += this.vy } draw(){ if(imgs.bullet) ctx.drawImage(imgs.bullet,this.x,this.y,this.w,this.h); else { ctx.fillStyle='yellow'; ctx.fillRect(this.x,this.y,this.w,this.h);} }
}

// input
const keys = {left:false,right:false,up:false,down:false,shoot:false};
window.addEventListener('keydown', e=>{ if(e.key==='ArrowLeft') keys.left=true; if(e.key==='ArrowRight') keys.right=true; if(e.key==='ArrowUp') keys.up=true; if(e.key==='ArrowDown') keys.down=true; if(e.key===' '){ keys.shoot=true; } });
window.addEventListener('keyup', e=>{ if(e.key==='ArrowLeft') keys.left=false; if(e.key==='ArrowRight') keys.right=false; if(e.key==='ArrowUp') keys.up=false; if(e.key==='ArrowDown') keys.down=false; if(e.key===' '){ keys.shoot=false; } });

// objects
let player = new Player();
let enemies = [], bullets = [], enemyBullets = [];

// spawn waves using setTimeout for variety
function spawnWave(n=4){
  for(let i=0;i<n;i++){ const x = Math.random()*(WIDTH-48); enemies.push(new Enemy(x, -60 - i*60, 1 + Math.random()*1.5)); }
  // next wave grows in difficulty
  setTimeout(()=>spawnWave(Math.min(10, n+1)), 3000 + Math.random()*2000);
}

function reset(){ score=0; lives=3; enemies=[]; bullets=[]; enemyBullets=[]; player=new Player(); updateHUD(); }

function updateHUD(){ scoreEl.textContent = 'Scor: '+score; livesEl.textContent = 'Vieți: '+lives; }

function rectColl(a,b){ return !(a.x+a.w < b.x || a.x > b.x+b.w || a.y+a.h < b.y || a.y > b.y+b.h); }

function update(){
  player.update(keys);
  // shooting
  if(keys.shoot && player.cool<=0){ bullets.push(new Bullet(player.x+player.w/2-3, player.y, -8)); player.cool = 12 }
  bullets.forEach(b=>b.update()); bullets = bullets.filter(b=>b.y + b.h > -10 && b.y < HEIGHT+10);
  enemies.forEach(e=>e.update()); enemies = enemies.filter(e=>e.y < HEIGHT+100);

  // collisions bullets -> enemies
  for(let i=enemies.length-1;i>=0;i--){ for(let j=bullets.length-1;j>=0;j--){ if(rectColl(enemies[i], bullets[j])){ enemies.splice(i,1); bullets.splice(j,1); score+=10; updateHUD(); break; } } }

  // enemies hit player
  for(let i=enemies.length-1;i>=0;i--){ if(rectColl(enemies[i], player)){ enemies.splice(i,1); lives--; updateHUD(); if(lives<=0) { gameOver(); } } }
}

function render(){
  ctx.clearRect(0,0,WIDTH,HEIGHT);
  // parallax stars background
  ctx.fillStyle='#00101a'; ctx.fillRect(0,0,WIDTH,HEIGHT);
  // draw player, enemies, bullets
  player.draw(); enemies.forEach(e=>e.draw()); bullets.forEach(b=>b.draw());
  // HUD small
  if(running) requestAnimationFrame(render);
}

function gameOver(){ running=false; if(loopHandle) clearInterval(loopHandle); startBtn.textContent='Restart'; ctx.fillStyle='rgba(0,0,0,0.6)'; ctx.fillRect(0,0,WIDTH,HEIGHT); ctx.fillStyle='white'; ctx.font='40px Arial'; ctx.fillText('GAME OVER', WIDTH/2-140, HEIGHT/2-10); ctx.font='18px Arial'; ctx.fillText('Apasă Restart pentru a juca din nou', WIDTH/2-160, HEIGHT/2+20); }

function startGame(){
  if(running){ running=false; startBtn.textContent='Start'; if(loopHandle) clearInterval(loopHandle); return; }
  reset(); startBtn.disabled=true; setTimeout(()=>{ startBtn.disabled=false; running=true; startBtn.textContent='Oprește'; fps = Number(fpsRange.value); loopHandle = setInterval(()=>{ update(); }, 1000/fps); requestAnimationFrame(render); spawnWave(3); }, 300);
}

startBtn.addEventListener('click', startGame);
fpsRange.addEventListener('input', ()=>{ fps = Number(fpsRange.value); if(running){ if(loopHandle) clearInterval(loopHandle); loopHandle = setInterval(()=>{ update(); }, 1000/fps); } });

// load sprites then initial render
loadSprites(()=>{ render(); updateHUD(); });
