export class GameUI {
  constructor(elements, actions) {
    this.elements = elements;
    this.actions = actions;

    this.elements.slider.addEventListener("input", () => {
      this.actions.onAdjust(Number(this.elements.slider.value));
    });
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
}
