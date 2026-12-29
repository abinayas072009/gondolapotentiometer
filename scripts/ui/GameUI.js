export class GameUI {
  constructor(elements, actions) {
    this.elements = elements;
    this.actions = actions;

    this.elements.decreaseButton.addEventListener("click", () => {
      this.actions.onAdjust(-this.actions.step);
    });
    this.elements.increaseButton.addEventListener("click", () => {
      this.actions.onAdjust(this.actions.step);
    });
    this.elements.testButton.addEventListener("click", () => {
      this.actions.onTest();
    });
  }

  render(state) {
    const { value, status, message } = state;
    const isSolved = status === "solved";

    this.elements.signalValue.textContent = String(value);
    this.elements.signalFill.style.width = `${value}%`;
    this.elements.signalTrack.setAttribute("aria-valuenow", String(value));
    this.elements.message.textContent = message;
    this.elements.statusLight.dataset.state = status;
    this.elements.decreaseButton.disabled = isSolved || value === 0;
    this.elements.increaseButton.disabled = isSolved || value === 100;
    this.elements.testButton.disabled = isSolved;
  }
}
