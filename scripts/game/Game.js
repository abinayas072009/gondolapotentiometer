const MIN_VALUE = 0;
const MAX_VALUE = 100;

export class Game {
  constructor(puzzle) {
    this.puzzle = puzzle;
    this.value = puzzle.initialValue;
    this.status = "active";
    this.message = puzzle.clue;
  }

  adjust(amount) {
    if (this.status !== "active") {
      return this.getState();
    }

    this.value = Math.min(MAX_VALUE, Math.max(MIN_VALUE, this.value + amount));
    return this.getState();
  }

  runTest() {
    if (this.status !== "active") {
      return this.getState();
    }

    const difference = Math.abs(this.value - this.puzzle.targetValue);
    if (difference <= this.puzzle.tolerance) {
      this.status = "solved";
      this.message = "Signal steady. The sheave stops turning. Something knocks once from above the cabin.";
    } else {
      this.message = this.value < this.puzzle.targetValue
        ? "Signal below reference. The cable hum deepens as the sheave turns."
        : "Signal above reference. A second needle moves, though that channel is disconnected.";
    }

    return this.getState();
  }

  getState() {
    return {
      value: this.value,
      status: this.status,
      message: this.message,
    };
  }
}
