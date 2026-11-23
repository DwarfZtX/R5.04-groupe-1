"use strict";

function readyInterviews() {
    const sections = document.querySelectorAll(
        ".section-interviews[data-section]"
    );

    for (let i = 0; i < sections.length; i++) {
        const section = sections[i];
        const sectionId = section.dataset.section;

        if (!Object.hasOwn(axes, sectionId)) {
            continue;
        }

        const data = axes[sectionId];
        const cartes = section.querySelectorAll(".article-interviews");

        for (let j = 0; j < cartes.length; j++) {
            const video = data.video[j + 1];

            if (!video) {
                continue;
            }

            const image = cartes[j].querySelector("img");
            const titre = cartes[j].querySelector("h3");

            image.dataset.youtubeId = video.youtubeId;
            image.alt = "Interview de " + video.title;
            titre.textContent = video.title;
        }
    }

    afficherMiniatures();
}

document.addEventListener("DOMContentLoaded", readyInterviews);