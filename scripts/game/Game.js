const MIN_VALUE = 0;
const MAX_VALUE = 100;

export function calculateMotorVoltageSplit(positionPercent, busVoltage) {
  if (!Number.isFinite(positionPercent) || !Number.isFinite(busVoltage)) {
    throw new TypeError("Potentiometer position and bus voltage must be finite numbers.");
  }
  if (busVoltage < 0) {
    throw new RangeError("Motor bus voltage cannot be negative.");
  }

  const position = Math.min(MAX_VALUE, Math.max(MIN_VALUE, positionPercent));
  const motorAVoltage = busVoltage * (position / MAX_VALUE);
  return {
    motorAVoltage,
    motorBVoltage: busVoltage - motorAVoltage,
  };
}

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

    this.setValue(this.value + amount);
    return this.getState();
  }

  setValue(value) {
    if (this.status !== "active") {
      return this.getState();
    }

    if (!Number.isFinite(value)) {
      throw new TypeError("Potentiometer value must be a finite number.");
    }

    this.value = Math.min(MAX_VALUE, Math.max(MIN_VALUE, Math.round(value)));
    return this.getState();
  }

  runTest() {
    if (this.status !== "active") {
      return this.getState();
    }

    const difference = Math.abs(this.value - this.puzzle.targetValue);
    if (difference <= this.puzzle.tolerance) {
      this.status = "solved";
      this.message = "The 60 / 40 split holds. The sheave stops turning. Something knocks once from above the cabin.";
    } else {
      this.message = this.value < this.puzzle.targetValue
        ? "Motor A is underfed and Motor B is pulling harder. The cable shudders under the uneven split."
        : "Motor A is drawing too much voltage. Motor B's return channel is fading.";
    }

    return this.getState();
  }

  getState() {
    const isAligned = Math.abs(this.value - this.puzzle.targetValue) <= this.puzzle.tolerance;
    const motorAShare = this.value / MAX_VALUE;
    const voltageSplit = calculateMotorVoltageSplit(this.value, this.puzzle.busVoltage);
    const motorAState = isAligned ? "balanced" : this.value < this.puzzle.targetValue ? "low" : "high";
    const motorBState = isAligned ? "balanced" : this.value < this.puzzle.targetValue ? "high" : "low";

    return {
      value: this.value,
      status: this.status,
      message: this.message,
      ...voltageSplit,
      motorBusVoltage: this.puzzle.busVoltage,
      wiperVoltage: this.puzzle.sensorReferenceVoltage * motorAShare,
      sheaveAngle: this.puzzle.sheaveAngleMax * motorAShare,
      motorAState,
      motorBState,
      alignmentState: this.status === "solved" ? "calibrated" : isAligned ? "in-range" : "fault",
      level: this.puzzle.level,
      levelCount: this.puzzle.levelCount,
      location: this.puzzle.location,
    };
  }
}
