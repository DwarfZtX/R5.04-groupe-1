"use strict";

function readyAxes() {
    const params = new URLSearchParams(window.location.search);
    const section = params.get("section");
    const liens = document.querySelectorAll(".axes_link");

    if (!Object.hasOwn(axes, section)) {
        document.querySelector(".axes_title").textContent =
            "Section introuvable";

        liens.forEach((lien) => {
            lien.hidden = true;
        });

        return;
    }

    const data = axes[section];

    document.title = data.title;
    document.querySelector(".axes_title").textContent = data.title;
    document.querySelector(".axes_text").textContent = data.description;

    const videos = Object.entries(data.video);

    for (let i = 0; i < liens.length; i++) {
        const lien = liens[i];

        if (!videos[i]) {
            lien.hidden = true;
            continue;
        }

        const videoId = videos[i][0];
        const video = videos[i][1];

        lien.hidden = false;

        lien.querySelector(".axes_article_title").textContent =
            video.title;

        lien.querySelector(".axes_article_text").textContent =
            video.subtitle;

        lien.href = "./interviews-video.html?section="
            + encodeURIComponent(section)
            + "&video=" + encodeURIComponent(videoId);

        const image = lien.querySelector(".axes_article_img");

        image.dataset.youtubeId = video.youtubeId;
        image.alt = "Interview de " + video.title;
    }

    afficherMiniatures();
}

document.addEventListener("DOMContentLoaded", readyAxes);