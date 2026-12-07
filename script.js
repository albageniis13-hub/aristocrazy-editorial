
// =========================================
// CABECERA
// =========================================

const header = document.getElementById('header');

function updateHeader() {

    header.classList.toggle(
        'scrolled',
        window.scrollY > 50
    );

}


// =========================================
// ANIMACIÓN RUEDA
// =========================================

const wheelSection = document.getElementById('wheel-scroll');

const wheelSticky = document.querySelector('.wheel-sticky');

const videos = Array.from(
    document.querySelectorAll('.wheel-video')
);

const mobile = window.matchMedia(
    '(max-width: 768px)'
);

const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
);

let activeIndex = 0;
let currentDevice = null;


// =========================================
// CARGAR VÍDEOS SEGÚN EL DISPOSITIVO
// =========================================

function loadVideos() {

    const device = mobile.matches
        ? 'mobile'
        : 'desktop';

    // Evitamos recargar si no cambia el dispositivo

    if (device === currentDevice) return;

    currentDevice = device;

    activeIndex = 0;

    videos.forEach((video, index) => {

        video.pause();

        video.classList.toggle(
            'active',
            index === 0
        );

        video.src = video.dataset[device];

        video.muted = true;

        video.load();

    });

    requestUpdate();

}


// =========================================
// CONTROL DEL SCROLL
// =========================================

function updateWheel() {

    if (
        reducedMotion.matches ||
        !wheelSection ||
        !wheelSticky ||
        !videos.length
    ) {
        return;
    }


    // Posición de la sección

    const rect = wheelSection.getBoundingClientRect();

    const stickyTop = parseFloat(
        getComputedStyle(wheelSticky).top
    ) || 0;


    // Distancia disponible para la animación

    const scrollDistance =
        wheelSection.offsetHeight -
        wheelSticky.offsetHeight;

    if (scrollDistance <= 0) return;


    // Progreso total entre 0 y 1

    const progress = Math.max(
        0,
        Math.min(
            1,
            (stickyTop - rect.top) / scrollDistance
        )
    );


    // Repartimos el recorrido entre los 4 vídeos

    const totalProgress = progress * videos.length;

    const videoIndex = Math.min(
        videos.length - 1,
        Math.floor(totalProgress)
    );

    const videoProgress =
        totalProgress - videoIndex;

    const currentVideo = videos[videoIndex];


    // Esperamos a que el vídeo esté cargado

    if (
        currentVideo.readyState < 2 ||
        !Number.isFinite(currentVideo.duration)
    ) {
        return;
    }


    // Calculamos el fotograma correspondiente

    const targetTime = Math.max(
        0,
        Math.min(
            currentVideo.duration - 0.02,
            videoProgress * currentVideo.duration
        )
    );


    // Actualizamos el fotograma

    if (currentVideo.seeking) return;

    if (
        Math.abs(
            currentVideo.currentTime - targetTime
        ) > 0.015
    ) {

        currentVideo.currentTime = targetTime;

        return;

    }


    // Mostramos el vídeo correspondiente

    if (activeIndex !== videoIndex) {

        videos.forEach((video, index) => {

            video.classList.toggle(
                'active',
                index === videoIndex
            );

        });

        activeIndex = videoIndex;

    }

}


// =========================================
// OPTIMIZACIÓN DEL SCROLL
// =========================================

let ticking = false;

function requestUpdate() {

    if (!ticking) {

        ticking = true;

        window.requestAnimationFrame(() => {

            updateHeader();

            updateWheel();

            ticking = false;

        });

    }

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


// Detectamos el cambio entre desktop y móvil

mobile.addEventListener(
    'change',
    loadVideos
);

reducedMotion.addEventListener(
    'change',
    requestUpdate
);


// Actualizamos al cargar los vídeos

videos.forEach(video => {

    video.addEventListener(
        'loadeddata',
        requestUpdate
    );

    video.addEventListener(
        'seeked',
        requestUpdate
    );

});


// =========================================
// INICIALIZACIÓN
// =========================================

loadVideos();

requestUpdate();
