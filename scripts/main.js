import { Game } from "./game/Game.js";
import { openingPuzzle } from "./game/puzzles.js";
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

ui.render(game.getState());
