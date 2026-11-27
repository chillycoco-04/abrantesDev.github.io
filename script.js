
/* FOOTER YEAR */
const yearElement = document.getElementById("currentYear");

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}

const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;



/* =========================================
   TECHNICAL SKILLS: SEAMLESS INFINITE MARQUEE
========================================= */

document.querySelectorAll("[data-skills-carousel]").forEach((carousel) => {

    const track = carousel.querySelector(".carousel-track");

    if (!track || prefersReducedMotion) return;

    const originalCards = Array.from(track.children);

    if (originalCards.length === 0) return;

    // Remove previously generated clones, if any
    track.querySelectorAll("[data-cloned-skill]").forEach((clone) => {
        clone.remove();
    });

    // Duplicate the original cards
    originalCards.forEach((card) => {
        const clone = card.cloneNode(true);

        clone.removeAttribute("id");
        clone.setAttribute("aria-hidden", "true");
        clone.setAttribute("data-cloned-skill", "true");

        track.appendChild(clone);
    });

    let position = 0;
    let loopWidth = 0;
    let previousTime = 0;

    const speed = 0.6;

    function calculateWidth() {
        const firstCard = originalCards[0];
        const firstClone = track.children[originalCards.length];

        if (!firstCard || !firstClone) return;

        // Measure the exact distance between matching cards
        loopWidth = firstClone.offsetLeft - firstCard.offsetLeft;
    }

    calculateWidth();

    window.addEventListener("resize", calculateWidth);

    function animate(currentTime) {
        if (!previousTime) previousTime = currentTime;

        const deltaTime = Math.min(
            (currentTime - previousTime) / 16.67,
            2
        );

        previousTime = currentTime;

        position -= speed * deltaTime;

        if (loopWidth > 0 && position <= -loopWidth) {
            position += loopWidth;
        }

        track.style.transform = `translate3d(${position}px, 0, 0)`;

        requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);

});



/* =========================================
   PROJECTS: THREE-COPY INFINITE CAROUSEL
========================================= */

document.querySelectorAll("[data-project-carousel]").forEach((carousel) => {

    const track = carousel.querySelector(".carousel-track");
    const previousButton = carousel.querySelector(".project-prev");
    const nextButton = carousel.querySelector(".project-next");

    if (!track || !previousButton || !nextButton) return;

    // Original project cards
    const originalCards = Array.from(track.children);
    const totalCards = originalCards.length;

    if (totalCards < 2) return;

    // Settings
    const selectionPause = 3500;

    let activeIndex = 0;
    let physicalIndex = totalCards;

    let isPaused = false;
    let isAnimating = false;

    let timer = null;
    let resizeTimer = null;

    // =====================================
    // CREATE THREE COPIES
    // =====================================

    function createClone(card) {

        const clone = card.cloneNode(true);

        clone.classList.remove("active");
        clone.removeAttribute("id");
        clone.setAttribute("aria-hidden", "true");

        return clone;

    }

    // First copy: previous projects
    const previousCopies = originalCards.map(createClone);

    // Third copy: next projects
    const nextCopies = originalCards.map(createClone);

    // Insert previous copies before the originals
    previousCopies.forEach((card) => {
        track.insertBefore(card, originalCards[0]);
    });

    // Append next copies after the originals
    nextCopies.forEach((card) => {
        track.appendChild(card);
    });

    // All three sets
    const allCards = Array.from(track.children);


    // =====================================
    // CARD POSITIONING
    // =====================================

    function getCardPosition(index) {

        const card = allCards[index];

        if (!card) return 0;

        const containerWidth = carousel.clientWidth;

        const cardCenter =
            card.offsetLeft + card.offsetWidth / 2;

        return containerWidth / 2 - cardCenter;

    }


    function updateActiveCard() {

        allCards.forEach((card, index) => {

            card.classList.toggle(
                "active",
                index === physicalIndex
            );

        });

    }


    function updateCarousel() {

        updateActiveCard();

        track.style.transform =
            `translate3d(${getCardPosition(physicalIndex)}px, 0, 0)`;

    }


    // =====================================
    // SILENTLY RETURN TO MIDDLE COPY
    // =====================================

    
function repositionToMiddle() {

    // Temporarily disable card animations
    carousel.classList.add("is-resetting");

    // The middle copy always starts at totalCards
    physicalIndex = totalCards + activeIndex;

    // Disable track movement during repositioning
    track.style.transition = "none";

    updateCarousel();

    // Force the browser to apply the new position
    void track.offsetWidth;

    // Restore the track transition
    track.style.transition = "";

    // Re-enable card animations on the next frame
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            carousel.classList.remove("is-resetting");
        });
    });

}



    // =====================================
    // PROJECT NAVIGATION
    // =====================================

    function selectProject(direction) {

        if (isAnimating) return;

        isAnimating = true;

        const previousIndex = activeIndex;

        // Update the logical selection
        activeIndex =
            (activeIndex + direction + totalCards) % totalCards;

        // Move one physical card in the requested direction
        physicalIndex += direction;

        // Determine whether the selection crossed an endpoint
        const crossedEnd =
            (direction > 0 && previousIndex === totalCards - 1) ||
            (direction < 0 && previousIndex === 0);

        // Store whether a middle-copy reset is needed
        track.dataset.needsReset = crossedEnd ? "true" : "false";

        updateCarousel();

    }


    // =====================================
    // TRANSITION COMPLETION
    // =====================================

    track.addEventListener("transitionend", (event) => {

        // Ignore card transitions and unrelated properties
        if (event.target !== track) return;

        if (event.propertyName !== "transform") return;

        if (!isAnimating) return;

        // If we crossed the first or last project,
        // return to the identical card in the middle copy.
        if (track.dataset.needsReset === "true") {

            repositionToMiddle();

            delete track.dataset.needsReset;

        }

        isAnimating = false;

    });


    // =====================================
    // AUTOMATIC ROTATION
    // =====================================

    function scheduleNextProject() {

        clearTimeout(timer);

        if (isPaused || prefersReducedMotion) return;

        timer = setTimeout(() => {

            if (!isPaused) {
                selectProject(1);
            }

            scheduleNextProject();

        }, selectionPause);

    }


/* =====================================
   HOVER CONTROLS: CENTER CARD + BUTTONS
===================================== */

let controlsHideTimer = null;

function showControls() {

    clearTimeout(controlsHideTimer);
    clearTimeout(timer);

    isPaused = true;

    carousel.classList.add("controls-visible");

}


function hideControls() {

    clearTimeout(controlsHideTimer);

    controlsHideTimer = setTimeout(() => {

        const centerCard = originalCards[activeIndex];

        const hoveringCenter =
            centerCard && centerCard.matches(":hover");

        const hoveringPrevious =
            previousButton.matches(":hover");

        const hoveringNext =
            nextButton.matches(":hover");

        // Keep controls visible while hovering over the center card
        // or either navigation button
        if (hoveringCenter || hoveringPrevious || hoveringNext) {
            return;
        }

        isPaused = false;

        carousel.classList.remove("controls-visible");

        scheduleNextProject();

    }, 200);

}


// Center card hover
originalCards.forEach((card, index) => {

    card.addEventListener("mouseenter", () => {

        if (index === activeIndex) {
            showControls();
        }

    });

    card.addEventListener("mouseleave", () => {

        if (index === activeIndex) {
            hideControls();
        }

    });

});


// Previous button hover
previousButton.addEventListener("mouseenter", showControls);
previousButton.addEventListener("mouseleave", hideControls);


// Next button hover
nextButton.addEventListener("mouseenter", showControls);
nextButton.addEventListener("mouseleave", hideControls);


    // =====================================
    // MANUAL NAVIGATION
    // =====================================

    previousButton.addEventListener("click", (event) => {

        event.stopPropagation();

        showControls();

        selectProject(-1);

    });


    nextButton.addEventListener("click", (event) => {

        event.stopPropagation();

        showControls();

        selectProject(1);

    });


    // =====================================
    // INITIALIZATION
    // =====================================

    requestAnimationFrame(() => {

        // Start on the first card in the middle copy
        physicalIndex = totalCards;

        updateCarousel();

        scheduleNextProject();

    });


    // =====================================
    // RESPONSIVE POSITIONING
    // =====================================

    window.addEventListener("resize", () => {

        clearTimeout(resizeTimer);

        resizeTimer = setTimeout(() => {

            // Avoid repositioning during an active transition
            if (!isAnimating) {
                updateCarousel();
            }

        }, 100);

    });

});



