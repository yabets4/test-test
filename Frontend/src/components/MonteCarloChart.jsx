
// --- Utility: Build Histogram Data ---
function buildHistogram(samples, bins = 30) {
  if (!samples || samples.length === 0) return { counts: [], min: 0, max: 0, binWidth: 0 };
  
  let min = samples[0], max = samples[0];
  for (let s of samples) {
    if (s < min) min = s;
    if (s > max) max = s;
  }
  
  // Add a small buffer to the range if min === max to avoid division by zero
  const range = (max - min) || (Math.abs(min) > 0 ? Math.abs(min) * 0.1 : 1);
  const binWidth = range / bins;
  
  // Adjust min slightly downwards and max slightly upwards to ensure all values fall into a bin
  const adjustedMin = min - (binWidth * 0.001); 
  const adjustedMax = max + (binWidth * 0.001);
  
  const counts = new Array(bins).fill(0);
  
  for (let s of samples) {
    // Calculate index, ensuring it stays within the bounds [0, bins - 1]
    let idx = Math.floor((s - adjustedMin) / binWidth);
    idx = Math.min(bins - 1, Math.max(0, idx)); 
    counts[idx]++;
  }
  
  return { counts, min, max, binWidth, adjustedMin: adjustedMin, adjustedMax: adjustedMax };
}
// --- End Utility ---

export default function MonteCarloChart({ samples = [], bins = 30, width = '100%', height = 240 }) {
  const { counts, min, max, adjustedMin, adjustedMax } = buildHistogram(samples, bins);
  const maxCount = counts ? Math.max(...counts) : 0;

  // Use fixed padding for the SVG artboard
  const padding = 30; 
  // Calculate inner dimensions for the chart area
  const innerW = 600 - padding * 2; // Hardcoding a base width to maintain aspect ratio in SVG calculation
  const innerH = height - padding * 2;

  // Formatting for axis labels
  const formatValue = (value) => value.toFixed(0); 

  // Determine SVG class based on the provided width/height
  const svgClassName = `w-full transition duration-300`; 

  if (!counts || counts.length === 0) {
      return (
          <div style={{ height }} className="flex items-center justify-center border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-950 text-gray-500 dark:text-gray-400">
              No simulation data available to display.
          </div>
      );
  }

  return (
    // SVG container now adapts to the parent's width
    <svg 
        viewBox={`0 0 ${600} ${height}`} 
        preserveAspectRatio="xMidYMid meet"
        className={svgClassName}
        style={{ height }}
    >
      <rect x="0" y="0" width="100%" height="100%" className="fill-white dark:fill-gray-950" />
      
      <g transform={`translate(${padding}, ${padding})`}>
        
        {/* X Axis Line */}
        <line 
          x1="0" y1={innerH} 
          x2={innerW} y2={innerH} 
          className="stroke-gray-300 dark:stroke-gray-600" 
          strokeWidth="1" 
        />
        
        {/* Y Axis Line */}
        <line 
          x1="0" y1="0" 
          x2="0" y2={innerH} 
          className="stroke-gray-300 dark:stroke-gray-600" 
          strokeWidth="1" 
        />

        {/* Histogram Bars */}
        {counts.map((c, i) => {
          const barRatio = i / counts.length;
          const x = barRatio * innerW;
          const w = (1 / counts.length) * innerW - 1; // 1px gap between bars
          const h = maxCount ? (c / maxCount) * innerH : 0;
          const y = innerH - h;
          
          const fillClass = c > 0 
            ? 'fill-indigo-600 dark:fill-indigo-400' 
            : 'fill-gray-200 dark:fill-gray-800';
            
          return (
            <rect 
              key={i} 
              x={x} y={y} 
              width={Math.max(0, w)} 
              height={h} 
              className={fillClass}
              rx="1" // Rounded corners for aesthetics
            />
          );
        })}

        {/* --- X Axis Labels (Values) --- */}
        <text x="0" y={innerH + 18} 
              className="text-xs fill-gray-600 dark:fill-gray-400 font-mono"
              textAnchor="start"
        >
          ${formatValue(min)}
        </text>
        <text x={innerW / 2} y={innerH + 18} 
              className="text-xs fill-gray-600 dark:fill-gray-400 font-mono"
              textAnchor="middle"
        >
          Profit ($)
        </text>
        <text x={innerW} y={innerH + 18} 
              className="text-xs fill-gray-600 dark:fill-gray-400 font-mono"
              textAnchor="end"
        >
          ${formatValue(max)}
        </text>

        {/* --- Y Axis Labels (Frequency) --- */}
        <text x="-5" y={innerH} 
              className="text-xs fill-gray-600 dark:fill-gray-400 font-mono"
              textAnchor="end"
              dominantBaseline="hanging"
        >
          0
        </text>
        <text x="-5" y="0" 
              className="text-xs fill-gray-600 dark:fill-gray-400 font-mono"
              textAnchor="end"
              dominantBaseline="hanging"
        >
          {maxCount}
        </text>
         <text x="-15" y={innerH / 2} 
              className="text-xs fill-gray-600 dark:fill-gray-400 font-mono"
              textAnchor="middle"
              transform={`rotate(-90, -15, ${innerH / 2})`}
        >
          Frequency
        </text>
      </g>
    </svg>
  );
}