
// Interactive experience timeline

document.addEventListener("DOMContentLoaded", function () {

    const switcher = document.getElementById("experience-switcher");

    if (!switcher || switcher.classList.contains("is-ready")) {
        return;
    }

    const buttons = switcher.querySelectorAll(".experience-option");
    const panels = switcher.querySelectorAll(".experience-panel");
    const controls = switcher.querySelector(".experience-controls");

    const previous = document.getElementById("experience-prev");
    const next = document.getElementById("experience-next");
    const counter = document.getElementById("experience-count");

    if (!buttons.length || buttons.length !== panels.length ||
        !controls || !previous || !next || !counter) {
        console.error("Experience timeline elements are missing.");
        return;
    }

    let current = 0;


    // Display the selected work experience

    function showExperience(index) {

        if (index < 0) {
            index = panels.length - 1;
        }

        if (index >= panels.length) {
            index = 0;
        }

        current = index;

        for (let i = 0; i < panels.length; i++) {

            buttons[i].hidden = false;

            buttons[i].setAttribute(
                "aria-expanded",
                i === current ? "true" : "false"
            );

            panels[i].classList.remove("experience-enter");
            panels[i].hidden = i !== current;

        }

        panels[current].classList.add("experience-enter");

        counter.textContent =
            (current + 1) + " / " + panels.length;

    }


    // Clickable timeline buttons

    for (let i = 0; i < buttons.length; i++) {

        buttons[i].addEventListener("click", function () {
            showExperience(i);
        });

    }


    // Previous and next buttons

    previous.addEventListener("click", function () {
        showExperience(current - 1);
    });

    next.addEventListener("click", function () {
        showExperience(current + 1);
    });


    // Initialize timeline

    switcher.classList.add("is-ready");

    controls.hidden = false;

    showExperience(0);

});
