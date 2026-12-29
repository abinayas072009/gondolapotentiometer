import { Game } from "./game/Game.js";
import { openingPuzzle } from "./game/puzzles.js";
import { AmbientAudio } from "./ui/AmbientAudio.js";
import { GameUI } from "./ui/GameUI.js";

const game = new Game(openingPuzzle);
const ui = new GameUI(
  {
    slider: document.querySelector("#potentiometer-slider"),
    potentiometerValue: document.querySelector("#potentiometer-value"),
    motorAVoltage: document.querySelector("#motor-a-voltage"),
    motorBVoltage: document.querySelector("#motor-b-voltage"),
    motorBusVoltage: document.querySelector("#motor-bus-voltage"),
    wiperVoltage: document.querySelector("#wiper-voltage"),
    sheaveAngle: document.querySelector("#sheave-angle"),
    levelNumber: document.querySelector("#level-number"),
    levelCount: document.querySelector(".level-count__total"),
    location: document.querySelector("#level-location"),
    levelObjective: document.querySelector("#level-objective"),
    lessonGuide: document.querySelector("#lesson-guide"),
    lessonStepLabel: document.querySelector("#lesson-step-label"),
    lessonPrompt: document.querySelector("#lesson-prompt"),
    lessonSteps: [
      {
        container: document.querySelector("#lesson-step-1"),
        status: document.querySelector("#lesson-step-1-status"),
      },
      {
        container: document.querySelector("#lesson-step-2"),
        status: document.querySelector("#lesson-step-2-status"),
      },
      {
        container: document.querySelector("#lesson-step-3"),
        status: document.querySelector("#lesson-step-3-status"),
      },
    ],
    lessonProgress: document.querySelector("#lesson-progress"),
    lessonProgressFill: document.querySelector("#lesson-progress-fill"),
    lessonProgressLabel: document.querySelector("#lesson-progress-label"),
    motorAStatus: document.querySelector("#motor-a-status"),
    motorAState: document.querySelector("#motor-a-state"),
    motorBStatus: document.querySelector("#motor-b-status"),
    motorBState: document.querySelector("#motor-b-state"),
    sensorStatus: document.querySelector("#sensor-status"),
    sensorStatusLabel: document.querySelector("#sensor-status-label"),
    consoleState: document.querySelector("#console-state"),
    scene: document.querySelector(".scene"),
    ringPuzzle: document.querySelector("#ring-puzzle"),
    ringPuzzleState: document.querySelector("#ring-puzzle-state"),
    ringPuzzleMessage: document.querySelector("#ring-puzzle-message"),
    ringProgressLabel: document.querySelector("#ring-progress-label"),
    ringProgress: document.querySelector("#ring-progress"),
    ringProgressFill: document.querySelector("#ring-progress-fill"),
    rings: [
      {
        card: document.querySelector("#ring-one-card"),
        dial: document.querySelector("#ring-one-dial"),
        needle: document.querySelector("#ring-one-dial .gear-ring__needle"),
        current: document.querySelector("#ring-one-current"),
        target: document.querySelector("#ring-one-target"),
        status: document.querySelector("#ring-one-state"),
      },
      {
        card: document.querySelector("#ring-two-card"),
        dial: document.querySelector("#ring-two-dial"),
        needle: document.querySelector("#ring-two-dial .gear-ring__needle"),
        current: document.querySelector("#ring-two-current"),
        target: document.querySelector("#ring-two-target"),
        status: document.querySelector("#ring-two-state"),
      },
      {
        card: document.querySelector("#ring-three-card"),
        dial: document.querySelector("#ring-three-dial"),
        needle: document.querySelector("#ring-three-dial .gear-ring__needle"),
        current: document.querySelector("#ring-three-current"),
        target: document.querySelector("#ring-three-target"),
        status: document.querySelector("#ring-three-state"),
      },
    ],
    motors: {
      A: {
        card: document.querySelector("#motor-a-control"),
        status: document.querySelector("#motor-a-run-state"),
        rpm: document.querySelector("#motor-a-rpm"),
        command: document.querySelector("#motor-a-command"),
        speedTrack: document.querySelector("#motor-a-speed-track"),
        speedFill: document.querySelector("#motor-a-speed-fill"),
        toggleButton: document.querySelector("#motor-a-toggle"),
      },
      B: {
        card: document.querySelector("#motor-b-control"),
        status: document.querySelector("#motor-b-run-state"),
        rpm: document.querySelector("#motor-b-rpm"),
        command: document.querySelector("#motor-b-command"),
        speedTrack: document.querySelector("#motor-b-speed-track"),
        speedFill: document.querySelector("#motor-b-speed-fill"),
        toggleButton: document.querySelector("#motor-b-toggle"),
      },
    },
    testButton: document.querySelector("#test-button"),
    message: document.querySelector("#message"),
  },
  {
    onAdjust: (value) => ui.render(game.setValue(value)),
    onMotorToggle: (motorId, running) => ui.render(game.setMotorRunning(motorId, running)),
    onAdvance: (deltaSeconds) => game.advance(deltaSeconds),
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
