"use strict";

function readyAxes() {
  const params = new URLSearchParams(window.location.search);
  const section = params.get("section");
  const liens = document.querySelectorAll(".axes_link");

  if (!Object.hasOwn(axes, section)) {
    document.querySelector(".axes_title").textContent = "Section introuvable";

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

    lien.querySelector(".axes_article_title").textContent = video.title;

    lien.querySelector(".axes_article_text").textContent = video.subtitle;

    lien.href =
      "./interviews-video.html?section=" +
      encodeURIComponent(section) +
      "&video=" +
      encodeURIComponent(videoId);

    lien.dataset.section = section;
    lien.dataset.video = videoId;
    lien.addEventListener("click", ouvrirVideo);

    const image = lien.querySelector(".axes_article_img");

    image.dataset.youtubeId = video.youtubeId;
    image.alt = "Interview de " + video.title;
  }

  afficherMiniatures();

  document.querySelector(".axes_retour")
    .addEventListener("click", retourAxes);

  const boutonRetour = document.querySelector(".video-retour");

  if (boutonRetour) {
    boutonRetour.addEventListener("click", fermerVideo);
  }
}

let carteOuverte = null;
let animationCarte = null;

function ouvrirVideo(event) {
  event.preventDefault();

  if (carteOuverte) {
    fermerVideo();
  }

  carteOuverte = this;

  const article = this.querySelector(".axes_article");
  const rectangle = article.getBoundingClientRect();

  const largeur = Math.min(window.innerWidth * 0.5, 1000);
  const gauche = 40;
  const haut = 120;

  const copie = article.cloneNode(true);

  copie.classList.add("carte-agrandie");

Object.assign(copie.style, {
    position: "fixed",
    left: rectangle.left + "px",
    top: rectangle.top + "px",
    width: rectangle.width + "px",
    margin: "0",
    boxSizing: "border-box",
    zIndex: "100",
    transform: "none",
    transition: "none",
  });

  document.body.appendChild(copie);

  rangerCartes(this);

  animationCarte = copie.animate(
    [
      {
        left: rectangle.left + "px",
        top: rectangle.top + "px",
        width: rectangle.width + "px",
      },
      {
        left: gauche + "px",
        top: haut + "px",
        width: largeur + "px",
      },
    ],
    {
      duration: 700,
      easing: "ease-in-out",
      fill: "forwards",
    },
  );
  const video = axes[this.dataset.section].video[this.dataset.video];

  animationCarte.finished.then(() => {
    if (!copie.isConnected) return;

    const image = copie.querySelector(".axes_article_img");
    const lecteur = document.createElement("iframe");

    lecteur.className = "carte-lecteur";
    lecteur.title = "Interview de " + video.title;
    lecteur.src = "https://www.youtube-nocookie.com/embed/"
        + encodeURIComponent(video.youtubeId)
        + "?controls=1";
    lecteur.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";

    image.replaceWith(lecteur);
  }).catch(() => {});

  document.querySelector(".axes_presentation").hidden = true;
}

function retourAxes(event) {
  if (carteOuverte) {
    event.preventDefault();
    fermerVideo();
    document.querySelector(".axes_retour").focus();
  }
}

function fermerVideo() {
  document.querySelector(".carte-agrandie")?.remove();

  document.querySelectorAll(".axes_link").forEach((lien) => {
    lien.classList.remove("carte-masquee");
  });

  carteOuverte = null;
  animationCarte = null;
  document.querySelector(".axes_presentation").hidden = false;

  document.body.classList.remove("lecture-ouverte", "rangement-en-cours");
}

function rangerCartes(selection) {
  const liens = document.querySelectorAll(".axes_link:not([hidden])");
  const positions = [];
  const animations = [];

  liens.forEach((lien) => {
    positions.push(lien.getBoundingClientRect());
  });

  let index = 0;

  liens.forEach((lien) => {
    if (lien === selection) {
      lien.classList.add("carte-masquee");
      return;
    }

    lien.style.setProperty("--colonne", index % 3);
    lien.style.setProperty("--ligne", Math.floor(index / 3));
    lien.style.setProperty(
      "--rotation-lecture",
      index % 2 === 0 ? "-10deg" : "12deg",
    );
    index++;
  });

  document.body.classList.add("lecture-ouverte", "rangement-en-cours");

  let ordre = 0;

  liens.forEach((lien, i) => {
    if (lien === selection) return;

    const arrivee = lien.getBoundingClientRect();
    const depart = positions[i];
    const rotation =
      getComputedStyle(lien).getPropertyValue("--rotation-lecture").trim() ||
      "0deg";

    const animation = lien.animate(
      [
        {
          transform:
            "translate(" +
            (depart.left - arrivee.left) +
            "px, " +
            (depart.top - arrivee.top) +
            "px) " +
            "rotate(" +
            rotation +
            ")",
        },
        {
          transform: "translate(0, 0) rotate(" + rotation + ")",
        },
      ],
      {
        duration: 1000,
        delay: ordre * 65,
        easing: "ease-in-out",
        fill: "backwards",
      },
    );

    animations.push(animation.finished);
    ordre++;
  });

  Promise.allSettled(animations).then(() => {
    if (carteOuverte === selection) {
      document.body.classList.remove("rangement-en-cours");
    }
  });
}

document.addEventListener("DOMContentLoaded", readyAxes);
