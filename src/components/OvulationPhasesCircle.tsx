
import React from "react";
import { format } from "date-fns";
import { Heart } from "lucide-react";

// Color palette and config for the phases
const PHASE_DISPLAY = [
  {
    key: "menstrual",
    label: "MENSTRUATION",
    color: "#DC2626", // red-600
  },
  {
    key: "follicular",
    label: "FOLLICULAR",
    color: "#2563EB", // blue-600
  },
  {
    key: "fertile",
    label: "FERTILE",
    color: "#16A34A", // green-600
  },
  {
    key: "ovulation",
    label: "OVULATION",
    color: "#EAB308", // yellow-600
  },
  {
    key: "luteal",
    label: "LUTEAL",
    color: "#2563EB", // blue-600
  },
];

type Phase = "menstrual" | "follicular" | "fertile" | "ovulation" | "luteal";

interface OvulationPhasesCircleProps {
  phases: {
    menstrual: { start: Date; end: Date };
    follicular: { start: Date; end: Date };
    fertile: { start: Date; end: Date };
    ovulation: Date;
    luteal: { start: Date; end: Date };
    nextPeriod: Date;
  };
}

function daysBetweenInclusive(a: Date, b: Date): number {
  return Math.floor((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24)) + 1;
}

function addDays(date: Date, n: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

// Get which phase a specific day belongs to
const getPhaseForDay = (day: number, phases: OvulationPhasesCircleProps["phases"], cycleLength: number) => {
  const startDate = phases.menstrual.start;
  const currentDate = addDays(startDate, day - 1);
  
  // Check ovulation day first
  if (currentDate.toDateString() === phases.ovulation.toDateString()) {
    return { phase: "ovulation", color: "#EAB308", label: "OVULATION" };
  }
  
  // Check menstrual phase
  if (currentDate >= phases.menstrual.start && currentDate <= phases.menstrual.end) {
    return { phase: "menstrual", color: "#DC2626", label: "MENSTRUATION" };
  }
  
  // Check follicular phase
  if (currentDate >= phases.follicular.start && currentDate <= phases.follicular.end) {
    return { phase: "follicular", color: "#2563EB", label: "FOLLICULAR" };
  }
  
  // Check fertile phase
  if (currentDate >= phases.fertile.start && currentDate <= phases.fertile.end) {
    return { phase: "fertile", color: "#16A34A", label: "FERTILE" };
  }
  
  // Check luteal phase
  if (currentDate >= phases.luteal.start && currentDate <= phases.luteal.end) {
    return { phase: "luteal", color: "#2563EB", label: "LUTEAL" };
  }
  
  // Default to follicular if not found
  return { phase: "follicular", color: "#2563EB", label: "FOLLICULAR" };
};

// Util to describe an SVG arc for each segment
function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const polarToCartesian = (cx: number, cy: number, r: number, angle: number) => {
    return {
      x: cx + r * Math.cos(angle - Math.PI / 2),
      y: cy + r * Math.sin(angle - Math.PI / 2)
    };
  };
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArcFlag = endAngle - startAngle > Math.PI ? 1 : 0;
  return [
    "M", start.x, start.y,
    "A", r, r, 0, largeArcFlag, 1, end.x, end.y
  ].join(" ");
}

const OvulationPhasesCircle: React.FC<OvulationPhasesCircleProps> = ({ phases }) => {
  const size = 450;
  const r = 160;
  const innerR = 90;
  const numberRadius = r + 30;
  
  // Calculate cycle length
  const cycleLength = daysBetweenInclusive(phases.menstrual.start, phases.nextPeriod) - 1;
  
  // Generate segments for each phase (excluding ovulation as a segment)
  const getSegments = () => {
    const segments: {
      key: Phase;
      startAngle: number;
      endAngle: number;
      color: string;
      label: string;
    }[] = [];
    
    const anglePerDay = (2 * Math.PI) / cycleLength;
    
    // Menstrual phase
    const menstrualDays = daysBetweenInclusive(phases.menstrual.start, phases.menstrual.end);
    segments.push({
      key: "menstrual",
      startAngle: 0,
      endAngle: menstrualDays * anglePerDay,
      color: "#DC2626",
      label: "MENSTRUATION"
    });
    
    // Calculate other phases dynamically
    let currentAngle = menstrualDays * anglePerDay;
    
    // Follicular phase
    const follicularDays = daysBetweenInclusive(phases.follicular.start, phases.follicular.end);
    segments.push({
      key: "follicular",
      startAngle: currentAngle,
      endAngle: currentAngle + follicularDays * anglePerDay,
      color: "#2563EB",
      label: "FOLLICULAR"
    });
    currentAngle += follicularDays * anglePerDay;
    
    // Fertile phase
    const fertileDays = daysBetweenInclusive(phases.fertile.start, phases.fertile.end);
    segments.push({
      key: "fertile",
      startAngle: currentAngle,
      endAngle: currentAngle + fertileDays * anglePerDay,
      color: "#16A34A",
      label: "FERTILE"
    });
    currentAngle += fertileDays * anglePerDay;
    
    // Skip ovulation segment - we'll show it as a dot only
    
    // Luteal phase (remaining days)
    const lutealStart = currentAngle;
    segments.push({
      key: "luteal",
      startAngle: lutealStart,
      endAngle: 2 * Math.PI,
      color: "#2563EB",
      label: "LUTEAL"
    });
    
    return segments;
  };
  
  const segments = getSegments();
  const ovulationDayIndex = Math.floor((phases.ovulation.getTime() - phases.menstrual.start.getTime()) / (1000 * 60 * 60 * 24));
  const ovulationAngle = (ovulationDayIndex * 2 * Math.PI) / cycleLength;

  // Format fertile phase dates
  const fertileStartDate = format(phases.fertile.start, "MMM d");
  const fertileEndDate = format(phases.fertile.end, "MMM d");

  return (
    <div className="relative w-full flex flex-col items-center">
      <div className="relative">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          style={{ maxWidth: "100%", maxHeight: size }}
          className="filter drop-shadow-lg"
        >
          <defs>
            <filter id="cycleShadow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur in="SourceAlpha" stdDeviation="3"/>
              <feOffset dx="2" dy="2" result="offset"/>
              <feComponentTransfer>
                <feFuncA type="linear" slope="0.3"/>
              </feComponentTransfer>
              <feMerge> 
                <feMergeNode/>
                <feMergeNode in="SourceGraphic"/> 
              </feMerge>
            </filter>
            
            {/* Heart-shaped shadow filter */}
            <filter id="heartShadow" x="-50%" y="-50%" width="300%" height="300%">
              <feDropShadow dx="0" dy="8" stdDeviation="20" floodColor="#22C55E" floodOpacity="0.4"/>
              <feDropShadow dx="0" dy="4" stdDeviation="10" floodColor="#16A34A" floodOpacity="0.3"/>
              <feDropShadow dx="0" dy="0" stdDeviation="30" floodColor="#22C55E" floodOpacity="0.2"/>
            </filter>
            
            {/* Enhanced heart gradient */}
            <radialGradient id="heartGradient" cx="50%" cy="40%" r="60%">
              <stop offset="0%" style={{stopColor: '#22C55E', stopOpacity: 1}} />
              <stop offset="30%" style={{stopColor: '#16A34A', stopOpacity: 0.9}} />
              <stop offset="70%" style={{stopColor: '#15803D', stopOpacity: 0.8}} />
              <stop offset="100%" style={{stopColor: '#14532D', stopOpacity: 0.7}} />
            </radialGradient>
            
            <radialGradient id="centerFill" cx="50%" cy="50%" r="50%">
              <stop offset="0%" style={{stopColor: '#FFFFFF', stopOpacity: 1}} />
              <stop offset="100%" style={{stopColor: '#F3F4F6', stopOpacity: 1}} />
            </radialGradient>
          </defs>
          
          {/* Background circle for clean look */}
          <circle 
            cx={size/2} 
            cy={size/2} 
            r={r + 20} 
            fill="#F9FAFB" 
            stroke="none"
            filter="url(#cycleShadow)"
          />
          
          {/* Draw colored arcs for each phase (excluding ovulation) */}
          {segments.map((seg, i) => (
            <g key={seg.key}>
              <path
                d={describeArc(size/2, size/2, r, seg.startAngle, seg.endAngle)}
                stroke={seg.color}
                strokeWidth={24}
                fill="none"
                strokeLinecap="round"
                filter="url(#cycleShadow)"
              />
              
              {/* Phase label in the middle of each segment with proper rotation */}
              {(() => {
                const midAngle = (seg.startAngle + seg.endAngle) / 2;
                let labelRadius = r - 35;
                
                // Move fertile phase text higher to avoid overlap
                if (seg.key === "fertile") {
                  labelRadius = r - 20;
                }
                
                const labelX = size/2 + labelRadius * Math.cos(midAngle - Math.PI/2);
                const labelY = size/2 + labelRadius * Math.sin(midAngle - Math.PI/2);
                
                // Calculate rotation angle for better readability
                let rotationAngle = (midAngle * 180 / Math.PI);
                
                // For fertile, adjust rotation for better readability
                if (seg.key === "fertile") {
                  if (rotationAngle > 90 && rotationAngle < 270) {
                    rotationAngle += 180; // Flip text if it would be upside down
                  }
                }
                
                return (
                  <text
                    x={labelX}
                    y={labelY}
                    textAnchor="middle"
                    className="text-xs font-bold"
                    fill={seg.color}
                    style={{ 
                      userSelect: 'none',
                      textShadow: '1px 1px 2px rgba(255,255,255,0.8)'
                    }}
                    transform={`rotate(${rotationAngle} ${labelX} ${labelY})`}
                  >
                    {seg.label}
                  </text>
                );
              })()}
            </g>
          ))}
          
          {/* Ovulation label positioned near the dot */}
          {(() => {
            let labelRadius = r - 45;
            const labelX = size/2 + labelRadius * Math.cos(ovulationAngle - Math.PI/2);
            const labelY = size/2 + labelRadius * Math.sin(ovulationAngle - Math.PI/2);
            
            let rotationAngle = (ovulationAngle * 180 / Math.PI);
            if (rotationAngle > 90 && rotationAngle < 270) {
              rotationAngle += 180;
            }
            
            return (
              <text
                x={labelX}
                y={labelY}
                textAnchor="middle"
                className="text-xs font-bold"
                fill="#EAB308"
                style={{ 
                  userSelect: 'none',
                  textShadow: '1px 1px 2px rgba(255,255,255,0.8)'
                }}
                transform={`rotate(${rotationAngle} ${labelX} ${labelY})`}
              >
                OVULATION
              </text>
            );
          })()}
          
          {/* Ovulation dot indicator positioned on the circle outline */}
          <circle
            cx={size/2 + r * Math.cos(ovulationAngle - Math.PI/2)}
            cy={size/2 + r * Math.sin(ovulationAngle - Math.PI/2)}
            r={8}
            fill="#EAB308"
            stroke="#F59E0B"
            strokeWidth={3}
            className="filter drop-shadow-lg"
          />
          
          {/* Draw actual dates around the circle */}
          {Array.from({ length: cycleLength }, (_, i) => {
            const day = i + 1;
            const angle = (i * 2 * Math.PI) / cycleLength;
            const x = size/2 + numberRadius * Math.cos(angle - Math.PI/2);
            const y = size/2 + numberRadius * Math.sin(angle - Math.PI/2);
            const currentDate = addDays(phases.menstrual.start, i);
            
            return (
              <g key={day}>
                {/* Date display */}
                <text
                  x={x}
                  y={y - 4}
                  textAnchor="middle"
                  className="text-xs font-semibold"
                  fill="#374151"
                  style={{ userSelect: 'none' }}
                >
                  {format(currentDate, "MMM")}
                </text>
                <text
                  x={x}
                  y={y + 8}
                  textAnchor="middle"
                  className="text-xs font-bold"
                  fill="#374151"
                  style={{ userSelect: 'none' }}
                >
                  {format(currentDate, "d")}
                </text>
              </g>
            );
          })}
          
          {/* Large enhanced heart with heart-shaped shadow in center */}
          <foreignObject
            x={size/2 - 80}
            y={size/2 - 80}
            width={160}
            height={160}
          >
            <Heart 
              className="w-40 h-40 text-green-500 fill-green-500 animate-pulse" 
              style={{
                filter: 'url(#heartShadow)',
                animation: 'pulse 1.2s ease-in-out infinite'
              }}
            />
          </foreignObject>
          
          {/* Center content - Fertile phase text and dates inside the heart */}
          <text
            x={size/2}
            y={size/2 - 10}
            textAnchor="middle"
            className="text-lg font-black"
            fill="white"
            style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}
          >
            FERTILE PHASE
          </text>
          
          <text
            x={size/2}
            y={size/2 + 15}
            textAnchor="middle"
            className="text-sm font-bold"
            fill="white"
            style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.8)' }}
          >
            {fertileStartDate} - {fertileEndDate}
          </text>
        </svg>
      </div>
      
      {/* Phase legend */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
        {PHASE_DISPLAY.map((phase) => (
          <div key={phase.key} className="flex flex-col items-center">
            <div 
              className="w-4 h-4 rounded-full mb-1 shadow-sm"
              style={{ backgroundColor: phase.color }}
            />
            <span className="text-xs font-medium text-gray-700">
              {phase.label}
            </span>
          </div>
        ))}
      </div>
      
      <div className="text-sm mt-4 text-gray-600 text-center max-w-md">
        Track your cycle phases with actual dates around the circle.
      </div>
    </div>
  );
};

export default OvulationPhasesCircle;
