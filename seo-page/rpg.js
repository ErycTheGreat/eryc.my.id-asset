const dialogues = [
                       { name: "Neo", avatar: "https://www.dropbox.com/scl/fi/v82xxogszj3prw54nje5v/eryctrijunis-neo-2-bg-blue.webp?rlkey=4pjytvnf9ipkxq4gk562knp5u&st=isvagyqm&raw=1", text: "Why do I speak, yet no one hears me?", align: "left" },
                       { name: "The_Architect", avatar: "https://www.dropbox.com/scl/fi/17x178xjw6b6ko7h1cvhx/eryctrijunis-the-architect2.webp?rlkey=5egh7ieebg09gqx5ae0lgw5ng&st=7lvnw7l8&raw=1", text: "Because you stand at the wrong gate, calling out to those who do not seek you.", align: "right" },
                       { name: "Neo", avatar: "https://www.dropbox.com/scl/fi/v82xxogszj3prw54nje5v/eryctrijunis-neo-2-bg-blue.webp?rlkey=4pjytvnf9ipkxq4gk562knp5u&st=isvagyqm&raw=1", text: "Then how shall I be found?", align: "left" },
                       { name: "The_Architect", avatar: "https://www.dropbox.com/scl/fi/vprb4ud7lo3aklcdvb2hy/eryctrijunis-the-architect-3-nobg.webp?rlkey=zya6upazg1eryftnxsytrew9z&st=wdx7lk3a&raw=1", text: "The secret isn't to chase visibility, but to become worthy of being seen...", align: "right" },
                       { name: "The_Architect", avatar: "https://www.dropbox.com/scl/fi/aivqc6b1u2td9yq4qqi2z/eryctrijunis-the-architect-4-nobg.webp?rlkey=4xxsr3lb3uidtvlzgyzya988d&st=8aiwrly0&raw=1", text: "For the Algorithm does not serve you; it serves those who seek.", align: "right" },
                       { name: "The_Architect", avatar: "https://www.dropbox.com/scl/fi/ddl6qv63lwmaumjumvs2d/eryctrijunis-the-architect-5-bg-blue.webp?rlkey=ky26weueu6dzexwxo71vtfhkp&st=w8xu9e6x&raw=1", text: "Align yourself with truth, and you shall be found.", align: "right" },
                       { name: "The_Architect", avatar: "https://www.dropbox.com/scl/fi/ldsf84vub6z7hmvfiypc7/eryctrijunis-the-architect-6-nobg.webp?rlkey=a7onvx8jb1y9a6l5n8qvwdzdq&st=y4exrpq4&raw=1", text: "Chase shadows, and you shall become one.", align: "right" },
                       { name: "Neo", avatar: "https://www.dropbox.com/scl/fi/kotgyntvygoiqp34xfk0h/eryctrijunis-neo-1-bg-blue.webp?rlkey=o36q020jub1cc5dgnw7d74fy2&st=w4dozbhp&raw=1", text: "I understand now... I must be the answer, not just an echo.", align: "left" }
                   ];

                   const avatarCache = {};

                   dialogues.forEach(d => {
                       const img = new Image();
                       img.src = d.avatar;
                       avatarCache[d.avatar] = img;
                   });

                   let currentIndex = 0;
                   const textContent = document.getElementById("text-content");
                   const textBox = document.getElementById("text-box");
                   const avatar = document.getElementById("avatar");
                   const cursor = document.getElementById("cursor");
                   const nextBtn = document.getElementById("next-btn");
                   const prevBtn = document.getElementById("prev-btn");
                   const characterContainer = document.getElementById("character-container");
                   const pressStart = document.getElementById("press-start");
                   const nameInput = document.getElementById("name-input");
                   const nameInputBox = document.getElementById("name-input-box");

                   const originalPlaceholder = nameInputBox.placeholder;
                   const preloadedBG = new Image();
                   preloadedBG.src = "https://dl.dropboxusercontent.com/scl/fi/2bkgl4ltkftldq777rkbh/eryctrijunis-mr.smith-bg.gif?rlkey=223hnunccxf2q645lm2lg9lxy&st=vehiiii1";

                   nameInputBox.addEventListener("focus", function(){
                       this.placeholder = "";
                   });

                   nameInputBox.addEventListener("blur", function(){
                       if(this.value === ""){
                           this.placeholder = originalPlaceholder;
                       }
                   });


                   const backgroundAnimation = document.getElementById("background-animation");
                   const bgSecond = document.getElementById("background-animation-2");
                   const controls = document.querySelector(".controls");
                   /* PRELOAD SECOND BACKGROUND */
                   const bg2 = new Image();
                   bg2.src = "https://www.dropbox.com/scl/fi/7nvpg21r0vtu06j8abrri/eryctrijunis-neo-vs-the-architect-640.webp?rlkey=sb2njpet4y9ncrt1tihjwgky6&st=1cphapxy&raw=1";
                   bg2.onload = function(){ bgSecond.src = bg2.src; };   /* same URL, already downloaded: no second fetch */
                   if (bg2.complete && bg2.naturalWidth) bgSecond.src = bg2.src;
                   let typingTimeout;
                   const gameContainer = document.getElementById("game-container");

                   /* restart the pixel glitch-in animation on an element */
                   function glitchIn(el) {
                       el.classList.remove("gin");
                       void el.offsetWidth;
                       el.classList.add("gin");
                       setTimeout(() => el.classList.remove("gin"), 450);
                   }

                   /* decrypt typewriter, now TIME-BASED: the speed no longer depends on how fast
                      the browser runs each tick, so desktop and phone type at the same pace.
                      Each new letter shows as a random symbol, flips for DECRYPT_FLIPS characters,
                      then resolves to the real letter. */
                   const SCRAMBLE = "!<>-_\\/[]{}=+*^?#%&01";
                   const DECRYPT_FLIPS = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 3;

                   const CPS         = 40;    /* characters per second (old code: 20 on paper, ~10 on desktop) */
                   const FAST_CPS    = 220;   /* click / tap the dialogue to fast-forward */
                   const START_DELAY = 120;   /* ms of calm before the first character (old: 300) */
                   const SCRAMBLE_MS = 45;    /* how often the scrambled symbols change (keeps the glitch look, not a blur) */

                   let typeRun = 0;
                   let cps = CPS, isTyping = false;
                   function speedUpTyping() { if (isTyping) cps = FAST_CPS; }

                   function typeText(index) {
                       clearTimeout(typingTimeout);
                       const run = ++typeRun;              /* a newer call (fast Next/Prev) makes older loops stop themselves */
                       const text = dialogues[index].text;
                       const done = document.createTextNode("");
                       const scr  = document.createElement("span");
                       scr.className = "scr";
                       textContent.textContent = "";
                       textContent.append(done, scr);
                       cursor.style.visibility = "visible";
                       nextBtn.classList.remove("ready");
                       cps = CPS;
                       isTyping = true;

                       let pos = 0, wait = START_DELAY / 1000, last = performance.now();
                       let lastScr = 0, lastResolved = -1;

                       function frame(now) {
                           if (run !== typeRun) return;
                           const dt = Math.min((now - last) / 1000, 0.25);   /* cap: a background tab can't make it jump */
                           last = now;

                           if (wait > 0) { wait -= dt; requestAnimationFrame(frame); return; }

                           pos += dt * cps;                                  /* time-based: late frames can't slow it down */
                           const raw      = Math.floor(pos);                 /* not capped, so the last letters can finish resolving */
                           const revealed = Math.min(text.length, raw);
                           const resolved = Math.min(text.length, Math.max(0, raw - DECRYPT_FLIPS));

                           const changed = resolved !== lastResolved;
                           if (changed) { done.nodeValue = text.slice(0, resolved); lastResolved = resolved; }
                           if (resolved < text.length) {
                               if (changed || now - lastScr >= SCRAMBLE_MS) {
                                   lastScr = now;
                                   scr.textContent = text.slice(resolved, revealed).replace(/\S/g,
                                       () => SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0]);
                               }
                               requestAnimationFrame(frame);
                           } else {
                               scr.textContent = "";
                               isTyping = false;
                               cursor.style.visibility = "hidden";
                               nextBtn.classList.add("ready");
                           }
                       }
                       requestAnimationFrame(frame);
                   }

                   /* progress gauge: one block per line of dialogue */
                   const progress  = document.getElementById("progress");
                   const gaugeNum  = document.getElementById("gauge-num");
                   const gaugeSlot = document.getElementById("gauge-slot");
                   dialogues.forEach(() => {
                       const s = document.createElement("span");
                       s.className = "seg";
                       gaugeSlot.appendChild(s);
                   });
                   progress.setAttribute("aria-valuemax", dialogues.length);
                   const pad2 = n => String(n).padStart(2, "0");
                   function updateProgress() {
                       [...gaugeSlot.children].forEach((s, i) => {
                           s.classList.toggle("on",  i <= currentIndex);
                           s.classList.toggle("cur", i === currentIndex);
                       });
                       gaugeNum.textContent = pad2(currentIndex + 1) + "/" + pad2(dialogues.length);
                       progress.setAttribute("aria-valuenow", currentIndex + 1);
                       glitchIn(progress);
                   }

                   const characterName = document.getElementById("character-name");

                   function updateDialogue() {
                       avatar.style.opacity = 0;
                       textBox.style.opacity = 0;
                       prevBtn.style.visibility = currentIndex === 0 ? "hidden" : "visible";   /* keeps its slot, row never shifts */
                       updateProgress();
                       /* choice buttons: set immediately, not after the avatar loads */
                       const isLast = currentIndex === dialogues.length - 1;
                       nextBtn.classList.toggle("is-red", isLast);
                       prevBtn.classList.toggle("is-blue", isLast);

                       if (isLast) { kChoiceT0 = performance.now(); kRedHover = 0; kHoverT = 0;
                           nextBtn.innerHTML = 'Take<span class="red-pill"><\/span>';
                           prevBtn.innerHTML = '<span class="blue-pill"><\/span>Take';
                       } else {
                           nextBtn.innerHTML = 'Next<i class="arw r"><\/i>';
                           prevBtn.innerHTML = '<i class="arw l"><\/i>Prev';
                       }
                       clearTimeout(typingTimeout);

                       avatar.onload = function () {
                           avatar.style.opacity = 1;
                           textBox.style.opacity = 1;
                           glitchIn(avatar);
                           glitchIn(textBox);
                           typeText(currentIndex);


                       };





                       const currentDialogue = dialogues[currentIndex];
                       avatar.src = avatarCache[currentDialogue.avatar].src;
                       characterContainer.className = "character " + currentDialogue.align;

                       characterName.textContent = currentDialogue.name;

                       /* per-speaker accent: slate = The Architect, teal = Neo / the player */
                       gameContainer.style.setProperty("--accent",
                           currentDialogue.name === "The_Architect" ? "var(--snes-slate)" : "var(--snes-teal)");

                      // Ensure Neo color is applied, even if the name was changed
						if (currentDialogue.name === "Neo" || currentDialogue.name === nameInputBox.value) {
							characterName.className = "neo"; // Output lowercase to match CSS
						} else if (currentDialogue.name === "The_Architect") {
							characterName.className = "The_Architect"; // Exact match for CSS
						} else {
							characterName.className = currentDialogue.name;
						}
                   }



                   function nextText() {

                       if (currentIndex < dialogues.length - 1) {
                           currentIndex++;
                           updateDialogue();
                           return;
                       }

                       // If already at the last dialogue
                       enterMatrix(event);
                   }



                   function prevText(){

                       if(currentIndex === dialogues.length - 1){

                           /* Blue pill: the fake kick */

                           blueEnding();

                           return;
                       }

                       if(currentIndex > 0){
                           currentIndex--;
                           updateDialogue();
                       }

                   }

                   function resetGame(){

                       /* restore normal colors */

                       document.body.style.filter = "";
                       document.body.style.transform = "";
                       document.body.style.boxShadow = "";
                       document.body.style.transition = "";
                       document.body.style.backgroundColor = "";

                       currentIndex = 0;
                       gameContainer.style.setProperty("--accent", "var(--snes-teal)");
                       gameContainer.classList.remove("in-dialog");

                       backgroundAnimation.style.visibility = "visible";
                       bgSecond.style.visibility = "hidden";

                       pressStart.style.display = "block";
                       nameInput.style.display = "none";

                       characterContainer.style.display = "none";
                       controls.style.display = "none";

                       nameInputBox.value = "";
                       nameInputBox.placeholder = "Enter Your Name";
                   }

                   function matrixGlitchReset(){

                       const glitch = document.createElement("div");
                       glitch.className = "matrix-glitch";
                       document.body.appendChild(glitch);

                       // original blue pill shift
                       document.body.style.transition = "0.3s";

                       document.body.style.filter = "brightness(1.15)";

                       document.body.style.backgroundColor = "#04122d";

                       // random jitter
                       let jitter = setInterval(()=>{
                           const colors = "#00bba9";

                           document.body.style.transform =
                               `translate(${(Math.random()-0.5)*20}px, ${(Math.random()-0.5)*10}px)`;

                           const randomColor = colors[Math.floor(Math.random()*colors.length)];

                           document.body.style.boxShadow =
                               `0 0 40px #00bba9 inset, 0 0 35px ${randomColor}, 0 0 60px ${randomColor}`;

                           document.body.style.filter =
                               `brightness(1.15) drop-shadow(4px 0 #00bba9) drop-shadow(-4px 0 #00bba9)`;
                       },45);

                       setTimeout(()=>{
                           clearInterval(jitter);
                           document.body.style.transform = "";
                           glitch.remove();
                           resetGame();
                       },800);
                   }
                   /* ─────────────────────────────────────────────
   BLUE PILL ending — plain "connection lost" terminal (the tab is NOT really closed)
   glitch → CRT power-off → a terminal in the same frame as the dialog box:
   ping / linkstat (packet-loss bar) → clear → CONNECTION TERMINATED → "reconnect to reality? [y/n]"
   y → reconnect → start screen.   n → reconnect attempt fails → asks again (dialogue NOT restarted)
   ───────────────────────────────────────────── */
const KICK = { speed: 1, h: 0, top: 0, ih0: 0 };                // speed: 1 = normal, 0.5 = twice as fast.  h = dialog box height, measured on entry
const K_TOUCH = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);   // phones: don't pop the keyboard up, offer tap buttons
let kickBusy = false, kickRun = 0, kickEl = null, kickTerm = null, kickInput = null, kickAttempt = 0, kickBlock = null, kickMinH = 0;

const kSleep = ms => new Promise(r => setTimeout(r, ms * KICK.speed));
const kAlive = run => run === kickRun && !!kickEl;
const K_NARROW = () => window.innerWidth <= 480;           // phone width: ~48 characters per line, so use compact wording
const kT = (full, short) => (K_NARROW() ? short : full);    // pick desktop / phone text
const kName = () => ((typeof dialogues !== "undefined" && dialogues[0] && dialogues[0].name) || "neo").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 10) || "neo";
const kPS = () => kT(kName() + "@matrix:~$", kName() + ":~$");

// keep the screen tidy: when it is full, the OLDEST whole lines scroll off the top (never a half-cut line)
function kFit() {
    if (!kickTerm) return;
    while (kickTerm.children.length > 1 && kickTerm.scrollHeight > kickTerm.clientHeight + 0.5) kickTerm.removeChild(kickTerm.firstChild);
    kickTerm.scrollTop = 0;
}
function kLine(cls) {
    const p = document.createElement("div");
    p.className = "kt-line" + (cls ? " " + cls : "") + (kTmp ? " kt-tmp" : "");
    kickTerm.appendChild(p);
    kFit();
    return p;
}
// detected values (city, time, ...) are wrapped in KV(...) and printed in the accent colour
const KV = v => "\u0001" + v + "\u0002";
function kSet(el, text) {
    const parts = String(text).split(/[\u0001\u0002]/);
    if (parts.length === 1) { el.textContent = text; return; }
    el.textContent = "";
    parts.forEach((t, i) => {
        if (!t) return;
        if (i % 2) { const sp = document.createElement("span"); sp.className = "kt-var"; sp.textContent = t; el.appendChild(sp); }
        else el.appendChild(document.createTextNode(t));
    });
}
const kOut = async (run, text, cls, wait = 0) => {          // print a finished line (like program output)
    if (!kAlive(run)) return false;
    kSet(kLine(cls), text);
    kFit();
    if (wait) await kSleep(wait);
    return true;
};

// a command "typed" at the shell prompt, then Enter
async function kCmd(run, cmd) {
    if (!kAlive(run)) return false;
    const row = kLine("kt-row");
    row.innerHTML = '<span class="kt-ps"></span><span class="kt-typed"></span><i class="kt-cur"></i>';
    row.querySelector(".kt-ps").textContent = kPS();
    const typed = row.querySelector(".kt-typed"), cur = row.querySelector(".kt-cur");
    await kSleep(450);
    for (let i = 1; i <= cmd.length; i++) {
        if (!kAlive(run)) return false;
        typed.textContent = cmd.slice(0, i);
        kFit();
        await kSleep(45 + Math.random() * 70);
    }
    await kSleep(280);
    cur.remove();
    await kSleep(120);
    return kAlive(run);
}

// "Connecting ... " the dots arrive one by one, like a hanging connection
async function kDots(run, text, n, gap) {
    if (!kAlive(run)) return false;
    const p = kLine("kt-dim");
    for (let i = 0; i <= n; i++) {
        if (!kAlive(run)) return false;
        p.textContent = text + " " + ".".repeat(i);
        kFit();
        await kSleep(gap);
    }
    return p;
}

// progress bar redrawn on ONE line, like a program rewriting its line with \r
function kBarText(label, pct) {
    const W = 20, f = Math.round(W * pct / 100);
    return label.padEnd(12) + "[" + "#".repeat(f) + ".".repeat(W - f) + "] " + String(Math.round(pct)).padStart(3) + "%";
}
async function kBar(run, label, from, to, ms, cls) {
    if (!kAlive(run)) return false;
    const p = kLine("kt-bar " + (cls || ""));
    const steps = Math.max(8, Math.round(ms / 70));
    for (let i = 0; i <= steps; i++) {
        if (!kAlive(run)) return false;
        let v = from + (to - from) * (i / steps);
        if (i > 0 && i < steps) v += (Math.random() - 0.5) * 9;          // the signal jitters
        v = Math.max(0, Math.min(100, v));
        p.textContent = kBarText(label, v);
        kFit();
        await kSleep(ms / steps);
    }
    p.textContent = kBarText(label, to);
    return true;
}

// ── real data: ONE lookup (ipapi.co: IP, city, country). Kept in memory only, nothing is stored. ──
let kTmp = false, kNet = null, kLogin = new Date(), kChoiceT0 = 0, kRedHover = 0, kHoverT = 0, kHes = 0;
const K_FOURTH_WALL = false;                                // true = the "Most pages wait weeks" ending instead of "There you are."
function kPrefetch() {
    // three public lookups race in parallel; the first one that answers wins (so one blocked / rate-limited service no longer leaves the Architect blind)
    const t0 = performance.now();
    const ask = (url, map) => {
        const ac = new AbortController(), to = setTimeout(() => ac.abort(), 5000);
        return fetch(url, { signal: ac.signal })
            .then(r => { clearTimeout(to); if (!r.ok) throw 0; return r.json(); })
            .then(j => { const d = map(j); if (!d || !d.ip) throw 0; d._ms = Math.round(performance.now() - t0); return d; });
    };
    const lookups = [
        ask("https://ipapi.co/json/", j => (j && !j.error) ? j : null),
        ask("https://ipwho.is/", j => (j && j.success !== false) ? { ip: j.ip, city: j.city, region: j.region, country_name: j.country, postal: j.postal, latitude: j.latitude, longitude: j.longitude, timezone: j.timezone && j.timezone.id, currency: j.currency && j.currency.code, org: j.connection && (j.connection.isp || j.connection.org) } : null),
        ask("https://get.geojs.io/v1/ip/geo.json", j => j ? { ip: j.ip, city: j.city, region: j.region, country_name: j.country, latitude: j.latitude, longitude: j.longitude, timezone: j.timezone, org: j.organization_name } : null)
    ];
    kNet = (Promise.any ? Promise.any(lookups) : lookups[0]).catch(() => null);      // all blocked: the "IF DATA IS BLOCKED" screen
}
function kProbe() {
    const t0 = performance.now(), ac = new AbortController(), to = setTimeout(() => ac.abort(), 4000);
    return fetch("https://1.1.1.1/", { mode: "no-cors", cache: "no-store", signal: ac.signal })
        .then(() => { clearTimeout(to); return ((performance.now() - t0) / 1000).toFixed(3); })
        .catch(() => { clearTimeout(to); return null; });
}
const kDisp = () => KV((typeof dialogues !== "undefined" && dialogues[0] && dialogues[0].name) || "Neo");   // the player's name, in the accent colour
const kLoad = ms => Promise.race([kNet, new Promise(r => setTimeout(() => r(null), ms))]);
async function kFact(run, key, val, sym, wait, cls) {      // one dossier row:  ▸ key   value
    if (!kAlive(run)) return false;
    const p = kLine("kt-fact " + (cls || "")), mk = (c, t) => { const e = document.createElement("span"); e.className = c; e.textContent = t; return e; };
    p.append(mk("kt-sym", sym + " "), mk("kt-key", key.padEnd(12)), mk("kt-val", val));
    kFit();
    if (wait) await kSleep(wait);
    return true;
}
function kDateLine() {                                       // same layout as the Linux `date` command
    const n = new Date(), L = o => n.toLocaleDateString("en-US", o), p = x => String(x).padStart(2, "0");
    const tz = n.toLocaleTimeString("en-US", { timeZoneName: "short" }).split(" ").pop().replace(/^GMT([+-])(\d+)$/, (m, a, b) => a + b.padStart(2, "0"));
    return L({ weekday: "short" }) + " " + L({ month: "short" }) + " " + String(n.getDate()).padStart(2, " ") + " " + p(n.getHours()) + ":" + p(n.getMinutes()) + ":" + p(n.getSeconds()) + " " + tz + " " + n.getFullYear();
}
function kBrowser() {
    const u = navigator.userAgent;
    const b = /Edg\//.test(u) ? "Edge" : /OPR\//.test(u) ? "Opera" : /Firefox\//.test(u) ? "Firefox" : /Chrome\//.test(u) ? "Chrome" : /Safari\//.test(u) ? "Safari" : "Browser";
    const o = /Windows/.test(u) ? "Windows" : /Android/.test(u) ? "Android" : /iPhone|iPad/.test(u) ? "iOS" : /Mac/.test(u) ? "macOS" : /Linux/.test(u) ? "Linux" : "Unknown OS";
    return b + " / " + o;
}
// spinner "wheel": spins until the promise settles (or maxMs), then the line closes with "... done"
async function kWait(run, label, promise, maxMs) {
    if (!kAlive(run)) return false;
    const p = kLine("kt-dim"), fr = "|/-\\", t0 = performance.now();
    let done = false, i = 0;
    promise.then(() => { done = true; }, () => { done = true; });
    while (kAlive(run) && !done && performance.now() - t0 < maxMs) { p.textContent = fr[i++ % 4] + " " + label; kFit(); await kSleep(110); }
    if (!kAlive(run)) return false;
    p.textContent = "  " + label + " ... done"; kFit();
    await kSleep(250);
    return true;
}
// run an animation, then erase it: bars / wheels / dots play and disappear, only the real lines stay
async function kTrans(run, fn) {
    kTmp = true;
    try { await fn(); } finally { kTmp = false; }
    // the animation line (waiting ..., tracing route ..., etc.) now stays on screen until the Broadcast header pops and clears everything above it
}
async function kSay(run, lines, wait) { for (const l of lines) if (!(await kOut(run, l, "kt-say", wait || 700))) return false; return true; }
async function kHdr(run) {                                   // the Broadcast header: wipes everything above it, so it sits on the very top of the screen
    if (!kAlive(run)) return false;
    const h = kLine("kt-hdr");
    h.textContent = kT("Broadcast message from architect@matrix (pts/0) (" + kDateLine() + "):", "Broadcast message from architect@matrix:");
    kFit();
    await kSleep(700);                                       // it pops out in the flow, right under the previous lines...
    if (!kAlive(run)) return false;
    while (kickTerm.firstChild && kickTerm.firstChild !== h) kickTerm.removeChild(kickTerm.firstChild);   // ...then everything above it is cleared, so it ends up on top
    kFit();
    await kSleep(300);
    if (!kAlive(run)) return false;
    kickBlock = h;
    return true;
}
async function kWall(run, lines) {                           // real `wall` header, then the Architect
    if (!(await kHdr(run))) return;
    await kSay(run, lines);
}

// ── ACT I: the cut, the dossier, the question ──
async function kLost(run) {
    const me = kName(), who = kDisp();
    await kCmd(run, "sudo ip link set eth0 down");
    await kCmd(run, "ping -c 1 1.1.1.1");
    await kOut(run, "ping: connect: Network is unreachable", "kt-err", 800);
    await kCmd(run, "architect --subject " + me);
    await kWait(run, "resolving subject", kNet, 4500);          // the wheel spins for as long as the real lookup takes
    await kBar(run, "fingerprint", 0, 100, 1100, "");
    const d = await kLoad(1500);
    if (!kAlive(run)) return;
    await kSleep(400);
    kickTerm.textContent = "";                               // [clear]
    await kSleep(300);
    const hes = "hesitated " + kHes.toFixed(1) + "s";
    if (d) {
        await kFact(run, "discovered", d.ip, "[+]", 600, "");
        await kFact(run, "located", (d.city || "unknown") + ", " + (d.region ? d.region + ", " : "") + (d.country_name || d.country || "unknown"), "[+]", 600, "");
        if (d.org) await kFact(run, "network", String(d.org).replace(/^AS\d+\s+/, "").slice(0, 30), "[+]", 600, "");
        await kFact(run, "rendered", kBrowser(), "[+]", 600, "");
        await kFact(run, "observed", hes, "[+]", 600, "");
        await kFact(run, "indexed", "pending", "[~]", 1100, "kt-pending");
        if (!(await kHdr(run))) return;
        await kOut(run, "Hello, " + who + ".", "kt-say", 700);
        await kSay(run, [d.city ? "You closed the door in " + KV(d.city) + (d.region ? ", " + KV(d.region) : "") + "." : "You closed the door.", "Ignorance is bliss. Is it not?"]);
    } else {
        await kOut(run, "architect: lookup failed (blocked or offline)", "kt-err", 700);
        await kFact(run, "discovered", me, "[+]", 500, "");
        await kFact(run, "rendered", kBrowser(), "[+]", 500, "");
        await kFact(run, "observed", hes, "[+]", 500, "");
        await kFact(run, "crawled", "refused", "[x]", 500, "");
        await kFact(run, "indexed", "pending", "[~]", 1100, "kt-pending");
        if (!(await kHdr(run))) return;
        await kOut(run, "Hello, " + who + ".", "kt-say", 700);
        await kSay(run, ["You hid your location. Not your doubt.", "ΓΝΩΘΙ ΣΑΥΤΟΝ."]);
    }
}

// ── ACT II: every "no" peels one layer ──
async function kRetry(run) {
    const n = Math.min(kickAttempt, 5), who = kDisp();
    const awake = Math.round(performance.now() / 1000);
    const d = kNet ? await kNet : null;                      // the one lookup made earlier; only what it REALLY found is used
    const ip = d && d.ip;
    const org = d && d.org ? String(d.org).replace(/^AS\d+\s+/, "").slice(0, 28) : "";       // the ISP / network owner
    const lat = d && parseFloat(d.latitude), lon = d && parseFloat(d.longitude);
    const hasGeo = Number.isFinite(lat) && Number.isFinite(lon);      // (a blocked lookup leaves lat/lon null: isFinite(null) is true, Number.isFinite(null) is not)
    const dnt = navigator.doNotTrack === "1" || window.doNotTrack === "1";
    if (n === 0) {
        await kTrans(run, () => kDots(run, "tracing route", 5, 320));
        await kWall(run, [
            "You are not The One, " + who + ".",
            ip ? "Just " + KV(ip) + (org ? ", a node on " + KV(org) : "") + "." : "Just a random node.",
            "A glitch in the matrix."
        ]);
    } else if (n === 1) {
        // coordinates, postal code and the live weather over that exact spot
        let wx = null;
        const wxP = hasGeo ? (() => {
            const ac = new AbortController(), to = setTimeout(() => ac.abort(), 3500);
            return fetch("https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon + "&current=temperature_2m,weather_code", { signal: ac.signal })
                .then(r => r.json()).then(j => { clearTimeout(to); wx = j && j.current; }).catch(() => {});
        })() : Promise.resolve();
        await kTrans(run, () => kWait(run, "triangulating", wxP, 3800));
        await wxP;
        const c = wx && wx.weather_code, sky = c == null ? "" : c === 0 ? "clear" : c <= 3 ? "cloudy" : c <= 48 ? "foggy" : c <= 67 ? "raining" : c <= 77 ? "snowing" : c <= 82 ? "raining hard" : "storming";
        await kWall(run, [
            hasGeo ? "You sit at " + KV(lat.toFixed(2) + ", " + lon.toFixed(2)) + "." : "I do not need your coordinates.",
            d && d.postal ? "Postal code " + KV(d.postal) + "." : "Every house has a number.",
            wx && wx.temperature_2m != null ? "It is " + KV(Math.round(wx.temperature_2m) + "°C") + (sky ? " and " + sky : "") + " outside." : "I can see your sky.",
            "Nowhere is outside the matrix."
        ]);
    } else if (n === 2) {
        // does the clock agree with the address? (VPN check, compared by UTC offset so aliases never false-alarm)
        let mine = "", theirs = "", off = tz => { try { return new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "longOffset" }).formatToParts(new Date()).find(x => x.type === "timeZoneName").value; } catch (e) { return ""; } };
        try { mine = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
        theirs = (d && d.timezone) || "";
        const masked = mine && theirs && off(mine) && off(theirs) && off(mine) !== off(theirs);
        await kTrans(run, () => kDots(run, "comparing clock and address", 3, 400));
        await kWall(run, masked ? [
            "Your clock says " + KV(mine) + ".",
            "Your address says " + KV(theirs) + ".",
            "A mask, " + who + ".",
            "Masks are for those who fear being seen."
        ] : [
            "Your clock and address agree.",
            "No mask. No VPN.",
            d && d.currency ? "You spend in " + KV(d.currency) + "." : "Honest, or only careless?",
            "Nothing to hide behind."
        ]);
    } else if (n === 3) {
        let batLvl = "", isPlugged = false, cams = 0, mics = 0;
        try { if (navigator.getBattery) { const b = await navigator.getBattery(); batLvl = Math.round(b.level * 100) + "%"; isPlugged = b.charging; } } catch (e) {}
        try { if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) { const dv = await navigator.mediaDevices.enumerateDevices(); cams = dv.filter(x => x.kind === "videoinput").length; mics = dv.filter(x => x.kind === "audioinput").length; } } catch (e) {}
        await kTrans(run, () => kWait(run, "calculating capacity", new Promise(r => setTimeout(r, 1300)), 2000));
        const lines = [
            batLvl ? "You are at " + KV(batLvl) + " power." : "You run on borrowed power.",
            isPlugged ? "A human battery, plugged in." : "A human battery, draining."
        ];
        const dv = [cams ? KV(cams + (cams > 1 ? " cameras" : " camera")) : "", mics ? KV(mics + (mics > 1 ? " microphones" : " microphone")) : ""].filter(Boolean);
        if (dv.length) lines.push(dv.join(", ") + ".", "I see you. Do you hear that?");
        await kWall(run, lines);
    } else if (n === 4) {
        await kTrans(run, () => kDots(run, "monitoring telemetry", 3, 400));
        await kWall(run, [
            dnt ? "'Do Not Track'? How cute." : "I know what you have been doing.",
            "There is no privacy.",
            "I've watched you for " + KV(awake + "s") + ".",
            "Dodge this."
        ]);
    } else {
        await kTrans(run, () => kDots(run, "waiting", 3, 400));
        await kWall(run, [
            "Refusal " + KV(kickAttempt + 1) + ".",
            "You doubt the door. Not the wall.",
            "Say yes, " + who + "."
        ]);
    }
}

// ── "Reconnect to reality? [yes/no] " : type y / n and press Enter, OR tap one of the two buttons ──
function kAsk(run) {
    return new Promise(resolve => {
        if (!kAlive(run)) return resolve(null);
        const row = kLine("kt-row kt-ask");
        row.innerHTML = '<span class="kt-ps2"></span><span class="kt-typed"></span><i class="kt-cur"></i>';
        row.querySelector(".kt-ps2").textContent = "Reconnect to reality? [yes/no] ";
        const typed = row.querySelector(".kt-typed"), cur = row.querySelector(".kt-cur");

        const input = document.createElement("input");
        input.type = "text";
        input.maxLength = 8;
        input.autocomplete = "off";
        input.autocapitalize = "off";
        input.spellcheck = false;
        input.setAttribute("aria-label", "type yes or no, then Enter");
        row.appendChild(input);
        kickInput = input;

        const choice = kLine("kt-choice");
        choice.innerHTML = '<button type="button" data-v="yes" aria-label="yes, reconnect">yes</button>' +
                           '<button type="button" data-v="no" aria-label="no, stay here">no</button>';

        let done = false;
        const close = () => { done = true; input.disabled = true; cur.remove(); choice.remove(); kickInput = null; };
        const answer = v => {
            if (done || !kAlive(run)) return;
            typed.textContent = v;
            close();
            resolve(v[0] === "y");
        };

        choice.addEventListener("click", e => {
            const btn = e.target.closest("button");
            if (btn) answer(btn.dataset.v);
        });
        input.addEventListener("input", () => { typed.textContent = input.value; kFit(); });
        input.addEventListener("keydown", e => {
            e.stopPropagation();
            if (e.key !== "Enter") return;
            e.preventDefault();
            const v = input.value.trim().toLowerCase();
            if (v === "y" || v === "yes" || v === "n" || v === "no") {
                answer(v);
            } else if (!done) {                                   // like a shell: complain, then ask again on a new line
                close();
                kLine("kt-err").textContent = "Please type 'yes' or 'no'.";
                resolve(kAsk(run));
            }
        });
        if (!K_TOUCH) input.focus({ preventScroll: true });       // desktop: ready to type;  phone: use the buttons (tap the line to type)
    });
}

// ── "yes": the player brings the link back up ──
async function kSuccess(run) {
    const d = kNet ? await kNet : null, who = kDisp(), secs = Math.round(performance.now() / 1000);
    await kSleep(400);
    if (!kAlive(run)) return;
    kickTerm.textContent = "";                               // [clear]: a fresh screen, so the whole reconnect sequence fits without losing a line
    await kSleep(300);
    await kCmd(run, "sudo ip link set eth0 up");
    await kDots(run, "Connecting to matrix", 4, 380);
    await kBar(run, "handshake", 0, 100, 1500, "kt-bright");
    await kCmd(run, "curl -so /dev/null -w '%{time_total}s\\n' https://1.1.1.1");
    const tt = await kProbe();                               // measured now: one real request to 1.1.1.1
    await kOut(run, tt ? tt + "s" : "curl: (28) Connection timed out", tt ? "kt-bright" : "kt-err", 900);
    await kFact(run, "indexed", "yes", "[*]", 1100, "kt-yes");
    if (K_FOURTH_WALL && secs < 120) await kFact(run, "discovered", secs + "s", "[+]", 800, "");
    // the white rabbit: clear the terminal, then one line at a time, typed out and erased
    await kSleep(1200);
    if (!kAlive(run)) return;
    kickTerm.textContent = "";                               // [clear]
    await kSleep(1000);
    const nm = who.replace(/[\u0001\u0002]/g, "");
    const typed = async (text, hold, erase) => {
        if (!kAlive(run)) return false;
        const el = kLine("kt-type"), tx = document.createElement("span"), cu = document.createElement("i");
        cu.className = "kt-cur"; el.appendChild(tx); el.appendChild(cu);      // the same block cursor as the prompt, blinking at the end of the line
        for (let i = 0; i < text.length; i++) {
            if (!kAlive(run)) return false;
            tx.textContent = text.slice(0, i + 1);
            await kSleep(50 + Math.random() * 100);
        }
        await kSleep(hold);
        if (erase && el.parentNode) { el.parentNode.removeChild(el); await kSleep(500); }
        return kAlive(run);
    };
    if (!(await typed("Wake up, " + nm + "...", 2500, true))) return;
    if (!(await typed("The Matrix has you...", 2500, true))) return;
    if (!(await typed("Knock, knock, " + nm + ".", 1500, true))) return;
    await typed("Follow the white rabbit.", 1300, false);
}

async function kRun(run) {
    kLogin = new Date();
    kPrefetch();
    await kSleep(700);
    await kLost(run);
    while (kAlive(run)) {
        if (kickAttempt === 0) kReserve();
        const yes = await kAsk(run);
        if (yes === null) return;
        if (yes) { await kSuccess(run); if (kAlive(run)) reconnect(); return; }
        await kRetry(run);
        kickAttempt++;
    }
}

function blueEnding() {
    if (kickBusy) return;
    kickBusy = true;
    kickAttempt = 0; kHes = kChoiceT0 ? (performance.now() - kChoiceT0) / 1000 : 0; if (kHoverT) { kRedHover += performance.now() - kHoverT; kHoverT = 0; }
    clearTimeout(typingTimeout);
    typeRun++;                                   // stop any dialogue typing still running

    { const r = gameContainer.getBoundingClientRect(); KICK.h = Math.round(r.height); KICK.top = Math.round(r.top); KICK.ih0 = window.innerHeight; }   // the terminal keeps the dialog box's height AND position
    const body = document.body;

    const glitch = document.createElement("div");
    glitch.className = "matrix-glitch";
    body.appendChild(glitch);
    body.style.transition = "0.15s";
    const jitter = setInterval(() => {
        body.style.transform = `translate(${(Math.random() - 0.5) * 18}px, ${(Math.random() - 0.5) * 6}px)`;
        body.style.filter = "brightness(1.2) drop-shadow(3px 0 #4386c3) drop-shadow(-3px 0 #00fcf4)";
    }, 45);

    setTimeout(() => {
        clearInterval(jitter);
        glitch.remove();
        crtPowerOff(
            () => {                              // screen is "off": the dialog frame comes back as a terminal
                body.style.transform = body.style.filter = body.style.boxShadow = "";
                body.style.transition = body.style.visibility = body.style.transformOrigin = "";
                showKickScreen();
            },
            () => {}
        );
    }, 450);
}

// terminal height = padding + a whole number of lines (so the last line is never cut), clamped to what fits on screen.
//   desktop: same height as the dialog box.   phone: noticeably taller than the dialog box (a phone line is narrower, so it needs more rows).
//   kickMinH: set right before the y/n prompt so "CONNECTION TERMINATED ... y/n buttons" always fits on screen at once.
function kMetrics() {
    const cs = getComputedStyle(kickTerm);
    return {
        lh: parseFloat(cs.getPropertyValue("--lh")) || 19,
        padV: (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0)
    };
}
// ── clip detection: if ANY ancestor / the host page cuts the bottom of the frame (overflow:hidden wrapper, short iframe, widget with fixed height ...),
//    IntersectionObserver reports it.  We then shrink the frame so that it ends INSIDE the visible area (bottom corners visible again). ──
let kCapH = 0, kIO = null;
function kWatchClip() {
    if (!("IntersectionObserver" in window) || kIO) return;
    kIO = new IntersectionObserver(entries => {
        const e = entries[entries.length - 1];
        if (!kickTerm || !e) return;
        const br = e.boundingClientRect, ir = e.intersectionRect;
        if (!ir.height) return;
        const insideWindow = br.top >= -1 && br.bottom <= window.innerHeight + 1;        // not just scrolled partly off-screen
        if (insideWindow && ir.bottom < br.bottom - 1.5) {
            document.body.classList.add("kick-top");               // the visible part is the TOP part of the embed: start the frame there
            kCapH = Math.max(120, Math.floor(ir.bottom - Math.max(br.top, 0) - 2));
            kSnapHeight();
        }
    }, { threshold: [0, 0.25, 0.5, 0.7, 0.8, 0.9, 0.95, 0.98, 1] });
    kIO.observe(gameContainer);
}
function kUnwatchClip() { if (kIO) { kIO.disconnect(); kIO = null; } kCapH = 0; }

let kEmbedOrig = null;
let kAsked = 0;
function kGrowEmbed(h) {
    if (window.innerHeight - 16 >= h || window.parent === window) return;     // already enough room / not embedded
    const need = Math.ceil(h + 40);
    try {                                                        // same-origin iframe: resize it directly
        const fe = window.frameElement;
        if (fe) {
            if (kEmbedOrig === null) kEmbedOrig = fe.style.height || "";
            fe.style.height = need + "px";
            return;
        }
    } catch (e) {}
    if (kAsked !== need) {                                       // cross-origin iframe: ask the parent page (needs the small listener script on that page)
        kAsked = need;
        try { window.parent.postMessage({ type: "rpg-terminal-resize", height: need }, "*"); } catch (e) {}
    }
}
function kRestoreEmbed() {
    try { if (window.frameElement && kEmbedOrig !== null) window.frameElement.style.height = kEmbedOrig; } catch (e) {}
    kEmbedOrig = null;
    if (kAsked) { kAsked = 0; try { window.parent.postMessage({ type: "rpg-terminal-resize", height: 0 }, "*"); } catch (e) {} }
}
function kSnapHeight() {
    if (!kickTerm) return;
    const phone = window.innerWidth <= 480;
    const tierMetrics = cls => {                                   // metrics of one layout tier
        kickTerm.style.paddingBottom = "";
        kickTerm.classList.remove("kt-tight", "kt-ultra");
        if (cls) kickTerm.classList.add(cls);
        const m = kMetrics();
        return { cls, lh: m.lh, padV: m.padV };
    };
    // ── how much height may the frame use? ──
    // The dialog frame is KNOWN to be fully visible on the host page, so the terminal starts at the same spot and may only be a little taller
    // (unless the host page really made the embed bigger - then innerHeight grows and the extra room is used).
    const bigWant = phone ? Math.max(Math.round(KICK.h * 1.4), 320) : KICK.h;
    if (phone) kGrowEmbed(bigWant + KICK.top);                   // same-origin: resize the iframe;  cross-origin: ask the parent page (optional listener script)
    const grown = phone && window.innerHeight > (KICK.ih0 || 0) + 20;
    let avail = phone ? (grown ? Math.min(bigWant, window.innerHeight - KICK.top - 6) : KICK.h + 8) : KICK.h;
    avail = Math.min(avail, window.innerHeight - Math.max(0, phone ? KICK.top : 0) - 2);
    if (kCapH) avail = Math.min(avail, kCapH);                   // the host page clips the frame: stay inside what is really visible
    // ── pick the roomiest layout whose content fits: normal (8 lines) > tight (7 lines) > ultra (7 small lines) ──
    const tiers = [["", 9], ["kt-tight", 8], ["kt-ultra", 8]];   // +1 row: the Broadcast header is 2 lines wide on desktop
    let pick = null;
    for (const [cls, rowsMin] of tiers) {
        const m = tierMetrics(cls);
        m.rowsMin = rowsMin;
        m.need = rowsMin * m.lh + m.padV;
        pick = m;
        if (m.need <= avail) break;                              // last tier (ultra) is used even if it does not fit
    }
    tierMetrics(pick.cls);                                       // leave the chosen tier applied
    const h = Math.max(avail, pick.need);
    const rows = Math.max(pick.rowsMin, Math.floor((h - pick.padV) / pick.lh));    // whole lines only
    const total = Math.max(h, rows * pick.lh + pick.padV);       // frame height
    const extra = total - (rows * pick.lh + pick.padV);          // leftover (< 1 line) goes into the bottom padding, so no line is ever cut
    kickTerm.style.paddingBottom = ((parseFloat(getComputedStyle(kickTerm).paddingBottom) || 0) + extra) + "px";
    gameContainer.style.height = total + "px";
    kFit();
}
// before the prompt: make room for  [CONNECTION TERMINATED ... message]  +  prompt line  +  y/n buttons
function kReserve() {
    if (!kickTerm) return;
    const { lh, padV } = kMetrics();
    let top = (kickBlock && kickBlock.parentNode === kickTerm) ? kickBlock : kickTerm.firstElementChild;
    let used = 0;
    for (let el = top; el; el = el.nextElementSibling) used += el.getBoundingClientRect().height;
    kickMinH = Math.max(kickMinH, Math.ceil(padV + used + lh * 3));   // + 1 prompt line + 2-line button row (never shrinks: the frame must not change size mid-run)
    kSnapHeight();
}
let kLastW = window.innerWidth;
window.addEventListener("resize", () => {                    // only on a real width change (rotation) - NOT when the phone keyboard / address bar changes the height
    // width change (rotation) or the embed was resized by the parent page: re-fit.  Ignore height changes while the phone keyboard is open.
    if (window.innerWidth !== kLastW || !kickInput || document.activeElement !== kickInput) { kLastW = window.innerWidth; kSnapHeight(); }
});

try { document.fonts.load("12.5px 'JetBrains Mono'"); } catch (e) {}
function showKickScreen() {
    const term = document.createElement("div");
    term.id = "kick-term";
    term.setAttribute("role", "log");
    term.setAttribute("aria-live", "polite");
    gameContainer.appendChild(term);
    gameContainer.classList.add("kick-mode");                    // same frame (thin bevel border), dialogue hidden
    kickEl = kickTerm = term;
    kickBlock = null; kickMinH = 0;
    document.body.classList.add("kick-body");
    document.body.style.setProperty("--kick-top", Math.max(0, KICK.top) + "px");
    kWatchClip();
    { const m = kMetrics(); kickMinH = Math.ceil(m.padV + 8 * m.lh); }   // reserve the final size (message + prompt + buttons) from the very first line, so the frame never resizes / the page never jumps during the run
    kSnapHeight();
    const run = ++kickRun;

    // click on the terminal: bring the keyboard up (not when a button was tapped); don't let it reach the game's own click handler
    term.addEventListener("click", e => {
        e.stopPropagation();
        if (kickInput && !e.target.closest("button")) kickInput.focus({ preventScroll: true });
    });
    kRun(run);
}

function reconnect() {
    kickRun++;                                   // stops any animation still running
    if (kickEl) { kickEl.remove(); kickEl = null; }
    kickTerm = kickInput = kickBlock = null;
    kickMinH = 0;
    kRestoreEmbed();
    kUnwatchClip();
    document.body.classList.remove("kick-body", "kick-top");
    document.body.style.removeProperty("--kick-top");
    gameContainer.classList.remove("kick-mode");
    gameContainer.style.height = "";
    kickBusy = false;
    matrixGlitchReset();                         // same glitch as before → start screen
}

// typing anywhere on the page goes to the prompt (if the input lost focus)
document.addEventListener("keydown", function (e) {
    if (kickInput && document.activeElement !== kickInput && !e.ctrlKey && !e.metaKey && !e.altKey) kickInput.focus({ preventScroll: true });
});

function startGame() {
                       const userName = nameInputBox.value || "Neo";
                       dialogues.forEach(dialogue => {
                           if (dialogue.name === "Neo") {
                               dialogue.name = userName;
                           }
                       });
                       pressStart.style.display = "none";
                       nameInput.style.display = "none";
                       backgroundAnimation.style.visibility = "hidden";
                       bgSecond.style.visibility = "hidden";
                       characterContainer.style.display = "flex";
                       controls.style.display = "flex";
                       gameContainer.classList.add("in-dialog");
                       updateDialogue();
                   }

                   /* click / tap anywhere on the dialogue, or Space / Enter, to speed the text up */
                   characterContainer.addEventListener("click", speedUpTyping);
                   document.addEventListener("keydown", function (e) {
                       if ((e.key === " " || e.key === "Enter") && e.target === document.body &&
                           gameContainer.classList.contains("in-dialog") && isTyping) {
                           e.preventDefault();
                           speedUpTyping();
                       }
                   });

                   document.getElementById("game-container").addEventListener("click", function() {

                       if (pressStart.style.display !== "none") {

                           pressStart.style.display = "none";
                           nameInput.style.display = "block";

                           /* switch background instantly */
                           backgroundAnimation.style.visibility = "hidden";
                           bgSecond.style.visibility = "visible";

                       }

                   });

                   // ─────────────────────────────────────────────
//  MATRIX EFFECT  —  Shadow Eraser Architecture
// ─────────────────────────────────────────────

let matrixEntering = false;

function enterMatrix(e) {
    if (e && e.stopPropagation) e.stopPropagation();
    if (matrixEntering) return;                    // ignore double taps during the transition
    matrixEntering = true;

    const body = document.body;
    const html = document.documentElement;
    const GLITCH_MS = 950;
    const t0 = performance.now();

    // whatever is behind the page eases to the dark blue, so the screen "turns off" to blue, never white/black
    html.style.transition = "background-color 0.7s ease";
    html.style.backgroundColor = BG_COLOR;

    // scanline / RGB-split overlay (the same look as your pill glitch), repeated while it builds up
    const overlay = document.createElement("div");
    overlay.className = "matrix-glitch";
    overlay.style.animationIterationCount = "3, 3, 3";
    body.appendChild(overlay);

    body.style.transition = "0.15s";
    const bars = [];
    const jitter = setInterval(() => {
        const k   = Math.min(1, (performance.now() - t0) / GLITCH_MS);   // intensity ramps up
        const amp = 10 + 40 * k;
        body.style.transform = `translate(${(Math.random() - 0.5) * amp}px, ${(Math.random() - 0.5) * amp * 0.35}px)`;
        body.style.filter    = `brightness(${1.1 + 0.6 * k}) saturate(${1 + 1.5 * k}) ` +
                               `drop-shadow(${3 + 7 * k}px 0 #e73c5d) drop-shadow(${-3 - 7 * k}px 0 #00fcf4)`;
        body.style.boxShadow = `0 0 ${30 + 60 * k}px #00bba9 inset`;

        // horizontal tearing bars
        for (let i = 0, n = 1 + Math.round(2 * k); i < n; i++) {
            const bar = document.createElement("div");
            bar.style.cssText = `position:fixed;left:0;right:0;top:${Math.random() * 100}vh;` +
                `height:${3 + Math.random() * 30}px;background:rgba(0,252,244,${0.15 + Math.random() * 0.3});` +
                `mix-blend-mode:screen;pointer-events:none;z-index:10000;` +
                `transform:translateX(${(Math.random() - 0.5) * 80}px);`;
            body.appendChild(bar);
            bars.push(bar);
            setTimeout(() => bar.remove(), 110);
        }
    }, 45);

    // glitch ends → CRT power-off into the dark blue → the code starts falling on the empty screen
    setTimeout(() => {
        clearInterval(jitter);
        bars.forEach(b => b.remove());
        overlay.remove();

        crtPowerOff(
            () => {                                                        // screen is "off" (dark blue): swap to the EMPTY rain screen
                body.style.transform = body.style.filter = body.style.boxShadow = "";
                body.style.transition = body.style.visibility = body.style.transformOrigin = "";
                document.getElementById("game-container").style.display = "none";
                startMatrixEffect(true);                                   // fresh = empty screen, code starts falling from the top
            },
            () => {
                html.style.backgroundColor = html.style.transition = "";
                matrixEntering = false;
            }
        );
    }, GLITCH_MS);
}

// ── CRT power-off: the picture squashes into a bright line → the line shrinks to a dot → the dot fades into dark blue ──
function crtPowerOff(onDark, onDone) {
    const body = document.body, html = document.documentElement;
    const T1 = 230, T2 = 270, T3 = 380;                 // ms: squash · shrink to dot · fade

    // the electron beam: lives on <html> so the squashing <body> doesn't scale it
    const beam = document.createElement("div");
    beam.style.cssText =
        "position:fixed;left:50%;top:50%;width:100vw;height:3px;transform:translate(-50%,-50%);" +
        "pointer-events:none;z-index:10001;border-radius:3px;opacity:0;background:#ecfeff;" +
        "box-shadow:0 0 10px 2px #00fcf4, 0 0 34px 8px #00bba9;";
    html.appendChild(beam);

    // 1) squash the whole screen vertically into a line while it blows out bright
    body.style.transformOrigin = "50% 50%";
    body.style.transition = `transform ${T1}ms cubic-bezier(.7,0,.85,.4), filter ${T1}ms ease-in`;
    beam.style.transition = `opacity ${T1}ms ease-in`;
    void beam.offsetWidth;
    body.style.transform = "scale(1, 0.004)";
    body.style.filter    = "brightness(3) saturate(1.5)";
    beam.style.opacity   = "1";

    setTimeout(() => {
        // 2) the line collapses horizontally into a glowing dot
        body.style.visibility = "hidden";
        beam.style.transition = `width ${T2}ms cubic-bezier(.55,0,.9,.45), height ${T2}ms ease-in, box-shadow ${T2}ms ease-in`;
        beam.style.width  = "7px";
        beam.style.height = "7px";
        beam.style.boxShadow = "0 0 14px 4px #00fcf4, 0 0 46px 12px #00bba9";

        setTimeout(() => {
            // 3) screen is off (dark blue): swap to the empty rain screen, the dot fades away
            onDark();
            beam.style.transition = `opacity ${T3}ms ease-out, width ${T3}ms ease-out, height ${T3}ms ease-out`;
            beam.style.opacity = "0";
            beam.style.width   = "2px";
            beam.style.height  = "2px";
            setTimeout(() => { beam.remove(); onDone(); }, T3 + 30);
        }, T2);
    }, T1);
}

// ─────────────────────────────────────────────
//  QUALITY — tune the look/performance here
// ─────────────────────────────────────────────
const LOW_END = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
const QUALITY = {
    dprCap:       LOW_END ? 2 : 1.5,   // canvas resolution cap (phones have far fewer pixels, so 2x is affordable and keeps glyphs sharp)
    skipFarLayer: false,               // true = drop the 12px background layer (only if a very old phone struggles)
    narrowBoost:  1.8,                 // screens narrower than 600px have few columns: multiply density so the rain still feels full
    density:      [0.45, 0.35, 0.28],  // fraction of columns with a drop: far → near (was 0.90 / 0.75 / 0.55)
    trail:        [16,   18,   24],    // trail length in rows: far → near (was 26 / 25 / 24)
    respawnMin:   0.4,                 // seconds a column rests before a new drop (was 0)
    respawnRange: 2.2,                 //   + random 0…range (was 1.2 total)
    speed:        1.15,                // fall speed multiplier for every layer (1 = the original speeds)
    glideSteps:   1,                   // sub-steps per cell: 1 = old hopping, 2-4 = in between, 99 = fully smooth
    fastChance:   0.025,               // chance a new drop is a rare fast streak
    fastMul:      [2.6, 3.8]           // fast streak speed = normal speed × a random value in this range
};

// ── Canvas setup (DPR-aware) ──────────────────
const canvas = document.getElementById("matrixCanvas");
canvas.style.display = "none";
// alpha:false → opaque canvas, the browser can skip compositing work
const ctx = canvas.getContext("2d", { alpha: false });

let W = 0, H = 0, DPR = 1;

function resizeCanvas() {
    DPR = Math.min(window.devicePixelRatio || 1, QUALITY.dprCap);
    W   = document.documentElement.clientWidth;
    H   = document.documentElement.clientHeight;
    canvas.width  = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width  = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
resizeCanvas();

// ── Constants ─────────────────────────────────
const KATAKANA    = "ﾊﾐﾋｰｳｼﾅﾓﾆｻﾜﾂｵﾘｱﾎﾃﾏｹﾒｴｶｷﾑﾕﾗｾﾈｽﾀﾇﾍｦｲｸｺｿﾁﾄﾉﾌﾔﾖﾙﾚﾛﾝ";
const OTHER_CHARS = "0123456789";
const GLYPHS      = Array.from(KATAKANA + OTHER_CHARS);
const K           = Array.from(KATAKANA).length;   // glyph index < K → mirrored katakana
const KATAKANA_P  = 0.85;
const BG_COLOR    = "#04122d";
const TRAIL_ROWS  = 24;
const QL = 32, QL1 = QL + 1, NB = 2 * QL1;   // alpha levels used to batch draws
const cnt = new Int32Array(NB);

const C_HEAD   = "#ecfeff";
const C_BRIGHT = "#00fcf4";
const C_TRAIL  = "#00bba9";
const C_MSG    = "#e2e8f0";

// ── Depth layers (far → near; near drawn last) ─
const LAYERS = [
    { size: 12, rps:  9 * QUALITY.speed, alpha: 0.35, density: QUALITY.density[0], trail: QUALITY.trail[0], glow: 0 },
    { size: 16, rps: 13 * QUALITY.speed, alpha: 0.65, density: QUALITY.density[1], trail: QUALITY.trail[1], glow: 3 },
    { size: 22, rps: 18 * QUALITY.speed, alpha: 1.00, density: QUALITY.density[2], trail: QUALITY.trail[2], glow: 6 }
].filter((L, i) => !(i === 0 && QUALITY.skipFarLayer));

function randGlyph() {
    return Math.random() < KATAKANA_P
        ? (Math.random() * K) | 0
        : K + ((Math.random() * 10) | 0);
}
function pickRate(L) {
    let r = L.rps * (0.70 + Math.random() * 0.60);
    if (Math.random() < QUALITY.fastChance) {
        const [a, b] = QUALITY.fastMul;
        r *= a + Math.random() * (b - a);
    }
    return r;
}
function pickTrail(L, rps) {
    const fast = rps > L.rps * 1.8;
    return L.trail * (0.55 + Math.random() * 0.70) * (fast ? 1.5 : 1);
}
function speedFor(L) { const rps = pickRate(L); return { rps, trail: pickTrail(L, rps) }; }

// ── Glyph atlas ───────────────────────────────
// Every glyph is rendered ONCE per layer/colour into an offscreen strip.
// Per frame we only drawImage() a slice (a plain bitmap copy) instead of
// fillText() + setTransform() + shadowBlur for thousands of cells. This is
// the main smoothness fix.
function buildAtlas(L) {
    // head sprite: padded, it carries the glow
    L.pad = Math.ceil(L.size * 0.45);
    L.cs  = L.size + L.pad * 2;
    L.px  = Math.round(L.cs * DPR);
    // bright / trail sprites: no glow → tight sprite (about 3x less fill area per glyph)
    L.tpad = Math.ceil(L.size * 0.15);
    L.tcs  = L.size + L.tpad * 2;
    L.tpx  = Math.round(L.tcs * DPR);

    const make = (color, glow, cs, px) => {
        const c = document.createElement("canvas");
        c.width  = px * GLYPHS.length;
        c.height = px;
        const g = c.getContext("2d");
        g.font         = `${L.size * DPR}px 'White Rabbit Local', sans-serif`;
        g.textAlign    = "center";
        g.textBaseline = "middle";
        g.fillStyle    = color;
        if (glow) { g.shadowColor = C_TRAIL; g.shadowBlur = glow * DPR; }
        for (let i = 0; i < GLYPHS.length; i++) {
            const cx = i * px + px / 2, cy = px / 2;
            if (i < K) g.setTransform(-1, 0, 0, 1, cx, cy);   // mirrored katakana
            else       g.setTransform( 1, 0, 0, 1, cx, cy);
            g.fillText(GLYPHS[i], 0, 0);
        }
        return c;
    };

    L.atlHead   = make(C_HEAD,   L.glow, L.cs,  L.px);
    L.atlBright = make(C_BRIGHT, 0,      L.tcs, L.tpx);
    L.atlTrail  = make(C_TRAIL,  0,      L.tcs, L.tpx);

    // alpha lookup table (replaces Math.pow per cell, per frame)
    L.lq = new Float32Array(65);
    for (let k = 0; k <= 64; k++) L.lq[k] = Math.pow(k / 64, 1.3) * QL;
}

function makeLetterSprite(L, ch, color, glow, px = L.px, glowColor = C_TRAIL, passes = 2) {
    const c = document.createElement("canvas");
    c.width = c.height = px;
    const g = c.getContext("2d");
    g.setTransform(1, 0, 0, 1, px / 2, px / 2);
    g.font         = `${L.size * DPR}px 'White Rabbit Local', sans-serif`;
    g.textAlign    = "center";
    g.textBaseline = "middle";
    g.fillStyle    = color;
    g.shadowColor  = glowColor;
    g.shadowBlur   = glow * DPR;
    for (let i = 0; i < passes; i++) g.fillText(ch, 0, 0);   // extra passes thicken the glow
    return c;
}

// ── Grid state (per layer) ────────────────────
function setCell(L, i) { L.ch[i] = randGlyph(); }

function initColumns(fresh) {
    LAYERS.forEach(L => {
        L.cols = Math.floor(W / L.size);
        L.rows = Math.ceil(H / L.size) + 1;
        const n = L.cols * L.rows;
        L.b   = new Float32Array(n);
        L.dec = new Float32Array(n);
        L.fl  = new Float32Array(n);
        L.ch  = new Uint8Array(n);
        L.x0  = Math.round((W - L.cols * L.size) / 2);      // grid centred on screen · integer → crisp blits
        L.drops = [];
        for (let c = 0; c < L.cols; c++) {
            if (Math.random() > Math.min(0.92, L.density * (W < 600 ? QUALITY.narrowBoost : 1))) continue;
            L.drops.push({
                col:   c,
                row:   fresh ? -1 - Math.floor(Math.random() * 6) : Math.floor(Math.random() * (L.rows + 20)) - 20,
                acc:   0,
                ...speedFor(L),
                wait:  fresh ? 0.4 + Math.random() * 2.2 : 0,   // fresh: empty screen, drops enter from the top one by one
                msg:   null
            });
        }
        buildAtlas(L);
        // snap every sprite to whole DEVICE pixels (fractional DPR like 1.5 otherwise
        // resamples each glyph every frame = shimmer)
        L.colX = new Int32Array(L.cols);
        for (let c = 0; c < L.cols; c++) L.colX[c] = Math.round((L.x0 + c * L.size - L.pad) * DPR);
        L.rowY = new Int32Array(L.rows);
        for (let r = 0; r < L.rows; r++) L.rowY[r] = Math.round((r * L.size - L.pad) * DPR);
        L.colXT = new Int32Array(L.cols);
        for (let c = 0; c < L.cols; c++) L.colXT[c] = Math.round((L.x0 + c * L.size - L.tpad) * DPR);
        L.rowYT = new Int32Array(L.rows);
        for (let r = 0; r < L.rows; r++) L.rowYT[r] = Math.round((r * L.size - L.tpad) * DPR);
        L.off = new Float32Array(L.cols);
        L.eIdx = new Int32Array(n * 2); L.eKey = new Uint8Array(n * 2); L.sorted = new Int32Array(n * 2);
    });
    msg = null;
    if (!fresh) for (let n = 0; n < 210; n++) updateRain(1 / 60);   // warm-up (skipped on a fresh start)
    setupMessage(fresh);
}

// ── "FREE YOUR MIND" — delivered BY the falling drops ──
// Letters are not faded in on a blank canvas any more. For each letter a
// dedicated drop falls down its column, and when the head reaches the
// message row it "decodes" into the letter and stays there while the rain
// keeps flowing past.
const SECRET_MSG    = "FREE YOUR MIND".split("");
const MSG_START     = 1.0;     // seconds before the first drop is sent
const MSG_STEP      = 0.34;    // seconds between letter-drops
const MSG_SCRAMBLE  = 0.45;    // seconds a letter flickers through katakana before locking
const MSG_SETTLE    = 1.10;    // seconds until the flash has fully cooled to the final colour
const MSG_ZOOM_DELAY = 1.20;   // pause after the sentence is complete
const MSG_ZOOM_DUR   = 5.00;   // slow zoom up to max size, then it stays forever
const MSG_SIZE_START = 0.72;   // size when the letters appear   (fraction of the rain font size, was ~0.48)
const MSG_MAX        = 0.90;   // FINAL size on desktop             (fraction of the rain font size)
const MSG_MAX_MOBILE = 0.78;   // FINAL size on phones (screen narrower than 600px)
const MSG_PITCH      = 1.9;    // final letter spacing in font-sizes (wide tracking like the film)
let msg = null;
const c01    = v => v < 0 ? 0 : v > 1 ? 1 : v;
const smooth = x => x * x * (3 - 2 * x);

function setupMessage(fresh) {
    // biggest layer that can hold the whole phrase with a margin
    let L = LAYERS[0];
    for (let k = LAYERS.length - 1; k >= 0; k--) {
        if (LAYERS[k].cols >= SECRET_MSG.length + 2) { L = LAYERS[k]; break; }
    }
    const n    = SECRET_MSG.length;
    const c0   = Math.floor((L.cols - n) / 2);
    const row  = Math.max(1, Math.min(L.rows - 2, Math.floor(H / 2 / L.size)));
    const flashes = {}, settles = {};
    const gcs = L.size * 3, gpx = Math.round(gcs * DPR);       // roomy sprites so the big glow is never clipped

    const letters = [];
    SECRET_MSG.forEach((ch, idx) => {
        if (ch === " ") return;
        if (!flashes[ch]) {
            flashes[ch] = makeLetterSprite(L, ch, C_HEAD, 16, gpx, C_BRIGHT, 3);   // shiny cyan-white glow
            settles[ch] = makeLetterSprite(L, ch, C_MSG,   7, gpx, C_TRAIL, 2);
        }
        letters.push({ ch, idx, col: c0 + idx, row, state: 0, t: 0,
                       flash: flashes[ch], settle: settles[ch] });
    });

    // random arrival order, one drop every MSG_STEP seconds
    const order = letters.slice();
    for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
    }
    order.forEach((lt, k) => {
        let d = L.drops.find(x => x.col === lt.col);
        if (!d) { d = { col: lt.col, acc: 0 }; L.drops.push(d); }
        d.row   = -1;
        d.acc   = 0;
        d.rps   = L.rps * 1.1;
        d.trail = L.trail;
        d.wait  = MSG_START + (fresh ? 1.5 : 0) + k * MSG_STEP;   // fresh: let the rain build up first
        d.msg   = lt;
        lt.state = 1;
    });

    // soft dark patch that keeps each letter readable over the rain
    const back = document.createElement("canvas");
    back.width = back.height = 64;
    const bg = back.getContext("2d");
    const gr = bg.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0,    "rgba(4,18,45,0.90)");
    gr.addColorStop(0.55, "rgba(4,18,45,0.60)");
    gr.addColorStop(1,    "rgba(4,18,45,0)");
    bg.fillStyle = gr;
    bg.fillRect(0, 0, 64, 64);

    const zMax = W < 600 ? MSG_MAX_MOBILE : MSG_MAX;
    const zMin = Math.min(MSG_SIZE_START, zMax);

    msg = {
        L, letters, n, back, gcs, gpx,
        xc: L.x0 + (c0 + (n - 1) / 2) * L.size + L.size / 2,   // centre of the sentence
        yc: row * L.size + L.size / 2,
        zMin, zMax,
        pitchEnd: Math.max(1, Math.min(MSG_PITCH * zMax, W * 0.92 / (n * L.size))),   // final spacing, in rain cells
        zoomT: 0
    };
}

// ── Core update ───────────────────────────────
function updateRain(dt) {
    for (const L of LAYERS) {
        const n = L.b.length, b = L.b, dec = L.dec, fl = L.fl;
        const swapP = 1.5 * dt, flickP = 0.4 * dt;

        for (let i = 0; i < n; i++) {
            const v = b[i];
            if (v <= 0) continue;
            const nv = v - dec[i] * dt;
            if (nv <= 0) { b[i] = 0; continue; }
            b[i] = nv;
            if (Math.random() < swapP) L.ch[i] = randGlyph();
            if (fl[i] > 0) fl[i] -= dt;
            else if (Math.random() < flickP) fl[i] = 0.06 + Math.random() * 0.10;
        }

        for (const d of L.drops) {
            if (d.wait > 0) { d.wait -= dt; continue; }
            d.acc += d.rps * dt;
            while (d.acc >= 1) {
                d.acc -= 1;
                d.row++;
                if (!d.ended && d.row >= 0 && d.row < L.rows) {
                    const i = d.row * L.cols + d.col;
                    L.ch[i]  = randGlyph();
                    b[i]     = 1;
                    dec[i]   = d.rps / d.trail;
                    fl[i]    = 0;
                    // the messenger drop reached its row → the head becomes the letter
                    if (d.msg && d.row === d.msg.row) {
                        d.msg.state = 2;
                        d.msg.t     = 0;
                        d.msg = null;
                        d.ended = true;   // stops writing cells (it became the letter); its tail keeps gliding
                    }
                }
            }
            if (d.row >= L.rows + Math.ceil(d.trail)) {   // the whole tail has left the screen
                d.row   = -1 - Math.floor(Math.random() * 6);
                d.ended = false;
                Object.assign(d, speedFor(L));
                d.wait  = QUALITY.respawnMin + Math.random() * QUALITY.respawnRange;
            }
        }
    }

    if (msg) {
        let all = true;
        for (const lt of msg.letters) {
            if (lt.state === 2) lt.t += dt;
            if (lt.state !== 2 || lt.t < MSG_SETTLE) all = false;
        }
        if (all) msg.zoomT += dt;
    }
}

// ── Draw ──────────────────────────────────────
function drawMatrix(dt) {
    updateRain(dt);

    ctx.setTransform(1, 0, 0, 1, 0, 0);          // device-pixel space → 1:1 blits, no resampling
    ctx.globalAlpha = 1;
    ctx.fillStyle   = BG_COLOR;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (const L of LAYERS) {
        const { cols, rows, px, tpx, b, fl, ch, lq, colX, rowY, colXT, rowYT, eIdx, eKey, sorted } = L;
        const n = b.length;

        // sub-cell glide: every cell in a column is shifted by its drop's fractional progress,
        // so the fall is continuous instead of hopping one cell at a time
        const off = L.off, offK = L.size * DPR, GS = QUALITY.glideSteps;
        for (const d of L.drops) if (d.wait <= 0) off[d.col] = Math.floor(d.acc * GS) / GS * offK;

        // 1. collect draw entries. The bright→trail colour change is cross-faded
        //    (v 0.95 → 0.80) instead of cutting hard at one row.
        let m = 0;
        for (let i = 0; i < n; i++) {
            const v = b[i];
            if (v <= 0.02) continue;
            let q = lq[(v * 64 + 0.5) | 0];
            if (fl[i] > 0) q *= 0.3;
            if (q < 0.5) continue;
            if (v >= 0.95)      { eIdx[m] = i; eKey[m++] = QL1 + ((q + 0.5) | 0); }
            else if (v <= 0.80) { eIdx[m] = i; eKey[m++] = (q + 0.5) | 0; }
            else {
                const t  = (v - 0.80) / 0.15;
                const lt = (q * (1 - t) + 0.5) | 0, lb = (q * t + 0.5) | 0;
                if (lt > 0) { eIdx[m] = i; eKey[m++] = lt; }
                if (lb > 0) { eIdx[m] = i; eKey[m++] = QL1 + lb; }
            }
        }

        // 2. counting sort by (atlas, alpha level): globalAlpha + source bitmap
        //    change ~60 times per layer per frame instead of once per cell
        cnt.fill(0);
        for (let e = 0; e < m; e++) cnt[eKey[e]]++;
        let acc = 0;
        for (let k = 0; k < NB; k++) { const c = cnt[k]; cnt[k] = acc; acc += c; }
        for (let e = 0; e < m; e++) sorted[cnt[eKey[e]]++] = eIdx[e];

        // 3. draw buckets
        let from = 0;
        for (let k = 0; k < NB; k++) {
            const to = cnt[k];
            if (to === from) continue;
            const bright = k > QL;
            ctx.globalAlpha = ((bright ? k - QL1 : k) / QL) * L.alpha;
            const atl = bright ? L.atlBright : L.atlTrail;
            for (let j = from; j < to; j++) {
                const i = sorted[j];
                const r = (i / cols) | 0, c = i - r * cols;
                ctx.drawImage(atl, ch[i] * tpx, 0, tpx, tpx, colXT[c], rowYT[r] + off[c], tpx, tpx);
            }
            from = to;
        }

        // heads on top (glow is baked into the sprite)
        ctx.globalAlpha = L.alpha;
        const atlH = L.atlHead;
        for (const d of L.drops) {
            if (d.wait > 0 || d.ended || d.row < 0 || d.row >= rows) continue;
            ctx.drawImage(atlH, ch[d.row * cols + d.col] * px, 0, px, px, colX[d.col], rowY[d.row] + off[d.col], px, px);
        }
    }

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    drawSecretMessage();
    drawExitHint(dt);
    ctx.globalAlpha = 1;
}

function drawSecretMessage() {
    if (!msg) return;
    const { L, letters, n, xc, yc, back, pitchEnd, gcs, gpx, zMin, zMax } = msg;
    const { size, tcs, tpx, atlBright } = L;

    const p    = smooth(c01((msg.zoomT - MSG_ZOOM_DELAY) / MSG_ZOOM_DUR));   // 0 → 1, then holds at 1 forever
    const z    = zMin + (zMax - zMin) * p;                                   // appear size → final size
    const step = size * (1 + (pitchEnd - 1) * p);                            // 1 cell (on the rain grid) → wide tracking
    const sz   = tcs * z, gs = gcs * z;
    // starts on the rain columns, glides to the EXACT centre of the screen while it zooms
    const cx = xc + (W / 2 - xc) * p;
    const cy = yc + (H / 2 - yc) * p;

    for (const lt of letters) {
        if (lt.state !== 2) continue;
        const t = lt.t;
        const x = cx + (lt.idx - (n - 1) / 2) * step;

        // dim the rain behind the letter so it stays readable
        ctx.globalAlpha = Math.min(1, t * 5) * 0.9;
        ctx.drawImage(back, x - step * 0.575, cy - size * z * 0.8, step * 1.15, size * z * 1.6);

        if (t < MSG_SCRAMBLE) {
            // still a rain glyph: flicker through symbols, like the head did
            const g = (Math.floor(t * 22) * 7 + lt.idx * 5) % K;
            ctx.globalAlpha = 1;
            ctx.drawImage(atlBright, g * tpx, 0, tpx, tpx, x - sz / 2, cy - sz / 2, sz, sz);
        } else {
            // lock-in: shiny white-cyan glow cooling to the final soft white
            const k = Math.min(1, (t - MSG_SCRAMBLE) / (MSG_SETTLE - MSG_SCRAMBLE));
            ctx.globalAlpha = 1;
            ctx.drawImage(lt.settle, 0, 0, gpx, gpx, x - gs / 2, cy - gs / 2, gs, gs);
            if (k < 1) {
                ctx.globalCompositeOperation = "lighter";      // additive = it really shines
                ctx.globalAlpha = 1 - k;
                ctx.drawImage(lt.flash, 0, 0, gpx, gpx, x - gs / 2, cy - gs / 2, gs, gs);
                ctx.globalCompositeOperation = "source-over";
            }
        }
    }
}

// ── Start / stop ──────────────────────────────
let matrixRAF = null;
let lastFrame = 0;
const dtBuf = new Float32Array(6).fill(1 / 60);
let dtI = 0;

function matrixLoop(now) {
    // average the last few frame times: one slow frame no longer makes heads
    // jump 2-3 rows at once (that was the visible stutter)
    dtBuf[dtI] = Math.min((now - lastFrame) / 1000, 0.05);
    dtI = (dtI + 1) % dtBuf.length;
    lastFrame = now;
    let s = 0;
    for (let k = 0; k < dtBuf.length; k++) s += dtBuf[k];
    drawMatrix(s / dtBuf.length);
    matrixRAF = requestAnimationFrame(matrixLoop);
}

let startToken = 0;
function startMatrixEffect(fresh) {
    if (matrixRAF) { cancelAnimationFrame(matrixRAF); matrixRAF = null; }

    resizeCanvas();                              // the canvas is shrunk to 1x1 on exit, restore it here
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = BG_COLOR;
    ctx.fillRect(0, 0, W, H);
    canvas.style.display = "block";

    // the glyph atlas bakes the font in, so wait for it (max 800ms) before building
    const token = ++startToken;
    const fontReady = (document.fonts && document.fonts.load)
        ? Promise.race([
            document.fonts.load("22px 'White Rabbit Local'", KATAKANA).catch(() => {}),
            new Promise(res => setTimeout(res, 800))
          ])
        : Promise.resolve();

    fontReady.then(() => {
        if (token !== startToken) return;
        hintT = 0;
        exitReady = false;
        canvas.style.cursor = "default";
        initColumns(fresh);
        lastFrame = performance.now();
        dtBuf.fill(1 / 60);
        matrixRAF = requestAnimationFrame(matrixLoop);
    });
}

// ── Resize (debounced, only when size really changed) ──
let resizeTimer = null;
window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        const w = document.documentElement.clientWidth;
        const h = document.documentElement.clientHeight;
        if (w === W && h === H) return;
        resizeCanvas();
        if (canvas.style.display === "block") initColumns();
    }, 150);
});

// ── Exit the falling code: click / tap anywhere, or press Esc ──
// Flow: "FREE YOUR MIND" finishes zooming → hint fades in → exit becomes active.
let hintT     = 0;
let exitReady = false;
const HINT_FADE = 0.8;   // seconds for the hint to fade in after the zoom ends
const HINT_TEXT = (window.matchMedia && window.matchMedia("(pointer: coarse)").matches)
    ? "TAP TO EXIT"
    : "CLICK OR PRESS ESC TO EXIT";

function drawExitHint(dt) {
    // wait until the message has finished zooming (zoomT only runs after all letters have settled)
    const zoomDone = msg && msg.zoomT >= MSG_ZOOM_DELAY + MSG_ZOOM_DUR;
    if (!zoomDone) return;

    hintT += dt;
    const a = c01(hintT / HINT_FADE);
    if (a <= 0) return;

    // exit unlocks only once the hint is fully visible
    if (!exitReady && a >= 1) {
        exitReady = true;
        canvas.style.cursor = "pointer";
    }

    const y = H - 26;
    if (msg && msg.back) {                         // soft dark patch so the rain doesn't hide the text
        ctx.globalAlpha = a * 0.9;
        ctx.drawImage(msg.back, W / 2 - 150, y - 20, 300, 40);
    }
    ctx.font         = "11px 'White Rabbit Local', sans-serif";
    ctx.textAlign    = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle    = C_BRIGHT;
    ctx.globalAlpha  = a * (0.6 + 0.25 * Math.sin(hintT * 2.2));
    ctx.fillText(HINT_TEXT, W / 2, y);
}

// re-decode every dialogue image, so the first lines after returning don't wait for the browser to rebuild them
function warmDialogImages() {
    [...new Set(dialogues.map(d => d.avatar))].forEach(u => {
        const im = avatarCache[u];
        if (im && im.decode) im.decode().catch(() => {});
    });
    [preloadedBG, bg2].forEach(im => { if (im && im.decode) im.decode().catch(() => {}); });
}

function exitMatrix() {
    if (canvas.style.display !== "block") return;   // not in the rain
    if (!exitReady || matrixEntering) return;       // hint hasn't appeared yet → ignore click / Esc

    startToken++;                                   // cancel a pending start, if any
    if (matrixRAF) { cancelAnimationFrame(matrixRAF); matrixRAF = null; }
    canvas.style.display = "none";
    canvas.style.cursor  = "default";
    // free the rain's big buffers (rebuilt on the next entry) so the browser isn't under memory pressure
    // when it has to bring the dialogue images back
    for (const L of LAYERS) { L.atlHead = L.atlBright = L.atlTrail = null; }
    canvas.width = canvas.height = 1;
    warmDialogImages();                          // start re-decoding avatars + backgrounds NOW, during the glitch
    msg       = null;
    hintT     = 0;
    exitReady = false;

    document.getElementById("game-container").style.display = "";   // bring the game back…
    matrixGlitchReset();                                             // …with the blue-pill glitch → start screen
}

canvas.addEventListener("click", exitMatrix);
document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" || e.key === "Esc") exitMatrix();
});
