// The presentation page: start the game inline on request (so a visit alone never pulls
// the game's ~100 MB of art), offer fullscreen, and enlarge screenshots on click.

const player = document.getElementById("player")!;
const fullscreen = document.getElementById("fullscreen") as HTMLButtonElement;
let frame: HTMLIFrameElement | null = null;

function startGame() {
  if (!frame) {
    frame = document.createElement("iframe");
    frame.src = "./play/";
    frame.title = "محتسب";
    frame.allow = "fullscreen; autoplay";
    frame.allowFullscreen = true;
    player.replaceChildren(frame);
    player.classList.add("is-playing");
    fullscreen.hidden = !document.fullscreenEnabled;
  }
  player.scrollIntoView({ behavior: "smooth", block: "center" });
  frame.focus();
}

for (const trigger of document.querySelectorAll<HTMLElement>("[data-start]")) {
  trigger.addEventListener("click", (event) => {
    event.preventDefault();
    startGame();
  });
}

fullscreen.addEventListener("click", () => {
  void player.requestFullscreen?.().then(() => frame?.focus());
});

const zoom = document.getElementById("zoom") as HTMLDialogElement;
const zoomImage = zoom.querySelector("img")!;
for (const image of document.querySelectorAll<HTMLImageElement>("img[data-zoom]")) {
  image.addEventListener("click", () => {
    zoomImage.src = image.currentSrc || image.src;
    zoomImage.alt = image.alt;
    zoom.showModal();
  });
}
// A click on the backdrop (outside the picture) closes it.
zoom.addEventListener("click", (event) => {
  if (event.target === zoom) zoom.close();
});
