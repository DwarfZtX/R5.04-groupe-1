"use strict";

function afficherMiniatures() {
    const images = document.querySelectorAll("img[data-youtube-id]");

    for (let i = 0; i < images.length; i++) {
        const image = images[i];
        const youtubeId = image.dataset.youtubeId;

        if (!youtubeId) {
            continue;
        }

        image.addEventListener("error", erreurMiniature, { once: true });

        image.loading = "lazy";
        image.src = "https://i.ytimg.com/vi/"
            + encodeURIComponent(youtubeId)
            + "/hqdefault.jpg";
    }
}

function erreurMiniature() {
    this.src = "./styles/img/example.png";
}