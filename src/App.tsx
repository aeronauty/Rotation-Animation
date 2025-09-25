import { useCallback, useRef, useEffect } from 'react';
import { toPng } from 'html-to-image';
import { useQuerySync } from './hooks/useQuerySync';
import { useAnimation } from './hooks/useAnimation';
import { Controls } from './components/Controls';
import { SceneCanvas, SceneCanvasRef } from './components/SceneCanvas';
import { Legend } from './components/Legend';
import { DetailPane } from './components/DetailPane';
import { BlockMath } from 'react-katex';
import { calculateRotationAngle, calculateAngularVelocity, calculateCGPosition, calculateCGVelocity, calculateICR } from './lib/math';

function App() {
  const { params, updateParam, resetParams } = useQuerySync();
  const chartRef = useRef<HTMLDivElement>(null);
  const sceneCanvasRef = useRef<SceneCanvasRef>(null);
  const unpauseTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Animation callback
  const onFrame = useCallback(() => {
    // Animation state is managed by the useAnimation hook
    // The SceneCanvas will recalculate based on the current time
  }, []);

  const { time, reset: resetAnimation, stepFrame } = useAnimation({
    isPlaying: params.isPlaying,
    speedMultiplier: params.speedMultiplier,
    onFrame,
  });

  // Calculate current animation state for DetailPane
  const theta = calculateRotationAngle(params.amplitudeRot, params.frequencyRot, time, params.phaseRot);
  const angularVelocity = calculateAngularVelocity(params.amplitudeRot, params.frequencyRot, time, params.phaseRot);
  
  const center: { x: number; y: number } = { x: params.centerX, y: params.centerY };
  
  const cgPosition = calculateCGPosition(
    center,
    params.amplitudeX, params.frequencyX, params.phaseX,
    params.amplitudeY, params.frequencyY, params.phaseY,
    time
  );
  const cgVelocity = calculateCGVelocity(
    params.amplitudeX, params.frequencyX, params.phaseX,
    params.amplitudeY, params.frequencyY, params.phaseY,
    time
  );
  const icrPosition = calculateICR(cgPosition, cgVelocity, angularVelocity);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (unpauseTimeoutRef.current) {
        clearTimeout(unpauseTimeoutRef.current);
      }
    };
  }, []);

  // Handle parameter updates
  const handleUpdateParam = useCallback(<K extends keyof typeof params>(key: K, value: typeof params[K]) => {
    updateParam(key, value);
  }, [updateParam]);

  // Handle reset
  const handleReset = useCallback(() => {
    resetParams();
    resetAnimation();
  }, [resetParams, resetAnimation]);

  // Handle frame stepping
  const handleStepFrame = useCallback((direction: 'forward' | 'backward') => {
    stepFrame(direction);
  }, [stepFrame]);

  // Handle reset trail with auto-unpause
  const handleResetTrail = useCallback(() => {
    console.log('Reset Trail clicked, delay:', params.autoUnpauseDelay);
    
    // Clear any existing timeout
    if (unpauseTimeoutRef.current) {
      clearTimeout(unpauseTimeoutRef.current);
      unpauseTimeoutRef.current = null;
    }
    
    // Reset the trails
    sceneCanvasRef.current?.resetTrail();
    
    // Pause animation first
    updateParam('isPlaying', false);
    console.log('Animation paused');
    
    // Auto-unpause after delay if delay > 0
    if (params.autoUnpauseDelay > 0) {
      console.log('Setting timeout for', params.autoUnpauseDelay, 'seconds');
      unpauseTimeoutRef.current = setTimeout(() => {
        console.log('Auto-unpausing animation');
        updateParam('isPlaying', true);
        unpauseTimeoutRef.current = null;
      }, params.autoUnpauseDelay * 1000);
    } else {
      console.log('No delay set, staying paused');
    }
  }, [updateParam, params.autoUnpauseDelay]);

  // Handle fit to motion
  const handleFitToMotion = useCallback(() => {
    // Calculate bounds for multiple cycles to capture all motion
    const maxFreq = Math.max(params.frequencyX, params.frequencyY, params.frequencyRot);
    const cycleTime = maxFreq > 0 ? 2 / maxFreq : 2; // At least 2 cycles of fastest motion
    const steps = 120; // More steps for better accuracy
    const stepSize = cycleTime / steps;
    
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    
    for (let i = 0; i <= steps; i++) {
      const t = i * stepSize;
      
      // Calculate CG position using new motion model
      const cgX = params.centerX + params.amplitudeX * Math.sin(2 * Math.PI * params.frequencyX * t + params.phaseX);
      const cgY = params.centerY + params.amplitudeY * Math.sin(2 * Math.PI * params.frequencyY * t + params.phaseY);
      
      // Also consider the geometry extent (for bar/aircraft size)
      const geometryExtent = params.scene === 'bar' 
        ? params.barLength / 2 
        : 8 * params.aircraftScale; // Aircraft base size with increased baseline
      
      // Update bounds including geometry
      minX = Math.min(minX, cgX - geometryExtent);
      maxX = Math.max(maxX, cgX + geometryExtent);
      minY = Math.min(minY, cgY - geometryExtent);
      maxY = Math.max(maxY, cgY + geometryExtent);
    }
    
    // Add margins
    const margin = 1;
    updateParam('xMin', minX - margin);
    updateParam('xMax', maxX + margin);
    updateParam('yMin', minY - margin);
    updateParam('yMax', maxY + margin);
  }, [params, updateParam]);

  // Handle PNG export
  const handleExportPNG = useCallback(async () => {
    if (!chartRef.current) return;
    
    try {
      const dataUrl = await toPng(chartRef.current, {
        quality: 1.0,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
      });
      
      const link = document.createElement('a');
      link.download = `rotation-animation-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error('Failed to export PNG:', error);
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto px-4 py-6">
        <header className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Rotation Animation - Apparent Pivot Visualization
          </h1>
          <p className="text-gray-600">
            Visualize the apparent center of rotation created by combining translation of the CG with rotation about the CG.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Controls Sidebar */}
          <div className="lg:col-span-1">
            <Controls
              params={params}
              onUpdateParam={handleUpdateParam}
              onReset={handleReset}
              onStepFrame={handleStepFrame}
              onFitToMotion={handleFitToMotion}
              onResetTrail={handleResetTrail}
            />
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Scene Canvas */}
            <div ref={chartRef}>
              <SceneCanvas
                ref={sceneCanvasRef}
                params={params}
                time={time}
                onExportPNG={handleExportPNG}
              />
            </div>

            {/* Animation Details */}
            <DetailPane
              params={params}
              time={time}
              theta={theta}
              angularVelocity={angularVelocity}
              icrPosition={icrPosition}
            />

            {/* Legend */}
            <Legend />
          </div>
        </div>

        {/* Math Info */}
        <div className="mt-8 bg-white p-4 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">Mathematical Background</h3>
          
          {/* Motion Equations */}
          <div className="mb-4">
            <h4 className="font-medium text-gray-700 mb-3">Motion Equations</h4>
            <div className="text-sm text-gray-600 space-y-4">
              <div>
                <strong>X Translation:</strong>
                <div className="mt-1">
                  <BlockMath math="x(t) = x_0 + A_x \sin(2\pi f_x t + \phi_x)" />
                </div>
              </div>
              <div>
                <strong>Y Translation:</strong>
                <div className="mt-1">
                  <BlockMath math="y(t) = y_0 + A_y \sin(2\pi f_y t + \phi_y)" />
                </div>
              </div>
              <div>
                <strong>Rotation:</strong>
                <div className="mt-1">
                  <BlockMath math="\theta(t) = A_\theta \sin(2\pi f_\theta t + \phi_\theta)" />
                </div>
              </div>
              <div>
                <strong>CG Velocity:</strong>
                <div className="mt-1">
                  <BlockMath math="v_x(t) = 2\pi f_x A_x \cos(2\pi f_x t + \phi_x)" />
                  <BlockMath math="v_y(t) = 2\pi f_y A_y \cos(2\pi f_y t + \phi_y)" />
                </div>
              </div>
              <div>
                <strong>Angular Velocity:</strong>
                <div className="mt-1">
                  <BlockMath math="\omega(t) = 2\pi f_\theta A_\theta \cos(2\pi f_\theta t + \phi_\theta)" />
                </div>
              </div>
            </div>
          </div>

          {/* ICR Explanation */}
          <div className="mb-4">
            <h4 className="font-medium text-gray-700 mb-3">Instantaneous Center of Rotation (ICR)</h4>
            <div className="text-sm text-gray-600 space-y-2">
              <div className="mb-3">
                <strong>Formula:</strong>
                <div className="mt-2 text-center">
                  <BlockMath math="\vec{r}_{ICR} = \vec{r}_{CG} - \frac{1}{\omega} (\hat{k} \times \vec{v}_{CG})" />
                </div>
              </div>
              
              <div className="bg-gray-50 p-3 rounded">
                <p className="font-medium mb-1">Physical Interpretation:</p>
                <ul className="list-disc list-inside space-y-1 text-xs">
                  <li><strong>Instantaneous Pivot Point:</strong> The point about which the entire body appears to be rotating at that instant</li>
                  <li><strong>Zero Velocity Point:</strong> If you were at the ICR, you would see the body rotating around you with no translation</li>
                  <li><strong>Dynamic Center:</strong> Unlike the CG (fixed to body), the ICR moves through space as motion evolves</li>
                </ul>
              </div>

              <div className="bg-blue-50 p-3 rounded">
                <p className="font-medium mb-1">Calculation Steps:</p>
                <ol className="list-decimal list-inside space-y-1 text-xs">
                  <li><strong>Cross Product:</strong> k × v_CG = (-v_y, v_x) - creates vector perpendicular to velocity</li>
                  <li><strong>Scale by Rotation:</strong> (1/ω) - faster rotation = closer ICR</li>
                  <li><strong>Offset from CG:</strong> ICR is offset from CG perpendicular to velocity direction</li>
                  <li><strong>Special Case:</strong> When ω ≈ 0 (pure translation), ICR is undefined</li>
                </ol>
              </div>

              <p className="text-xs text-gray-500">
                <strong>Visualization:</strong> Enable "Show ICR" to see this calculated point. The line from CG to ICR shows 
                the instantaneous "radius" of rotation. As motion evolves, the ICR traces its own path through space.
              </p>
            </div>
          </div>

          {/* Important Caveat */}
          <div className="bg-yellow-50 border border-yellow-200 p-3 rounded mt-4">
            <h4 className="font-medium text-yellow-800 mb-2">⚠️ Important Note</h4>
            <p className="text-xs text-yellow-700">
              <strong>This applet does not attempt to explain actual aircraft flight modes or dynamics.</strong> 
              It is designed to highlight how defining rotation can be arbitrary, and how you can paint yourself 
              into a corner if you use the wrong definition. The motion here is purely mathematical - simple 
              harmonic motion in X, Y, and rotation - and should not be interpreted as realistic aircraft behavior.
            </p>
          </div>

          <p className="text-xs text-gray-500 border-t pt-2 mt-4">
            Independent control of X, Y translation and rotation allows complex motion patterns where 
            the apparent center of rotation continuously changes, demonstrating fundamental rigid body kinematics.
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;
