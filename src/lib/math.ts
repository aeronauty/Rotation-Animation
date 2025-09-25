/**
 * Mathematical utilities for 2D rotation and kinematics
 */

export interface Vector2D {
  x: number;
  y: number;
}

export interface RotationMatrix {
  cos: number;
  sin: number;
}

/**
 * Create a 2D rotation matrix from angle θ
 */
export function createRotationMatrix(theta: number): RotationMatrix {
  return {
    cos: Math.cos(theta),
    sin: Math.sin(theta)
  };
}

/**
 * Apply rotation matrix to a 2D vector
 */
export function rotateVector(v: Vector2D, R: RotationMatrix): Vector2D {
  return {
    x: R.cos * v.x - R.sin * v.y,
    y: R.sin * v.x + R.cos * v.y
  };
}

/**
 * Cross product k × v for 2D vectors (returns perpendicular vector)
 */
export function kCross(v: Vector2D): Vector2D {
  return {
    x: -v.y,
    y: v.x
  };
}

/**
 * Calculate instantaneous center of rotation (ICR) from CG position, velocity, and angular velocity
 * ICR = r_CG - (1/ω) * (k × v_CG)
 * Returns null if angular velocity is too small (near zero)
 */
export function calculateICR(
  cgPosition: Vector2D,
  cgVelocity: Vector2D,
  angularVelocity: number,
  epsilon: number = 1e-6
): Vector2D | null {
  // Check for NaN or infinite values
  if (!isFinite(angularVelocity) || !isFinite(cgPosition.x) || !isFinite(cgPosition.y) || 
      !isFinite(cgVelocity.x) || !isFinite(cgVelocity.y)) {
    return null;
  }
  
  if (Math.abs(angularVelocity) < epsilon) {
    return null;
  }
  
  const kCrossV = kCross(cgVelocity);
  const icrOffset = {
    x: kCrossV.x / angularVelocity,
    y: kCrossV.y / angularVelocity
  };
  
  // Check for NaN in the result
  if (!isFinite(icrOffset.x) || !isFinite(icrOffset.y)) {
    return null;
  }
  
  return {
    x: cgPosition.x - icrOffset.x,
    y: cgPosition.y - icrOffset.y
  };
}

/**
 * Calculate CG position using separate X, Y translation and rotation
 * x(t) = centerX + Ax * sin(2π * fx * t + φx)
 * y(t) = centerY + Ay * sin(2π * fy * t + φy)
 */
export function calculateCGPosition(
  center: Vector2D,
  amplitudeX: number,
  frequencyX: number,
  phaseX: number,
  amplitudeY: number,
  frequencyY: number,
  phaseY: number,
  time: number
): Vector2D {
  return {
    x: center.x + amplitudeX * Math.sin(2 * Math.PI * frequencyX * time + phaseX),
    y: center.y + amplitudeY * Math.sin(2 * Math.PI * frequencyY * time + phaseY)
  };
}

/**
 * Calculate CG velocity using derivatives of position
 * vx(t) = 2π * fx * Ax * cos(2π * fx * t + φx)
 * vy(t) = 2π * fy * Ay * cos(2π * fy * t + φy)
 */
export function calculateCGVelocity(
  amplitudeX: number,
  frequencyX: number,
  phaseX: number,
  amplitudeY: number,
  frequencyY: number,
  phaseY: number,
  time: number
): Vector2D {
  return {
    x: 2 * Math.PI * frequencyX * amplitudeX * Math.cos(2 * Math.PI * frequencyX * time + phaseX),
    y: 2 * Math.PI * frequencyY * amplitudeY * Math.cos(2 * Math.PI * frequencyY * time + phaseY)
  };
}

/**
 * Calculate rotation angle θ(t) = Aθ * sin(2π * fθ * t + φθ)
 */
export function calculateRotationAngle(
  amplitudeRot: number,
  frequencyRot: number,
  time: number,
  phaseRot: number
): number {
  return amplitudeRot * Math.sin(2 * Math.PI * frequencyRot * time + phaseRot);
}

/**
 * Backward compatibility: Calculate angle using old parameters
 * @deprecated Use calculateRotationAngle instead
 */
export function calculateAngle(
  amplitude: number,
  frequency: number,
  time: number,
  phase: number
): number {
  return calculateRotationAngle(amplitude, frequency, time, phase);
}

/**
 * Calculate angular velocity ω(t) = dθ/dt = 2π * fθ * Aθ * cos(2π * fθ * t + φθ)
 */
export function calculateAngularVelocity(
  amplitudeRot: number,
  frequencyRot: number,
  time: number,
  phaseRot: number
): number {
  return 2 * Math.PI * frequencyRot * amplitudeRot * Math.cos(2 * Math.PI * frequencyRot * time + phaseRot);
}

/**
 * Transform a point from body frame to world frame
 * Apply rotation by θ, then translation by r_CG
 */
export function transformToWorld(
  bodyPoint: Vector2D,
  theta: number,
  cgPosition: Vector2D
): Vector2D {
  const R = createRotationMatrix(theta);
  const rotated = rotateVector(bodyPoint, R);
  
  return {
    x: rotated.x + cgPosition.x,
    y: rotated.y + cgPosition.y
  };
}

/**
 * Calculate distance between two points
 */
export function distance(a: Vector2D, b: Vector2D): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Normalize a vector to unit length
 */
export function normalize(v: Vector2D): Vector2D {
  const len = Math.sqrt(v.x * v.x + v.y * v.y);
  if (len === 0) return { x: 0, y: 0 };
  return {
    x: v.x / len,
    y: v.y / len
  };
}

/**
 * Scale a vector by a scalar
 */
export function scale(v: Vector2D, s: number): Vector2D {
  return {
    x: v.x * s,
    y: v.y * s
  };
}

