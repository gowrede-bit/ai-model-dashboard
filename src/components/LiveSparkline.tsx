import { useMemo, useId } from 'react';
import type { HealthStatus } from '../types/model';

interface LiveSparklineProps {
  data: number[];
  status: HealthStatus;
  width?: number;
  height?: number;
  isLive?: boolean;
}

export const LiveSparkline: React.FC<LiveSparklineProps> = ({
  data,
  status,
  width = 130,
  height = 32,
  isLive = true
}) => {
  const minVal = 0;
  const maxVal = 100;
  const dataLen = data.length || 1;
  const uniqueId = useId().replace(/:/g, '');

  // Generate SVG path coordinates
  const { pathD, areaD, lastPoint } = useMemo(() => {
    if (!data || data.length === 0) {
      return { pathD: '', areaD: '', lastPoint: { x: 0, y: height / 2 } };
    }

    const points = data.map((val, idx) => {
      const x = (idx / (dataLen - 1 || 1)) * width;
      // Invert Y because SVG 0 is at top
      const normalizedVal = Math.min(Math.max(val, minVal), maxVal);
      const y = height - (normalizedVal / maxVal) * (height - 8) - 4;
      return { x, y };
    });

    const pathDStr = points.reduce((acc, pt, idx) => {
      return idx === 0 ? `M ${pt.x},${pt.y}` : `${acc} L ${pt.x},${pt.y}`;
    }, '');

    // Closed path for area gradient
    const areaDStr = `${pathDStr} L ${width},${height} L 0,${height} Z`;

    return {
      pathD: pathDStr,
      areaD: areaDStr,
      lastPoint: points[points.length - 1] || { x: width, y: height / 2 }
    };
  }, [data, dataLen, width, height]);

  const color =
    status === 'operational'
      ? '#10b981'
      : status === 'down'
      ? '#ef4444'
      : status === 'rate_limited'
      ? '#f97316'
      : '#f59e0b';

  const gradientId = `grad-${status}-${uniqueId}`;

  return (
    <div style={{ position: 'relative', width: `${width}px`, height: `${height}px` }}>
      <svg
        width={width}
        height={height}
        style={{
          display: 'block',
          overflow: 'visible',
          filter: `drop-shadow(0 0 4px ${color}50)`
        }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="0.35" />
            <stop offset="100%" stopColor={color} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Shaded Area Under Curve */}
        <path d={areaD} fill={`url(#${gradientId})`} />

        {/* Main Line with smooth transitions */}
        <path
          d={pathD}
          fill="none"
          stroke={color}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ transition: 'd 0.3s ease-out' }}
        />

        {/* Live Leading Beacon at Latest Point */}
        {isLive && lastPoint && (
          <g transform={`translate(${lastPoint.x}, ${lastPoint.y})`}>
            {/* Outer expanding radar ring */}
            <circle
              r="6"
              fill={color}
              opacity="0.3"
              style={{
                animation: 'ping-radar 1.5s cubic-bezier(0, 0, 0.2, 1) infinite',
                transformOrigin: 'center'
              }}
            />
            {/* Solid glowing center dot */}
            <circle
              r="3.5"
              fill={color}
              stroke="#fff"
              strokeWidth="1.2"
              style={{
                filter: `drop-shadow(0 0 6px ${color})`
              }}
            />
          </g>
        )}
      </svg>
    </div>
  );
};
