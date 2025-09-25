import { Params } from '../lib/params';
import { Vector2D } from '../lib/math';

interface DetailPaneProps {
  params: Params;
  time: number;
  theta: number;
  angularVelocity: number;
  icrPosition: Vector2D | null;
}

export function DetailPane({ params, time, theta, angularVelocity, icrPosition }: DetailPaneProps) {
  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border">
      <h3 className="text-lg font-semibold text-gray-800 mb-3">Animation Details</h3>
      
      {/* Fixed height container to prevent resizing */}
      <div className="h-32 overflow-y-auto space-y-2 text-sm">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="font-medium text-gray-700">Time</p>
            <p className="text-gray-600">{time.toFixed(2)}s</p>
          </div>
          
          <div>
            <p className="font-medium text-gray-700">Angle (θ)</p>
            <p className="text-gray-600">{(theta * 180 / Math.PI).toFixed(1)}°</p>
          </div>
          
          <div>
            <p className="font-medium text-gray-700">Angular Velocity (ω)</p>
            <p className="text-gray-600">{angularVelocity.toFixed(2)} rad/s</p>
          </div>
          
          <div>
            <p className="font-medium text-gray-700">ICR Position</p>
            <p className="text-gray-600">
              {icrPosition 
                ? `(${icrPosition.x.toFixed(1)}, ${icrPosition.y.toFixed(1)})`
                : 'Undefined (ω ≈ 0)'
              }
            </p>
          </div>
        </div>
        
        <div className="pt-2 border-t">
          <p className="font-medium text-gray-700">Current Parameters</p>
          <div className="text-xs text-gray-500 space-y-1">
            <p>X: A={params.amplitudeX.toFixed(1)}, f={params.frequencyX.toFixed(2)}Hz, φ={params.phaseX.toFixed(1)}</p>
            <p>Y: A={params.amplitudeY.toFixed(1)}, f={params.frequencyY.toFixed(2)}Hz, φ={params.phaseY.toFixed(1)}</p>
            <p>θ: A={params.amplitudeRot.toFixed(1)}, f={params.frequencyRot.toFixed(2)}Hz, φ={params.phaseRot.toFixed(1)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

