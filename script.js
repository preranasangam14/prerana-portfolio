const links = window.PORTFOLIO_LINKS || {};

document.querySelectorAll('[data-link]').forEach((anchor) => {

    const value = links[anchor.dataset.link];

    if (typeof value !== 'string' || !value.trim()) {
        return;
    }

    const url = new URL(value, document.baseURI);

    if (!['http:', 'https:', 'mailto:', 'file:'].includes(url.protocol)) {
        return;
    }

    anchor.href = value;
    anchor.hidden = false;

    if (url.protocol === 'https:' && url.origin !== location.origin) {
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
    }

});


// Hide the contact placeholder when links are available

const placeholder = document.querySelector('.contact-placeholder');

if (document.querySelector('.contact-links a:not([hidden])')) {
    placeholder.hidden = true;
}


// Automatically update the footer year

document.getElementById('year').textContent =
    new Date().getFullYear();


// Mobile navigation

const toggle = document.querySelector('.menu-toggle');
const nav = document.getElementById('navigation');

const narrow = window.matchMedia('(max-width: 620px)');


function setMenu(open) {

    nav.classList.toggle('is-closed', narrow.matches && !open);

    toggle.setAttribute('aria-expanded', String(open));

    toggle.querySelector('span').textContent = open ? '−' : '+';

}


function updateMenu() {

    toggle.hidden = !narrow.matches;

    setMenu(!narrow.matches);

}


toggle.addEventListener('click', () => {

    const isOpen = toggle.getAttribute('aria-expanded') === 'true';

    setMenu(!isOpen);

});


nav.querySelectorAll('a').forEach((anchor) => {

    anchor.addEventListener('click', () => {

        if (narrow.matches) {
            setMenu(false);
        }

    });

});


document.addEventListener('keydown', (event) => {

    if (
        event.key === 'Escape' &&
        narrow.matches &&
        toggle.getAttribute('aria-expanded') === 'true'
    ) {

        setMenu(false);
        toggle.focus();

    }

});


narrow.addEventListener('change', updateMenu);

updateMenu();


// Page navigation and smooth transitions

const pages = Array.from(
    document.querySelectorAll('main > section')
);

const pageIds = pages.map((page) => page.id);

const pageControls = document.querySelector('.page-controls');

const prevPage = document.getElementById('page-prev');
const nextPage = document.getElementById('page-next');
const pageCount = document.getElementById('page-count');

const reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
);

let activePage = -1;
let transition;


// Get the current page from the URL

function pageIndex() {

    const index = pageIds.indexOf(location.hash.slice(1));

    if (index < 0) {
        return 0;
    }

    return index;

}


// Display the selected page

function renderPage(index, focusHeading) {

    pages.forEach((page, i) => {

        page.hidden = i !== index;

    });

    activePage = index;


    // Update the active navigation link

    nav.querySelectorAll('a').forEach((link) => {

        if (link.hash === '#' + pageIds[index]) {

            link.setAttribute('aria-current', 'page');

        } else {

            link.removeAttribute('aria-current');

        }

    });


    // Update previous and next page links

    prevPage.href =
        '#' + pageIds[Math.max(0, index - 1)];

    nextPage.href =
        '#' + pageIds[Math.min(pages.length - 1, index + 1)];


    // Disable navigation at the first and last pages

    prevPage.setAttribute(
        'aria-disabled',
        String(index === 0)
    );

    nextPage.setAttribute(
        'aria-disabled',
        String(index === pages.length - 1)
    );

    prevPage.tabIndex = index === 0 ? -1 : 0;

    nextPage.tabIndex =
        index === pages.length - 1 ? -1 : 0;


    // Update the page counter

    pageCount.textContent =
        String(index + 1).padStart(2, '0') +
        ' / ' +
        String(pages.length).padStart(2, '0');


    // Reset the scroll position when changing pages

    window.scrollTo({
        top: 0,
        behavior: 'instant'
    });


    // Accessibility: focus the new page heading

    if (focusHeading) {

        const heading = pages[index].querySelector('h1, h2');

        heading.tabIndex = -1;

        heading.focus({
            preventScroll: true
        });

    }

}


// Switch between pages with a smooth animation

function showPage(index, focusHeading = false) {

    if (index === activePage) {
        return;
    }

    if (transition) {
        transition.skipTransition();
    }


    // Use the browser's View Transition API when supported

    if (document.startViewTransition && !reduceMotion.matches) {

        transition = document.startViewTransition(() => {

            renderPage(index, focusHeading);

        });

        const current = transition;

        current.finished.then(() => {

            if (transition === current) {
                transition = null;
            }

        });

    } else {

        // Fallback animation for other browsers

        renderPage(index, focusHeading);

        if (!reduceMotion.matches) {

            const page = pages[index];

            page.classList.remove('enter-panel');

            void page.offsetWidth;

            page.classList.add('enter-panel');

        }

    }

}


// Initialize page navigation

document.documentElement.classList.add('paged');

pageControls.hidden = false;

renderPage(pageIndex(), false);


// Handle navigation link clicks

document.addEventListener('click', (event) => {

    const link = event.target.closest('a[href^="#"]');

    if (
        !link ||
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0
    ) {
        return;
    }

    const index = pageIds.indexOf(link.hash.slice(1));

    if (index < 0) {
        return;
    }

    event.preventDefault();

    if (link.getAttribute('aria-disabled') === 'true') {
        return;
    }

    if (location.hash !== link.hash) {

        history.pushState(null, '', link.hash);

    }

    showPage(index, true);

});


// Support browser back and forward buttons

window.addEventListener('popstate', () => {

    showPage(pageIndex(), true);

});


window.addEventListener('hashchange', () => {

    if (pageIds.includes(location.hash.slice(1))) {

        showPage(pageIndex(), true);

    }

});


// Project navigation

const projects = Array.from(
    document.querySelectorAll('.projects > article')
);

const projectControls = document.querySelector('.project-controls');

const choices = document.querySelector('.project-choices');

let activeProject = 0;


// Automatically create a button for each project

const projectButtons = projects.map((project, index) => {

    const button = document.createElement('button');

    const projectName = project.querySelector('h3').textContent;

    button.type = 'button';

    button.textContent = projectName;

    button.setAttribute('aria-label', 'Show ' + projectName);

    button.addEventListener('click', () => {

        showProject(index);

    });

    choices.append(button);

    return button;

});


// Display the selected project

function showProject(index, animate = true) {

    activeProject = (index + projects.length) % projects.length;


    // Hide all other projects

    projects.forEach((project, i) => {

        project.hidden = i !== activeProject;

        project.classList.remove('enter-project');

        projectButtons[i].setAttribute(
            'aria-pressed',
            String(i === activeProject)
        );

    });


    // Animate the selected project

    if (animate && !reduceMotion.matches) {

        void projects[activeProject].offsetWidth;

        projects[activeProject].classList.add('enter-project');

    }


    // Update the project counter

    document.getElementById('project-count').textContent =
        (activeProject + 1) + ' / ' + projects.length;

}


// Initialize the project showcase

projectControls.hidden = false;

showProject(0, false);


// Previous project button

document.getElementById('project-prev').addEventListener('click', () => {

    showProject(activeProject - 1);

});


// Next project button

document.getElementById('project-next').addEventListener('click', () => {

    showProject(activeProject + 1);

});
