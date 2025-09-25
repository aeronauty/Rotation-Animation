import { z } from 'zod';

/**
 * Scene types for different geometries
 */
export type SceneType = 'bar' | 'aircraft';

/**
 * Zod schema for URL parameters
 */
export const ParamsSchema = z.object({
  // Scene selection
  scene: z.enum(['bar', 'aircraft']).default('bar'),
  
  // X Translation parameters (simple harmonic motion)
  amplitudeX: z.number().min(0).max(20).default(2.0), // Ax (distance units)
  frequencyX: z.number().min(0).max(5).default(1.0), // fx (Hz)
  phaseX: z.number().min(-Math.PI).max(Math.PI).default(0), // φx (rad)
  
  // Y Translation parameters (simple harmonic motion)
  amplitudeY: z.number().min(0).max(20).default(0.4), // Ay (distance units)
  frequencyY: z.number().min(0).max(5).default(0.5), // fy (Hz)
  phaseY: z.number().min(-Math.PI).max(Math.PI).default(Math.PI/2), // φy (rad)
  
  // Rotation parameters (simple harmonic motion)
  amplitudeRot: z.number().min(0).max(Math.PI).default(6 * Math.PI / 180), // Aθ (rad) - 6 degrees
  frequencyRot: z.number().min(0).max(5).default(2.0), // fθ (Hz)
  phaseRot: z.number().min(-Math.PI).max(Math.PI).default(0), // φθ (rad)
  
  // Geometry parameters
  barLength: z.number().min(0.1).max(20).default(2.0), // L
  aircraftScale: z.number().min(1.0).max(50.0).default(5.0), // Aircraft scale multiplier
  
  // Center position (around which motion occurs)
  centerX: z.number().min(-20).max(20).default(0), // Center X
  centerY: z.number().min(-20).max(20).default(0), // Center Y
  
  // Animation controls
  isPlaying: z.boolean().default(true),
  speedMultiplier: z.number().min(0.1).max(5).default(1.0),
  autoUnpauseDelay: z.number().min(0).max(30).default(2.0), // Delay in seconds before auto-unpausing
  
  // Display toggles
  showCG: z.boolean().default(true),
  showICR: z.boolean().default(true),
  showCenter: z.boolean().default(true),
  showCGToICR: z.boolean().default(true),
  showVelocity: z.boolean().default(true),
  showTrail: z.boolean().default(false),
  showCGTrail: z.boolean().default(true),
  showICRTrail: z.boolean().default(true),
  trailLength: z.number().min(50).max(1000).default(300),
  showAxes: z.boolean().default(false),
  
  // Chart limits
  xMin: z.number().min(-100).max(100).default(-8),
  xMax: z.number().min(-100).max(100).default(8),
  yMin: z.number().min(-100).max(100).default(-6),
  yMax: z.number().min(-100).max(100).default(6),
});

export type Params = z.infer<typeof ParamsSchema>;

/**
 * Default parameters
 */
export const DEFAULT_PARAMS: Params = {
  scene: 'bar',
  amplitudeX: 2.0,
  frequencyX: 1.0,
  phaseX: 0,
  amplitudeY: 0.4,
  frequencyY: 0.5,
  phaseY: Math.PI/2,
  amplitudeRot: 6 * Math.PI / 180, // 6 degrees in radians
  frequencyRot: 2.0,
  phaseRot: 0,
  barLength: 2.0,
  aircraftScale: 5.0,
  centerX: 0,
  centerY: 0,
  isPlaying: true,
  speedMultiplier: 1.0,
  autoUnpauseDelay: 2.0,
  showCG: true,
  showICR: true,
  showCenter: true,
  showCGToICR: true,
  showVelocity: true,
  showTrail: false,
  showCGTrail: true,
  showICRTrail: true,
  trailLength: 300,
  showAxes: false,
  xMin: -8,
  xMax: 8,
  yMin: -6,
  yMax: 6,
};

/**
 * Parse parameters from URL search params
 */
export function parseParamsFromURL(searchParams: URLSearchParams): Partial<Params> {
  const raw: Record<string, any> = {};
  
  for (const [key, value] of searchParams.entries()) {
    // Try to parse as number first
    const numValue = parseFloat(value);
    if (!isNaN(numValue)) {
      raw[key] = numValue;
    } else if (value === 'true') {
      raw[key] = true;
    } else if (value === 'false') {
      raw[key] = false;
    } else {
      raw[key] = value;
    }
  }
  
  // Validate with Zod schema
  const result = ParamsSchema.safeParse(raw);
  if (result.success) {
    return result.data;
  } else {
    console.warn('Invalid URL parameters:', result.error);
    return {};
  }
}

/**
 * Convert parameters to URL search params
 */
export function paramsToURLSearchParams(params: Params): URLSearchParams {
  const searchParams = new URLSearchParams();
  
  // Only include non-default values to keep URL clean
  Object.entries(params).forEach(([key, value]) => {
    const defaultValue = DEFAULT_PARAMS[key as keyof Params];
    if (value !== defaultValue) {
      searchParams.set(key, String(value));
    }
  });
  
  return searchParams;
}

/**
 * Update URL with new parameters
 */
export function updateURL(params: Params): void {
  const searchParams = paramsToURLSearchParams(params);
  const newURL = searchParams.toString() 
    ? `${window.location.pathname}?${searchParams.toString()}`
    : window.location.pathname;
  
  window.history.replaceState({}, '', newURL);
}

/**
 * Merge partial parameters with defaults
 */
export function mergeWithDefaults(partial: Partial<Params>): Params {
  return { ...DEFAULT_PARAMS, ...partial };
}

/**
 * Reset parameters to defaults
 */
export function resetToDefaults(): Params {
  return { ...DEFAULT_PARAMS };
}

