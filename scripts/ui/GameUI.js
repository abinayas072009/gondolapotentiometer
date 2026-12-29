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
      sensorVoltage,
      targetVoltage,
      motorVoltage,
      motorState,
      brakeState,
      alignmentState,
      level,
      levelCount,
      location,
    } = state;
    const isSolved = status === "solved";

    this.elements.slider.value = String(value);
    this.elements.slider.style.setProperty("--value-position", `${value}%`);
    this.elements.potentiometerValue.textContent = `${value}%`;
    this.elements.sensorVoltage.textContent = sensorVoltage.toFixed(2);
    this.elements.referenceVoltage.textContent = targetVoltage.toFixed(2);
    this.elements.motorVoltage.textContent = motorVoltage.toFixed(2);
    this.elements.levelNumber.textContent = String(level).padStart(2, "0");
    this.elements.levelCount.textContent = `/ ${String(levelCount).padStart(2, "0")}`;
    this.elements.location.textContent = location;
    this.elements.message.textContent = message;
    this.elements.motorStatus.dataset.state = motorState;
    this.elements.motorStatusLabel.textContent = "Isolated";
    this.elements.brakeStatus.dataset.state = brakeState;
    this.elements.brakeStatusLabel.textContent = "Engaged";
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
      ? "Signal verified"
      : alignmentState === "in-range"
        ? "Within tolerance"
        : "Signal fault";
    this.elements.slider.disabled = isSolved;
    this.elements.testButton.disabled = isSolved;
  }
}
