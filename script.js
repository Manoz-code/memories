// ══════════════════════════════════════
//  CURSOR
// ══════════════════════════════════════
const cur = document.getElementById('cur');
const ring = document.getElementById('cur-ring');
let mx=0,my=0,rx=0,ry=0;
document.addEventListener('mousemove', e=>{ mx=e.clientX; my=e.clientY; cur.style.left=mx+'px'; cur.style.top=my+'px'; });
(function animRing(){ rx+=(mx-rx)*0.1; ry+=(my-ry)*0.1; ring.style.left=rx+'px'; ring.style.top=ry+'px'; requestAnimationFrame(animRing); })();
document.querySelectorAll('button,.v-card,.p-frame,.envelope').forEach(el=>{
  el.addEventListener('mouseenter',()=>{ ring.style.width='60px'; ring.style.height='60px'; ring.style.borderColor='rgba(232,96,122,0.8)'; });
  el.addEventListener('mouseleave',()=>{ ring.style.width='40px'; ring.style.height='40px'; ring.style.borderColor='rgba(232,96,122,0.5)'; });
});

// ══════════════════════════════════════
//  CANVAS — PARTICLES + FLOATING HEARTS
// ══════════════════════════════════════
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
let W, H;

function resize(){ W=canvas.width=window.innerWidth; H=canvas.height=window.innerHeight; }
resize(); window.addEventListener('resize', resize);

// Particles
const particles = Array.from({length:55},()=>({
  x: Math.random()*1920, y: Math.random()*1080,
  r: Math.random()*1.5+0.4,
  dx: (Math.random()-.5)*0.25,
  dy: -Math.random()*0.4-0.1,
  alpha: Math.random()*0.4+0.1,
}));

// Floating hearts
class Heart {
  constructor(burst=false, bx=0, by=0){
    if(burst){ this.x=bx; this.y=by; this.size=Math.random()*18+8; this.dx=(Math.random()-.5)*4; this.dy=-Math.random()*5-2; }
    else { this.x=Math.random()*1920; this.y=H+50; this.size=Math.random()*20+8; this.dx=(Math.random()-.5)*0.6; this.dy=-Math.random()*0.8-0.3; }
    this.alpha=0;
    this.fadeIn=true;
    this.wobble=Math.random()*Math.PI*2;
    this.wobbleSpeed=Math.random()*0.02+0.01;
    this.burst=burst;
  }
  draw(){
    ctx.save();
    ctx.globalAlpha=this.alpha;
    ctx.fillStyle=`hsl(${345+Math.random()*20},${70+Math.random()*20}%,${65+Math.random()*15}%)`;
    ctx.beginPath();
    const s=this.size;
    const wx=this.x+Math.sin(this.wobble)*8;
    ctx.moveTo(wx,this.y+s*0.3);
    ctx.bezierCurveTo(wx,this.y,wx-s*.5,this.y-s*.4,wx-s*.5,this.y-s*.15);
    ctx.bezierCurveTo(wx-s*.5,this.y-s*.55,wx,this.y-s*.55,wx,this.y-s*.25);
    ctx.bezierCurveTo(wx,this.y-s*.55,wx+s*.5,this.y-s*.55,wx+s*.5,this.y-s*.15);
    ctx.bezierCurveTo(wx+s*.5,this.y-s*.4,wx,this.y,wx,this.y+s*.3);
    ctx.fill();
    ctx.restore();
  }
  update(){
    this.wobble+=this.wobbleSpeed;
    this.x+=this.dx;
    this.y+=this.dy;
    if(this.fadeIn){ this.alpha+=0.02; if(this.alpha>=0.7){ this.alpha=0.7; this.fadeIn=false; } }
    else { this.alpha-=0.004; }
    return this.alpha>0 && this.y>-60;
  }
}

let hearts = Array.from({length:12},()=>new Heart());
let burstHearts = [];

// spawn new hearts periodically
setInterval(()=>{
  if(hearts.length < 18) hearts.push(new Heart());
}, 1800);

function drawLoop(){
  ctx.clearRect(0,0,W,H);

  // particles
  particles.forEach(p=>{
    p.x+=p.dx; p.y+=p.dy;
    if(p.y<-5){ p.y=H+5; p.x=Math.random()*W; }
    if(p.x<0) p.x=W; if(p.x>W) p.x=0;
    ctx.beginPath();
    ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
    ctx.fillStyle=`rgba(242,164,176,${p.alpha})`;
    ctx.fill();
  });

  // ambient hearts
  hearts = hearts.filter(h=>{ h.draw(); return h.update(); });

  // burst hearts
  burstHearts = burstHearts.filter(h=>{ h.draw(); return h.update(); });

  requestAnimationFrame(drawLoop);
}
drawLoop();

// click burst hearts
document.addEventListener('click', e=>{
  if(e.target.closest('#envelope-screen')||e.target.closest('#lightbox')) return;
  for(let i=0;i<8;i++) burstHearts.push(new Heart(true, e.clientX, e.clientY));
});

// ══════════════════════════════════════
//  ENVELOPE INTRO
// ══════════════════════════════════════
const envelopeScreen = document.getElementById('envelope-screen');
const envelope = document.getElementById('envelope');
const openBtn = document.getElementById('openBtn');
const mainEl = document.getElementById('main');

openBtn.addEventListener('click', ()=>{
  envelope.classList.add('open');
  setTimeout(()=>{
    envelopeScreen.classList.add('hidden');
    mainEl.classList.add('visible');
    // burst hearts on reveal
    for(let i=0;i<20;i++){
      setTimeout(()=>{
        burstHearts.push(new Heart(true, Math.random()*W, Math.random()*H));
      }, i*80);
    }
  }, 1200);
});

// ══════════════════════════════════════
//  SCROLL REVEAL
// ══════════════════════════════════════
const revealEls = document.querySelectorAll('.reveal');
const revObs = new IntersectionObserver(entries=>{
  entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('visible'); revObs.unobserve(e.target); } });
}, { threshold:0.08, rootMargin:'0px 0px -40px 0px' });
revealEls.forEach(el=>revObs.observe(el));

// ══════════════════════════════════════
//  VIDEO PLAYER
// ══════════════════════════════════════
function formatTime(s){
  const m=Math.floor(s/60);
  const sec=Math.floor(s%60).toString().padStart(2,'0');
  return `${m}:${sec}`;
}

document.querySelectorAll('.v-card').forEach(card=>{
  const video = card.querySelector('video');
  const playBtn = card.querySelector('.v-play');
  const iconPlay = card.querySelector('.icon-play');
  const iconPause = card.querySelector('.icon-pause');
  const progressBar = card.querySelector('.v-progress');
  const progressWrap = card.querySelector('.v-progress-wrap');
  const timeEl = card.querySelector('.v-time');
  const muteBtn = card.querySelector('.v-mute');

  if(!video) return;

  // Play / Pause
  playBtn.addEventListener('click', e=>{
    e.stopPropagation();
    if(video.paused){
      // pause all other videos
      document.querySelectorAll('.v-card video').forEach(v=>{ if(v!==video) v.pause(); });
      document.querySelectorAll('.v-card').forEach(c=>{
        if(c!==card){
          c.querySelector('.icon-play').style.display='block';
          c.querySelector('.icon-pause').style.display='none';
        }
      });
      video.play();
      iconPlay.style.display='none';
      iconPause.style.display='block';
    } else {
      video.pause();
      iconPlay.style.display='block';
      iconPause.style.display='none';
    }
  });

  // Progress update
  video.addEventListener('timeupdate',()=>{
    if(!video.duration) return;
    const pct=(video.currentTime/video.duration)*100;
    progressBar.style.width=pct+'%';
    timeEl.textContent=formatTime(video.currentTime);
  });

  // Seek on click
  progressWrap.addEventListener('click', e=>{
    e.stopPropagation();
    const rect=progressWrap.getBoundingClientRect();
    const pct=(e.clientX-rect.left)/rect.width;
    video.currentTime=pct*video.duration;
  });

  // Mute toggle
  muteBtn.addEventListener('click', e=>{
    e.stopPropagation();
    video.muted=!video.muted;
    muteBtn.style.borderColor=video.muted?'var(--rose)':'rgba(154,122,130,0.4)';
  });

  // Reset icon on end
  video.addEventListener('ended',()=>{
    iconPlay.style.display='block';
    iconPause.style.display='none';
    progressBar.style.width='0%';
    timeEl.textContent='0:00';
  });
});

// ══════════════════════════════════════
//  PHOTO LIGHTBOX
// ══════════════════════════════════════
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lb-img');
const lbCaption = document.getElementById('lb-caption');
const lbClose = document.getElementById('lb-close');

document.querySelectorAll('.p-frame').forEach(frame=>{
  frame.addEventListener('click',()=>{
    const img=frame.querySelector('img');
    if(!img||!img.src||img.naturalWidth===0) return;
    lbImg.src=img.src;
    lbCaption.textContent=frame.dataset.caption||'';
    lightbox.classList.add('open');
    document.body.style.overflow='hidden';
  });
});

lbClose.addEventListener('click',closeLB);
lightbox.addEventListener('click',e=>{ if(e.target===lightbox) closeLB(); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape') closeLB(); });
function closeLB(){ lightbox.classList.remove('open'); document.body.style.overflow=''; }

// ══════════════════════════════════════
//  VIDEO CARD 3D TILT
// ══════════════════════════════════════
document.querySelectorAll('.v-card').forEach(card=>{
  card.addEventListener('mousemove',e=>{
    const r=card.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width-.5;
    const y=(e.clientY-r.top)/r.height-.5;
    card.style.transform=`perspective(800px) rotateY(${x*8}deg) rotateX(${-y*5}deg) scale(1.02) translateY(-4px)`;
  });
  card.addEventListener('mouseleave',()=>{ card.style.transform=''; });
});