// =========================================
// ELEMENTOS
// =========================================

const header = document.getElementById('header');

const ringSection = document.getElementById('ring-scroll');
const ringSticky = document.querySelector('.ring-sticky');
const ringVideo = document.getElementById('ring-video');

const mobile = window.matchMedia('(max-width: 768px)');

const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
);

let currentDevice = null;
let ticking = false;


// =========================================
// CABECERA
// =========================================

function updateHeader() {

    header.classList.toggle(
        'scrolled',
        window.scrollY > 50
    );

}


// =========================================
// CARGAR VÍDEO RESPONSIVE
// =========================================

function loadVideo() {

    const device = mobile.matches
        ? 'mobile'
        : 'desktop';

    if (device === currentDevice) return;

    currentDevice = device;

    ringVideo.pause();

    ringVideo.src = ringVideo.dataset[device];

    ringVideo.muted = true;

    ringVideo.load();

    requestUpdate();

}


// =========================================
// ANIMACIÓN DEL ANILLO
// =========================================

function updateRing() {

    if (reducedMotion.matches) return;

    if (
        ringVideo.readyState < 1 ||
        !Number.isFinite(ringVideo.duration)
    ) return;

    if (ringVideo.seeking) return;


    // Posición de la sección

    const rect = ringSection.getBoundingClientRect();

    const stickyTop = parseFloat(
        getComputedStyle(ringSticky).top
    ) || 0;


    // Distancia disponible para el scroll

    const scrollDistance =
        ringSection.offsetHeight -
        ringSticky.offsetHeight;

    if (scrollDistance <= 0) return;


    // Progreso de la animación

    const progress = Math.max(
        0,
        Math.min(
            1,
            (stickyTop - rect.top) / scrollDistance
        )
    );


    // Fotograma correspondiente

    const targetTime =
        progress * Math.max(
            0,
            ringVideo.duration - 1 / 30
        );


    // Actualizar vídeo

    if (
        Math.abs(ringVideo.currentTime - targetTime) > 0.015
    ) {

        ringVideo.currentTime = targetTime;

    }

}


// =========================================
// OPTIMIZACIÓN DEL SCROLL
// =========================================

function requestUpdate() {

    if (ticking) return;

    ticking = true;

    requestAnimationFrame(() => {

        updateHeader();

        updateRing();

        ticking = false;

    });

}


// =========================================
// EVENTOS
// =========================================

window.addEventListener(
    'scroll',
    requestUpdate,
    { passive: true }
);

window.addEventListener(
    'resize',
    requestUpdate
);

mobile.addEventListener(
    'change',
    loadVideo
);

reducedMotion.addEventListener(
    'change',
    requestUpdate
);

ringVideo.addEventListener(
    'loadedmetadata',
    requestUpdate
);

ringVideo.addEventListener(
    'loadeddata',
    requestUpdate
);

ringVideo.addEventListener(
    'seeked',
    requestUpdate
);

ringVideo.addEventListener('error', () => {
    console.error('Error al cargar el vídeo:', ringVideo.src);
});


// =========================================
// INICIALIZACIÓN
// =========================================

loadVideo();

requestUpdate();