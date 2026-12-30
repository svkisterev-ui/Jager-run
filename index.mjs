const app = document.getElementById("app");

if (window.jagerRunFrame) cancelAnimationFrame(window.jagerRunFrame);
if (window.jagerRunKeyHandler)
  document.removeEventListener("keydown", window.jagerRunKeyHandler);
if (window.jagerRunKeyUpHandler)
  document.removeEventListener("keyup", window.jagerRunKeyUpHandler);
if (window.jagerGyroHandler)
  window.removeEventListener("deviceorientation", window.jagerGyroHandler);

app.innerHTML = `
  <div class="game">
    <header class="header">
      <div class="brand">
        <span class="brand-icon">🏂</span>
        <div>
          <h1>JÄGER RUN</h1>
          <small>СНЕЖНАЯ АРКАДА</small>
        </div>
      </div>
      <div class="top-record">🏆 РЕКОРД: <b id="best">0</b></div>
    </header>

    <div class="hud">
      <div class="hud-item"><span>🍾 СОБРАНО</span><b id="score">0</b></div>
      <div class="hud-item"><span>🏁 ДИСТАНЦИЯ</span><b><span id="distance">0</span> м</b></div>
      <div class="hud-item"><span>⚡ СКОРОСТЬ</span><b id="speed">1.0</b></div>
      <button id="pause" class="pause-button">Ⅱ</button>
    </div>

    <div class="stage">
      <canvas id="game" width="900" height="600"></canvas>

      <div id="menu" class="screen">
        <div class="screen-card">
          <div class="menu-emoji">🏂</div>
          <div class="eyebrow">ПОКОРЯЙ СНЕЖНЫЕ ВЕРШИНЫ</div>
          <h2>JÄGER<br><span>RUN</span></h2>
          <div class="knit-decoration">✦ ❄ ✦ ❄ ✦</div>
          <p>Собирай бутылочки, объезжай деревья и камни. Покажи, кто здесь король склона!</p>
          <button id="start" class="main-button">ПОГНАЛИ! ➜</button>
          <div class="menu-tip">◀ ▶ — управление кнопками<br>Наклоняй телефон, чтобы поворачивать</div>
          <div class="creator">Игру создал Серёжа</div>

          <div class="menu-ad">
            <div class="ad-label">🏠 НУЖНА КВАРТИРА?</div>
            <div class="ad-description">Помогу подобрать квартиру в новостройке!</div>
            <strong>8 918 580 98 59</strong>
            <span>СЕРГЕЙ · ВАШ ЧЕЛОВЕК В НЕДВИЖИМОСТИ</span>
          </div>
        </div>
      </div>

      <div id="paused" class="screen" hidden>
        <div class="screen-card">
          <div class="menu-emoji">⏸️</div>
          <h2>ПАУЗА</h2>
          <p>Сноубордист ждёт продолжения!</p>
          <button id="resume" class="main-button">ПРОДОЛЖИТЬ</button>
          <button id="toMenuPause" class="secondary-button">В ГЛАВНОЕ МЕНЮ</button>
        </div>
      </div>

      <div id="gameOver" class="screen" hidden>
        <div class="screen-card">
          <div class="menu-emoji">💥</div>
          <h2 class="game-over-title">ДА ТЫ<br><span>ПРОИГРАЛ!</span></h2>
          <p class="game-over-message">
            Но если сейчас купишь квартиру через Сережу,
            то выиграешь эту жизнь 100%
          </p>
          <div class="result">
            <div>🍾 Бутылочки <b id="finalScore">0</b></div>
            <div>🏁 Дистанция <b id="finalDistance">0 м</b></div>
          </div>
          <button id="restart" class="main-button">ЕЩЁ ЗАЕЗД! ↻</button>
          <button id="toMenu" class="secondary-button">В ГЛАВНОЕ МЕНЮ</button>
        </div>
      </div>
    </div>

    <div class="mobile-controls">
      <button id="left" aria-label="Влево">◀</button>
      <div class="control-center">
        <button id="gyro" class="gyro-button">ВКЛЮЧИТЬ НАКЛОН</button>
        <small id="gyroStatus">Управление кнопками</small>
      </div>
      <button id="right" aria-label="Вправо">▶</button>
    </div>

    <footer>JÄGER RUN · СНЕГ ЗОВЁТ</footer>
  </div>
`;

const style = document.createElement("style");
style.id = "jager-style";
style.textContent = `
  * { box-sizing: border-box; }

  html, body {
    margin: 0;
    width: 100%;
    min-height: 100%;
    background: #0d1428;
    color: white;
    font-family: Arial, sans-serif;
  }

  body { overflow-x: hidden; }

  .game {
    width: 100%;
    max-width: 1600px;
    height: 100vh;
    height: 100dvh;
    margin: 0 auto;
    padding: 8px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .header {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 8px;
  }

  .brand { display: flex; align-items: center; gap: 12px; }
  .brand-icon { font-size: 38px; }

  h1 {
    color: #55e6ff;
    font-size: 28px;
    font-weight: 1000;
    font-style: italic;
    margin: 0;
    letter-spacing: -1px;
  }

  .brand small {
    color: #9baaca;
    font-size: 10px;
    letter-spacing: 3px;
  }

  .top-record {
    background: #202c49;
    border: 1px solid #344263;
    padding: 10px 14px;
    border-radius: 12px;
    font-size: 12px;
  }

  .top-record b { color: #b5f34a; }

  .hud {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
  }

  .hud-item {
    flex: 1;
    background: #18233d;
    border: 1px solid #344263;
    border-radius: 12px;
    padding: 8px;
    text-align: center;
  }

  .hud-item span {
    display: block;
    color: #9baaca;
    font-size: 10px;
    letter-spacing: 1px;
    margin-bottom: 3px;
  }

  .hud-item b { color: #55e6ff; font-size: 19px; }

  .pause-button {
    background: #55e6ff;
    color: #10172d;
    border: 0;
    border-radius: 12px;
    width: 46px;
    height: 46px;
    font-size: 23px;
    font-weight: bold;
    cursor: pointer;
    flex-shrink: 0;
  }

  .stage {
    position: relative;
    overflow: hidden;
    border: 2px solid #55e6ff;
    border-radius: 16px;
    box-shadow: 0 10px 35px #06101e;
    width: 100%;
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #a9e3f5;
  }

  /* Сохраняем исходные пропорции canvas 3:2 */
  canvas {
    display: block;
    width: auto;
    height: auto;
    max-width: 100%;
    max-height: 100%;
    aspect-ratio: 3 / 2;
    flex: 0 1 auto;
    background: #a9e3f5;
  }

  .screen {
    position: absolute;
    inset: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 12px;
    background: rgba(5, 9, 24, .76);
    backdrop-filter: blur(10px);
    overflow-y: auto;
  }

  .screen[hidden] { display: none; }

  .screen-card {
    width: min(440px, 100%);
    background:
      radial-gradient(ellipse at 15% 0%, rgba(104, 78, 255, .24), transparent 55%),
      linear-gradient(145deg, #18233d, #0d1428 75%);
    border: 1px solid rgba(100, 225, 255, .45);
    border-radius: 22px;
    padding: 24px;
    text-align: center;
    box-shadow: 0 20px 60px rgba(0,0,0,.55), 0 0 35px rgba(75,130,255,.12);
    flex-shrink: 0;
  }

  .menu-emoji {
    font-size: 48px;
    filter: drop-shadow(0 0 15px rgba(85,230,255,.45));
  }

  .eyebrow {
    color: #55e6ff;
    font-size: 10px;
    font-weight: bold;
    letter-spacing: 3px;
    margin: 8px 0;
  }

  .screen-card h2 {
    font-size: clamp(38px, 7vw, 62px);
    line-height: .9;
    font-style: italic;
    font-weight: 1000;
    margin: 12px 0;
    color: #f4f7ff;
    text-shadow: 0 0 25px rgba(85,230,255,.2);
  }

  .screen-card h2 span { color: #9b83ff; }

  .knit-decoration {
    color: #55e6ff;
    letter-spacing: 7px;
    margin: 10px;
  }

  .screen-card p {
    color: #bdc9e5;
    font-size: 14px;
    line-height: 1.6;
    margin: 14px 0;
  }

  .main-button, .secondary-button {
    display: block;
    width: 100%;
    border: 0;
    border-radius: 12px;
    padding: 15px;
    margin-top: 12px;
    font-size: 17px;
    font-weight: 900;
    cursor: pointer;
  }

  .main-button {
    background: linear-gradient(100deg, #55e6ff, #8b83ff);
    color: #10172d;
    box-shadow: 0 5px 22px rgba(85,230,255,.2);
  }

  .main-button:hover {
    background: linear-gradient(100deg, #91f0ff, #b4a5ff);
  }

  .secondary-button {
    background: #202c49;
    color: #dce7ff;
    font-size: 13px;
    border: 1px solid #52658e;
  }

  .menu-tip {
    margin-top: 13px;
    color: #9baaca;
    font-size: 11px;
    line-height: 1.7;
  }

  .creator {
    margin-top: 16px;
    padding-top: 12px;
    border-top: 1px solid #344263;
    color: #55e6ff;
    font-size: 14px;
    font-weight: bold;
    letter-spacing: 1px;
  }

  /* Яркая рекламная плашка */
  .menu-ad {
    margin-top: 14px;
    padding: 16px 12px;
    border-radius: 16px;
    background: linear-gradient(135deg, #b5f34a, #d9ff75);
    color: #14232b;
    box-shadow: 0 5px 25px rgba(181,243,74,.24);
    overflow: hidden;
  }

  .ad-label {
    font-size: 17px;
    font-weight: 1000;
    letter-spacing: 1px;
    margin-bottom: 5px;
  }

  .ad-description {
    font-size: 11px;
    font-weight: 600;
    margin-bottom: 8px;
    opacity: .8;
  }

  .menu-ad strong {
    display: block;
    color: #10212a;
    font-size: clamp(20px, 5vw, 26px);
    font-weight: 1000;
    letter-spacing: 1px;
    margin: 5px 0;
    white-space: nowrap;
  }

  .menu-ad span {
    display: block;
    color: #30422a;
    font-size: 9px;
    font-weight: 900;
    letter-spacing: 1px;
    margin-top: 5px;
  }

  .game-over-title {
    font-size: clamp(31px, 6vw, 48px) !important;
    line-height: 1.05 !important;
  }

  .game-over-message {
    font-size: 16px !important;
    font-weight: bold;
    color: #f4f7ff !important;
    line-height: 1.45 !important;
    padding: 12px;
    border: 1px solid #52658e;
    border-radius: 12px;
    background: rgba(85,230,255,.06);
  }

  .result {
    display: flex;
    justify-content: space-around;
    gap: 8px;
    background: rgba(85,230,255,.06);
    border: 1px solid #52658e;
    border-radius: 12px;
    padding: 13px 8px;
    margin: 16px 0;
    font-size: 13px;
    color: #bdc9e5;
  }

  .result b {
    display: block;
    color: #55e6ff;
    font-size: 23px;
    margin-top: 5px;
  }

  .mobile-controls {
    flex: 0 0 auto;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 12px;
    padding: 8px 4px;
    color: #b9d2df;
  }

  .mobile-controls > button {
    flex: 0 0 64px;
    height: 52px;
    background: #55e6ff;
    color: #10172d;
    border: 0;
    border-radius: 13px;
    font-size: 26px;
    font-weight: bold;
    touch-action: none;
    user-select: none;
    -webkit-user-select: none;
  }

  .mobile-controls > button:active {
    transform: scale(.94);
    background: #b5f34a;
  }

  .control-center {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    min-width: 0;
  }

  .gyro-button {
    width: 100%;
    max-width: 220px;
    min-height: 37px;
    border: 1px solid #55e6ff;
    border-radius: 10px;
    background: #202c49;
    color: white;
    font-size: 11px;
    font-weight: bold;
    padding: 7px 4px;
  }

  .gyro-button.active {
    background: #b5f34a;
    color: #173448;
    border-color: #b5f34a;
  }

  #gyroStatus {
    color: #9baaca;
    font-size: 10px;
    text-align: center;
  }

  footer {
    flex: 0 0 auto;
    text-align: center;
    color: #7897a7;
    font-size: 9px;
    letter-spacing: 3px;
    padding: 5px;
  }

  @media (min-width: 750px) {
    .game { padding: 8px 16px; }

    .mobile-controls {
      max-width: 500px;
      width: 100%;
      margin: 0 auto;
      padding: 6px;
    }
  }

  @media (max-width: 749px) {
    .game { padding: 5px; }
    .header { gap: 5px; margin-bottom: 5px; }
    h1 { font-size: 22px; }
    .brand-icon { font-size: 30px; }
    .brand { gap: 7px; }
    .brand small { font-size: 8px; letter-spacing: 2px; }
    .top-record { font-size: 10px; padding: 8px; }
    .hud { gap: 5px; margin-bottom: 5px; }
    .hud-item { padding: 6px 3px; border-radius: 8px; }
    .hud-item span { font-size: 8px; }
    .hud-item b { font-size: 16px; }
    .pause-button { width: 39px; height: 39px; }
    .stage { border-radius: 10px; }
    .mobile-controls { gap: 7px; padding: 5px 2px; }
    .mobile-controls > button { flex-basis: 56px; height: 46px; }
    .gyro-button { font-size: 10px; min-height: 34px; }
    footer { padding: 3px; font-size: 8px; }
    .screen { padding: 6px; }
    .screen-card { padding: 14px; max-width: 390px; }
    .screen-card p { font-size: 12px; margin: 9px 0; }
    .menu-emoji { font-size: 34px; }
    .screen-card h2 { margin: 7px 0; }
    .main-button, .secondary-button {
      padding: 10px;
      margin-top: 9px;
      font-size: 14px;
    }
    .creator { margin-top: 10px; padding-top: 8px; font-size: 12px; }
    .menu-ad { margin-top: 10px; padding: 12px 8px; }
    .ad-label { font-size: 15px; }
    .ad-description { font-size: 10px; }
    .menu-ad strong { font-size: 20px; }
    .menu-ad span { font-size: 8px; }
    .game-over-message { font-size: 13px !important; }
  }
`;

const oldStyle = document.getElementById("jager-style");
if (oldStyle) oldStyle.remove();
document.head.appendChild(style);

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const W = canvas.width;
const H = canvas.height;
const $ = (id) => document.getElementById(id);

let state = "menu";
let playerX = W / 2;
let playerLean = 0;

let distance = 0;
let score = 0;
let speed = 1;
let scroll = 0;

let left = false;
let right = false;
let lastTime = 0;

let obstacles = [];
let bottles = [];
let yetis = [];
let avalanches = [];

let spawnTimer = 0;
let bottleTimer = 0;
let yetiTimer = 0;
let avalancheTimer = 0;

let snowflakes = [];

let gyroEnabled = false;
let gyroNeutral = 0;
let gyroValue = 0;
let latestGamma = 0;

let best = Number(localStorage.getItem("jagerBest") || 0);
$("best").textContent = best;

// Снег
for (let i = 0; i < 65; i++) {
  snowflakes.push({
    x: Math.random() * W,
    y: Math.random() * H,
    size: 1 + Math.random() * 3,
    drift: Math.random() * 1.5,
  });
}

// ВИБРАЦИЯ
function vibrate(duration = 18) {
  if ("vibrate" in navigator) {
    navigator.vibrate(duration);
  }
}

// Смена направления с вибрацией только при новом нажатии
function setLeft(value) {
  if (value && !left) vibrate(18);
  left = value;
}

function setRight(value) {
  if (value && !right) vibrate(18);
  right = value;
}

function showScreen(name) {
  $("menu").hidden = name !== "menu";
  $("paused").hidden = name !== "paused";
  $("gameOver").hidden = name !== "over";
  $("pause").style.visibility = name === "playing" ? "visible" : "hidden";
}

function resetGame() {
  playerX = W / 2;
  playerLean = 0;

  distance = 0;
  score = 0;
  speed = 1;
  scroll = 0;

  left = false;
  right = false;
  lastTime = 0;

  obstacles = [];
  bottles = [];
  yetis = [];
  avalanches = [];

  spawnTimer = 0;
  bottleTimer = 0;
  yetiTimer = 0;
  avalancheTimer = 0;

  $("score").textContent = "0";
  $("distance").textContent = "0";
  $("speed").textContent = "1.0";

  state = "playing";
  showScreen("playing");
}

function startGame() {
  resetGame();
}

function endGame() {
  state = "over";

  if (score > best) {
    best = score;
    localStorage.setItem("jagerBest", best);
    $("best").textContent = best;
  }

  $("finalScore").textContent = score;
  $("finalDistance").textContent = Math.floor(distance) + " м";
  showScreen("over");
}

function pauseGame() {
  if (state === "playing") {
    state = "paused";
    left = false;
    right = false;
    showScreen("paused");
  } else if (state === "paused") {
    state = "playing";
    lastTime = 0;
    showScreen("playing");
  }
}

function randomX() {
  return 250 + Math.random() * 400;
}

// Гироскоп
function handleOrientation(event) {
  if (!gyroEnabled || event.gamma === null) return;
  gyroValue = event.gamma - gyroNeutral;
}

async function toggleGyro() {
  if (gyroEnabled) {
    gyroEnabled = false;
    gyroValue = 0;
    window.removeEventListener("deviceorientation", window.jagerGyroHandler);
    $("gyro").classList.remove("active");
    $("gyro").textContent = "ВКЛЮЧИТЬ НАКЛОН";
    $("gyroStatus").textContent = "Управление кнопками";
    return;
  }

  if (
    typeof DeviceOrientationEvent !== "undefined" &&
    typeof DeviceOrientationEvent.requestPermission === "function"
  ) {
    try {
      const permission = await DeviceOrientationEvent.requestPermission();

      if (permission !== "granted") {
        $("gyroStatus").textContent = "Доступ к датчикам не разрешён";
        return;
      }
    } catch (error) {
      $("gyroStatus").textContent = "Не удалось включить наклон";
      return;
    }
  }

  if (typeof DeviceOrientationEvent === "undefined") {
    $("gyroStatus").textContent = "Датчики движения недоступны";
    return;
  }

  gyroNeutral = 0;
  gyroValue = 0;
  gyroEnabled = true;

  window.addEventListener("deviceorientation", window.jagerGyroHandler);

  $("gyro").classList.add("active");
  $("gyro").textContent = "ВЫКЛЮЧИТЬ НАКЛОН";
  $("gyroStatus").textContent = "Держи телефон ровно для калибровки";

  setTimeout(() => {
    if (gyroEnabled) {
      gyroNeutral = latestGamma;
      gyroValue = 0;
      $("gyroStatus").textContent = "Наклон включён · поворачивай телефон";
    }
  }, 700);
}

window.jagerGyroHandler = function (event) {
  if (event.gamma !== null) {
    latestGamma = event.gamma;
    handleOrientation(event);
  }
};

// Рисование окружения
function drawCloud(x, y, size) {
  ctx.fillStyle = "rgba(255,255,255,.9)";
  ctx.beginPath();
  ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
  ctx.arc(x + size * 0.45, y - size * 0.2, size * 0.65, 0, Math.PI * 2);
  ctx.arc(x + size, y, size * 0.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawMountain(x, y, size) {
  ctx.fillStyle = "#8cc7d9";
  ctx.beginPath();
  ctx.moveTo(x - size, y + size);
  ctx.lineTo(x, y - size);
  ctx.lineTo(x + size, y + size);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.lineTo(x - size * 0.32, y - size * 0.25);
  ctx.lineTo(x, y - size * 0.05);
  ctx.lineTo(x + size * 0.32, y - size * 0.25);
  ctx.closePath();
  ctx.fill();
}

function drawTree(x, y, size) {
  ctx.fillStyle = "#70472f";
  ctx.fillRect(x - 5, y, 10, size);

  ctx.fillStyle = "#14563b";
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.lineTo(x - size * 0.7, y + size * 0.35);
  ctx.lineTo(x + size * 0.7, y + size * 0.35);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#238052";
  ctx.beginPath();
  ctx.moveTo(x, y - size * 0.65);
  ctx.lineTo(x - size * 0.5, y + size * 0.05);
  ctx.lineTo(x + size * 0.5, y + size * 0.05);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "white";
  ctx.fillRect(x - size * 0.35, y - size * 0.35, size * 0.7, 4);
}

function drawRock(x, y, size) {
  ctx.fillStyle = "#687c8c";
  ctx.beginPath();
  ctx.ellipse(x, y, size, size * 0.7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#a9bdc9";
  ctx.beginPath();
  ctx.ellipse(
    x - size * 0.2,
    y - size * 0.2,
    size * 0.4,
    size * 0.2,
    -0.3,
    0,
    Math.PI * 2
  );
  ctx.fill();
}

function drawBottle(x, y) {
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = "rgba(181,243,74,.22)";
  ctx.beginPath();
  ctx.arc(0, 0, 27, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#d7a92c";
  ctx.fillRect(-5, -23, 10, 9);

  ctx.fillStyle = "#294f22";
  ctx.beginPath();
  ctx.roundRect(-12, -15, 24, 34, 5);
  ctx.fill();

  ctx.fillStyle = "#f3e6bd";
  ctx.fillRect(-9, -5, 18, 14);

  ctx.fillStyle = "#24451d";
  ctx.font = "bold 7px Arial";
  ctx.textAlign = "center";
  ctx.fillText("БОНУС", 0, 4);

  ctx.restore();
}

function drawYeti(x, y) {
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = "rgba(40,70,90,.2)";
  ctx.beginPath();
  ctx.ellipse(0, 28, 34, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#e9f7ff";
  ctx.lineWidth = 13;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(-19, -5);
  ctx.lineTo(-36, 10);
  ctx.moveTo(19, -5);
  ctx.lineTo(36, 10);
  ctx.stroke();

  ctx.fillStyle = "#f5fbff";
  ctx.beginPath();
  ctx.ellipse(0, 7, 25, 30, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, -20, 23, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(-20, -34, 8, 0, Math.PI * 2);
  ctx.arc(20, -34, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#183448";
  ctx.beginPath();
  ctx.arc(-8, -23, 3.5, 0, Math.PI * 2);
  ctx.arc(8, -23, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#70b9d8";
  ctx.beginPath();
  ctx.arc(0, -13, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#183448";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -7, 7, 0.15, Math.PI - 0.15);
  ctx.stroke();

  ctx.fillStyle = "#d9edfa";
  ctx.beginPath();
  ctx.arc(-13, 3, 5, 0, Math.PI * 2);
  ctx.arc(13, 9, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawAvalanche(x, y, width) {
  ctx.save();
  ctx.translate(x, y);

  const r = width / 2;

  ctx.fillStyle = "#eaf8ff";
  ctx.beginPath();
  ctx.ellipse(0, 0, r, 43, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(-r * 0.55, -12, 28, 0, Math.PI * 2);
  ctx.arc(-r * 0.2, -28, 34, 0, Math.PI * 2);
  ctx.arc(r * 0.25, -25, 38, 0, Math.PI * 2);
  ctx.arc(r * 0.6, -8, 29, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#b8e2f3";
  ctx.beginPath();
  ctx.ellipse(-r * 0.35, 14, 25, 10, 0, 0, Math.PI * 2);
  ctx.ellipse(r * 0.35, 12, 30, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// Сноубордист с наклоном в сторону движения
function drawPlayer() {
  ctx.save();
  ctx.translate(playerX, 465);

  ctx.fillStyle = "rgba(60,100,120,.2)";
  ctx.beginPath();
  ctx.ellipse(0, 34, 42, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Наклон зависит от реального направления движения
  ctx.rotate(playerLean);

  ctx.fillStyle = "#b5f34a";
  ctx.beginPath();
  ctx.roundRect(-43, 24, 86, 13, 7);
  ctx.fill();

  ctx.strokeStyle = "#183c4c";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = "65px Arial";
  ctx.textAlign = "center";
  ctx.fillText("🏂", 0, 15);

  ctx.restore();
}

function drawScene() {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#7bcbe9");
  sky.addColorStop(1, "#d9f5ff");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  drawMountain(110, 145, 120);
  drawMountain(360, 120, 155);
  drawMountain(700, 140, 130);
  drawMountain(850, 155, 105);

  drawCloud(180, 70, 48);
  drawCloud(630, 55, 40);

  ctx.fillStyle = "#f7fcff";
  ctx.beginPath();
  ctx.moveTo(190, 0);
  ctx.lineTo(710, 0);
  ctx.lineTo(890, H);
  ctx.lineTo(10, H);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#d9edf4";
  ctx.lineWidth = 4;

  for (let i = 0; i < 12; i++) {
    const y = (i * 70 + scroll) % H;
    ctx.beginPath();
    ctx.moveTo(450, y);
    ctx.lineTo(450, y + 25);
    ctx.stroke();
  }

  snowflakes.forEach((f) => {
    ctx.fillStyle = "rgba(255,255,255,.8)";
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
    ctx.fill();
  });

  obstacles.forEach((o) => {
    if (o.type === "tree") drawTree(o.x, o.y, o.size);
    else drawRock(o.x, o.y, o.size);
  });

  yetis.forEach((yeti) => drawYeti(yeti.x, yeti.y));
  avalanches.forEach((a) => drawAvalanche(a.x, a.y, a.width));
  bottles.forEach((b) => drawBottle(b.x, b.y));

  drawPlayer();
}

function update(dt) {
  const factor = dt / 16.67;

  let steering = 0;

  if (left) steering -= 1;
  if (right) steering += 1;

  if (gyroEnabled) {
    steering += Math.max(-1, Math.min(1, gyroValue / 18));
  }

  steering = Math.max(-1, Math.min(1, steering));

  // Движение персонажа
  playerX += steering * 7 * factor;
  playerX = Math.max(235, Math.min(665, playerX));

  // Плавное изменение наклона сноубордиста
  const targetLean = steering * 0.3;
  playerLean += (targetLean - playerLean) * Math.min(1, 0.18 * factor);

  speed = Math.min(5, 1 + distance / 500);
  distance += speed * factor * 0.12;
  scroll = (scroll + speed * factor * 3) % 70;

  snowflakes.forEach((f) => {
    f.y += (1 + speed * 0.7) * factor;
    f.x += Math.sin(f.y / 30) * f.drift * 0.2;

    if (f.y > H) {
      f.y = -5;
      f.x = Math.random() * W;
    }
  });

  spawnTimer += dt;
  bottleTimer += dt;

  // Препятствия
  if (spawnTimer > Math.max(420, 950 - speed * 110)) {
    const count = Math.random() < 0.45 ? 2 : 1;

    for (let i = 0; i < count; i++) {
      obstacles.push({
        x: randomX(),
        y: -50 - i * 35,
        size: 22 + Math.random() * 12,
        type: Math.random() < 0.7 ? "tree" : "rock",
      });
    }

    spawnTimer = 0;
  }

  // Бутылочки
  if (bottleTimer > 1250) {
    bottles.push({ x: randomX(), y: -40 });
    bottleTimer = 0;
  }

  // Йети после 200 метров
  if (distance >= 200) {
    yetiTimer += dt;

    if (yetiTimer > Math.max(1800, 3200 - speed * 200)) {
      yetis.push({
        x: randomX(),
        y: -65,
        phase: Math.random() * Math.PI * 2,
        direction: Math.random() < 0.5 ? -1 : 1,
      });

      yetiTimer = 0;
    }
  }

  // Лавины после 500 метров
  if (distance >= 500) {
    avalancheTimer += dt;

    if (avalancheTimer > Math.max(2600, 4800 - speed * 250)) {
      const width = 180 + Math.random() * 100;

      avalanches.push({
        x: randomX(),
        y: -110,
        width,
      });

      avalancheTimer = 0;
    }
  }

  obstacles.forEach((o) => {
    o.y += speed * factor * 3;
  });

  bottles.forEach((b) => {
    b.y += speed * factor * 3;
  });

  yetis.forEach((yeti) => {
    yeti.y += speed * factor * 2.2;
    yeti.x += Math.sin(yeti.y / 35 + yeti.phase) * 2.2 * yeti.direction;
    yeti.x = Math.max(240, Math.min(660, yeti.x));
  });

  avalanches.forEach((a) => {
    a.y += speed * factor * 2.5;
  });

  // Столкновения с деревьями и камнями
  for (const o of obstacles) {
    const hitX = Math.abs(playerX - o.x) < (o.type === "tree" ? 34 : 35);
    const hitY = Math.abs(465 - o.y) < 35;

    if (hitX && hitY) {
      endGame();
      return;
    }
  }

  // Столкновения с йети
  for (const yeti of yetis) {
    const hitX = Math.abs(playerX - yeti.x) < 38;
    const hitY = Math.abs(465 - yeti.y) < 42;

    if (hitX && hitY) {
      endGame();
      return;
    }
  }

  // Столкновения с лавинами
  for (const a of avalanches) {
    const hitX = Math.abs(playerX - a.x) < a.width / 2;
    const hitY = Math.abs(465 - a.y) < 48;

    if (hitX && hitY) {
      endGame();
      return;
    }
  }

  // Сбор бутылочек
  bottles = bottles.filter((b) => {
    const collected = Math.abs(playerX - b.x) < 38 && Math.abs(465 - b.y) < 45;

    if (collected) {
      score++;
      $("score").textContent = score;
      return false;
    }

    return b.y < H + 40;
  });

  obstacles = obstacles.filter((o) => o.y < H + 60);
  yetis = yetis.filter((yeti) => yeti.y < H + 70);
  avalanches = avalanches.filter((a) => a.y < H + 110);

  $("distance").textContent = Math.floor(distance);
  $("speed").textContent = speed.toFixed(1);
}

function gameLoop(time) {
  if (!canvas.isConnected) return;

  const dt = Math.min(time - (lastTime || time), 40);
  lastTime = time;

  if (state === "playing") {
    update(dt);
  } else {
    // Возвращаем сноубордиста в нейтральное положение
    playerLean *= 0.9;

    snowflakes.forEach((f) => {
      f.y += 0.3;
      if (f.y > H) f.y = 0;
    });
  }

  drawScene();
  window.jagerRunFrame = requestAnimationFrame(gameLoop);
}

// Клавиатура
window.jagerRunKeyHandler = function (e) {
  if (["ArrowLeft", "ArrowRight", " "].includes(e.key)) {
    e.preventDefault();
  }

  if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") {
    setLeft(true);
  }

  if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") {
    setRight(true);
  }

  if (e.key === "Escape" || e.key.toLowerCase() === "p") {
    pauseGame();
  }

  if (e.key === "Enter") {
    if (state === "menu" || state === "over") startGame();
    else if (state === "paused") pauseGame();
  }
};

window.jagerRunKeyUpHandler = function (e) {
  if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") {
    setLeft(false);
  }

  if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") {
    setRight(false);
  }
};

document.addEventListener("keydown", window.jagerRunKeyHandler);
document.addEventListener("keyup", window.jagerRunKeyUpHandler);

// Мобильные кнопки
function bindButton(id, direction) {
  const button = $(id);

  const start = (e) => {
    e.preventDefault();

    if (direction === "left") setLeft(true);
    else setRight(true);
  };

  const stop = () => {
    if (direction === "left") setLeft(false);
    else setRight(false);
  };

  button.addEventListener("pointerdown", start);
  button.addEventListener("pointerup", stop);
  button.addEventListener("pointerleave", stop);
  button.addEventListener("pointercancel", stop);
  button.addEventListener("contextmenu", (e) => e.preventDefault());
}

bindButton("left", "left");
bindButton("right", "right");

// Кнопки интерфейса
$("gyro").addEventListener("click", toggleGyro);

$("start").addEventListener("click", startGame);
$("restart").addEventListener("click", startGame);
$("resume").addEventListener("click", pauseGame);
$("pause").addEventListener("click", pauseGame);

$("toMenu").addEventListener("click", () => {
  state = "menu";
  left = false;
  right = false;
  showScreen("menu");
});

$("toMenuPause").addEventListener("click", () => {
  state = "menu";
  left = false;
  right = false;
  showScreen("menu");
});

showScreen("menu");
window.jagerRunFrame = requestAnimationFrame(gameLoop);
