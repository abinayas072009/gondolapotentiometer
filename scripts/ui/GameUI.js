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
    this.elements.nextLevelButton.addEventListener("click", () => {
      this.actions.onNextLevel(Number(this.elements.nextLevelButton.dataset.nextLevel));
      this.elements.slider.focus();
    });
    this.elements.retryLevelTwoButton.addEventListener("click", () => {
      this.actions.onRetryLevel();
    });
    this.elements.endScreenRetry.addEventListener("click", () => {
      this.actions.onRetryLevel();
    });
    this.elements.endScreenReplay.addEventListener("click", () => {
      this.actions.onReplay();
    });
    this.elements.endScreenMenu.addEventListener("click", () => {
      this.elements.endScreen.close();
      this.actions.onReturnToMenu();
    });
    this.elements.endScreen.addEventListener("cancel", (event) => {
      event.preventDefault();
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
      title,
      eyebrow,
      sceneCaption,
      sceneDescription,
      environment,
      footerPrimary,
      footerSecondary,
      consoleEyebrow,
      consoleFootnote,
      objective,
      hasAdjusted,
      ringPuzzleEnabled,
      dualLaneTargets,
      dualLaneEyebrow,
      dualLaneTitle,
      timerStarted,
      timerRemaining,
      timeLimitSeconds,
      targetValue,
      targetMotorAVoltage,
      targetMotorBVoltage,
      rings,
      alignedRingCount,
      crosswindEnabled,
      crosswindStrength,
      cableSway,
      collision,
      balanceTolerancePercent,
      gondolaPositions,
    } = state;
    const isCalibrationLocked = status !== "active";
    const isSolved = status === "solved";
    const isTerminal = isSolved || status === "failed";
    const showEndScreen = status === "failed" || (isSolved && level === levelCount);

    if (showEndScreen) {
      const failed = status === "failed";
      this.elements.endScreen.dataset.outcome = failed ? "failure" : "success";
      this.elements.endScreenEyebrow.textContent = failed ? `Level ${level} failed` : "Campaign complete";
      this.elements.endScreenTitle.textContent = failed ? "The line has stopped" : "The summit line is restored";
      this.elements.endScreenMessage.textContent = message;
      this.elements.endScreenRetry.hidden = !failed;
      this.elements.endScreenRetry.textContent = `Retry Level ${level}`;
      this.elements.endScreenReplay.hidden = failed;
      if (!this.elements.endScreen.open) {
        this.elements.endScreen.showModal();
        (failed ? this.elements.endScreenRetry : this.elements.endScreenReplay).focus();
      }
    } else if (this.elements.endScreen.open) {
      this.elements.endScreen.close();
      this.elements.slider.focus();
    }

    this.elements.gameScreen.dataset.environment = environment;
    this.elements.scene.dataset.crosswind = String(crosswindEnabled);
    this.elements.scene.dataset.collision = String(Boolean(collision));
    this.elements.scene.style.setProperty("--crosswind-sway", `${0.25 + (crosswindStrength * 1.25) + (cableSway / 100) * 4}deg`);
    this.elements.scene.style.setProperty("--crosswind-period", `${(3.8 - crosswindStrength * 1.4).toFixed(2)}s`);
    this.elements.scene.style.setProperty("--crosswind-deflection", `${(cableSway * 0.04).toFixed(2)}%`);
    this.elements.scene.style.setProperty("--gondola-a-position", `${(gondolaPositions.A * 100).toFixed(2)}%`);
    this.elements.scene.style.setProperty("--gondola-b-position", `${(gondolaPositions.B * 100).toFixed(2)}%`);
    this.elements.scene.style.setProperty("--gondola-a-drift", `${(cableSway * 0.035).toFixed(2)}%`);
    this.elements.scene.style.setProperty("--gondola-b-drift", `${(-cableSway * 0.035).toFixed(2)}%`);
    this.elements.gameScreen.setAttribute("aria-label", `Level ${level}: ${title}`);
    this.elements.stageEyebrow.textContent = eyebrow;
    this.elements.stageTitle.textContent = title;
    this.elements.scene.setAttribute("aria-label", sceneDescription);
    this.elements.sceneCaption.textContent = sceneCaption;
    this.elements.footerPrimary.textContent = footerPrimary;
    this.elements.footerSecondary.textContent = footerSecondary;
    this.elements.consoleEyebrow.textContent = consoleEyebrow;
    this.elements.consoleFootnote.textContent = status === "solved"
      ? message
      : status === "failed"
        ? message
        : consoleFootnote;
    this.elements.slider.value = String(value);
    this.elements.slider.style.setProperty("--value-position", `${value}%`);
    this.elements.sliderReferenceMark.style.left = `${targetValue}%`;
    this.elements.sliderReferenceLabel.textContent = `Target · ${targetValue}%`;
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
    this.renderMotor(this.elements.motors.A, motors.A, "A", isTerminal);
    this.renderMotor(this.elements.motors.B, motors.B, "B", isTerminal);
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
        : status === "failed"
          ? "Run failed"
          : alignmentState === "in-range"
            ? "In target band"
            : "Bus imbalance";
    this.elements.slider.disabled = isCalibrationLocked && status !== "rings";
    this.elements.testButton.disabled = isCalibrationLocked;
    this.elements.testButton.textContent = isSolved
      ? level === levelCount ? "Campaign complete" : "Level complete"
      : isCalibrationLocked
        ? "Split locked"
        : dualLaneTargets
          ? "Verify both lane targets"
          : `Confirm the ${targetValue} / ${100 - targetValue} split`;
    this.elements.levelObjective.textContent = status === "active"
      ? objective
      : status === "rings"
        ? timerStarted
          ? "Keep both lanes driving · balance the wiper against crosswind"
          : "Targets locked · start both motors together"
        : status === "failed"
          ? `Level ${level} failed · retry from the result screen`
          : ringPuzzleEnabled
            ? level === levelCount
              ? "All coupled ring targets aligned · campaign complete"
              : `Level ${level} complete · continue to the next route`
            : "Voltage balanced · Level 1 complete";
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
    this.elements.lessonGuide.hidden = level !== 1;
    this.elements.nextLevelButton.hidden = !isSolved || level >= levelCount;
    this.elements.nextLevelButton.dataset.nextLevel = String(level + 1);
    this.elements.nextLevelButton.textContent = `Continue to Level ${level + 1}`;
    this.elements.dualLaneBriefing.hidden = !dualLaneTargets;
    if (dualLaneTargets) {
      this.elements.dualLaneEyebrow.textContent = dualLaneEyebrow;
      this.elements.dualLaneTitle.textContent = dualLaneTitle;
      this.renderCrosswind({
        crosswindStrength,
        cableSway,
        balanceTolerancePercent,
        status,
        collision,
        targetValue,
        timeLimitSeconds,
        level,
      });
    }
    if (dualLaneTargets) {
      this.renderLaneTargets({
        status,
        value,
        targetValue,
        motorAVoltage,
        motorBVoltage,
        targetMotorAVoltage,
        targetMotorBVoltage,
        balanceTolerancePercent,
      });
    }
    this.elements.ringPuzzle.hidden = !ringPuzzleEnabled;
    if (ringPuzzleEnabled) {
      this.renderRingPuzzle(status, rings, alignedRingCount, timerStarted, timerRemaining, timeLimitSeconds, message, cableSway, collision, level);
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

  renderCrosswind({ crosswindStrength, cableSway, balanceTolerancePercent, status, collision, targetValue, timeLimitSeconds, level }) {
    const swayPercent = Math.round(cableSway);
    let condition = "Gust alert · run pending";
    let conditionState = "steady";
    let instructions = `One wiper controls both lanes. Set ${targetValue} / ${100 - targetValue}, verify the split, then hold the balance through the ${timeLimitSeconds}-second crosswind gear run.`;
    let hint = `Keep the wiper within ${balanceTolerancePercent}% of ${targetValue} / ${100 - targetValue}. Correct balance damps the cable sway.`;

    if (collision) {
      condition = "Collision · motors stopped";
      conditionState = "danger";
      instructions = collision.message;
      hint = collision.message;
    } else if (status === "failed") {
      condition = cableSway >= 100 ? "Line unstable" : "Timed run expired";
      conditionState = cableSway >= 70 ? "danger" : "steady";
      instructions = cableSway >= 100
        ? `Cable sway exceeded its safe limit. Restart Level ${level} and maintain the target motor balance.`
        : `Time expired before the gears aligned. Restart Level ${level} and maintain the target motor balance.`;
      hint = instructions;
    } else if (status === "solved") {
      condition = "Line steady";
      instructions = `The ${targetValue} / ${100 - targetValue} balance held and all three coupled gears are aligned.`;
      hint = instructions;
    } else if (status === "rings") {
      condition = cableSway >= 70
        ? "Danger · correct balance"
        : cableSway >= 30
          ? "Sway rising"
          : "Line steady";
      conditionState = cableSway >= 70 ? "danger" : cableSway >= 30 ? "warning" : "steady";
      instructions = `Crosswind gusts are pulling the cables. Keep the wiper within ${balanceTolerancePercent}% of ${targetValue} / ${100 - targetValue} while aligning all three gears.`;
    }

    this.elements.crosswindState.dataset.state = conditionState;
    this.elements.crosswindState.textContent = condition;
    this.elements.crosswindHint.textContent = hint;
    this.elements.crosswindStrength.textContent = `${Math.round(crosswindStrength * 100)}%`;
    this.elements.cableSwayValue.textContent = `${swayPercent}%`;
    this.elements.cableSwayTrack.setAttribute("aria-valuenow", String(swayPercent));
    this.elements.cableSwayTrack.setAttribute("aria-valuetext", condition);
    this.elements.cableSwayTrack.dataset.state = conditionState;
    this.elements.cableSwayFill.style.width = `${swayPercent}%`;
    this.elements.dualLaneInstructions.textContent = instructions;
  }

  renderLaneTargets({ status, value, targetValue, motorAVoltage, motorBVoltage, targetMotorAVoltage, targetMotorBVoltage, balanceTolerancePercent }) {
    const targets = {
      A: { share: targetValue, targetVoltage: targetMotorAVoltage, voltage: motorAVoltage },
      B: { share: 100 - targetValue, targetVoltage: targetMotorBVoltage, voltage: motorBVoltage },
    };

    for (const [motorId, lane] of Object.entries(targets)) {
      const elements = this.elements.laneTargets[motorId];
      const difference = Math.abs(value - targetValue);
      const targetReached = difference === 0;
      const state = status === "solved" || (status === "rings" && targetReached)
        ? "verified"
        : status === "rings" && difference <= balanceTolerancePercent
          ? "ready"
          : status === "active" && targetReached
            ? "ready"
            : "waiting";
      elements.card.dataset.state = state;
      elements.share.textContent = `${lane.share}%`;
      elements.target.textContent = `${lane.targetVoltage.toFixed(2)} V`;
      elements.live.textContent = `${lane.voltage.toFixed(2)} V`;
      elements.status.textContent = state === "verified"
        ? status === "solved" ? "Challenge complete" : "Exact target held"
        : state === "ready"
          ? status === "rings" ? "Balance holding" : "Target matched"
          : status === "rings"
            ? "Correct wiper balance"
            : status === "failed"
              ? "Run failed"
              : "Adjust both targets";
    }
  }

  renderMotor(elements, motor, motorId, isTerminal) {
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
    elements.toggleButton.disabled = isTerminal || (!motor.enabled && motor.voltage <= 0);
    elements.toggleButton.textContent = motor.enabled ? `Stop motor ${motorId}` : `Start motor ${motorId}`;
  }

  renderRingPuzzle(status, rings, alignedRingCount, timerStarted, timerRemaining, timeLimitSeconds, message, cableSway, collision, level) {
    const state = status === "active"
      ? "locked"
      : status === "failed"
        ? "failed"
        : status === "solved"
          ? "solved"
          : timeLimitSeconds > 0 && !timerStarted
            ? "waiting"
            : "active";
    this.elements.ringPuzzle.dataset.state = state;
    this.elements.ringPuzzleEyebrow.textContent = timeLimitSeconds > 0
      ? "Timed lock · Coupled gear train"
      : "Secondary lock · Coupled gear train";
    this.elements.ringPuzzleTitle.textContent = timeLimitSeconds > 0
      ? "Align all three before time runs out"
      : "Align the three rings";
    this.elements.ringDriveNote.textContent = timeLimitSeconds > 0
      ? "Run both motors together. Their target-share difference turns the linked train; each ring follows its gear ratio."
      : "Motor A turns the train forward. Motor B reverses it. Both change every coupled ring by its gear ratio.";
    this.elements.ringPuzzleState.textContent = {
      locked: "Locked",
      waiting: "Waiting for both lanes",
      active: "Gears turning",
      solved: "All targets aligned",
      failed: collision
        ? "Collision"
        : cableSway >= 100
          ? "Sway critical"
          : "Time expired",
    }[state];
    this.elements.ringPuzzleMessage.textContent = {
      locked: "Balance and verify the motor split to release the coupled gears.",
      waiting: "Both lane targets are verified. Start both motors together to begin the timed gear run.",
      active: timeLimitSeconds > 0
        ? "Keep both motors running. The linked lane drives turn all three gears together; align every target before the clock runs out."
        : "Start a motor to turn the train. Motor B reverses it; stop when all target ticks line up.",
      solved: "All ring targets aligned. The motor controls have shut down.",
      failed: message,
    }[state];
    this.elements.ringTimer.hidden = timeLimitSeconds <= 0;
    this.elements.ringTimerTrack.hidden = timeLimitSeconds <= 0;
    this.elements.retryLevelTwoButton.hidden = status !== "failed";
    this.elements.retryLevelTwoButton.textContent = `Restart Level ${level}`;
    if (timeLimitSeconds > 0) {
      const remainingPercent = (timerRemaining / timeLimitSeconds) * 100;
      this.elements.ringTimerValue.textContent = `${timerRemaining.toFixed(1)}s`;
      this.elements.ringTimer.dataset.state = !timerStarted
        ? "waiting"
        : timerRemaining <= 3
          ? "urgent"
          : "active";
      this.elements.ringTimerTrack.setAttribute("aria-valuemax", String(timeLimitSeconds));
      this.elements.ringTimerTrack.setAttribute("aria-valuenow", timerRemaining.toFixed(1));
      this.elements.ringTimerTrack.dataset.state = !timerStarted
        ? "waiting"
        : timerRemaining <= 3
          ? "urgent"
          : "active";
      this.elements.ringTimerFill.style.width = `${remainingPercent}%`;
    }
    this.elements.ringProgressLabel.textContent = `${alignedRingCount} / ${rings.length} targets aligned`;
    this.elements.ringProgress.setAttribute("aria-valuemax", String(rings.length));
    this.elements.ringProgress.setAttribute("aria-valuenow", String(alignedRingCount));
    this.elements.ringProgressFill.style.width = `${(alignedRingCount / rings.length) * 100}%`;

    rings.forEach((ring, index) => {
      const elements = this.elements.rings[index];
      const ringState = state === "locked" || state === "waiting"
        ? "locked"
        : ring.aligned
          ? "aligned"
          : state === "failed"
            ? "failed"
            : "active";
      elements.card.dataset.state = ringState;
      elements.dial.style.setProperty("--ring-angle", `${ring.currentAngle}deg`);
      elements.needle.style.setProperty("--ring-angle", `${ring.currentAngle}deg`);
      elements.targetMarker.style.setProperty("--target-angle", `${ring.targetAngle}deg`);
      elements.current.textContent = `${String(Math.round(ring.currentAngle)).padStart(3, "0")}°`;
      elements.target.textContent = `${String(ring.targetAngle).padStart(3, "0")}°`;
      elements.status.textContent = ringState === "locked"
        ? "Locked"
        : ringState === "aligned"
          ? "Target reached"
          : ringState === "failed"
            ? "Missed"
            : "Aligning";
    });
  }

  syncMotionLoop(state) {
    const anyMotorRunning = state.motors.A.running || state.motors.B.running;
    const shouldAdvance = (state.status === "active" && anyMotorRunning)
      || (state.status === "rings" && state.timerStarted);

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
