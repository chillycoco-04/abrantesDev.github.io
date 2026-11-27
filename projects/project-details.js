
/* =========================================
   FOOTER YEAR
========================================= */

const yearElement = document.getElementById("currentYear");

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}


/* =========================================
   PROJECT SCREENSHOT GALLERY
========================================= */

document.querySelectorAll("[data-detail-gallery]").forEach((gallery) => {

    const track = gallery.querySelector(".gallery-track");
    const viewport = gallery.querySelector(".gallery-viewport");
    const previousButton = gallery.querySelector(".gallery-prev");
    const nextButton = gallery.querySelector(".gallery-next");
    const counter = gallery.parentElement.querySelector(".gallery-counter");

    if (!track || !viewport || !previousButton || !nextButton) return;

    const cards = Array.from(track.querySelectorAll(".gallery-item"));

    if (cards.length === 0) return;

    let activeIndex = 0;
    let previousFocus = null;

    function updateGallery() {

        const activeCard = cards[activeIndex];

        const viewportCenter = viewport.clientWidth / 2;

        const cardCenter =
            activeCard.offsetLeft + activeCard.offsetWidth / 2;

        const position = viewportCenter - cardCenter;

        track.style.transform =
            `translate3d(${position}px, 0, 0)`;

        cards.forEach((card, index) => {
            card.classList.toggle("active", index === activeIndex);
        });

        if (counter) {
            counter.textContent = `${activeIndex + 1} / ${cards.length}`;
        }

    }

    function selectImage(direction) {

        activeIndex =
            (activeIndex + direction + cards.length) % cards.length;

        updateGallery();

    }

    previousButton.addEventListener("click", () => {
        selectImage(-1);
    });

    nextButton.addEventListener("click", () => {
        selectImage(1);
    });


    /* =====================================
       FULLSCREEN LIGHTBOX
    ===================================== */

    const lightbox = document.querySelector(".lightbox");

    if (!lightbox) {
        updateGallery();
        return;
    }

    const lightboxImage = lightbox.querySelector(".lightbox-image");
    const lightboxCaption = lightbox.querySelector(".lightbox-caption");

    const closeButton = lightbox.querySelector(".lightbox-close");
    const lightboxPrevious = lightbox.querySelector(".lightbox-prev");
    const lightboxNext = lightbox.querySelector(".lightbox-next");

    if (
        !lightboxImage ||
        !lightboxCaption ||
        !closeButton ||
        !lightboxPrevious ||
        !lightboxNext
    ) {
        updateGallery();
        return;
    }


    /* =====================================
       DISPLAY LIGHTBOX IMAGE
    ===================================== */

    function displayLightboxImage() {

        const image = cards[activeIndex].querySelector("img");
        const label = cards[activeIndex].querySelector("span");

        if (!image) return;

        lightboxImage.src = image.src;
        lightboxImage.alt = image.alt;

        lightboxCaption.textContent = label
            ? label.textContent
            : image.alt;

    }


    /* =====================================
       OPEN LIGHTBOX
    ===================================== */

    function openLightbox(index) {

        activeIndex = index;

        const image = cards[activeIndex].querySelector("img");

        if (!image) return;

        previousFocus = document.activeElement;

        displayLightboxImage();

        lightbox.classList.add("open");
        lightbox.setAttribute("aria-hidden", "false");

        document.body.style.overflow = "hidden";

        updateGallery();

        closeButton.focus();

    }


    /* =====================================
       CLOSE LIGHTBOX
    ===================================== */

    function closeLightbox() {

        if (!lightbox.classList.contains("open")) return;

        lightbox.classList.remove("open");
        lightbox.setAttribute("aria-hidden", "true");

        document.body.style.overflow = "";

        // Preserve the currently selected image.
        updateGallery();

        if (previousFocus && document.contains(previousFocus)) {
            previousFocus.focus();
        }

    }


    /* =====================================
       CHANGE LIGHTBOX IMAGE
    ===================================== */

    function changeLightboxImage(direction) {

        selectImage(direction);

        displayLightboxImage();

    }


    /* =====================================
       OPEN SELECTED SCREENSHOT
    ===================================== */

    cards.forEach((card, index) => {

        card.addEventListener("click", () => {
            openLightbox(index);
        });

    });


    /* =====================================
       LIGHTBOX CONTROLS
    ===================================== */

    // Only the X button closes fullscreen.
    closeButton.addEventListener("click", closeLightbox);

    lightboxPrevious.addEventListener("click", (event) => {
        event.stopPropagation();
        changeLightboxImage(-1);
    });

    lightboxNext.addEventListener("click", (event) => {
        event.stopPropagation();
        changeLightboxImage(1);
    });


    /* =====================================
       KEYBOARD NAVIGATION
    ===================================== */

    document.addEventListener("keydown", (event) => {

        if (!lightbox.classList.contains("open")) return;

        // Keep arrow-key navigation.
        // Escape no longer closes the lightbox.

        if (event.key === "ArrowLeft") {
            event.preventDefault();
            changeLightboxImage(-1);
        }

        if (event.key === "ArrowRight") {
            event.preventDefault();
            changeLightboxImage(1);
        }

    });


    /* =====================================
       INITIAL POSITIONING AND RESIZING
    ===================================== */

    updateGallery();

    window.addEventListener("resize", updateGallery);

});



/* =========================================
   THESIS VIDEO DEMONSTRATION
========================================= */

const watchDemoButton =
    document.getElementById("watchDemoButton");

const videoLightbox =
    document.getElementById("videoLightbox");

const demoVideo =
    document.getElementById("demoVideo");

const closeVideoButton =
    document.getElementById("closeVideo");


if (
    watchDemoButton &&
    videoLightbox &&
    demoVideo &&
    closeVideoButton
) {

    function openVideo() {

        videoLightbox.classList.add("open");
        videoLightbox.setAttribute("aria-hidden", "false");

        document.body.style.overflow = "hidden";

        demoVideo.play();

    }

    function closeVideo() {

        videoLightbox.classList.remove("open");
        videoLightbox.setAttribute("aria-hidden", "true");

        demoVideo.pause();
        demoVideo.currentTime = 0;

        document.body.style.overflow = "";

    }

    watchDemoButton.addEventListener("click", openVideo);

    closeVideoButton.addEventListener("click", closeVideo);

    document.addEventListener("keydown", (event) => {

        if (
            event.key === "Escape" &&
            videoLightbox.classList.contains("open")
        ) {
            closeVideo();
        }

    });

}


/* =========================================
   FRONT-END PROJECT DEMO SELECTION
========================================= */

const openFrontendDemos =
    document.getElementById("openFrontendDemos");

const frontendDemoModal =
    document.getElementById("frontendDemoModal");

const closeFrontendDemos =
    document.getElementById("closeFrontendDemos");


if (
    openFrontendDemos &&
    frontendDemoModal &&
    closeFrontendDemos
) {

    /* OPEN MODAL */

    openFrontendDemos.addEventListener("click", () => {

        frontendDemoModal.classList.add("open");

        frontendDemoModal.setAttribute(
            "aria-hidden",
            "false"
        );

        document.body.style.overflow = "hidden";

        closeFrontendDemos.focus();

    });


    /* CLOSE MODAL */

    closeFrontendDemos.addEventListener("click", () => {

        frontendDemoModal.classList.remove("open");

        frontendDemoModal.setAttribute(
            "aria-hidden",
            "true"
        );

        document.body.style.overflow = "";

        openFrontendDemos.focus();

    });

}