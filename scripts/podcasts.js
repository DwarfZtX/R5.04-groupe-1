"use strict";

let podcastSelectionne = null;

function readyPodcasts() {
  const items = document.querySelectorAll(".podcasts-episodes > .podcast-episode");
  const lecteur = document.querySelector("#podcast-audio");
  const episodes = Object.entries(podcasts);

  document.querySelector("#podcasts-list-title").textContent =
    "Les " + episodes.length + " podcasts";

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const bouton = item.querySelector(".podcast-select");
    const cle = bouton.dataset.podcast;

    if (!Object.hasOwn(podcasts, cle)) {
      item.hidden = true;
      continue;
    }

    const podcast = podcasts[cle];
    item.hidden = false;
    bouton.addEventListener("click", choisirPodcast);
    item.querySelector(".podcast-thumbnail").src = podcast.cover;
    item.querySelector(".podcast-episode-title").textContent = podcast.title;
    item.querySelector(".podcast-episode-number").textContent =
      episodes.findIndex((episode) => episode[0] === cle) + 1;
    item.querySelector(".podcast-episode-duration").textContent =
      podcast.duration || "Durée à venir";
  }

  lecteur.addEventListener("play", actualiserEtatPodcast);
  lecteur.addEventListener("pause", actualiserEtatPodcast);
  lecteur.addEventListener("ended", actualiserEtatPodcast);
  lecteur.addEventListener("loadedmetadata", afficherDureePodcast);
  lecteur.addEventListener("error", erreurPodcast);

  document
    .querySelector(".podcast-play")
    .addEventListener("click", lecturePodcast);
  document
    .querySelector(".podcast-previous")
    .addEventListener("click", podcastPrecedent);
  document
    .querySelector(".podcast-next")
    .addEventListener("click", podcastSuivant);
  document
    .querySelector(".podcast-progress")
    .addEventListener("input", avancerPodcast);
  lecteur.addEventListener("timeupdate", actualiserProgressionPodcast);
  lecteur.addEventListener("loadedmetadata", actualiserProgressionPodcast);
  lecteur.addEventListener("emptied", actualiserProgressionPodcast);

  if (episodes.length > 0) {
    afficherPodcast(episodes[0][0]);
  } else {
    document.querySelector(".podcast-title").textContent =
      "Aucun podcast disponible";
    lecteur.hidden = true;
  }
}

function choisirPodcast() {
  if (this.dataset.podcast === podcastSelectionne) return;

  const lecteur = document.querySelector("#podcast-audio");
  const reprendreLecture = !lecteur.paused && !lecteur.ended;
  afficherPodcast(this.dataset.podcast);

  if (reprendreLecture) {
    lecteur.play().catch(() => {
      actualiserEtatPodcast();
    });
  }
}

function afficherPodcast(cle) {
  if (!Object.hasOwn(podcasts, cle)) return;

  const podcast = podcasts[cle];
  const lecteur = document.querySelector("#podcast-audio");
  const cover = document.querySelector(".podcast-cover");

  lecteur.pause();
  podcastSelectionne = cle;
  cover.src = podcast.cover;
  cover.alt = "Pochette du podcast : " + podcast.title;
  document.querySelector(".podcast-vinyle").src = podcast.vinyle;
  document.querySelector(".podcast-title").textContent = podcast.title;
  document.querySelector(".podcast-text").textContent = podcast.text;
  document.querySelector(".podcast-message").textContent = "";
  document.title = podcast.title + " — Podcasts";

  lecteur.src = podcast.audio;
  lecteur.load();
  actualiserEtatPodcast();
}

function actualiserEtatPodcast() {
  const lecteur = document.querySelector("#podcast-audio");
  const boutonLecture = document.querySelector(".podcast-play");
  const enLecture = !lecteur.paused && !lecteur.ended;
  document
    .querySelector(".podcast-vinyle")
    .classList.toggle("en-lecture", enLecture);
  boutonLecture.setAttribute(
    "aria-label",
    enLecture ? "Mettre en pause" : "Lire le podcast",
  );
  boutonLecture.setAttribute("aria-pressed", String(enLecture));
  boutonLecture.querySelector("i").className = enLecture
    ? "fa-solid fa-pause"
    : "fa-solid fa-play";

  const cles = Object.keys(podcasts);
  const index = cles.indexOf(podcastSelectionne);

  document.querySelector(".podcast-previous").disabled = cles.length < 2;
  document.querySelector(".podcast-next").disabled = cles.length < 2;

  boutonLecture.disabled = index < 0;

  const boutons = document.querySelectorAll(".podcast-select");

  boutons.forEach((bouton) => {
    const selectionne = bouton.dataset.podcast === podcastSelectionne;
    bouton.setAttribute("aria-pressed", String(selectionne));
    bouton.closest(".podcast-episode").classList.toggle("active", selectionne);
  });
}

function afficherDureePodcast() {
  const lecteur = document.querySelector("#podcast-audio");
  if (!Number.isFinite(lecteur.duration)) return;

  const minutes = Math.floor(lecteur.duration / 60);
  const secondes = String(Math.floor(lecteur.duration % 60)).padStart(2, "0");

  document.querySelectorAll(".podcast-select").forEach((bouton) => {
    if (bouton.dataset.podcast === podcastSelectionne) {
      bouton.querySelector(".podcast-episode-duration").textContent =
        minutes + ":" + secondes + " min";
    }
  });
}

function erreurPodcast() {
  document.querySelector(".podcast-message").textContent =
    "Impossible de charger cet épisode. Vérifie le chemin du fichier audio.";
}

function lecturePodcast() {
  const lecteur = document.querySelector("#podcast-audio");
  if (lecteur.paused || lecteur.ended) {
    lecteur.play().catch(() => {
      document.querySelector(".podcast-message").textContent =
        "La lecture n’a pas pu démarrer. Réessaie avec le bouton Lecture.";
      actualiserEtatPodcast();
    });
  } else {
    lecteur.pause();
  }
}

function podcastPrecedent() {
  changerPodcast(-1);
}

function podcastSuivant() {
  changerPodcast(1);
}

function changerPodcast(direction) {
    const cles = Object.keys(podcasts);

    if (cles.length === 0) return;

    const index = (
        cles.indexOf(podcastSelectionne) + direction + cles.length
    ) % cles.length;

    const lecteur = document.querySelector("#podcast-audio");
    const reprendreLecture = !lecteur.paused && !lecteur.ended;

    afficherPodcast(cles[index]);

    if (reprendreLecture) {
        lecteur.play().catch(() => actualiserEtatPodcast());
    }
}

function formaterTempsPodcast(secondes) {
  if (!Number.isFinite(secondes) || secondes < 0) return "--:--";
  const minutes = Math.floor(secondes / 60);
  return minutes + ":" + String(Math.floor(secondes % 60)).padStart(2, "0");
}

function actualiserProgressionPodcast() {
  const lecteur = document.querySelector("#podcast-audio");
  const barre = document.querySelector(".podcast-progress");
  const dureeValide = Number.isFinite(lecteur.duration) && lecteur.duration > 0;
  const progression = dureeValide
    ? (lecteur.currentTime / lecteur.duration) * 100
    : 0;

  barre.disabled = !dureeValide;
  barre.value = progression;
  barre.style.setProperty("--progression", progression + "%");
  barre.setAttribute(
    "aria-valuetext",
    formaterTempsPodcast(lecteur.currentTime) +
      " sur " +
      formaterTempsPodcast(lecteur.duration),
  );
  document.querySelector(".podcast-current-time").textContent =
    formaterTempsPodcast(lecteur.currentTime);
  document.querySelector(".podcast-duration").textContent =
    formaterTempsPodcast(lecteur.duration);
}

function avancerPodcast() {
  const lecteur = document.querySelector("#podcast-audio");
  if (!Number.isFinite(lecteur.duration) || lecteur.duration <= 0) return;
  lecteur.currentTime = (Number(this.value) / 100) * lecteur.duration;
  actualiserProgressionPodcast();
}

document.addEventListener("DOMContentLoaded", readyPodcasts);
