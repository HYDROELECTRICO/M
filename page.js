// આપોઆપ બનાવેલ — ફોનનું પેજ (HTML + JS એકસાથે). બદલવા માટે મૂળ index.html/app.js વાપરો.
module.exports = `<!DOCTYPE html>
<html lang="gu">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
<meta name="theme-color" content="#0f172a" />
<title>Phone Mouse</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; -webkit-tap-highlight-color: transparent; -webkit-user-select: none; user-select: none; touch-action: none; }
  html, body { height: 100%; overflow: hidden; }
  body {
    font-family: -apple-system, "Segoe UI", Roboto, sans-serif;
    background: #0f172a;
    color: #e2e8f0;
    display: flex;
    flex-direction: column;
    height: 100vh;
    padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
  }

  header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 10px 16px; flex-shrink: 0;
  }
  header .title { font-size: 16px; font-weight: 600; letter-spacing: .3px; }
  header .title span { color: #38bdf8; }
  .status { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #94a3b8; }
  .dot { width: 9px; height: 9px; border-radius: 50%; background: #ef4444; transition: background .3s; }
  .dot.on { background: #22c55e; box-shadow: 0 0 8px #22c55e; }

  /* ટચપેડ વિસ્તાર */
  .pad {
    flex: 1;
    margin: 6px 12px;
    border-radius: 18px;
    background: linear-gradient(160deg, #1e293b, #172033);
    border: 1px solid #29384f;
    position: relative;
    display: flex; align-items: center; justify-content: center;
    overflow: hidden;
  }
  .pad .hint {
    text-align: center; color: #475569; font-size: 14px; line-height: 1.7; pointer-events: none;
    padding: 20px;
  }
  .ripple {
    position: absolute; width: 60px; height: 60px; border-radius: 50%;
    background: rgba(56,189,248,.35); transform: translate(-50%,-50%) scale(0);
    pointer-events: none; animation: rip .4s ease-out forwards;
  }
  @keyframes rip { to { transform: translate(-50%,-50%) scale(1.6); opacity: 0; } }

  /* ક્લિક બટન રો */
  .clicks { display: flex; gap: 10px; padding: 0 12px 6px; flex-shrink: 0; }
  .clicks button {
    flex: 1; padding: 16px 0; font-size: 15px; font-weight: 600;
    background: #1e293b; color: #cbd5e1; border: 1px solid #334155;
    border-radius: 14px; transition: background .12s, transform .08s;
  }
  .clicks button.mid { flex: 0 0 70px; }
  .clicks button:active { background: #334155; transform: scale(.96); }
  .clicks button:active.left, .clicks button:active.right { background: #0ea5e9; color: #fff; }

  /* ટૂલબાર */
  .toolbar { display: flex; gap: 10px; padding: 0 12px 10px; flex-shrink: 0; }
  .toolbar button {
    flex: 1; padding: 13px 0; font-size: 13px; font-weight: 600;
    background: transparent; color: #94a3b8; border: 1px solid #334155;
    border-radius: 12px; display: flex; flex-direction: column; align-items: center; gap: 3px;
  }
  .toolbar button.active { background: #0ea5e9; color: #fff; border-color: #0ea5e9; }
  .toolbar button:active { transform: scale(.96); }
  .toolbar .ic { font-size: 18px; }

  /* કીબોર્ડ પેનલ */
  .kb {
    position: fixed; left: 0; right: 0; bottom: 0;
    background: #0b1220; border-top: 1px solid #29384f;
    padding: 12px 12px calc(12px + env(safe-area-inset-bottom));
    transform: translateY(110%); transition: transform .28s ease;
    z-index: 50;
  }
  .kb.open { transform: translateY(0); }
  .kb .row1 { display: flex; gap: 8px; margin-bottom: 8px; }
  .kb input {
    flex: 1; padding: 14px; font-size: 16px; border-radius: 12px;
    border: 1px solid #334155; background: #1e293b; color: #e2e8f0; outline: none;
  }
  .kb input:focus { border-color: #38bdf8; }
  .kb .keys { display: flex; gap: 8px; flex-wrap: wrap; }
  .kb .keys button {
    flex: 1; min-width: 60px; padding: 11px 0; font-size: 13px;
    background: #1e293b; color: #cbd5e1; border: 1px solid #334155; border-radius: 10px;
  }
  .kb .keys button:active { background: #0ea5e9; color: #fff; }
  .kb .close { color: #f87171; }

  .sens { display: flex; align-items: center; gap: 10px; padding: 0 14px 12px; font-size: 12px; color: #94a3b8; flex-shrink: 0; }
  .sens input { flex: 1; }
</style>
</head>
<body>
  <!-- PIN લોગિન ઓવરલે -->
  <div id="lock" style="position:fixed;inset:0;z-index:200;background:#0f172a;display:none;flex-direction:column;align-items:center;justify-content:center;padding:24px;">
    <div style="font-size:40px;margin-bottom:8px;">🔒</div>
    <div style="font-size:18px;font-weight:600;margin-bottom:4px;">Phone Mouse</div>
    <div id="lockMsg" style="font-size:13px;color:#94a3b8;margin-bottom:20px;text-align:center;">લેપટોપની સ્ક્રીન પર બતાવેલ PIN નાખો</div>
    <input id="pinInput" type="tel" inputmode="numeric" maxlength="8" placeholder="PIN"
      style="width:180px;text-align:center;letter-spacing:8px;font-size:24px;padding:14px;border-radius:14px;border:1px solid #334155;background:#1e293b;color:#e2e8f0;outline:none;" />
    <button id="pinBtn" style="margin-top:16px;width:180px;padding:14px;font-size:16px;font-weight:600;background:#0ea5e9;color:#fff;border:none;border-radius:14px;">જોડાઓ</button>
    <div id="pinErr" style="color:#f87171;font-size:13px;margin-top:12px;height:18px;"></div>
  </div>

  <header>
    <div class="title">📱 Phone <span>Mouse</span></div>
    <div class="status"><span class="dot" id="dot"></span><span id="stxt">જોડાઈ રહ્યું...</span></div>
  </header>

  <div class="pad" id="pad">
    <div class="hint" id="hint">
      અહીં આંગળી ફેરવો → કર્સર ખસશે<br/>
      ટેપ = ક્લિક · બે આંગળી = સ્ક્રોલ<br/>
      ડબલ-ટેપ-હોલ્ડ = ડ્રેગ
    </div>
  </div>

  <div class="sens">
    ગતિ
    <input type="range" id="sens" min="1" max="6" step="0.5" value="2.5" />
    <span id="sensv">2.5×</span>
  </div>

  <div class="clicks">
    <button class="left"  id="bL">ડાબી ક્લિક</button>
    <button class="mid"   id="bM">મધ્ય</button>
    <button class="right" id="bR">જમણી ક્લિક</button>
  </div>

  <div class="toolbar">
    <button id="tScroll"><span class="ic">↕️</span>સ્ક્રોલ મોડ</button>
    <button id="tKb"><span class="ic">⌨️</span>કીબોર્ડ</button>
    <button id="tFull"><span class="ic">⛶</span>ફુલસ્ક્રીન</button>
  </div>

  <!-- કીબોર્ડ પેનલ -->
  <div class="kb" id="kbPanel">
    <div class="row1">
      <input id="kbInput" type="text" placeholder="અહીં ટાઇપ કરો, લેપટોપ પર દેખાશે..." autocomplete="off" autocapitalize="off" autocorrect="off" />
    </div>
    <div class="keys">
      <button data-k="backspace">⌫ બેકસ્પેસ</button>
      <button data-k="enter">↵ Enter</button>
      <button data-k="space">␣ સ્પેસ</button>
      <button data-k="tab">⇥ Tab</button>
      <button data-k="escape">Esc</button>
      <button class="close" id="kbClose">▼ બંધ</button>
    </div>
  </div>

  <script src="/socket.io/socket.io.js"></script>
  <script>
/* Phone Mouse - ક્લાયન્ટ લોજિક */
(function () {
  const socket = io({ transports: ["websocket", "polling"] });

  const dot = document.getElementById("dot");
  const stxt = document.getElementById("stxt");
  const pad = document.getElementById("pad");
  const hint = document.getElementById("hint");
  const sens = document.getElementById("sens");
  const sensv = document.getElementById("sensv");

  let sensitivity = parseFloat(sens.value);
  let scrollMode = false;

  // ---- PIN લોગિન ----
  const lock = document.getElementById("lock");
  const pinInput = document.getElementById("pinInput");
  const pinBtn = document.getElementById("pinBtn");
  const pinErr = document.getElementById("pinErr");
  let pinRequired = false;
  let authed = false;
  let demoMode = false;

  function submitPin() {
    const pin = (pinInput.value || "").trim();
    if (!pin) { pinErr.textContent = "PIN નાખો"; return; }
    pinBtn.textContent = "ચકાસી રહ્યું...";
    socket.emit("auth", { pin });
  }
  pinBtn.addEventListener("click", submitPin);
  pinInput.addEventListener("keydown", (e) => { if (e.key === "Enter") submitPin(); });

  socket.on("auth-ok", () => {
    authed = true;
    lock.style.display = "none";
    stxt.textContent = demoMode ? "જોડાયેલ (ડેમો)" : "જોડાયેલ";
    pinBtn.textContent = "જોડાઓ";
    pinErr.textContent = "";
  });
  socket.on("auth-fail", (d) => {
    pinBtn.textContent = "જોડાઓ";
    const left = d && d.attempts ? Math.max(0, 5 - d.attempts) : "";
    pinErr.textContent = "ખોટો PIN" + (left ? " — " + left + " પ્રયત્ન બાકી" : "");
    pinInput.value = "";
    pinInput.focus();
    if (navigator.vibrate) navigator.vibrate([30, 50, 30]);
  });

  // ---- કનેક્શન સ્ટેટસ ----
  socket.on("connect", () => {
    dot.classList.add("on");
    stxt.textContent = pinRequired && !authed ? "PIN જરૂરી" : (demoMode ? "જોડાયેલ (ડેમો)" : "જોડાયેલ");
    // ફરી જોડાય ત્યારે જો PIN જરૂરી ન હોય તો સીધું authed
    if (!pinRequired) authed = true;
  });
  socket.on("disconnect", () => {
    dot.classList.remove("on");
    stxt.textContent = "છૂટું પડ્યું";
  });
  socket.on("status", (s) => {
    if (!s) return;
    demoMode = s.nutReady === false;
    pinRequired = !!s.pinRequired;
    if (pinRequired && !authed) {
      lock.style.display = "flex";
      setTimeout(() => pinInput.focus(), 200);
      stxt.textContent = "PIN જરૂરી";
    } else {
      authed = true;
      lock.style.display = "none";
      stxt.textContent = demoMode ? "જોડાયેલ (ડેમો)" : "જોડાયેલ";
    }
  });

  // ---- સંવેદનશીલતા સ્લાઇડર ----
  sens.addEventListener("input", () => {
    sensitivity = parseFloat(sens.value);
    sensv.textContent = sensitivity + "×";
  });

  // ---- રિપલ ઇફેક્ટ ----
  function ripple(x, y) {
    const r = document.createElement("div");
    r.className = "ripple";
    const rect = pad.getBoundingClientRect();
    r.style.left = x - rect.left + "px";
    r.style.top = y - rect.top + "px";
    pad.appendChild(r);
    setTimeout(() => r.remove(), 420);
  }

  // ---- ટચ ટ્રેકિંગ ----
  let lastX = 0, lastY = 0;
  let startX = 0, startY = 0, startT = 0;
  let moved = false;
  let dragging = false;
  let dragArmTimer = null;
  let twoFinger = false;
  let lastTapTime = 0;
  let waitingDragHold = false; // double-tap-hold માટે

  const TAP_MAX_MOVE = 10;   // px
  const TAP_MAX_TIME = 250;  // ms
  const DBLTAP_GAP = 300;    // ms

  function vibrate(ms) {
    if (navigator.vibrate) navigator.vibrate(ms);
  }

  pad.addEventListener("touchstart", (e) => {
    e.preventDefault();
    if (hint) hint.style.display = "none";

    if (e.touches.length === 2) {
      // બે આંગળી → સ્ક્રોલ
      twoFinger = true;
      const t = e.touches;
      lastX = (t[0].clientX + t[1].clientX) / 2;
      lastY = (t[0].clientY + t[1].clientY) / 2;
      return;
    }

    twoFinger = false;
    const t = e.touches[0];
    lastX = startX = t.clientX;
    lastY = startY = t.clientY;
    startT = Date.now();
    moved = false;

    // double-tap-hold → ડ્રેગ શરૂ
    const now = Date.now();
    if (now - lastTapTime < DBLTAP_GAP) {
      waitingDragHold = true;
      dragArmTimer = setTimeout(() => {
        if (waitingDragHold) {
          dragging = true;
          socket.emit("dragstart");
          vibrate(30);
        }
      }, 120);
    }
  }, { passive: false });

  pad.addEventListener("touchmove", (e) => {
    e.preventDefault();

    if (twoFinger && e.touches.length >= 2) {
      const t = e.touches;
      const cx = (t[0].clientX + t[1].clientX) / 2;
      const cy = (t[0].clientY + t[1].clientY) / 2;
      const dx = cx - lastX;
      const dy = cy - lastY;
      lastX = cx; lastY = cy;
      // સ્ક્રોલ: ઊભી મુખ્ય
      const sx = Math.round(dx / 6);
      const sy = Math.round(-dy / 6);
      if (sx || sy) socket.emit("scroll", { dx: sx, dy: sy });
      return;
    }

    const t = e.touches[0];
    let dx = (t.clientX - lastX);
    let dy = (t.clientY - lastY);
    lastX = t.clientX;
    lastY = t.clientY;

    if (Math.abs(t.clientX - startX) > TAP_MAX_MOVE || Math.abs(t.clientY - startY) > TAP_MAX_MOVE) {
      moved = true;
      waitingDragHold = false;
    }

    if (scrollMode) {
      const sy = Math.round(-dy / 5);
      const sx = Math.round(dx / 5);
      if (sx || sy) socket.emit("scroll", { dx: sx, dy: sy });
    } else {
      // એક્સેલેરેશન વળાંક
      const mag = Math.sqrt(dx * dx + dy * dy);
      const accel = 1 + Math.min(mag / 12, 2.2);
      const mx = dx * sensitivity * accel;
      const my = dy * sensitivity * accel;
      if (mx || my) socket.emit("move", { dx: mx, dy: my });
    }
  }, { passive: false });

  pad.addEventListener("touchend", (e) => {
    e.preventDefault();
    clearTimeout(dragArmTimer);

    if (dragging) {
      dragging = false;
      socket.emit("dragend");
      vibrate(15);
      waitingDragHold = false;
      return;
    }

    if (twoFinger) { twoFinger = false; return; }

    const dt = Date.now() - startT;
    // ટેપ → ડાબી ક્લિક
    if (!moved && dt < TAP_MAX_TIME) {
      socket.emit("click", { button: "left" });
      ripple(startX, startY);
      vibrate(10);
      lastTapTime = Date.now();
    }
    waitingDragHold = false;
  }, { passive: false });

  // ---- ક્લિક બટન ----
  const bL = document.getElementById("bL");
  const bR = document.getElementById("bR");
  const bM = document.getElementById("bM");
  bL.addEventListener("click", () => { socket.emit("click", { button: "left" }); vibrate(10); });
  bR.addEventListener("click", () => { socket.emit("click", { button: "right" }); vibrate(10); });
  bM.addEventListener("click", () => { socket.emit("dblclick"); vibrate(12); });

  // ---- ટૂલબાર ----
  const tScroll = document.getElementById("tScroll");
  const tKb = document.getElementById("tKb");
  const tFull = document.getElementById("tFull");

  tScroll.addEventListener("click", () => {
    scrollMode = !scrollMode;
    tScroll.classList.toggle("active", scrollMode);
    if (hint) {
      hint.style.display = "block";
      hint.innerHTML = scrollMode
        ? "સ્ક્રોલ મોડ ચાલુ<br/>આંગળી ઉપર/નીચે ફેરવો"
        : "અહીં આંગળી ફેરવો → કર્સર ખસશે<br/>ટેપ = ક્લિક · બે આંગળી = સ્ક્રોલ";
      setTimeout(() => { if (hint) hint.style.display = "none"; }, 1500);
    }
  });

  // ---- કીબોર્ડ ----
  const kbPanel = document.getElementById("kbPanel");
  const kbInput = document.getElementById("kbInput");
  const kbClose = document.getElementById("kbClose");

  tKb.addEventListener("click", () => {
    const open = kbPanel.classList.toggle("open");
    tKb.classList.toggle("active", open);
    if (open) setTimeout(() => kbInput.focus(), 250);
    else kbInput.blur();
  });
  kbClose.addEventListener("click", () => {
    kbPanel.classList.remove("open");
    tKb.classList.remove("active");
    kbInput.blur();
  });

  // જેમ ટાઇપ થાય તેમ અક્ષર મોકલો
  let prevValue = "";
  kbInput.addEventListener("input", () => {
    const v = kbInput.value;
    if (v.length > prevValue.length) {
      const added = v.slice(prevValue.length);
      socket.emit("type", { text: added });
    } else if (v.length < prevValue.length) {
      const n = prevValue.length - v.length;
      for (let i = 0; i < n; i++) socket.emit("key", { key: "backspace" });
    }
    prevValue = v;
  });
  // ઇનપુટ ખાલી રાખવા માટે સમયાંતરે રીસેટ (ઘણા બધા અક્ષર પછી)
  kbInput.addEventListener("blur", () => { prevValue = ""; kbInput.value = ""; });

  // સ્પેશિયલ કી બટન
  document.querySelectorAll(".kb .keys button[data-k]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = btn.getAttribute("data-k");
      socket.emit("key", { key: k });
      vibrate(8);
      if (k === "enter") { prevValue = ""; kbInput.value = ""; }
      kbInput.focus();
    });
  });

  // ---- ફુલસ્ક્રીન ----
  tFull.addEventListener("click", () => {
    const el = document.documentElement;
    if (!document.fullscreenElement) {
      (el.requestFullscreen || el.webkitRequestFullscreen || function(){}).call(el);
    } else {
      (document.exitFullscreen || document.webkitExitFullscreen || function(){}).call(document);
    }
  });

  // પેજ સ્ક્રોલ/ઝૂમ બંધ
  document.addEventListener("gesturestart", (e) => e.preventDefault());
  document.addEventListener("dblclick", (e) => e.preventDefault());
})();

</script>
</body>
</html>
`;
