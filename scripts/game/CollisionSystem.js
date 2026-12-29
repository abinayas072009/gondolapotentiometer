function overlaps(first, second) {
  return first.left < second.left + second.width
    && first.left + first.width > second.left
    && first.top < second.top + second.height
    && first.top + first.height > second.top;
}

function cableBounds(y) {
  return { left: -0.03, top: y - 0.0025, width: 1.06, height: 0.005 };
}

// Scene-space dimensions keep the tower clearance independent of screen size.
const TOWER_SUPPORTS = [0.371, 0.639].map((center) => ({
  center,
  legs: [-0.06, 0.06].map((offset) => ({
    left: center + offset - 0.006,
    top: 0.32,
    width: 0.012,
    height: 0.55,
  })),
}));

export class CollisionSystem {
  detectSceneCollision({ upperCableY, lowerCableY, gondolas }) {
    if (overlaps(cableBounds(upperCableY), cableBounds(lowerCableY))) {
      return { type: "cable-cable", objects: ["upper cable", "return cable"] };
    }

    const cabins = [gondolas.A, gondolas.B];
    for (const cabin of cabins) {
      const assignedCableY = cabin.cableId === "upper" ? upperCableY : lowerCableY;
      if (Math.abs(cabin.cableY - assignedCableY) > 0.01) {
        return { type: "cable-gondola", objects: [cabin.label, "haul cable"] };
      }

      const bounds = {
        left: cabin.left + 0.055 + cabin.drift - 0.0375,
        top: cabin.cableY + 0.09,
        width: 0.075,
        height: 0.055,
      };
      for (const support of TOWER_SUPPORTS) {
        const nominalCenterX = cabin.left + 0.055;
        if (Math.abs(nominalCenterX - support.center) <= 0.01 && Math.abs(cabin.drift) >= 0.025) {
          for (const leg of support.legs) {
            if (overlaps(bounds, leg)) {
              return { type: "gondola-tower", objects: [cabin.label, "tower support"] };
            }
          }
        }
      }
    }

    const [first, second] = cabins;
    const firstBounds = {
      left: first.left + 0.055 + first.drift - 0.0375,
      top: first.cableY + 0.09,
      width: 0.075,
      height: 0.055,
    };
    const secondBounds = {
      left: second.left + 0.055 + second.drift - 0.0375,
      top: second.cableY + 0.09,
      width: 0.075,
      height: 0.055,
    };
    if (overlaps(firstBounds, secondBounds)) {
      return { type: "gondola-gondola", objects: [first.label, second.label] };
    }

    return null;
  }

  touchesRingTarget(angle, targetAngle, tolerance) {
    const difference = Math.abs(((angle - targetAngle + 540) % 360) - 180);
    return difference <= tolerance;
  }
}
