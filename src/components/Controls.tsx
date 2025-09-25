import { Params } from '../lib/params';
import { InlineMath } from 'react-katex';

interface ControlsProps {
  params: Params;
  onUpdateParam: <K extends keyof Params>(key: K, value: Params[K]) => void;
  onReset: () => void;
  onStepFrame: (direction: 'forward' | 'backward') => void;
  onFitToMotion: () => void;
  onResetTrail: () => void;
}

export function Controls({ 
  params, 
  onUpdateParam, 
  onReset, 
  onStepFrame, 
  onFitToMotion,
  onResetTrail
}: ControlsProps) {
  return (
    <div className="bg-white p-4 rounded-lg shadow-lg space-y-6 max-h-screen overflow-y-auto">
      <h2 className="text-xl font-bold text-gray-800 mb-4">Controls</h2>
      
      {/* Scene Selection */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">Scene</label>
        <select
          value={params.scene}
          onChange={(e) => onUpdateParam('scene', e.target.value as 'bar' | 'aircraft')}
          className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="bar">Bar</option>
          <option value="aircraft">Aircraft</option>
        </select>
      </div>

      {/* X Translation Parameters */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">X Translation</h3>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Amplitude <InlineMath math="A_x" />: {params.amplitudeX.toFixed(1)}
          </label>
          <input
            type="range"
            min="0"
            max="10"
            step="0.1"
            value={params.amplitudeX}
            onChange={(e) => onUpdateParam('amplitudeX', parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-custom"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Frequency <InlineMath math="f_x" />: {params.frequencyX.toFixed(2)} Hz
          </label>
          <input
            type="range"
            min="0"
            max="3"
            step="0.1"
            value={params.frequencyX}
            onChange={(e) => onUpdateParam('frequencyX', parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-custom"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Phase <InlineMath math="\phi_x" />: {(params.phaseX * 180 / Math.PI).toFixed(0)}°
          </label>
          <input
            type="range"
            min="-3.14"
            max="3.14"
            step="0.1"
            value={params.phaseX}
            onChange={(e) => onUpdateParam('phaseX', parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-custom"
          />
        </div>
      </div>

      {/* Y Translation Parameters */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">Y Translation</h3>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Amplitude <InlineMath math="A_y" />: {params.amplitudeY.toFixed(1)}
          </label>
          <input
            type="range"
            min="0"
            max="10"
            step="0.1"
            value={params.amplitudeY}
            onChange={(e) => onUpdateParam('amplitudeY', parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-custom"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Frequency <InlineMath math="f_y" />: {params.frequencyY.toFixed(2)} Hz
          </label>
          <input
            type="range"
            min="0"
            max="3"
            step="0.1"
            value={params.frequencyY}
            onChange={(e) => onUpdateParam('frequencyY', parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-custom"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Phase <InlineMath math="\phi_y" />: {(params.phaseY * 180 / Math.PI).toFixed(0)}°
          </label>
          <input
            type="range"
            min="-3.14"
            max="3.14"
            step="0.1"
            value={params.phaseY}
            onChange={(e) => onUpdateParam('phaseY', parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-custom"
          />
        </div>
      </div>

      {/* Rotation Parameters */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">Rotation</h3>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Amplitude <InlineMath math="A_\theta" />: {(params.amplitudeRot * 180 / Math.PI).toFixed(0)}°
          </label>
          <input
            type="range"
            min="0"
            max="3.14"
            step="0.1"
            value={params.amplitudeRot}
            onChange={(e) => onUpdateParam('amplitudeRot', parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-custom"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Frequency <InlineMath math="f_\theta" />: {params.frequencyRot.toFixed(2)} Hz
          </label>
          <input
            type="range"
            min="0"
            max="3"
            step="0.1"
            value={params.frequencyRot}
            onChange={(e) => onUpdateParam('frequencyRot', parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-custom"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Phase <InlineMath math="\phi_\theta" />: {(params.phaseRot * 180 / Math.PI).toFixed(0)}°
          </label>
          <input
            type="range"
            min="-3.14"
            max="3.14"
            step="0.1"
            value={params.phaseRot}
            onChange={(e) => onUpdateParam('phaseRot', parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-custom"
          />
        </div>
      </div>

      {/* Geometry Parameters */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">Geometry</h3>
        
        {params.scene === 'bar' && (
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Bar Length <InlineMath math="L" />: {params.barLength.toFixed(1)}
            </label>
            <input
              type="range"
              min="0.5"
              max="5"
              step="0.1"
              value={params.barLength}
              onChange={(e) => onUpdateParam('barLength', parseFloat(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-custom"
            />
          </div>
        )}

        {params.scene === 'aircraft' && (
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Aircraft Scale: {params.aircraftScale.toFixed(1)}×
            </label>
            <input
              type="range"
              min="1"
              max="50"
              step="0.5"
              value={params.aircraftScale}
              onChange={(e) => onUpdateParam('aircraftScale', parseFloat(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-custom"
            />
          </div>
        )}
      </div>

      {/* Center Position */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">Motion Center</h3>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Center <InlineMath math="x_0" />: {params.centerX.toFixed(1)}
          </label>
          <input
            type="range"
            min="-10"
            max="10"
            step="0.5"
            value={params.centerX}
            onChange={(e) => onUpdateParam('centerX', parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-custom"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Center <InlineMath math="y_0" />: {params.centerY.toFixed(1)}
          </label>
          <input
            type="range"
            min="-10"
            max="10"
            step="0.5"
            value={params.centerY}
            onChange={(e) => onUpdateParam('centerY', parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-custom"
          />
        </div>
      </div>

      {/* Animation Controls */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">Animation</h3>
        
        <div className="flex space-x-2">
          <button
            onClick={() => onUpdateParam('isPlaying', !params.isPlaying)}
            className={`px-4 py-2 rounded-md font-medium ${
              params.isPlaying 
                ? 'bg-red-500 hover:bg-red-600 text-white' 
                : 'bg-green-500 hover:bg-green-600 text-white'
            }`}
          >
            {params.isPlaying ? 'Pause' : 'Play'}
          </button>
          
          <button
            onClick={() => onStepFrame('backward')}
            disabled={params.isPlaying}
            className="px-3 py-2 bg-gray-500 hover:bg-gray-600 disabled:bg-gray-300 text-white rounded-md font-medium"
          >
            ←
          </button>
          
          <button
            onClick={() => onStepFrame('forward')}
            disabled={params.isPlaying}
            className="px-3 py-2 bg-gray-500 hover:bg-gray-600 disabled:bg-gray-300 text-white rounded-md font-medium"
          >
            →
          </button>
        </div>

        <div className="flex space-x-2">
          <button
            onClick={() => onResetTrail()}
            className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-md font-medium"
          >
            Reset Trail
          </button>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Speed: {params.speedMultiplier.toFixed(1)}×
          </label>
          <input
            type="range"
            min="0.1"
            max="3"
            step="0.1"
            value={params.speedMultiplier}
            onChange={(e) => onUpdateParam('speedMultiplier', parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-custom"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Auto-unpause Delay: {params.autoUnpauseDelay.toFixed(1)}s
          </label>
          <input
            type="range"
            min="0"
            max="30"
            step="0.5"
            value={params.autoUnpauseDelay}
            onChange={(e) => onUpdateParam('autoUnpauseDelay', parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-custom"
          />
        </div>
      </div>

      {/* Display Toggles */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">Display</h3>
        
        <div className="space-y-2">
          {[
            { key: 'showCG', label: 'Show CG' },
            { key: 'showICR', label: 'Show ICR' },
            { key: 'showCenter', label: 'Show Center' },
            { key: 'showCGToICR', label: 'Show CG→ICR' },
            { key: 'showVelocity', label: 'Show Velocity' },
            { key: 'showTrail', label: 'Show Trail' },
            { key: 'showCGTrail', label: 'Show CG Trail' },
            { key: 'showICRTrail', label: 'Show ICR Trail' },
            { key: 'showAxes', label: 'Show Axes' },
          ].map(({ key, label }) => (
            <label key={key} className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={params[key as keyof Params] as boolean}
                onChange={(e) => onUpdateParam(key as keyof Params, e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">{label}</span>
            </label>
          ))}
        </div>
        
        {params.showTrail && (
          <div className="space-y-2 mt-4">
            <label className="block text-sm font-medium text-gray-700">
              Trail Length: {params.trailLength} points
            </label>
            <input
              type="range"
              min="50"
              max="1000"
              step="50"
              value={params.trailLength}
              onChange={(e) => onUpdateParam('trailLength', parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-custom"
            />
          </div>
        )}
      </div>

      {/* Chart Limits */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">Chart Limits</h3>
        
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-gray-600">X Min</label>
            <input
              type="number"
              value={params.xMin}
              onChange={(e) => onUpdateParam('xMin', parseFloat(e.target.value))}
              className="w-full p-1 text-sm border border-gray-300 rounded"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-gray-600">X Max</label>
            <input
              type="number"
              value={params.xMax}
              onChange={(e) => onUpdateParam('xMax', parseFloat(e.target.value))}
              className="w-full p-1 text-sm border border-gray-300 rounded"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-gray-600">Y Min</label>
            <input
              type="number"
              value={params.yMin}
              onChange={(e) => onUpdateParam('yMin', parseFloat(e.target.value))}
              className="w-full p-1 text-sm border border-gray-300 rounded"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-gray-600">Y Max</label>
            <input
              type="number"
              value={params.yMax}
              onChange={(e) => onUpdateParam('yMax', parseFloat(e.target.value))}
              className="w-full p-1 text-sm border border-gray-300 rounded"
            />
          </div>
        </div>
        
        <button
          onClick={onFitToMotion}
          className="w-full px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md font-medium text-sm"
        >
          Fit to Motion
        </button>
      </div>

      {/* Reset Button */}
      <div className="pt-4 border-t border-gray-200">
        <button
          onClick={onReset}
          className="w-full px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-md font-medium"
        >
          Reset to Defaults
        </button>
      </div>
    </div>
  );
}
