export class GameUI {
  constructor(elements, actions) {
    this.elements = elements;
    this.actions = actions;

    this.elements.slider.addEventListener("input", () => {
      this.actions.onAdjust(Number(this.elements.slider.value));
    });
    for (const [motorId, motorElements] of Object.entries(this.elements.motors)) {
      motorElements.toggleButton.addEventListener("click", () => {
        const enabled = motorElements.toggleButton.getAttribute("aria-pressed") === "true";
        this.actions.onMotorToggle(motorId, !enabled);
      });
    }
    this.elements.testButton.addEventListener("click", () => {
      this.actions.onTest();
    });
    this.motionFrame = null;
    this.lastFrameTime = null;
  }

  render(state) {
    const {
      value,
      status,
      message,
      motorAVoltage,
      motorBVoltage,
      motorBusVoltage,
      wiperVoltage,
      sheaveAngle,
      motorAState,
      motorBState,
      motors,
      alignmentState,
      level,
      levelCount,
      location,
      hasAdjusted,
      ringPuzzleEnabled,
      targetValue,
      rings,
      alignedRingCount,
    } = state;
    const isCalibrationLocked = status !== "active";
    const isSolved = status === "solved";

    this.elements.slider.value = String(value);
    this.elements.slider.style.setProperty("--value-position", `${value}%`);
    this.elements.potentiometerValue.textContent = `${value}%`;
    this.elements.motorAVoltage.textContent = motorAVoltage.toFixed(2);
    this.elements.motorBVoltage.textContent = motorBVoltage.toFixed(2);
    this.elements.motorBusVoltage.textContent = motorBusVoltage.toFixed(1);
    this.elements.wiperVoltage.textContent = wiperVoltage.toFixed(2);
    this.elements.sheaveAngle.textContent = sheaveAngle.toFixed(1);
    this.elements.levelNumber.textContent = String(level).padStart(2, "0");
    this.elements.levelCount.textContent = `/ ${String(levelCount).padStart(2, "0")}`;
    this.elements.location.textContent = location;
    this.elements.message.textContent = message;
    this.renderMotor(this.elements.motors.A, motors.A, "A", isSolved);
    this.renderMotor(this.elements.motors.B, motors.B, "B", isSolved);
    this.elements.motorAStatus.dataset.state = motorAState;
    this.elements.motorAState.textContent = {
      low: "Low",
      high: "High",
      balanced: "Balanced",
    }[motorAState];
    this.elements.motorBStatus.dataset.state = motorBState;
    this.elements.motorBState.textContent = {
      low: "Low",
      high: "High",
      balanced: "Balanced",
    }[motorBState];
    this.elements.sensorStatus.dataset.state = alignmentState;
    this.elements.sensorStatusLabel.textContent = {
      fault: "Out of range",
      "in-range": "Within range",
      calibrated: "Calibrated",
    }[alignmentState];
    this.elements.consoleState.dataset.state = status !== "active"
      ? "ready"
      : alignmentState === "in-range"
        ? "warning"
        : "fault";
    this.elements.consoleState.textContent = status === "rings"
      ? "Split verified"
      : isSolved
        ? ringPuzzleEnabled
          ? "Targets aligned"
          : "Calibration complete"
        : alignmentState === "in-range"
          ? "In target band"
          : "Bus imbalance";
    this.elements.slider.disabled = isCalibrationLocked;
    this.elements.testButton.disabled = isCalibrationLocked;
    this.elements.testButton.textContent = isSolved
      ? "Lesson complete"
      : isCalibrationLocked
        ? "Split locked"
        : "Confirm the 60 / 40 split";
    this.elements.levelObjective.textContent = status === "active"
      ? `Set Motor A to ${targetValue}% and Motor B to ${100 - targetValue}%`
      : isSolved
        ? ringPuzzleEnabled
          ? "All coupled ring targets aligned"
          : "Voltage balanced · Level 1 complete"
        : "Align all three coupled rings";
    this.renderLesson({
      status,
      value,
      hasAdjusted,
      targetValue,
      isBalanced: alignmentState !== "fault",
      isSolved,
      motorAVoltage,
      motorBVoltage,
      message,
    });
    this.elements.lessonGuide.hidden = ringPuzzleEnabled;
    this.elements.ringPuzzle.hidden = !ringPuzzleEnabled;
    if (ringPuzzleEnabled) {
      this.renderRingPuzzle(status, rings, alignedRingCount);
    }
    this.syncMotionLoop(state);
  }

  renderLesson({ status, value, hasAdjusted, targetValue, isBalanced, isSolved, motorAVoltage, motorBVoltage, message }) {
    const completedSteps = isSolved ? 3 : !hasAdjusted ? 0 : isBalanced ? 2 : 1;
    const currentStep = isSolved ? null : completedSteps;
    this.elements.lessonStepLabel.textContent = isSolved
      ? "Lesson complete"
      : `Step ${currentStep + 1} of 3`;

    this.elements.lessonSteps.forEach((step, index) => {
      const stepState = index < completedSteps
        ? "complete"
        : index === currentStep
          ? "current"
          : "upcoming";
      step.container.dataset.state = stepState;
      step.status.textContent = stepState === "complete"
        ? "Done"
        : stepState === "current"
          ? "Now"
          : "Next";
      if (stepState === "current") {
        step.container.setAttribute("aria-current", "step");
      } else {
        step.container.removeAttribute("aria-current");
      }
    });

    this.elements.lessonProgress.setAttribute("aria-valuenow", String(completedSteps));
    this.elements.lessonProgressFill.style.width = `${(completedSteps / 3) * 100}%`;
    this.elements.lessonProgressLabel.textContent = `${completedSteps} of 3 steps complete`;

    if (isSolved) {
      this.elements.lessonPrompt.textContent = message;
    } else if (isBalanced) {
      this.elements.lessonPrompt.textContent = `Exactly balanced: ${motorAVoltage.toFixed(2)} V + ${motorBVoltage.toFixed(2)} V = 24.00 V. Confirm the split to complete Level 1.`;
    } else if (hasAdjusted) {
      const direction = value < targetValue ? "Move the wiper right to send more voltage to Motor A." : "Move the wiper left to return voltage to Motor B.";
      this.elements.lessonPrompt.textContent = `At ${value}%, Motor A has ${motorAVoltage.toFixed(2)} V and Motor B has ${motorBVoltage.toFixed(2)} V. ${direction}`;
    } else {
      this.elements.lessonPrompt.textContent = message;
    }
  }

  renderMotor(elements, motor, motorId, isSolved) {
    const statusLabels = {
      running: "Running",
      stopped: "Stopped",
      "no-power": "No power",
    };
    const powerRatio = Math.max(motor.speedPercent / 100, 0.15);
    const cableDuration = motor.running ? `${(12 / powerRatio).toFixed(2)}s` : "12s";
    const rotorDuration = `${(2.4 - (motor.speedPercent / 100) * 1.95).toFixed(2)}s`;

    this.elements.scene.dataset[`motor${motorId}Running`] = String(motor.running);
    this.elements.scene.style.setProperty(`--motor-${motorId.toLowerCase()}-duration`, cableDuration);
    elements.card.dataset.running = String(motor.running);
    elements.card.style.setProperty("--spin-duration", rotorDuration);
    elements.status.dataset.state = motor.status;
    elements.status.textContent = statusLabels[motor.status];
    elements.rpm.textContent = String(motor.rpm);
    elements.command.textContent = String(Math.round(motor.commandPercent));
    elements.speedFill.style.width = `${motor.speedPercent}%`;
    elements.speedTrack.setAttribute("aria-valuenow", String(motor.rpm));
    elements.toggleButton.setAttribute("aria-pressed", String(motor.enabled));
    elements.toggleButton.disabled = isSolved || (!motor.enabled && motor.voltage <= 0);
    elements.toggleButton.textContent = motor.enabled ? `Stop motor ${motorId}` : `Start motor ${motorId}`;
  }

  renderRingPuzzle(status, rings, alignedRingCount) {
    const state = status === "active" ? "locked" : status === "solved" ? "solved" : "active";
    this.elements.ringPuzzle.dataset.state = state;
    this.elements.ringPuzzleState.textContent = {
      locked: "Locked",
      active: "Gears turning",
      solved: "All targets aligned",
    }[state];
    this.elements.ringPuzzleMessage.textContent = {
      locked: "Balance and verify the motor split to release the coupled gears.",
      active: "Start a motor to turn the train. Motor B reverses it; stop when all target ticks line up.",
      solved: "All ring targets aligned. The motor controls have shut down.",
    }[state];
    this.elements.ringProgressLabel.textContent = `${alignedRingCount} / ${rings.length} targets aligned`;
    this.elements.ringProgress.setAttribute("aria-valuemax", String(rings.length));
    this.elements.ringProgress.setAttribute("aria-valuenow", String(alignedRingCount));
    this.elements.ringProgressFill.style.width = `${(alignedRingCount / rings.length) * 100}%`;

    rings.forEach((ring, index) => {
      const elements = this.elements.rings[index];
      const ringState = state === "locked" ? "locked" : ring.aligned ? "aligned" : "active";
      elements.card.dataset.state = ringState;
      elements.dial.style.setProperty("--ring-angle", `${ring.currentAngle}deg`);
      elements.needle.style.setProperty("--ring-angle", `${ring.currentAngle}deg`);
      elements.current.textContent = `${String(Math.round(ring.currentAngle)).padStart(3, "0")}°`;
      elements.target.textContent = `${String(ring.targetAngle).padStart(3, "0")}°`;
      elements.status.textContent = ringState === "locked"
        ? "Locked"
        : ringState === "aligned"
          ? "Target reached"
          : "Aligning";
    });
  }

  syncMotionLoop(state) {
    const motorA = state.motors.A.running ? state.motors.A.commandPercent : 0;
    const motorB = state.motors.B.running ? state.motors.B.commandPercent : 0;
    const shouldAdvance = state.status === "rings" && Math.abs(motorA - motorB) > 0.001;

    if (!shouldAdvance) {
      if (this.motionFrame !== null) {
        cancelAnimationFrame(this.motionFrame);
        this.motionFrame = null;
      }
      this.lastFrameTime = null;
      return;
    }

    if (this.motionFrame === null) {
      this.motionFrame = requestAnimationFrame((timestamp) => this.advanceMotion(timestamp));
    }
  }

  advanceMotion(timestamp) {
    this.motionFrame = null;
    if (this.lastFrameTime === null) {
      this.lastFrameTime = timestamp;
    }

    const deltaSeconds = Math.min((timestamp - this.lastFrameTime) / 1000, 0.1);
    this.lastFrameTime = timestamp;
    this.render(this.actions.onAdvance(deltaSeconds));
  }
}
