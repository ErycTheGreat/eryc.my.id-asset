/* marquee-2.js: infinite glossary marquee, time-based speed (57 px/s on every page and screen), drag/swipe to scrub, line glow sized to the strip. */
const container = document.querySelector('.marquee-container');
const track = document.querySelector('.marquee-track');
const group = document.querySelector('.marquee-group');
const lineGlow = document.querySelector('.line-glow');

let position = 0;
/* Speed is TIME-BASED: a fixed number of pixels per second, whatever the frame rate.
   The old 1 px per frame gave ~57 px/s on a smooth page (the look we want) but only
   9-14 px/s on a busy page where frames drop, so the SEO page marquee crawled. */
const SPEED_PX_PER_SEC = 57;  /* the About page speed on a 60 Hz desktop; higher = faster */
let last = 0;
let isDragging = false;
let startX = 0;

let groupWidth;


/* -----------------------------
   Measure group width
----------------------------- */

function measure() {
    groupWidth = group.offsetWidth;
}

measure();
window.addEventListener('resize', measure);


/* -----------------------------
   Infinite animation
----------------------------- */

function animate(now) {

    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;   /* cap: a background tab can't make it jump */
    last = now;

    if (!isDragging) {
        position -= dt * SPEED_PX_PER_SEC;
    }

    if (position <= -groupWidth) {
        position += groupWidth;
    }

    if (position >= 0) {
        position -= groupWidth;
    }

    track.style.transform = `translate3d(${position}px,0,0)`;

    requestAnimationFrame(animate);
}

requestAnimationFrame(animate);


/* -----------------------------
   Drag support
----------------------------- */

function startDrag(x) {
    isDragging = true;
    startX = x;
}

function drag(x) {

    if (!isDragging) return;

    const delta = x - startX;
    startX = x;

    position += delta;
}

function stopDrag() {
    isDragging = false;
}


/* Mouse */

container.addEventListener('mousedown', e => startDrag(e.pageX));
container.addEventListener('mousemove', e => drag(e.pageX));
container.addEventListener('mouseup', stopDrag);
container.addEventListener('mouseleave', stopDrag);


/* Touch */

container.addEventListener('touchstart', e => startDrag(e.touches[0].pageX));

container.addEventListener('touchmove', e => {
    drag(e.touches[0].pageX);
});

container.addEventListener('touchend', stopDrag);


/* -----------------------------
   Dynamic line glow height
----------------------------- */

function updateLineGlowHeight() {
    if (container && lineGlow) {
        lineGlow.style.height = `${container.offsetHeight}px`;
    }
}

updateLineGlowHeight();
window.addEventListener('resize', updateLineGlowHeight);
