import { CollisionSystem } from "./CollisionSystem.js";

const MIN_VALUE = 0;
const MAX_VALUE = 100;

function normalizeAngle(angle) {
  return ((angle % 360) + 360) % 360;
}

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
    this.loadPuzzle(puzzle);
  }

  loadPuzzle(puzzle) {
    this.puzzle = puzzle;
    this.value = puzzle.initialValue;
    this.status = "active";
    this.message = puzzle.clue;
    this.hasAdjusted = false;
    this.motorEnabled = { A: false, B: false };
    this.gearAngle = 0;
    this.timerStarted = false;
    this.timerRemaining = puzzle.timeLimitSeconds || 0;
    this.windPhaseSeconds = 0;
    this.crosswindStrength = puzzle.crosswind ? 0.75 : 0;
    this.cableSway = 0;
    this.collisionSystem = new CollisionSystem();
    this.collision = null;
    this.gondolaPositions = { A: 0.13, B: 0.74 };
    return this.getState();
  }

  restart() {
    return this.loadPuzzle(this.puzzle);
  }

  adjust(amount) {
    if (this.status !== "active" && this.status !== "rings") {
      return this.getState();
    }

    this.setValue(this.value + amount);
    return this.getState();
  }

  setValue(value) {
    if (this.status !== "active" && this.status !== "rings") {
      return this.getState();
    }

    if (!Number.isFinite(value)) {
      throw new TypeError("Potentiometer value must be a finite number.");
    }

    this.value = Math.min(MAX_VALUE, Math.max(MIN_VALUE, Math.round(value)));
    this.hasAdjusted = true;
    if (this.status === "rings") {
      this.message = Math.abs(this.value - this.puzzle.targetValue) <= this.getBalanceTolerance()
        ? this.puzzle.windHoldMessage
        : this.puzzle.windWarningMessage;
    } else if (this.value === this.puzzle.targetValue) {
      this.message = this.puzzle.targetMessage;
    } else {
      this.message = this.value < this.puzzle.targetValue
        ? "Motor A is below its reference share. Move the wiper right; Motor B will give up the same amount of voltage."
        : "Motor A is above its reference share. Move the wiper left; the voltage will return to Motor B.";
    }
    return this.getState();
  }

  setMotorRunning(motorId, running) {
    if (motorId !== "A" && motorId !== "B") {
      throw new RangeError(`Unknown motor: ${motorId}`);
    }
    if (typeof running !== "boolean") {
      throw new TypeError("Motor running state must be a boolean.");
    }
    if ((this.status === "solved" || this.status === "failed") && running) {
      throw new RangeError("This level has ended; restart it before starting a motor.");
    }

    const voltageSplit = calculateMotorVoltageSplit(this.value, this.puzzle.busVoltage);
    const motorVoltage = motorId === "A" ? voltageSplit.motorAVoltage : voltageSplit.motorBVoltage;
    if (running && motorVoltage <= 0) {
      throw new RangeError(`Motor ${motorId} cannot start without voltage.`);
    }

    this.motorEnabled[motorId] = running;
    this.startTimedRunIfReady();
    return this.getState();
  }

  runTest() {
    if (this.status !== "active") {
      return this.getState();
    }

    const difference = Math.abs(this.value - this.puzzle.targetValue);
    if (difference <= this.puzzle.tolerance) {
      this.status = this.puzzle.ringPuzzleEnabled ? "rings" : "solved";
      if (this.status === "rings") {
        this.message = this.puzzle.gearUnlockMessage || "The voltage split holds. The coupled gears unlock.";
        this.startTimedRunIfReady();
      } else {
        this.motorEnabled.A = false;
        this.motorEnabled.B = false;
        this.message = this.puzzle.successMessage;
      }
    } else {
      const { motorAVoltage, motorBVoltage } = calculateMotorVoltageSplit(this.value, this.puzzle.busVoltage);
      this.message = `Targets do not match yet: Motor A has ${motorAVoltage.toFixed(2)} V and Motor B has ${motorBVoltage.toFixed(2)} V. Adjust toward ${this.puzzle.targetValue}%, then test again.`;
    }

    return this.getState();
  }

  advance(deltaSeconds) {
    if (this.status === "solved" || this.status === "failed") {
      return this.getState();
    }
    if (!Number.isFinite(deltaSeconds)) {
      throw new TypeError("Gear simulation time must be a finite number.");
    }
    if (deltaSeconds < 0) {
      throw new RangeError("Gear simulation time cannot be negative.");
    }

    const frameSeconds = Math.min(deltaSeconds, 0.1);
    this.advanceGondolas(frameSeconds);
    const hasTimer = this.puzzle.timeLimitSeconds > 0;
    if (this.status === "rings" && hasTimer && this.timerStarted) {
      this.timerRemaining = Math.max(0, this.timerRemaining - frameSeconds);
    }

    const motorsReady = this.puzzle.dualLaneTargets
      ? this.motorEnabled.A && this.motorEnabled.B
      : this.motorEnabled.A || this.motorEnabled.B;
    if (this.puzzle.crosswind && this.status === "rings" && this.timerStarted) {
      this.windPhaseSeconds += frameSeconds;
      this.crosswindStrength = 0.55 + 0.45 * ((Math.sin(this.windPhaseSeconds * 1.35) + 1) / 2);
      this.advanceCableSway(frameSeconds, motorsReady);
    }

    if (this.puzzle.crosswind) {
      this.collision = this.collisionSystem.detectSceneCollision({
        upperCableY: 0.3 + this.cableSway * 0.0004,
        lowerCableY: 0.38 - this.cableSway * 0.0004,
        gondolas: {
          A: {
            label: "Uphill gondola",
            cableId: "upper",
            left: this.gondolaPositions.A,
            cableY: 0.3 + this.cableSway * 0.0004,
            drift: this.cableSway * 0.00035,
          },
          B: {
            label: "Return gondola",
            cableId: "lower",
            left: this.gondolaPositions.B,
            cableY: 0.38 - this.cableSway * 0.0004,
            drift: -this.cableSway * 0.00035,
          },
        },
      });
      if (this.collision) {
        this.status = "failed";
        this.motorEnabled.A = false;
        this.motorEnabled.B = false;
        this.message = this.puzzle.collisionFailureMessages[this.collision.type];
        this.collision = { ...this.collision, message: this.message };
        return this.getState();
      }
    }

    if (this.status !== "rings") {
      return this.getState();
    }

    if (motorsReady && (!hasTimer || this.timerStarted)) {
      const voltageSplit = calculateMotorVoltageSplit(this.value, this.puzzle.busVoltage);
      const motorAShare = this.motorEnabled.A ? voltageSplit.motorAVoltage / this.puzzle.busVoltage : 0;
      const motorBShare = this.motorEnabled.B ? voltageSplit.motorBVoltage / this.puzzle.busVoltage : 0;
      const gearSpeed = (motorAShare - motorBShare) * this.puzzle.maxGearDegreesPerSecond;
      this.gearAngle = normalizeAngle(this.gearAngle + gearSpeed * frameSeconds);
    }

    if (this.cableSway >= 100) {
      this.status = "failed";
      this.motorEnabled.A = false;
      this.motorEnabled.B = false;
      this.message = this.puzzle.crosswindFailureMessage;
    } else if (this.getRingStates().every((ring) => ring.aligned)) {
      this.status = "solved";
      this.motorEnabled.A = false;
      this.motorEnabled.B = false;
      this.message = this.puzzle.successMessage;
    } else if (hasTimer && this.timerStarted && this.timerRemaining <= 0) {
      this.status = "failed";
      this.motorEnabled.A = false;
      this.motorEnabled.B = false;
      this.message = this.puzzle.timeoutMessage || "Time expired before the rings aligned. Restart the level and try again.";
    }

    return this.getState();
  }

  startTimedRunIfReady() {
    if (
      this.status === "rings"
      && this.puzzle.timeLimitSeconds > 0
      && !this.timerStarted
      && this.motorEnabled.A
      && this.motorEnabled.B
    ) {
      this.timerStarted = true;
      this.timerRemaining = this.puzzle.timeLimitSeconds;
    }
  }

  getBalanceTolerance() {
    return this.puzzle.balanceTolerancePercent || 0;
  }

  advanceGondolas(deltaSeconds) {
    const voltageSplit = calculateMotorVoltageSplit(this.value, this.puzzle.busVoltage);
    const upperSpeed = (1.19 / 12) * (voltageSplit.motorAVoltage / this.puzzle.busVoltage);
    const lowerSpeed = (1.19 / 12) * (voltageSplit.motorBVoltage / this.puzzle.busVoltage);
    const trackLength = 1.19;

    if (this.motorEnabled.A && voltageSplit.motorAVoltage > 0) {
      const progress = this.gondolaPositions.A + 0.09 + upperSpeed * deltaSeconds;
      this.gondolaPositions.A = -0.09 + (progress % trackLength);
    }
    if (this.motorEnabled.B && voltageSplit.motorBVoltage > 0) {
      const progress = 1.1 - this.gondolaPositions.B + lowerSpeed * deltaSeconds;
      this.gondolaPositions.B = 1.1 - (progress % trackLength);
    }
  }

  advanceCableSway(deltaSeconds, motorsReady) {
    const imbalance = Math.max(0, Math.abs(this.value - this.puzzle.targetValue) - this.getBalanceTolerance());
    if (motorsReady && imbalance === 0) {
      this.cableSway = Math.max(0, this.cableSway - 26 * deltaSeconds);
      return;
    }

    const swayRate = 16 + imbalance * 2 + (motorsReady ? 0 : 8);
    this.cableSway = Math.min(100, this.cableSway + swayRate * this.crosswindStrength * deltaSeconds);
  }

  getState() {
    const isAligned = Math.abs(this.value - this.puzzle.targetValue) <= this.getBalanceTolerance();
    const motorAShare = this.value / MAX_VALUE;
    const voltageSplit = calculateMotorVoltageSplit(this.value, this.puzzle.busVoltage);
    const targetVoltageSplit = calculateMotorVoltageSplit(this.puzzle.targetValue, this.puzzle.busVoltage);
    const motorA = this.getMotorTelemetry(voltageSplit.motorAVoltage, this.motorEnabled.A);
    const motorB = this.getMotorTelemetry(voltageSplit.motorBVoltage, this.motorEnabled.B);
    const motorAState = isAligned ? "balanced" : this.value < this.puzzle.targetValue ? "low" : "high";
    const motorBState = isAligned ? "balanced" : this.value < this.puzzle.targetValue ? "high" : "low";
    const rings = this.getRingStates();

    return {
      value: this.value,
      status: this.status,
      message: this.message,
      hasAdjusted: this.hasAdjusted,
      ringPuzzleEnabled: this.puzzle.ringPuzzleEnabled,
      dualLaneTargets: this.puzzle.dualLaneTargets || false,
      dualLaneEyebrow: this.puzzle.dualLaneEyebrow || "",
      dualLaneTitle: this.puzzle.dualLaneTitle || "",
      timerStarted: this.timerStarted,
      timerRemaining: this.timerRemaining,
      timeLimitSeconds: this.puzzle.timeLimitSeconds || 0,
      crosswindEnabled: Boolean(this.puzzle.crosswind),
      crosswindStrength: this.crosswindStrength,
      cableSway: this.cableSway,
      collision: this.collision,
      balanceTolerancePercent: this.getBalanceTolerance(),
      gondolaPositions: { ...this.gondolaPositions },
      targetValue: this.puzzle.targetValue,
      targetMotorAVoltage: targetVoltageSplit.motorAVoltage,
      targetMotorBVoltage: targetVoltageSplit.motorBVoltage,
      ...voltageSplit,
      motorBusVoltage: this.puzzle.busVoltage,
      wiperVoltage: this.puzzle.sensorReferenceVoltage * motorAShare,
      sheaveAngle: this.puzzle.sheaveAngleMax * motorAShare,
      motors: {
        A: { ...motorA, voltage: voltageSplit.motorAVoltage },
        B: { ...motorB, voltage: voltageSplit.motorBVoltage },
      },
      motorAState,
      motorBState,
      alignmentState: this.status === "solved" ? "calibrated" : isAligned ? "in-range" : "fault",
      gearAngle: this.gearAngle,
      rings,
      alignedRingCount: rings.filter((ring) => ring.aligned).length,
      level: this.puzzle.level,
      levelCount: this.puzzle.levelCount,
      location: this.puzzle.location,
      title: this.puzzle.title,
      eyebrow: this.puzzle.eyebrow,
      sceneCaption: this.puzzle.sceneCaption,
      environment: this.puzzle.environment,
      objective: this.puzzle.objective,
      sceneDescription: this.puzzle.sceneDescription,
      footerPrimary: this.puzzle.footerPrimary,
      footerSecondary: this.puzzle.footerSecondary,
      consoleEyebrow: this.puzzle.consoleEyebrow,
      consoleFootnote: this.puzzle.consoleFootnote,
    };
  }

  getRingStates() {
    const unlocked = this.status !== "active";
    return this.puzzle.rings.map((ring) => {
      const currentAngle = normalizeAngle(this.gearAngle * ring.gearRatio);
      const targetContact = this.collisionSystem.touchesRingTarget(
        currentAngle,
        ring.targetAngle,
        this.puzzle.ringTargetTolerance,
      );
      return {
        ...ring,
        currentAngle,
        targetContact,
        aligned: unlocked && targetContact,
      };
    });
  }

  getMotorTelemetry(voltage, enabled) {
    const commandPercent = this.puzzle.busVoltage > 0
      ? (voltage / this.puzzle.busVoltage) * MAX_VALUE
      : 0;
    const running = enabled && voltage > 0;
    return {
      voltage,
      enabled,
      running,
      status: !enabled ? "stopped" : running ? "running" : "no-power",
      commandPercent,
      speedPercent: running ? commandPercent : 0,
      rpm: running ? Math.round((commandPercent / MAX_VALUE) * this.puzzle.maxMotorRPM) : 0,
    };
  }
}
