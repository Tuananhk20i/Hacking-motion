/* Multi-screen Hacker Demo
   - Matrix rain background (canvas)
   - Terminal auto-typing (left)
   - Live logs (left)
   - System dashboard with fake CPU graph and meters (center)
   - Network list + IP map (right)
   - Alerts box
   Controls: Space pause/resume matrix, ESC toggle UI, R reset terminal output, M mute sound (if added)
*/

///// MATRIX BACKGROUND /////
const matrixCanvas = document.getElementById('matrix');
const mctx = matrixCanvas.getContext('2d');
let W = matrixCanvas.width = innerWidth;
let H = matrixCanvas.height = innerHeight;
const fontSize = 16;
let columns = Math.floor(W / fontSize);
let drops = new Array(columns).fill(0).map(()=>Math.random()*H/ fontSize);
const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*()<>/\\[]{}—+=:;.,';
let matrixPaused = false;

function drawMatrix(){
  if(matrixPaused) return;
  mctx.fillStyle = 'rgba(0,17,10,0.18)';
  mctx.fillRect(0,0,W,H);
  mctx.fillStyle = '#00ff6a';
  mctx.font = fontSize + 'px monospace';
  for(let i=0;i<columns;i++){
    const text = chars.charAt(Math.floor(Math.random()*chars.length));
    mctx.fillText(text, i*fontSize, drops[i]*fontSize);
    if(drops[i]*fontSize > H && Math.random() > 0.975) drops[i]=0;
    drops[i] += 0.7 + Math.random()*0.9;
  }
}
let matInterval = setInterval(drawMatrix,40);
addEventListener('resize', ()=>{
  W = matrixCanvas.width = innerWidth;
  H = matrixCanvas.height = innerHeight;
  columns = Math.floor(W / fontSize);
  drops = new Array(columns).fill(0).map(()=>Math.random()*H/ fontSize);
});

///// TERMINAL TYPING /////
const terminalBody = document.getElementById('terminal-body');
const lines = [
  "Booting virtual sandbox...",
  "Loading kernel modules [OK]",
  "Kernel version: 5.18.7-zen",
  "Initializing GPU passthrough",
  "Mounting /dev/shm ... done",
  "Brute-forcing weak cloud keys (simulated)",
  "Connecting to remote host 203.0.113.42 ...",
  "Authenticating ... [SUCCESS]",
  "Enumerating processes...",
  "Injecting payload into pid 4332 ... done",
  "Spawning persistent listener on port 1337",
  "Opening reverse tunnel to 198.51.100.11",
  "Extracting credentials... [███████     ] 68%",
  "Extract complete. Encrypting dump...",
  "Exfiltration started -> /tmp/exfil/backup.enc",
  "Operation completed at 03:14:07 UTC",
  "",
  ">> type 'help' for simulated commands"
];
let curLine=0, curChar=0, typing=true, typingSpeed=18, terminalCursor=null;

function startTyping(){
  terminalBody.innerHTML = '';
  curLine = 0; curChar = 0; typing = true;
  if(terminalCursor) terminalCursor.remove();
  terminalCursor = document.createElement('span');
  terminalCursor.className = 'cursor';
  typeLoop();
}

function typeLoop(){
  if(!typing) return;
  if(curLine >= lines.length){
    terminalBody.appendChild(terminalCursor);
    terminalBody.scrollTop = terminalBody.scrollHeight;
    return;
  }
  const text = lines[curLine];
  if(!terminalBody.querySelector(`.line[data-line="${curLine}"]`)){
    const div = document.createElement('div');
    div.className = 'line';
    div.dataset.line = curLine;
    terminalBody.appendChild(div);
  }
  const lineEl = terminalBody.querySelector(`.line[data-line="${curLine}"]`);
  lineEl.textContent = text.slice(0, curChar+1);
  curChar++;
  terminalBody.scrollTop = terminalBody.scrollHeight;
  if(curChar < text.length){
    setTimeout(typeLoop, typingSpeed + Math.random()*12);
  } else {
    curLine++; curChar = 0;
    setTimeout(typeLoop, 250 + Math.random()*700);
  }
}
startTyping();

///// LIVE LOGS /////
const logsBody = document.getElementById('logs-body');
const logMsgs = [
  "ssh: Accepted password for root from 198.51.100.12",
  "iptables: DROPPED packet from 10.0.0.5",
  "cron: backup started",
  "kernel: CPU temp rising: 78C",
  "systemd: service httpd restarted",
  "scanner: found open port 445 on 203.0.113.64",
  "db: suspicious query spike from 192.0.2.14",
  "auth: multiple failed logins from 45.77.23.19"
];
function pushLog(){
  const t = new Date().toLocaleTimeString();
  const msg = logMsgs[Math.floor(Math.random()*logMsgs.length)];
  const div = document.createElement('div');
  div.textContent = `[${t}] ${msg}`;
  logsBody.prepend(div);
  // keep list short
  while(logsBody.children.length > 40) logsBody.removeChild(logsBody.lastChild);
}
setInterval(pushLog, 800 + Math.random()*1200);

///// STATS (CPU chart & meters) /////
const cpuCanvas = document.getElementById('cpuChart');
const cctx = cpuCanvas.getContext('2d');
function resizeCpu(){
  cpuCanvas.width = cpuCanvas.clientWidth * devicePixelRatio;
  cpuCanvas.height = cpuCanvas.clientHeight * devicePixelRatio;
  cctx.scale(devicePixelRatio, devicePixelRatio);
}
resizeCpu();
addEventListener('resize', resizeCpu);

let cpuHistory = new Array(40).fill(10);
function drawCpu(){
  const w = cpuCanvas.clientWidth;
  const h = cpuCanvas.clientHeight;
  cctx.clearRect(0,0,cpuCanvas.width,cpuCanvas.height);
  cctx.fillStyle = 'rgba(0,0,0,0)';
  cctx.fillRect(0,0,w,h);
  // grid
  cctx.strokeStyle = 'rgba(255,255,255,0.04)';
  cctx.lineWidth = 1;
  for(let i=0;i<5;i++){
    cctx.beginPath();
    cctx.moveTo(0, h*i/5);
    cctx.lineTo(w, h*i/5);
    cctx.stroke();
  }
  // line
  cctx.beginPath();
  cctx.strokeStyle = '#00ff6a';
  cctx.lineWidth = 2;
  cpuHistory.forEach((val,i)=>{
    const x = i*(w / (cpuHistory.length-1));
    const y = h - (val/100)*h;
    if(i===0) cctx.moveTo(x,y); else cctx.lineTo(x,y);
  });
  cctx.stroke();
  // fill
  cctx.lineTo(w, h); cctx.lineTo(0,h); cctx.closePath();
  cctx.fillStyle = 'rgba(0,255,106,0.06)';
  cctx.fill();
}
function updateStats(){
  // fake CPU/RAM/Net values
  const cpu = Math.min(95, Math.max(3, Math.round((Math.random()*10) + (cpuHistory[cpuHistory.length-1] || 10))));
  const ram = Math.min(95, Math.round(30 + Math.random()*60));
  const net = Math.round(50 + Math.random()*800);

  cpuHistory.shift();
  cpuHistory.push(cpu);
  drawCpu();

  // update meters
  document.getElementById('cpuBar').style.width = cpu + '%';
  document.getElementById('cpuVal').textContent = cpu + '%';
  document.getElementById('ramBar').style.width = ram + '%';
  document.getElementById('ramVal').textContent = ram + '%';
  document.getElementById('netBar').style.width = Math.min(100, net/10) + '%';
  document.getElementById('netVal').textContent = net + ' kb/s';
}
setInterval(updateStats, 900);

///// NETWORK PANEL /////
const networkBody = document.getElementById('network-body');
function refreshNetwork(){
  networkBody.innerHTML = '';
  const sample = [];
  for(let i=0;i<8;i++){
    const ip = `${Math.floor(Math.random()*223)+1}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}`;
    const rate = Math.round(Math.random()*2000);
    sample.push({ip, rate});
  }
  sample.sort((a,b)=>b.rate-a.rate);
  sample.forEach(s=>{
    const row = document.createElement('div');
    row.className = 'net-row';
    row.innerHTML = `<div>${s.ip}</div><div>${s.rate} kb/s</div>`;
    networkBody.appendChild(row);
  });
}
setInterval(refreshNetwork, 3000);
refreshNetwork();

///// ALERTS /////
const alertsBody = document.getElementById('alerts-body');
const alertMsgs = [
  'INTRUSION: suspicious lateral movement detected',
  'WARNING: brute-force threshold exceeded (SSH)',
  'NOTICE: exfiltration candidate file created',
  'CRITICAL: unusual process spawned (pid 9921)'
];
function pushAlert(){
  if(Math.random() < 0.35){
    const a = document.createElement('div');
    a.className = 'alert';
    a.textContent = alertMsgs[Math.floor(Math.random()*alertMsgs.length)];
    alertsBody.prepend(a);
    // auto remove old alerts
    setTimeout(()=>{ if(a.parentNode) a.parentNode.removeChild(a); }, 15000);
  }
}
setInterval(pushAlert, 4000);

///// IP MAP (simple dots) /////
const mapCanvas = document.getElementById('mapCanvas');
const m2 = mapCanvas.getContext('2d');
function resizeMap(){
  mapCanvas.width = mapCanvas.clientWidth * devicePixelRatio;
  mapCanvas.height = mapCanvas.clientHeight * devicePixelRatio;
  m2.scale(devicePixelRatio, devicePixelRatio);
}
resizeMap();
addEventListener('resize', resizeMap);

function drawMap(){
  const w = mapCanvas.clientWidth;
  const h = mapCanvas.clientHeight;
  m2.clearRect(0,0,mapCanvas.width,mapCanvas.height);
  // gradient background
  const g = m2.createLinearGradient(0,0,w,0);
  g.addColorStop(0, 'rgba(0,255,106,0.06)');
  g.addColorStop(1, 'rgba(0,0,0,0.06)');
  m2.fillStyle = g;
  m2.fillRect(0,0,w,h);
  // random "nodes"
  for(let i=0;i<12;i++){
    m2.beginPath();
    const x = Math.random()*w;
    const y = Math.random()*h;
    m2.fillStyle = 'rgba(255,255,255,0.06)';
    m2.fillRect(x-3,y-3,6,6);
    m2.fillStyle = '#00ff6a';
    m2.fillRect(x-1,y-1,3,3);
  }
}
setInterval(drawMap, 2000);
drawMap();

///// KEY CONTROLS /////
let uiVisible = true;
addEventListener('keydown', (e)=>{
  if(e.key === ' '){
    matrixPaused = !matrixPaused;
    if(!matrixPaused && !matInterval) matInterval = setInterval(drawMatrix,40);
    if(matrixPaused && matInterval){ clearInterval(matInterval); matInterval = null; }
  }
  if(e.key === 'Escape'){
    uiVisible = !uiVisible;
    document.getElementById('ui').style.display = uiVisible ? 'flex' : 'none';
  }
  if(e.key.toLowerCase() === 'r'){
    startTyping();
  }
  if(e.key.toLowerCase() === 'm'){
    // placeholder: mute if sound added
    console.log('toggle mute (no sound yet)');
  }
});

///// INITIAL FLICKER (make it dramatic) /////
(function flicker(){
  const uiEl = document.getElementById('ui');
  uiEl.style.opacity = 0.0;
  let t = 0;
  const intr = setInterval(()=>{
    t++;
    uiEl.style.opacity = (t%2===0? 1 : 0.3);
    if(t>4){ clearInterval(intr); uiEl.style.opacity = 1; }
  }, 120);
})();
