        /* =========================
           SCREEN NAVIGATION
        ========================= */

        const screens = document.querySelectorAll(".screen");

        function showScreen(screenId) {

            screens.forEach(screen => {
                screen.classList.remove("active");
            });

            document
                .getElementById(screenId)
                .classList.add("active");

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        }

        document
            .getElementById("openBouquet")
            .addEventListener("click", () => {

                showScreen("lock");

            });

        document
            .getElementById("backWelcome")
            .addEventListener("click", () => {

                showScreen("welcome");

            });


        /* =========================
           PASSCODE SYSTEM
        ========================= */

        const secretCode = "1225";

        let enteredCode = "";
        let checkingCode = false;

        const codeDots =
            document.querySelectorAll(".code-dot");

        const lockMessage =
            document.getElementById("lockMessage");

        function updateCodeDisplay() {

            codeDots.forEach((dot, index) => {

                dot.classList.toggle(
                    "filled",
                    index < enteredCode.length
                );

            });

        }

        function checkCode() {

            if (
                enteredCode.length !== 4 ||
                checkingCode
            ) {
                return;
            }

            checkingCode = true;

            if (enteredCode === secretCode) {

                lockMessage.textContent = "Access granted ♡";

                setTimeout(() => {

                    showScreen("gift");

                    enteredCode = "";

                    updateCodeDisplay();

                    lockMessage.textContent = "";

                    checkingCode = false;

                }, 500);

            } else {

                lockMessage.textContent =
                    "Incorrect code. Try again ♡";

                setTimeout(() => {

                    enteredCode = "";

                    updateCodeDisplay();

                    lockMessage.textContent = "";

                    checkingCode = false;

                }, 700);

            }

        }

        document
            .querySelectorAll("[data-number]")
            .forEach(button => {

                button.addEventListener("click", () => {

                    if (
                        enteredCode.length >= 4 ||
                        checkingCode
                    ) {
                        return;
                    }

                    enteredCode += button.dataset.number;

                    updateCodeDisplay();

                    if (enteredCode.length === 4) {
                        checkCode();
                    }

                });

            });

        document
            .getElementById("clearCode")
            .addEventListener("click", () => {

                if (checkingCode) return;

                enteredCode = "";

                lockMessage.textContent = "";

                updateCodeDisplay();

            });

        document
            .getElementById("deleteCode")
            .addEventListener("click", () => {

                if (checkingCode) return;

                enteredCode = enteredCode.slice(0, -1);

                lockMessage.textContent = "";

                updateCodeDisplay();

            });


        /* =========================
           KEYBOARD PASSCODE SUPPORT
        ========================= */

        document.addEventListener("keydown", event => {

            if (
                !document
                    .getElementById("lock")
                    .classList.contains("active")
            ) {
                return;
            }

            if (checkingCode) return;

            if (/^[0-9]$/.test(event.key)) {

                if (enteredCode.length < 4) {

                    enteredCode += event.key;

                    updateCodeDisplay();

                    if (enteredCode.length === 4) {
                        checkCode();
                    }

                }

            }

            if (event.key === "Backspace") {

                enteredCode = enteredCode.slice(0, -1);

                updateCodeDisplay();

            }

            if (event.key === "Escape") {

                enteredCode = "";

                updateCodeDisplay();

                lockMessage.textContent = "";

            }

        });


        /* =========================
           FALLING SNOW
        ========================= */

        const snowContainer =
            document.getElementById("snow");

        const reduceMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        function createSnow() {

            if (reduceMotion) return;

            const snowflake = document.createElement("span");

            snowflake.className = "snowflake";

            snowflake.textContent = "❄";

            snowflake.style.left =
                Math.random() * 100 + "vw";

            snowflake.style.fontSize =
                (Math.random() * 10 + 8) + "px";

            snowflake.style.animationDuration =
                (Math.random() * 5 + 5) + "s";

            snowflake.style.opacity =
                Math.random() * 0.6 + 0.2;

            snowContainer.appendChild(snowflake);

            setTimeout(() => {
                snowflake.remove();
            }, 11000);

        }

        if (!reduceMotion) {

            setInterval(createSnow, 250);

        }


        /* =========================
           PHOTO LIGHTBOX
        ========================= */

        const lightbox =
            document.getElementById("lightbox");

        const lightboxImage =
            document.getElementById("lightboxImage");

        const lightboxCaption =
            document.getElementById("lightboxCaption");

        document
            .querySelectorAll(".photo-card")
            .forEach(card => {

                card.addEventListener("click", () => {

                    const image = card.querySelector("img");

                    lightboxImage.src = image.src;

                    lightboxImage.alt = image.alt;

                    lightboxCaption.textContent =
                        card.dataset.caption;

                    lightbox.classList.add("active");

                    document
                        .getElementById("closeLightbox")
                        .focus();

                });

            });

        function closeLightbox() {

            lightbox.classList.remove("active");

            lightboxImage.src = "";

        }

        document
            .getElementById("closeLightbox")
            .addEventListener("click", closeLightbox);

        lightbox.addEventListener("click", event => {

            if (event.target === lightbox) {
                closeLightbox();
            }

        });

        document.addEventListener("keydown", event => {

            if (
                event.key === "Escape" &&
                lightbox.classList.contains("active")
            ) {
                closeLightbox();
            }

        });


        /* =========================
           VIDEO FINISHED SURPRISE
        ========================= */

        const sweetVideo =
            document.getElementById("sweetVideo");

        const flowerSurprise =
            document.getElementById("flowerSurprise");

        let surpriseShown = false;

        sweetVideo.addEventListener("ended", () => {

            // Prevent the surprise from being triggered twice.

            if (surpriseShown) return;

            surpriseShown = true;

            // Reveal the flower bouquet.

            flowerSurprise.classList.add("show");

            // Wait for the entrance animation.

            setTimeout(() => {

                flowerSurprise.scrollIntoView({
                    behavior: reduceMotion ? "auto" : "smooth",
                    block: "center"
                });

            }, 300);

        });


        /* =========================
           PAUSE VIDEO WHEN HIDDEN
        ========================= */

        document.addEventListener(
            "visibilitychange",
            () => {

                if (
                    document.hidden &&
                    !sweetVideo.paused
                ) {
                    sweetVideo.pause();
                }

            }
        );
