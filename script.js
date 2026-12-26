        /* ==================================
   PREMIUM SOUND ENGINE
================================== */

let soundContext = null;
let soundEnabled = true;

function getSoundContext() {

    if (!soundEnabled) return null;

    const AudioContextClass =
        window.AudioContext ||
        window.webkitAudioContext;

    if (!AudioContextClass) return null;

    if (!soundContext) {
        soundContext = new AudioContextClass();
    }

    if (soundContext.state === "suspended") {
        soundContext.resume().catch(() => {});
    }

    return soundContext;
}


/* PLAY ONE SOUND */

function playTone(frequency, duration, volume, type = "sine", delay = 0) {

    const ctx = getSoundContext();

    if (!ctx) return;

    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    const start = ctx.currentTime + delay;

    oscillator.type = type;

    oscillator.frequency.setValueAtTime(frequency, start);

    gain.gain.setValueAtTime(0.001, start);

    gain.gain.exponentialRampToValueAtTime(
        volume,
        start + 0.015
    );

    gain.gain.exponentialRampToValueAtTime(
        0.001,
        start + duration
    );

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
}


/* SOUND PRESETS */

function playButtonSound(type = "click") {

    const sounds = {

        click: () => {
            playTone(650, 0.07, 0.035);
        },

        keypad: () => {
            playTone(780, 0.09, 0.04);
        },

        delete: () => {
            playTone(390, 0.10, 0.035);
        },

        puzzle: () => {
            playTone(560, 0.08, 0.04);
        },

        shuffle: () => {
            playTone(660, 0.12, 0.04);
            playTone(880, 0.16, 0.035, "sine", 0.10);
        },

        magic: () => {
            playTone(880, 0.35, 0.045);
            playTone(1174.66, 0.40, 0.04, "sine", 0.13);
            playTone(1567.98, 0.45, 0.03, "sine", 0.25);
        },

        close: () => {
            playTone(520, 0.12, 0.035);
        },

        success: () => {
            playTone(523.25, 0.35, 0.04);
            playTone(659.25, 0.35, 0.04, "sine", 0.15);
            playTone(783.99, 0.45, 0.04, "sine", 0.30);
            playTone(1046.50, 0.60, 0.04, "sine", 0.45);
        }

    };

    if (sounds[type]) {
        sounds[type]();
    } else {
        sounds.click();
    }
}


/* GLOBAL BUTTON SOUND DETECTION */

document.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (button) {

        if (button.disabled) return;

        if (button.id === "openBouquet") {
            playButtonSound("magic");
            return;
        }

        if (button.id === "scrollTrigger") {
            playButtonSound("magic");
            return;
        }

        if (button.dataset.number !== undefined) {
            playButtonSound("keypad");
            return;
        }

        if (
            button.id === "clearCode" ||
            button.id === "deleteCode"
        ) {
            playButtonSound("delete");
            return;
        }

        if (button.classList.contains("puzzle-tile")) {
            playButtonSound("puzzle");
            return;
        }

        if (button.id === "shufflePuzzle") {
            playButtonSound("shuffle");
            return;
        }

        if (button.id === "closeLightbox") {
            playButtonSound("close");
            return;
        }

        playButtonSound("click");
        return;
    }

    // Photo gallery cards
    if (event.target.closest(".photo-card")) {
        playButtonSound("click");
    }

}, true);


/* SCREEN NAVIGATION */

const screens = document.querySelectorAll(".screen");

function showScreen(screenId) {

    screens.forEach(screen => {
        screen.classList.remove("active");
    });

    document.getElementById(screenId).classList.add("active");

    window.scrollTo({top:0,behavior:"smooth"});
}

document.getElementById("openBouquet")
.addEventListener("click", () => showScreen("lock"));

document.getElementById("backWelcome")
.addEventListener("click", () => showScreen("welcome"));


/* PASSCODE */

const secretCode = "1225";

let enteredCode = "";
let checkingCode = false;

const codeDots = document.querySelectorAll(".code-dot");
const lockMessage = document.getElementById("lockMessage");

function updateCodeDisplay() {

    codeDots.forEach((dot,index) => {
        dot.classList.toggle("filled",index < enteredCode.length);
    });
}

function checkCode() {

    if (enteredCode.length !== 4 || checkingCode) return;

    checkingCode = true;

    if (enteredCode === secretCode) {

        lockMessage.textContent = "Access granted ♡";

        playButtonSound("success");

        setTimeout(() => {

            showScreen("gift");

            enteredCode = "";
            updateCodeDisplay();

            lockMessage.textContent = "";
            checkingCode = false;

        },600);

    } else {

        lockMessage.textContent = "Incorrect code. Try again ♡";

        setTimeout(() => {

            enteredCode = "";
            updateCodeDisplay();

            lockMessage.textContent = "";
            checkingCode = false;

        },800);
    }
}

document.querySelectorAll("[data-number]")
.forEach(button => {

    button.addEventListener("click",() => {

        if (enteredCode.length >= 4 || checkingCode) return;

        enteredCode += button.dataset.number;

        updateCodeDisplay();

        if (enteredCode.length === 4) checkCode();

    });
});

document.getElementById("clearCode")
.addEventListener("click",() => {

    if (checkingCode) return;

    enteredCode = "";
    lockMessage.textContent = "";
    updateCodeDisplay();

});

document.getElementById("deleteCode")
.addEventListener("click",() => {

    if (checkingCode) return;

    enteredCode = enteredCode.slice(0,-1);
    lockMessage.textContent = "";
    updateCodeDisplay();

});


/* KEYBOARD PASSCODE */

document.addEventListener("keydown",event => {

    if (!document.getElementById("lock").classList.contains("active")) return;

    if (checkingCode) return;

    if (/^[0-9]$/.test(event.key)) {

        if (enteredCode.length < 4) {

            enteredCode += event.key;
            updateCodeDisplay();

            playButtonSound("keypad");

            if (enteredCode.length === 4) checkCode();
        }
    }

    if (event.key === "Backspace") {

        enteredCode = enteredCode.slice(0,-1);
        updateCodeDisplay();

        playButtonSound("delete");
    }

    if (event.key === "Escape") {

        enteredCode = "";
        updateCodeDisplay();
        lockMessage.textContent = "";

    }

});


/* REDUCED MOTION */

const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;


/* PREMIUM UNROLLING LETTER */

const scrollContainer = document.getElementById("scrollContainer");
const scrollTrigger = document.getElementById("scrollTrigger");
const parchment = document.getElementById("parchment");
const parchmentInner = parchment.querySelector(".parchment-inner");
const scrollHint = document.getElementById("scrollHint");

let scrollOpened = false;

scrollTrigger.addEventListener("click",() => {

    if (scrollOpened) return;

    scrollOpened = true;

    const paperHeight = parchmentInner.scrollHeight;

    parchment.style.setProperty("--paper-height",paperHeight + "px");

    scrollContainer.classList.add("open");

    scrollTrigger.setAttribute("aria-expanded","true");

    scrollHint.textContent =
        "A little message, written from my heart ♡";

    const symbols = ["♡","✦","✧","♥","✨","❀"];

    for (let i = 0; i < 35; i++) {

        const sparkle = document.createElement("span");

        sparkle.textContent =
            symbols[Math.floor(Math.random() * symbols.length)];

        sparkle.style.position = "absolute";
        sparkle.style.left = Math.random() * 90 + 5 + "%";
        sparkle.style.top = "70px";

        sparkle.style.color =
            i % 2 === 0 ? "#ffe5b4" : "#ffb6c9";

        sparkle.style.fontSize =
            Math.random() * 16 + 12 + "px";

        sparkle.style.pointerEvents = "none";
        sparkle.style.zIndex = "10";

        sparkle.style.animation =
            letterSparkle ${Math.random() * 2 + 2}s ease-out forwards;

        scrollContainer.appendChild(sparkle);

        setTimeout(() => sparkle.remove(),4500);

    }

    setTimeout(() => {

        parchment.scrollIntoView({
            behavior:reduceMotion ? "auto" : "smooth",
            block:"start"
        });

    },2200);

});


/* SPARKLE ANIMATION */

const sparkleStyle = document.createElement("style");

sparkleStyle.textContent = `
@keyframes letterSparkle {
    0% {
        opacity:0;
        transform:translateY(0) scale(.3) rotate(0);
    }
    30% {
        opacity:1;
    }
    100% {
        opacity:0;
        transform:translateY(-130px) scale(1.5) rotate(180deg);
    }
}`;

document.head.appendChild(sparkleStyle);


/* FALLING TULIPS */

const snowContainer = document.getElementById("snow");

function createSnow() {

    if (reduceMotion) return;

    const snowflake = document.createElement("span");

    snowflake.className = "snowflake";
    snowflake.textContent = "❄";

    snowflake.style.left = Math.random() * 100 + "vw";

    snowflake.style.fontSize =
        Math.random() * 10 + 8 + "px";

    snowflake.style.animationDuration =
        Math.random() * 5 + 5 + "s";

    snowflake.style.opacity =
        Math.random() * .6 + .2;

    snowContainer.appendChild(snowflake);

    setTimeout(() => snowflake.remove(),11000);
}

if (!reduceMotion) {
    setInterval(createSnow,250);
}


/* PHOTO LIGHTBOX */

const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxCaption = document.getElementById("lightboxCaption");

document.querySelectorAll(".photo-card")
.forEach(card => {

    card.addEventListener("click",() => {

        const image = card.querySelector("img");

        lightboxImage.src = image.src;
        lightboxImage.alt = image.alt;

        lightboxCaption.textContent = card.dataset.caption;

        lightbox.classList.add("active");

        document.getElementById("closeLightbox").focus();

    });

});

function closeLightbox() {

    lightbox.classList.remove("active");
    lightboxImage.src = "";

}

document.getElementById("closeLightbox")
.addEventListener("click",closeLightbox);

lightbox.addEventListener("click",event => {

    if (event.target === lightbox) closeLightbox();

});

document.addEventListener("keydown",event => {

    if (
        event.key === "Escape" &&
        lightbox.classList.contains("active")
    ) {
        closeLightbox();
    }

});


/* ==================================
   SWEET PICTURE PUZZLE GAME
================================== */

const sweetVideo = document.getElementById("sweetVideo");

const puzzleSection = document.getElementById("puzzleSection");
const puzzleBoard = document.getElementById("puzzleBoard");
const moveCount = document.getElementById("moveCount");
const puzzleMessage = document.getElementById("puzzleMessage");

const flowerSurprise = document.getElementById("flowerSurprise");

let puzzle = [];
let moves = 0;
let puzzleCompleted = false;
let surpriseShown = false;


/* CREATE PUZZLE */

function renderPuzzle() {

    puzzleBoard.innerHTML = "";

    puzzle.forEach((tile,index) => {

        const button = document.createElement("button");

        button.className = "puzzle-tile";
        button.type = "button";

        if (tile === 😎 {

            button.classList.add("empty");
            button.disabled = true;
            button.setAttribute("aria-label","Empty space");

        } else {

            const column = tile % 3;
            const row = Math.floor(tile / 3);

            button.style.backgroundPosition =
                ${column * 50}% ${row * 50}%;

            button.setAttribute(
                "aria-label",
                Puzzle tile ${tile + 1}
            );

            button.addEventListener("click",() => {
                moveTile(index);
            });

        }

        puzzleBoard.appendChild(button);

    });

}


/* CHECK NEIGHBORS */

function areNeighbors(index1,index2) {

    const row1 = Math.floor(index1 / 3);
    const col1 = index1 % 3;

    const row2 = Math.floor(index2 / 3);
    const col2 = index2 % 3;

    return Math.abs(row1-row2) +
           Math.abs(col1-col2) === 1;

}


/* MOVE TILES */

function moveTile(index) {

    if (puzzleCompleted) return;

    const emptyIndex = puzzle.indexOf(8);

    if (!areNeighbors(index,emptyIndex)) return;

    [puzzle[index],puzzle[emptyIndex]] =
    [puzzle[emptyIndex],puzzle[index]];

    moves++;

    moveCount.textContent = moves;

    renderPuzzle();

    checkPuzzle();

}


/* SHUFFLE PUZZLE */

function shufflePuzzle() {

    puzzle = [0,1,2,3,4,5,6,7,8];

    let previousEmpty = -1;

    // Shuffle using legal moves to guarantee solvability.

    for (let i = 0; i < 120; i++) {

        const emptyIndex = puzzle.indexOf(8);

        const possibleMoves = [];

        for (let j = 0; j < 9; j++) {

            if (
                areNeighbors(j,emptyIndex) &&
                j !== previousEmpty
            ) {
                possibleMoves.push(j);
            }

        }

        const randomIndex =
            possibleMoves[
                Math.floor(Math.random() * possibleMoves.length)
            ];

        [puzzle[emptyIndex],puzzle[randomIndex]] =
        [puzzle[randomIndex],puzzle[emptyIndex]];

        previousEmpty = emptyIndex;

    }

    if (puzzle.every((tile,index) => tile === index)) {
        shufflePuzzle();
        return;
    }

    moves = 0;
    puzzleCompleted = false;

    moveCount.textContent = "0";

    puzzleMessage.textContent = "You can do it! ♡";

    puzzleMessage.classList.remove("puzzle-complete");

    renderPuzzle();

}


/* CHECK IF SOLVED */

function checkPuzzle() {

    const solved = puzzle.every(
        (tile,index) => tile === index
    );

    if (!solved) return;

    puzzleCompleted = true;

    puzzleMessage.textContent =
        "You did it! You completed the puzzle! ♡";

    puzzleMessage.classList.add("puzzle-complete");

    playButtonSound("success");

    if (!surpriseShown) {

        surpriseShown = true;

        setTimeout(() => {

            flowerSurprise.classList.add("show");

            flowerSurprise.scrollIntoView({
                behavior:reduceMotion ? "auto" : "smooth",
                block:"center"
            });

        },1500);

    }

}


/* SHUFFLE BUTTON */

document.getElementById("shufflePuzzle")
.addEventListener("click",() => {

    if (surpriseShown) return;

    shufflePuzzle();

});


/* VIDEO FINISHED */

sweetVideo.addEventListener("ended",() => {

    if (
        surpriseShown ||
        puzzleSection.classList.contains("show")
    ) {
        return;
    }

    shufflePuzzle();

    puzzleSection.classList.add("show");

    setTimeout(() => {

        puzzleSection.scrollIntoView({
            behavior:reduceMotion ? "auto" : "smooth",
            block:"start"
        });

    },300);

});


/* PAUSE VIDEO WHEN PAGE IS HIDDEN */

document.addEventListener("visibilitychange",() => {

    if (document.hidden && !sweetVideo.paused) {
        sweetVideo.pause();
    }

});


/* ==================================
   END OF CHRISTMAS GIFT WEBSITE
================================== */
