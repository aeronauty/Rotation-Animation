
interface LegendProps {
  className?: string;
}

export function Legend({ className = '' }: LegendProps) {
  return (
    <div className={`bg-white p-3 rounded-lg shadow-sm border ${className}`}>
      <h3 className="text-sm font-semibold text-gray-800 mb-2">Legend</h3>
      
      <div className="space-y-2 text-xs">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
          <span className="text-gray-700">CG (Center of Gravity)</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 border-2 border-red-500 rounded-full bg-transparent"></div>
          <span className="text-gray-700">ICR (Instantaneous Center of Rotation)</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-green-500 transform rotate-45"></div>
          <span className="text-gray-700">Motion Center</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className="w-4 h-0.5 bg-purple-500"></div>
          <span className="text-gray-700">Velocity Vector</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className="w-4 h-0.5 bg-orange-500"></div>
          <span className="text-gray-700">CG → ICR Line</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className="flex items-center">
            <div className="w-2 h-0.5 bg-blue-500 opacity-30"></div>
            <div className="w-2 h-1 bg-blue-500 opacity-80"></div>
          </div>
          <span className="text-gray-700">CG Trail (fades from thick to thin)</span>
        </div>
      </div>
      
      <div className="mt-3 pt-2 border-t border-gray-200">
        <p className="text-xs text-gray-600">
          The ICR shows where the body would rotate about if motion were purely rotational at any given instant.
        </p>
      </div>
    </div>
  );
}
