import { useRef, useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';
import { Params } from '../lib/params';
import { Vector2D, calculateRotationAngle, calculateAngularVelocity, calculateCGPosition, calculateCGVelocity, calculateICR } from '../lib/math';
import { getGeometryForScene, transformGeometryToWorld } from '../lib/geometry';
import { EurofighterSVG } from './EurofighterSVG';

interface SceneCanvasProps {
  params: Params;
  time: number;
  onExportPNG: () => void;
}

export interface SceneCanvasRef {
  resetTrail: () => void;
}

interface SceneData {
  cgPosition: Vector2D;
  cgVelocity: Vector2D;
  icrPosition: Vector2D | null;
  theta: number;
  angularVelocity: number;
}

export const SceneCanvas = forwardRef<SceneCanvasRef, SceneCanvasProps>(({ params, time, onExportPNG }, ref) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const [chartDimensions, setChartDimensions] = useState({ width: 800, height: 400 });
  const [trail, setTrail] = useState<Vector2D[]>([]);
  const [icrTrail, setIcrTrail] = useState<Vector2D[]>([]);
  
  // Zoom and pan state
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Calculate current state
  const theta = calculateRotationAngle(params.amplitudeRot, params.frequencyRot, time, params.phaseRot);
  const angularVelocity = calculateAngularVelocity(params.amplitudeRot, params.frequencyRot, time, params.phaseRot);
  
  const center: Vector2D = { x: params.centerX, y: params.centerY };
  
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

  // Calculate zoomed and panned domain
  const getZoomedDomain = () => {
    const baseWidth = params.xMax - params.xMin;
    const baseHeight = params.yMax - params.yMin;
    const zoomedWidth = baseWidth / zoom;
    const zoomedHeight = baseHeight / zoom;
    
    const centerX = (params.xMin + params.xMax) / 2 + panX;
    const centerY = (params.yMin + params.yMax) / 2 + panY;
    
    return {
      xMin: centerX - zoomedWidth / 2,
      xMax: centerX + zoomedWidth / 2,
      yMin: centerY - zoomedHeight / 2,
      yMax: centerY + zoomedHeight / 2,
    };
  };

  const zoomedDomain = getZoomedDomain();

  // Zoom and pan event handlers
  const handleWheel = (event: React.WheelEvent) => {
    event.preventDefault();
    const zoomFactor = event.deltaY > 0 ? 0.9 : 1.1;
    setZoom(prevZoom => Math.max(0.1, Math.min(10, prevZoom * zoomFactor)));
  };

  const handleMouseDown = (event: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: event.clientX, y: event.clientY });
  };

  const handleMouseMove = (event: React.MouseEvent) => {
    if (!isDragging) return;
    
    const deltaX = event.clientX - dragStart.x;
    const deltaY = event.clientY - dragStart.y;
    
    const sensitivity = 0.01 / zoom; // More sensitive when zoomed in
    setPanX(prevPanX => prevPanX - deltaX * sensitivity);
    setPanY(prevPanY => prevPanY + deltaY * sensitivity); // Invert Y for natural feel
    
    setDragStart({ x: event.clientX, y: event.clientY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const resetZoom = () => {
    setZoom(1);
    setPanX(0);
    setPanY(0);
  };

  // Update CG trail
  useEffect(() => {
    if (params.showTrail && params.showCGTrail && params.isPlaying) {
      setTrail(prev => {
        const newTrail = [...prev, cgPosition];
        // Keep only the user-specified number of points
        return newTrail.length > params.trailLength ? newTrail.slice(-params.trailLength) : newTrail;
      });
    } else if (!params.showTrail || !params.showCGTrail) {
      setTrail([]);
    }
  }, [cgPosition.x, cgPosition.y, params.showTrail, params.showCGTrail, params.isPlaying, params.trailLength]);

  // Update ICR trail
  useEffect(() => {
    if (params.showTrail && params.showICRTrail && params.isPlaying && icrPosition) {
      setIcrTrail(prev => {
        const newTrail = [...prev, icrPosition];
        // Keep only the user-specified number of points
        return newTrail.length > params.trailLength ? newTrail.slice(-params.trailLength) : newTrail;
      });
    } else if (!params.showTrail || !params.showICRTrail) {
      setIcrTrail([]);
    }
  }, [icrPosition?.x, icrPosition?.y, params.showTrail, params.showICRTrail, params.isPlaying, params.trailLength]);

  // Note: Removed trail reset when parameters change - let user see continuous trail

  // Trim trail when length parameter changes
  useEffect(() => {
    setTrail(prev => prev.length > params.trailLength ? prev.slice(-params.trailLength) : prev);
    setIcrTrail(prev => prev.length > params.trailLength ? prev.slice(-params.trailLength) : prev);
  }, [params.trailLength]);

  // Reset trail function - exposed to parent via ref
  const resetTrail = () => {
    setTrail([]);
    setIcrTrail([]);
  };

  // Expose resetTrail to parent component
  useImperativeHandle(ref, () => ({
    resetTrail
  }), []);

  // Get geometry for current scene
  const geometry = getGeometryForScene(params.scene, params.barLength);

  // Create dummy data for the chart (we only use it as a canvas)
  const dummyData = [{ x: 0, y: 0 }];

  // Convert world coordinates to SVG coordinates (accounting for zoom and pan)
  const toSVGCoords = (world: Vector2D) => {
    // Use zoomed domain instead of original params
    const xRange = zoomedDomain.xMax - zoomedDomain.xMin;
    const yRange = zoomedDomain.yMax - zoomedDomain.yMin;
    const x = ((world.x - zoomedDomain.xMin) / xRange) * chartDimensions.width;
    const y = chartDimensions.height - ((world.y - zoomedDomain.yMin) / yRange) * chartDimensions.height;
    return { x, y };
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-gray-800">Animation</h2>
        <button
          onClick={onExportPNG}
          className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md font-medium"
        >
          Download PNG
        </button>
      </div>
      
      <div ref={chartRef} className="w-full h-96 relative">
        {/* Zoom Controls */}
        <div className="absolute top-2 right-2 z-10 flex flex-col gap-1">
          <button
            onClick={() => setZoom(prevZoom => Math.min(10, prevZoom * 1.2))}
            className="w-8 h-8 bg-white border border-gray-300 rounded shadow hover:bg-gray-50 flex items-center justify-center text-sm font-bold"
            title="Zoom In"
          >
            +
          </button>
          <button
            onClick={() => setZoom(prevZoom => Math.max(0.1, prevZoom * 0.8))}
            className="w-8 h-8 bg-white border border-gray-300 rounded shadow hover:bg-gray-50 flex items-center justify-center text-sm font-bold"
            title="Zoom Out"
          >
            −
          </button>
          <button
            onClick={resetZoom}
            className="w-8 h-8 bg-white border border-gray-300 rounded shadow hover:bg-gray-50 flex items-center justify-center text-xs"
            title="Reset Zoom"
          >
            ⌂
          </button>
        </div>
        
        {/* Zoom info */}
        <div className="absolute top-2 left-2 z-10 bg-white bg-opacity-75 px-2 py-1 rounded text-xs text-gray-600">
          Zoom: {zoom.toFixed(1)}× {isDragging && '(dragging)'}
        </div>
        <div
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className="w-full h-full cursor-grab"
          style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
        >
          <ResponsiveContainer width="100%" height="100%">
          <ScatterChart
            margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
            data={dummyData}
            onMouseEnter={() => {
              // Update chart dimensions when chart is ready
              if (chartRef.current) {
                const rect = chartRef.current.getBoundingClientRect();
                setChartDimensions({ width: rect.width - 40, height: rect.height - 40 });
              }
            }}
          >
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="#e5e7eb"
              opacity={params.showAxes ? 1 : 0}
            />
            <XAxis 
              type="number" 
              dataKey="x" 
              domain={[zoomedDomain.xMin, zoomedDomain.xMax]}
              tick={params.showAxes}
              axisLine={params.showAxes}
              tickLine={params.showAxes}
            />
            <YAxis 
              type="number" 
              dataKey="y" 
              domain={[zoomedDomain.yMin, zoomedDomain.yMax]}
              tick={params.showAxes}
              axisLine={params.showAxes}
              tickLine={params.showAxes}
            />
            <Scatter dataKey="y" fill="transparent" />
          </ScatterChart>
        </ResponsiveContainer>
        </div>
        
        {/* SVG Overlay for custom rendering */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ margin: '20px' }}
        >
          <SceneRenderer
            sceneData={{ cgPosition, cgVelocity, icrPosition, theta, angularVelocity }}
            geometry={geometry}
            params={params}
            toSVGCoords={toSVGCoords}
            trail={trail}
            icrTrail={icrTrail}
            zoom={zoom}
          />
        </svg>
      </div>
      
    </div>
  );
});

// Custom component for rendering the scene
interface SceneRendererProps {
  sceneData: SceneData;
  geometry: any;
  params: Params;
  toSVGCoords: (world: Vector2D) => { x: number; y: number };
  trail: Vector2D[];
  icrTrail: Vector2D[];
  zoom: number;
}

function SceneRenderer({ sceneData, geometry, params, toSVGCoords, trail, icrTrail, zoom }: SceneRendererProps) {
  const { cgPosition, cgVelocity, icrPosition, theta } = sceneData;

  const cgChart = toSVGCoords(cgPosition);
  const centerChart = toSVGCoords({ x: params.centerX, y: params.centerY });
  const icrChart = icrPosition ? toSVGCoords(icrPosition) : null;

  // Calculate velocity vector scale
  const velocityScale = 2.0; // Scale factor for velocity arrows
  const velocityEnd = {
    x: cgChart.x + cgVelocity.x * velocityScale,
    y: cgChart.y - cgVelocity.y * velocityScale, // Flip Y
  };

  return (
    <g>
      {/* Render CG trail with gradient effect */}
      {params.showTrail && params.showCGTrail && trail.length > 1 && (
        <g>
          {/* Create multiple path segments with different opacities and widths for gradient effect */}
          {[0.2, 0.4, 0.6, 0.8, 1.0].map((threshold, layerIndex) => {
            const startIndex = Math.floor(trail.length * threshold);
            const relevantTrail = trail.slice(startIndex);
            
            if (relevantTrail.length < 2) return null;
            
            const pathData = relevantTrail.map((point, i) => {
              const svgPoint = toSVGCoords(point);
              return `${i === 0 ? 'M' : 'L'} ${svgPoint.x} ${svgPoint.y}`;
            }).join(' ');
            
            const opacity = (threshold * 0.7) + 0.1; // Range from 0.1 to 0.8
            const strokeWidth = (threshold * 3) + 0.5; // Range from 0.5 to 3.5
            
            return (
              <path
                key={layerIndex}
                d={pathData}
                fill="none"
                stroke="#3b82f6"
                strokeWidth={strokeWidth}
                opacity={opacity}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            );
          })}
        </g>
      )}

      {/* Render ICR trail with gradient effect in red */}
      {params.showTrail && params.showICRTrail && icrTrail.length > 1 && (
        <g>
          {/* Create multiple path segments with different opacities and widths for gradient effect */}
          {[0.2, 0.4, 0.6, 0.8, 1.0].map((threshold, layerIndex) => {
            const startIndex = Math.floor(icrTrail.length * threshold);
            const relevantTrail = icrTrail.slice(startIndex);
            
            if (relevantTrail.length < 2) return null;
            
            const pathData = relevantTrail.map((point, i) => {
              const svgPoint = toSVGCoords(point);
              return `${i === 0 ? 'M' : 'L'} ${svgPoint.x} ${svgPoint.y}`;
            }).join(' ');
            
            const opacity = (threshold * 0.7) + 0.1; // Range from 0.1 to 0.8
            const strokeWidth = (threshold * 3) + 0.5; // Range from 0.5 to 3.5
            
            return (
              <path
                key={`icr-${layerIndex}`}
                d={pathData}
                fill="none"
                stroke="#ef4444"
                strokeWidth={strokeWidth}
                opacity={opacity}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            );
          })}
        </g>
      )}

      {/* Render geometry */}
      {geometry.type === 'bar' ? (
        <BarRenderer 
          endpoints={geometry.endpoints} 
          theta={theta} 
          cgPosition={cgPosition} 
          toSVGCoords={toSVGCoords}
        />
      ) : (
        <AircraftRenderer 
          theta={theta} 
          cgPosition={cgPosition} 
          toSVGCoords={toSVGCoords}
          scale={params.aircraftScale}
          zoomFactor={zoom}
        />
      )}

      {/* Render points */}
      {params.showCG && (
        <circle
          cx={cgChart.x}
          cy={cgChart.y}
          r="4"
          fill="#3b82f6"
          stroke="#1e40af"
          strokeWidth="1"
        />
      )}

      {params.showCenter && (
        <g>
          <line
            x1={centerChart.x - 4}
            y1={centerChart.y - 4}
            x2={centerChart.x + 4}
            y2={centerChart.y + 4}
            stroke="#10b981"
            strokeWidth="2"
          />
          <line
            x1={centerChart.x - 4}
            y1={centerChart.y + 4}
            x2={centerChart.x + 4}
            y2={centerChart.y - 4}
            stroke="#10b981"
            strokeWidth="2"
          />
        </g>
      )}

      {params.showICR && icrChart && (
        <circle
          cx={icrChart.x}
          cy={icrChart.y}
          r="4"
          fill="none"
          stroke="#ef4444"
          strokeWidth="2"
        />
      )}

      {/* Render velocity vector */}
      {params.showVelocity && (
        <g>
          <line
            x1={cgChart.x}
            y1={cgChart.y}
            x2={velocityEnd.x}
            y2={velocityEnd.y}
            stroke="#8b5cf6"
            strokeWidth="2"
            markerEnd="url(#arrowhead)"
          />
        </g>
      )}

      {/* Render CG to ICR line */}
      {params.showCGToICR && icrChart && (
        <line
          x1={cgChart.x}
          y1={cgChart.y}
          x2={icrChart.x}
          y2={icrChart.y}
          stroke="#f97316"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
      )}

      {/* Arrow marker definition */}
      <defs>
        <marker
          id="arrowhead"
          markerWidth="10"
          markerHeight="7"
          refX="9"
          refY="3.5"
          orient="auto"
        >
          <polygon
            points="0 0, 10 3.5, 0 7"
            fill="#8b5cf6"
          />
        </marker>
      </defs>
    </g>
  );
}

// Bar renderer
interface BarRendererProps {
  endpoints: Array<{ x: number; y: number }>;
  theta: number;
  cgPosition: Vector2D;
  toSVGCoords: (world: Vector2D) => { x: number; y: number };
}

function BarRenderer({ endpoints, theta, cgPosition, toSVGCoords }: BarRendererProps) {
  const worldEndpoints = transformGeometryToWorld(endpoints, theta, cgPosition);
  const svgEndpoints = worldEndpoints.map(toSVGCoords);

  return (
    <line
      x1={svgEndpoints[0].x}
      y1={svgEndpoints[0].y}
      x2={svgEndpoints[1].x}
      y2={svgEndpoints[1].y}
      stroke="#374151"
      strokeWidth="3"
    />
  );
}

// Aircraft renderer
interface AircraftRendererProps {
  theta: number;
  cgPosition: Vector2D;
  toSVGCoords: (world: Vector2D) => { x: number; y: number };
  scale: number;
  zoomFactor: number;
}

function AircraftRenderer({ theta, cgPosition, toSVGCoords, scale, zoomFactor }: AircraftRendererProps) {
  return (
    <EurofighterSVG 
      cgPosition={cgPosition}
      theta={theta}
      toSVGCoords={toSVGCoords}
      scale={scale}
      zoomFactor={zoomFactor}
    />
  );
}
