import { Game } from "./game/Game.js";
import { campaignPuzzles } from "./game/puzzles.js";
import { AmbientAudio } from "./ui/AmbientAudio.js";
import { GameUI } from "./ui/GameUI.js";

const titleScreen = document.querySelector("#title-screen");
const gameScreen = document.querySelector("#game-screen");
const game = new Game(campaignPuzzles[0]);
const ui = new GameUI(
  {
    slider: document.querySelector("#potentiometer-slider"),
    sliderReferenceMark: document.querySelector("#slider-reference-mark"),
    sliderReferenceLabel: document.querySelector("#slider-reference-label"),
    gameScreen: document.querySelector("#game-screen"),
    stageEyebrow: document.querySelector("#stage-eyebrow"),
    stageTitle: document.querySelector("#stage-title"),
    sceneCaption: document.querySelector("#scene-caption"),
    footerPrimary: document.querySelector("#footer-primary"),
    footerSecondary: document.querySelector("#footer-secondary"),
    consoleEyebrow: document.querySelector("#console-eyebrow"),
    consoleFootnote: document.querySelector("#console-footnote"),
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
    nextLevelButton: document.querySelector("#next-level-button"),
    dualLaneBriefing: document.querySelector("#dual-lane-briefing"),
    dualLaneEyebrow: document.querySelector("#dual-lane-eyebrow"),
    dualLaneTitle: document.querySelector("#dual-lane-title"),
    dualLaneInstructions: document.querySelector("#dual-lane-instructions"),
    crosswindState: document.querySelector("#crosswind-state"),
    crosswindHint: document.querySelector("#crosswind-hint"),
    crosswindStrength: document.querySelector("#crosswind-strength"),
    cableSwayValue: document.querySelector("#cable-sway-value"),
    cableSwayTrack: document.querySelector("#cable-sway-track"),
    cableSwayFill: document.querySelector("#cable-sway-fill"),
    laneTargets: {
      A: {
        card: document.querySelector("#lane-a-card"),
        share: document.querySelector("#lane-a-share"),
        target: document.querySelector("#lane-a-target"),
        live: document.querySelector("#lane-a-live"),
        status: document.querySelector("#lane-a-state"),
      },
      B: {
        card: document.querySelector("#lane-b-card"),
        share: document.querySelector("#lane-b-share"),
        target: document.querySelector("#lane-b-target"),
        live: document.querySelector("#lane-b-live"),
        status: document.querySelector("#lane-b-state"),
      },
    },
    motorAStatus: document.querySelector("#motor-a-status"),
    motorAState: document.querySelector("#motor-a-state"),
    motorBStatus: document.querySelector("#motor-b-status"),
    motorBState: document.querySelector("#motor-b-state"),
    sensorStatus: document.querySelector("#sensor-status"),
    sensorStatusLabel: document.querySelector("#sensor-status-label"),
    consoleState: document.querySelector("#console-state"),
    scene: document.querySelector(".scene"),
    ringPuzzle: document.querySelector("#ring-puzzle"),
    ringPuzzleEyebrow: document.querySelector("#ring-puzzle-eyebrow"),
    ringPuzzleTitle: document.querySelector("#ring-puzzle-title"),
    ringPuzzleState: document.querySelector("#ring-puzzle-state"),
    ringPuzzleMessage: document.querySelector("#ring-puzzle-message"),
    ringTimer: document.querySelector("#ring-timer"),
    ringTimerValue: document.querySelector("#ring-timer-value"),
    ringTimerTrack: document.querySelector("#ring-timer-track"),
    ringTimerFill: document.querySelector("#ring-timer-fill"),
    retryLevelTwoButton: document.querySelector("#retry-level-two"),
    endScreen: document.querySelector("#end-screen"),
    endScreenEyebrow: document.querySelector("#end-screen-eyebrow"),
    endScreenTitle: document.querySelector("#end-screen-title"),
    endScreenMessage: document.querySelector("#end-screen-message"),
    endScreenRetry: document.querySelector("#end-screen-retry"),
    endScreenReplay: document.querySelector("#end-screen-replay"),
    endScreenMenu: document.querySelector("#end-screen-menu"),
    ringProgressLabel: document.querySelector("#ring-progress-label"),
    ringDriveNote: document.querySelector("#ring-drive-note"),
    ringProgress: document.querySelector("#ring-progress"),
    ringProgressFill: document.querySelector("#ring-progress-fill"),
    rings: [
      {
        card: document.querySelector("#ring-one-card"),
        dial: document.querySelector("#ring-one-dial"),
        targetMarker: document.querySelector("#ring-one-dial .gear-ring__target"),
        needle: document.querySelector("#ring-one-dial .gear-ring__needle"),
        current: document.querySelector("#ring-one-current"),
        target: document.querySelector("#ring-one-target"),
        status: document.querySelector("#ring-one-state"),
      },
      {
        card: document.querySelector("#ring-two-card"),
        dial: document.querySelector("#ring-two-dial"),
        targetMarker: document.querySelector("#ring-two-dial .gear-ring__target"),
        needle: document.querySelector("#ring-two-dial .gear-ring__needle"),
        current: document.querySelector("#ring-two-current"),
        target: document.querySelector("#ring-two-target"),
        status: document.querySelector("#ring-two-state"),
      },
      {
        card: document.querySelector("#ring-three-card"),
        dial: document.querySelector("#ring-three-dial"),
        targetMarker: document.querySelector("#ring-three-dial .gear-ring__target"),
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
    onNextLevel: (nextLevel) => {
      const puzzle = campaignPuzzles[nextLevel - 1];
      if (!puzzle) {
        throw new RangeError(`Unknown campaign level: ${nextLevel}`);
      }
      ui.render(game.loadPuzzle(puzzle));
    },
    onRetryLevel: () => ui.render(game.restart()),
    onReplay: () => ui.render(game.loadPuzzle(campaignPuzzles[0])),
    onReturnToMenu: () => {
      gameScreen.hidden = true;
      titleScreen.hidden = false;
      document.querySelector("#play-button").focus();
    },
  },
);

const instructionsDialog = document.querySelector("#instructions-dialog");
const soundToggle = document.querySelector("#sound-toggle");
const soundLabel = document.querySelector("#sound-label");
const gameSoundToggle = document.querySelector("#game-sound-toggle");
const gameSoundLabel = document.querySelector("#game-sound-label");
const volumeControl = document.querySelector("#volume-control");
const volumeValue = document.querySelector("#volume-value");
const gameVolumeControl = document.querySelector("#game-volume-control");
const gameVolumeValue = document.querySelector("#game-volume-value");
const ambientAudio = new AmbientAudio();

document.querySelector("#play-button").addEventListener("click", () => {
  ui.render(game.loadPuzzle(campaignPuzzles[0]));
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

const soundToggles = [soundToggle, gameSoundToggle];
const soundLabels = [soundLabel, gameSoundLabel];
const volumeControls = [volumeControl, gameVolumeControl];
const volumeValues = [volumeValue, gameVolumeValue];

function updateAudioControls(enabled) {
  soundToggles.forEach((toggle) => {
    toggle.setAttribute("aria-pressed", String(enabled));
  });
  soundLabels.forEach((label) => {
    label.textContent = enabled ? "Wind and cable ambience on" : "Wind and cable ambience off";
  });
}

if (ambientAudio.supported) {
  soundToggles.forEach((toggle) => {
    toggle.addEventListener("click", async () => {
      try {
        const enabled = await ambientAudio.toggle();
        updateAudioControls(enabled);
      } catch (error) {
        soundLabels.forEach((label) => {
          label.textContent = "Audio unavailable";
        });
        soundToggles.forEach((soundControl) => {
          soundControl.disabled = true;
        });
        volumeControls.forEach((volumeControlElement) => {
          volumeControlElement.disabled = true;
        });
        console.error("Could not change ambient audio state.", error);
      }
    });
  });

  volumeControls.forEach((control) => {
    control.addEventListener("input", () => {
      const value = Number(control.value);
      ambientAudio.setVolume(value);
      volumeControls.forEach((volumeControlElement) => {
        volumeControlElement.value = String(value);
      });
      volumeValues.forEach((valueLabel) => {
        valueLabel.textContent = String(value);
      });
    });
  });
} else {
  soundLabels.forEach((label) => {
    label.textContent = "Audio unavailable";
  });
  soundToggles.forEach((toggle) => {
    toggle.disabled = true;
  });
  volumeControls.forEach((control) => {
    control.disabled = true;
  });
}

ui.render(game.getState());
