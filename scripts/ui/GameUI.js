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
    } = state;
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
    this.renderMotor(this.elements.motors.A, motors.A, "A");
    this.renderMotor(this.elements.motors.B, motors.B, "B");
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
    this.elements.consoleState.dataset.state = isSolved
      ? "ready"
      : alignmentState === "in-range"
        ? "warning"
        : "fault";
    this.elements.consoleState.textContent = isSolved
      ? "Split verified"
      : alignmentState === "in-range"
        ? "In target band"
        : "Bus imbalance";
    this.elements.slider.disabled = isSolved;
    this.elements.testButton.disabled = isSolved;
  }

  renderMotor(elements, motor, motorId) {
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
    elements.toggleButton.disabled = !motor.enabled && motor.voltage <= 0;
    elements.toggleButton.textContent = motor.enabled ? `Stop motor ${motorId}` : `Start motor ${motorId}`;
  }
}
