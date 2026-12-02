const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.getElementById('nav-links');
const mobileNav = window.matchMedia('(max-width: 880px)');

function closeMenu(restoreFocus = false) {
    menuToggle.setAttribute('aria-expanded', 'false');
    if (restoreFocus) menuToggle.focus();
}

menuToggle.hidden = false;
menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
});

navLinks.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
});

document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mobileNav.matches && menuToggle.getAttribute('aria-expanded') === 'true') {
        closeMenu(true);
    }
});

mobileNav.addEventListener('change', () => closeMenu());

const map = document.querySelector('[data-map]');
const pins = [...map.querySelectorAll('.map-pin')];
const places = pins.map(pin => document.getElementById(pin.getAttribute('aria-controls')));
const mapPlaces = map.querySelector('.map-places');

function selectPlace(selectedPin) {
    pins.forEach((pin, index) => {
        const selected = pin === selectedPin;
        pin.setAttribute('aria-pressed', String(selected));
        places[index].hidden = !selected;
    });
}

pins.forEach(pin => pin.addEventListener('click', () => selectPlace(pin)));
selectPlace(pins[0]);
map.querySelector('.map-pins').hidden = false;
mapPlaces.setAttribute('aria-live', 'polite');

const tabList = document.querySelector('[data-gallery-tabs]');
const tabs = [...tabList.querySelectorAll('button')];
const albums = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));

function selectAlbum(selectedTab) {
    tabs.forEach((tab, index) => {
        const selected = tab === selectedTab;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        albums[index].hidden = !selected;
    });
}

tabList.setAttribute('role', 'tablist');
tabs.forEach((tab, index) => {
    tab.setAttribute('role', 'tab');
    albums[index].setAttribute('role', 'tabpanel');
    tab.addEventListener('click', () => selectAlbum(tab));
});

tabList.addEventListener('keydown', event => {
    const current = tabs.indexOf(event.target);
    if (current === -1) return;

    let next;
    switch (event.key) {
        case 'ArrowLeft': next = (current + tabs.length - 1) % tabs.length; break;
        case 'ArrowRight': next = (current + 1) % tabs.length; break;
        case 'Home': next = 0; break;
        case 'End': next = tabs.length - 1; break;
        default: return;
    }

    event.preventDefault();
    selectAlbum(tabs[next]);
    tabs[next].focus();
});

selectAlbum(tabs[0]);
tabList.hidden = false;

const mediaDialog = document.querySelector('.media-dialog');
const mediaTitle = document.getElementById('media-title');
const mediaContent = mediaDialog.querySelector('.media-content');

if (typeof mediaDialog.showModal === 'function') {
    document.addEventListener('click', event => {
        const link = event.target.closest('[data-media]');
        if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

        event.preventDefault();
        const isVideo = link.dataset.media === 'video';
        const media = document.createElement(isVideo ? 'video' : 'img');
        const title = link.dataset.title;

        if (isVideo) {
            media.controls = true;
            media.playsInline = true;
            media.setAttribute('aria-label', title);
        } else {
            media.alt = title;
        }

        mediaTitle.textContent = title;
        mediaContent.replaceChildren(media);
        media.src = link.href;
        mediaDialog.showModal();
    });

    mediaDialog.addEventListener('close', () => {
        const video = mediaContent.querySelector('video');
        if (video) {
            video.pause();
            video.removeAttribute('src');
            video.load();
        }
        mediaContent.replaceChildren();
    });
}
