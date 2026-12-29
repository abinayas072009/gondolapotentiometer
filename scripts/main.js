import { Game } from "./game/Game.js";
import { openingPuzzle } from "./game/puzzles.js";
import { AmbientAudio } from "./ui/AmbientAudio.js";
import { GameUI } from "./ui/GameUI.js";

const game = new Game(openingPuzzle);
const ui = new GameUI(
  {
    decreaseButton: document.querySelector("#decrease-button"),
    increaseButton: document.querySelector("#increase-button"),
    testButton: document.querySelector("#test-button"),
    message: document.querySelector("#message"),
    signalFill: document.querySelector("#signal-fill"),
    signalTrack: document.querySelector("#signal-track"),
    signalValue: document.querySelector("#signal-value"),
    statusLight: document.querySelector("#status-light"),
  },
  {
    step: openingPuzzle.step,
    onAdjust: (amount) => ui.render(game.adjust(amount)),
    onTest: () => ui.render(game.runTest()),
  },
);

const titleScreen = document.querySelector("#title-screen");
const gameScreen = document.querySelector("#game-screen");
const instructionsDialog = document.querySelector("#instructions-dialog");
const soundToggle = document.querySelector("#sound-toggle");
const soundLabel = document.querySelector("#sound-label");
const volumeControl = document.querySelector("#volume-control");
const volumeValue = document.querySelector("#volume-value");
const ambientAudio = new AmbientAudio();

document.querySelector("#play-button").addEventListener("click", () => {
  titleScreen.hidden = true;
  gameScreen.hidden = false;
});

document.querySelector("#return-button").addEventListener("click", () => {
  gameScreen.hidden = true;
  titleScreen.hidden = false;
});

document.querySelector("#instructions-button").addEventListener("click", () => {
  instructionsDialog.showModal();
});

document.querySelector("#close-instructions").addEventListener("click", () => {
  instructionsDialog.close();
});

document.querySelector("#instructions-continue").addEventListener("click", () => {
  instructionsDialog.close();
});

if (ambientAudio.supported) {
  soundToggle.addEventListener("click", async () => {
    try {
      const enabled = await ambientAudio.toggle();
      soundToggle.setAttribute("aria-pressed", String(enabled));
      soundLabel.textContent = enabled ? "Ambience on" : "Ambience off";
    } catch (error) {
      soundLabel.textContent = "Audio unavailable";
      soundToggle.disabled = true;
      volumeControl.disabled = true;
      console.error("Could not change ambient audio state.", error);
    }
  });

  volumeControl.addEventListener("input", () => {
    const value = Number(volumeControl.value);
    ambientAudio.setVolume(value);
    volumeValue.textContent = String(value);
  });
} else {
  soundLabel.textContent = "Audio unavailable";
  soundToggle.disabled = true;
  volumeControl.disabled = true;
}

ui.render(game.getState());
