"use strict";

// 10 Gift sectors and 1 No Gift sector. Every spin is forced to the No Gift sector.
const prizes = ["No Gift", ...Array(10).fill("Gift")];
const STEP = 360 / prizes.length;
const COLORS = ["#e6bc67", "#a82538", "#20754c", "#b72c40", "#227e54", "#a82538", "#20754c", "#b72c40", "#227e54", "#a82538", "#20754c"];
const $ = id => document.getElementById(id);
const wheel = $("wheel"), ctx = wheel.getContext("2d");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let rotation = 0, spinning = false, soundEnabled = true;
let stats = { total: 0, gifts: 0 };
const STORAGE_KEY = "christmas-lucky-spin-v1";
const audio = { spin: $("spinAudio"), win: $("winAudio"), miss: $("missAudio") };
const giftMessages = [
  "Santa finally remembered you! 🎅",
  "Your luck is better than your Wi-Fi. 😂",
  "Free gift unlocked. Mission successful! 🗿",
  "Congratulations! You're Santa's favorite.",
  "Bro used all his luck for this gift. 💀",
  "Rare footage of you actually winning.",
  "Your Christmas budget has been saved!",
  "Winner winner, Christmas dinner! 🎉"
];
const noGiftMessages = [
  "Congratulations! You won absolutely nothing. 💀",
  "Santa left you on seen. 😂",
  "Gift not found — Error 404.",
  "Your luck has disconnected from the server.",
  "Merry Christmas! Your gift is oxygen.",
  "Santa said: Try again, bro. 🗿",
  "You won a free trip back to the spin button.",
  "Bro really thought he was going to win. 💀",
  "Even Santa cannot fix your luck.",
  "Better luck next Christmas!"
];
const giftMemeImages = [
  "https://media.tenor.com/NkREwRhR13cAAAAM/handshake-cat-meme.gif",
  "https://media.tenor.com/uzCw1a_IdXgAAAA1/cat-ai.webp",
  "https://media.tenor.com/VBo78pFFd88AAAAM/kitten-punch.gif"
];
const noGiftMemeImages = [
  "https://images.openai.com/static-rsc-4/RKMh5sF14qSmIjM3DVBpo5mPAw8nq-vSAMw6MTQQcbE635kzzNaeFrwOPYmi8TaQpqbLhhC_miXAq37fGs_4scpMaNqJjWN2N4iZkuwx-F6qax7IxLeY6LcMPoR_cOBjjN_KtCvWUyI-W7eoOQp4K8MAObpjvT4jN5AUNZZ6zRzsIw8zxm22hqkkCCXN5Qdy?purpose=fullsize",
  "https://images.openai.com/static-rsc-4/qf9daGkRMBNucS_6RhP0mw3KYjw3dpe6g6kNo8-J8z-xKepwKwII9swu5vm_VuQ-Z9pxxSsdWOzysiLMesN32dACnww0_YS7aZFyCphkbVzp_fhWS_sqEOOVkpBi7J14Mo-LOPRgOh57MUv7lwAL6Jj1bG7nt9yrkU8UqlC0E_mwo6aU22on6asDpqE2b-1z?purpose=fullsize"
];

function randomMessage(messages) {
  return messages[Math.floor(Math.random() * messages.length)];
}

try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  if (saved && Number.isSafeInteger(saved.total) && Number.isSafeInteger(saved.gifts)
      && saved.total >= saved.gifts && saved.gifts >= 0) {
    stats = { total: saved.total, gifts: 0 };
    soundEnabled = saved.soundEnabled !== false;
  }
} catch { /* Storage may be unavailable in some browsers. */ }

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...stats, soundEnabled })); } catch {}
}
function renderStats() {
  $("total").textContent = stats.total;
  $("gifts").textContent = stats.gifts;
  $("misses").textContent = stats.total - stats.gifts;
}
function renderSound() {
  $("sound").textContent = soundEnabled ? "🔊 Sound on" : "🔇 Sound off";
  $("sound").setAttribute("aria-pressed", String(soundEnabled));
}
function playSound(name) {
  if (!soundEnabled) return;
  const clip = audio[name];
  clip.currentTime = 0;
  clip.volume = name === "spin" ? 0.55 : 0.75;
  clip.play().catch(() => {}); // A sound failure never prevents the game.
}
function stopSounds() {
  Object.values(audio).forEach(clip => { clip.pause(); clip.currentTime = 0; });
}

function drawWheel() {
  const center = wheel.width / 2;
  ctx.clearRect(0, 0, wheel.width, wheel.height);
  ctx.save();
  ctx.translate(center, center);
  const circle = (radius, color) => {
    ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
  };
  const rim = ctx.createLinearGradient(-450, -450, 450, 450);
  rim.addColorStop(0, "#fff0b2");
  rim.addColorStop(.45, "#b58437");
  rim.addColorStop(.7, "#f5d78e");
  rim.addColorStop(1, "#94712f");
  circle(490, rim); circle(465, "#503a20"); circle(458, "#f9e3a5");
  prizes.forEach((label, i) => {
    const angle = i * STEP * Math.PI / 180;
    const half = STEP * Math.PI / 360;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.arc(0, 0, 451, angle - half, angle + half); ctx.closePath();
    ctx.fillStyle = COLORS[i]; ctx.fill();
    ctx.strokeStyle = "#f8ddb1aa"; ctx.lineWidth = 2; ctx.stroke();
    ctx.save();
    ctx.rotate(angle);
    ctx.translate(310, 0);
    if (i * STEP > 90 && i * STEP < 270) ctx.rotate(Math.PI);
    ctx.fillStyle = i === 0 ? "#382a14" : "#fff7e4";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "700 42px Segoe UI, Arial, sans-serif";
    ctx.fillText(label, 0, -12);
    ctx.font = "25px Segoe UI Symbol, Arial, sans-serif";
    ctx.fillText(i === 0 ? "✦" : "✧", 0, 33);
    ctx.restore();
  });
  for (let i = 0; i < 48; i++) {
    const a = i * Math.PI / 24;
    ctx.beginPath(); ctx.arc(Math.cos(a)*478, Math.sin(a)*478, 4.5, 0, 2*Math.PI);
    ctx.fillStyle = "#fff0bd"; ctx.fill();
  }
  circle(85, "#a97a36"); circle(77, "#f7d98a");
  ctx.restore();
}

function randomIndex() {
  // Rejection sampling avoids modulo bias in Web Crypto.
  if (window.crypto?.getRandomValues) {
    const values = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / prizes.length) * prizes.length;
    do { crypto.getRandomValues(values); } while (values[0] >= limit);
    return values[0] % prizes.length;
  }
  return Math.floor(Math.random() * prizes.length);
}

function setResult(icon, title, message, kind = "") {
  $("result").className = "result" + (kind ? " " + kind : "");
  $("resultIcon").textContent = icon;
  $("resultTitle").textContent = title;
  $("resultMessage").textContent = message;
}

let memeAlertTimer;
function showMemeAlert(emoji, title, message, images) {
  clearTimeout(memeAlertTimer);
  $("memeEmoji").textContent = emoji;
  $("memeTitle").textContent = title;
  $("memeMessage").textContent = message;
  $("memeImage").src = images[Math.floor(Math.random() * images.length)];
  $("memeImage").alt = title + " meme";
  $("memeAlert").classList.add("show");
  $("memeAlert").setAttribute("aria-hidden", "false");
  memeAlertTimer = setTimeout(closeMemeAlert, 40000);
}
function closeMemeAlert() {
  clearTimeout(memeAlertTimer);
  $("memeAlert").classList.remove("show");
  $("memeAlert").setAttribute("aria-hidden", "true");
}
$("memeClose").addEventListener("click", closeMemeAlert);
$("memeAlert").addEventListener("click", event => {
  if (event.target === $("memeAlert")) closeMemeAlert();
});

function spin() {
  if (spinning) return;
  spinning = true;
  $("spin").disabled = $("hub").disabled = $("reset").disabled = true;
  $("spin").firstChild.textContent = "SPINNING… ";
  setResult("↻", "Spinning…", "Let's see where your luck lands.");
  // Keep the visible 10/1 wheel layout, but always land on No Gift.
  const index = 0;
  const jitter = (Math.random() - .5) * STEP * .55; // Stay inside selected sector.
  const target = ((-index * STEP + jitter) % 360 + 360) % 360;
  const normalized = ((rotation % 360) + 360) % 360;
  rotation += 5 * 360 + ((target - normalized + 360) % 360);
  wheel.style.transform = `rotate(${rotation}deg)`;
  if (!reducedMotion.matches) playSound("spin");

  let completed = false;
  let timer;
  const finish = () => {
    if (completed) return;
    completed = true;
    clearTimeout(timer);
    wheel.removeEventListener("transitionend", onEnd);
    stopSounds();
    stats.total++;
    let resultMessage;
    if (prizes[index] === "Gift") {
      stats.gifts++;
      resultMessage = randomMessage(giftMessages);
      setResult("🎁", "Congratulations!", resultMessage, "win");
      showMemeAlert("🎁✨", "CONGRATULATIONS!", resultMessage, giftMemeImages);
      playSound("win");
      celebrate();
    } else {
      resultMessage = randomMessage(noGiftMessages);
      setResult("💀", "EMOTIONAL DAMAGE!", resultMessage, "miss");
      showMemeAlert("💀😂", "EMOTIONAL DAMAGE!", resultMessage, noGiftMemeImages);
      playSound("miss");
    }
    save(); renderStats();
    spinning = false;
    $("spin").disabled = $("hub").disabled = $("reset").disabled = false;
    $("spin").firstChild.textContent = "SPIN THE WHEEL ";
  };
  const onEnd = event => { if (event.target === wheel && event.propertyName === "transform") finish(); };
  wheel.addEventListener("transitionend", onEnd);
  timer = setTimeout(finish, reducedMotion.matches ? 240 : 4200);
}

// Lightweight confetti effect with no dependencies.
const confetti = $("confetti"), fx = confetti.getContext("2d");
let animation = 0;
function celebrate() {
  if (reducedMotion.matches) return;
  cancelAnimationFrame(animation);
  const width = innerWidth, height = innerHeight, ratio = Math.min(devicePixelRatio || 1, 2);
  confetti.width = width * ratio; confetti.height = height * ratio;
  fx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const colors = ["#f3d48b", "#fff7e7", "#d83449", "#7fc77b", "#ef965b"];
  const pieces = Array.from({ length: 145 }, (_, i) => ({
    x: width * (.2 + Math.random() * .6), y: height * .45,
    vx: (Math.random() - .5) * 650, vy: -250 - Math.random() * 700,
    angle: Math.random() * 6.28, spin: (Math.random() - .5) * 11,
    size: 5 + Math.random() * 8, color: colors[i % colors.length]
  }));
  let start, previous;
  function frame(time) {
    if (start === undefined) start = previous = time;
    const dt = Math.min((time - previous) / 1000, .035); previous = time;
    const elapsed = (time - start) / 1000;
    fx.clearRect(0, 0, width, height);
    if (elapsed > 3.4) return;
    fx.globalAlpha = Math.min(1, (3.4 - elapsed) * 2);
    pieces.forEach(p => {
      p.vx *= Math.pow(.72, dt); p.vy += 500 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.angle += p.spin * dt;
      fx.save(); fx.translate(p.x, p.y); fx.rotate(p.angle);
      fx.fillStyle = p.color; fx.fillRect(-p.size/2, -p.size/3, p.size, p.size*.65); fx.restore();
    });
    animation = requestAnimationFrame(frame);
  }
  animation = requestAnimationFrame(frame);
}
$("spin").addEventListener("click", spin);
$("hub").addEventListener("click", spin);
wheel.addEventListener("click", spin);
document.addEventListener("keydown", event => {
  if (event.ctrlKey && event.key === "Enter" && !event.repeat) { event.preventDefault(); spin(); }
});
$("sound").addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  if (!soundEnabled) stopSounds();
  renderSound(); save();
});
$("reset").addEventListener("click", () => {
  if (spinning) return;
  stats = { total: 0, gifts: 0 };
  cancelAnimationFrame(animation);
  fx.clearRect(0, 0, confetti.width, confetti.height);
  stopSounds(); save(); renderStats();
  setResult("✦", "Good luck!", "Your next surprise is one spin away.");
});
drawWheel(); renderStats(); renderSound();
