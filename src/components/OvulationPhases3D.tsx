
import React, { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { format } from "date-fns";

// Updated color palette as requested
const PHASE_DISPLAY = [
  {
    key: "menstrual",
    label: "Menstruation",
    color: "#DC2626", // Red
  },
  {
    key: "follicular",
    label: "Follicular",
    color: "#EC4899", // Pink
  },
  {
    key: "fertile",
    label: "Fertile",
    color: "#16A34A", // Green
  },
  {
    key: "ovulation",
    label: "Ovulation",
    color: "#EAB308", // Yellow
  },
  {
    key: "luteal",
    label: "Luteal",
    color: "#2563EB", // Blue
  },
];

type Phase = "menstrual" | "follicular" | "fertile" | "ovulation" | "luteal";
interface OvulationPhases3DProps {
  phases: {
    menstrual: { start: Date; end: Date };
    follicular: { start: Date; end: Date };
    fertile: { start: Date; end: Date };
    ovulation: Date;
    luteal: { start: Date; end: Date };
    nextPeriod: Date;
  };
  style?: React.CSSProperties;
}

function daysBetweenInclusive(a: Date, b: Date): number {
  return Math.floor((b.getTime() - a.getTime())/(1000*60*60*24)) + 1;
}

function getSegments(phases: OvulationPhases3DProps["phases"]) {
  const totalDays =
    daysBetweenInclusive(phases.menstrual.start, phases.menstrual.end) +
    daysBetweenInclusive(phases.follicular.start, phases.follicular.end) +
    daysBetweenInclusive(phases.fertile.start, phases.fertile.end) +
    1 +
    daysBetweenInclusive(phases.luteal.start, phases.luteal.end);

  const result: Array<{
    key: Phase;
    startAngle: number;
    endAngle: number;
    color: string;
    label: string;
    startDate: Date;
    endDate?: Date;
    ovulation?: boolean;
  }> = [];

  // Menstrual
  let n = daysBetweenInclusive(phases.menstrual.start, phases.menstrual.end);
  result.push({
    key: "menstrual",
    startAngle: 0,
    endAngle: (n / totalDays) * Math.PI * 2,
    color: PHASE_DISPLAY[0].color,
    label: PHASE_DISPLAY[0].label,
    startDate: phases.menstrual.start,
    endDate: phases.menstrual.end,
  });

  // Follicular
  n = daysBetweenInclusive(phases.follicular.start, phases.follicular.end);
  result.push({
    key: "follicular",
    startAngle: result[result.length - 1].endAngle,
    endAngle: result[result.length - 1].endAngle + (n / totalDays) * 2 * Math.PI,
    color: PHASE_DISPLAY[1].color,
    label: PHASE_DISPLAY[1].label,
    startDate: phases.follicular.start,
    endDate: phases.follicular.end,
  });

  // Fertile
  n = daysBetweenInclusive(phases.fertile.start, phases.fertile.end);
  result.push({
    key: "fertile",
    startAngle: result[result.length - 1].endAngle,
    endAngle: result[result.length - 1].endAngle + (n / totalDays) * Math.PI * 2,
    color: PHASE_DISPLAY[2].color,
    label: PHASE_DISPLAY[2].label,
    startDate: phases.fertile.start,
    endDate: phases.fertile.end,
  });

  // Ovulation
  n = 1;
  result.push({
    key: "ovulation",
    startAngle: result[result.length - 1].endAngle,
    endAngle: result[result.length - 1].endAngle + (n / totalDays) * Math.PI * 2,
    color: PHASE_DISPLAY[3].color,
    label: PHASE_DISPLAY[3].label,
    startDate: phases.ovulation,
    ovulation: true,
  });

  // Luteal
  n = daysBetweenInclusive(phases.luteal.start, phases.luteal.end);
  result.push({
    key: "luteal",
    startAngle: result[result.length - 1].endAngle,
    endAngle: Math.PI * 2,
    color: PHASE_DISPLAY[4].color,
    label: PHASE_DISPLAY[4].label,
    startDate: phases.luteal.start,
    endDate: phases.luteal.end,
  });
  return result;
}

// Stationary 3D ring with clear phase divisions
function PhasesRing({ segments }: { segments: ReturnType<typeof getSegments> }) {
  const ringOuter = 4;
  const ringInner = 2.8;
  const thickness = 0.4;
  const textRadius = ringOuter + 1.5;

  return (
    <group>
      {/* Main ring segments with enhanced visual clarity */}
      {segments.map((seg, i) => {
        const arc = seg.endAngle - seg.startAngle;
        const midAngle = seg.startAngle + arc / 2;
        
        // Create ring segment geometry
        const segmentGeometry = new THREE.RingGeometry(ringInner, ringOuter, 64, 1, seg.startAngle, arc);
        
        return (
          <group key={seg.key}>
            {/* Main colored segment */}
            <mesh
              position={[0, 0, 0]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <primitive object={segmentGeometry} />
              <meshStandardMaterial
                color={seg.color}
                opacity={0.9}
                transparent
                metalness={0.1}
                roughness={0.4}
              />
            </mesh>
            
            {/* Raised border for ovulation */}
            {seg.ovulation && (
              <mesh
                position={[0, 0, thickness + 0.1]}
                rotation={[Math.PI / 2, 0, 0]}
              >
                <primitive object={segmentGeometry} />
                <meshStandardMaterial
                  color={seg.color}
                  emissive={seg.color}
                  emissiveIntensity={0.3}
                />
              </mesh>
            )}
            
            {/* Phase divider lines */}
            {i < segments.length - 1 && (
              <mesh
                position={[
                  (ringInner + ringOuter) / 2 * Math.cos(seg.endAngle - Math.PI/2),
                  0,
                  (ringInner + ringOuter) / 2 * Math.sin(seg.endAngle - Math.PI/2)
                ]}
                rotation={[0, seg.endAngle, Math.PI / 2]}
              >
                <boxGeometry args={[0.05, thickness * 2, ringOuter - ringInner]} />
                <meshStandardMaterial color="#ffffff" />
              </mesh>
            )}
          </group>
        );
      })}

      {/* 3D Text Labels positioned outside the ring */}
      {segments.map((seg, i) => {
        const midA = seg.startAngle + (seg.endAngle - seg.startAngle) / 2;
        const labelX = textRadius * Math.cos(midA - Math.PI/2);
        const labelY = textRadius * Math.sin(midA - Math.PI/2);
        const labelZ = thickness + 0.2;
        
        const showDate = seg.key === "ovulation"
          ? format(seg.startDate, "MMM d")
          : (seg.endDate
                ? `${format(seg.startDate, "MMM d")}–${format(seg.endDate, "MMM d")}`
                : "");
        
        return (
          <group key={`label-${seg.key}`}>
            {/* Phase label */}
            <Text
              position={[labelX, labelZ, labelY]}
              fontSize={0.3}
              color={seg.color}
              anchorX="center"
              anchorY="middle"
              font="/fonts/inter-bold.woff"
            >
              {seg.label}
            </Text>
            {/* Date under label */}
            {showDate && (
              <Text
                position={[labelX, labelZ - 0.4, labelY]}
                fontSize={0.2}
                color="#555555"
                anchorX="center"
                anchorY="middle"
              >
                {showDate}
              </Text>
            )}
          </group>
        );
      })}

      {/* Center highlighting element */}
      <mesh position={[0, thickness + 0.1, 0]}>
        <cylinderGeometry args={[1.5, 1.5, 0.1, 32]} />
        <meshStandardMaterial 
          color="#ffffff" 
          opacity={0.9}
          transparent
        />
      </mesh>
      
      {/* Center text */}
      <Text
        position={[0, thickness + 0.3, 0]}
        fontSize={0.35}
        color="#EAB308"
        anchorX="center"
        anchorY="middle"
        font="/fonts/inter-bold.woff"
      >
        CYCLE
      </Text>
      <Text
        position={[0, thickness - 0.1, 0]}
        fontSize={0.25}
        color="#666666"
        anchorX="center"
        anchorY="middle"
      >
        TRACKER
      </Text>
    </group>
  );
}

const LightRig: React.FC = () => (
  <group>
    <ambientLight intensity={0.7}/>
    <directionalLight position={[5, 8, 5]} intensity={1.2} />
    <directionalLight position={[-5, -5, 5]} intensity={0.4} />
    <pointLight position={[0, 5, 0]} intensity={0.5} color="#ffffff" />
  </group>
);

const OvulationPhases3D: React.FC<OvulationPhases3DProps> = ({ phases, style }) => {
  const segments = getSegments(phases);

  return (
    <div style={{
      width: "100%",
      height: "500px",
      maxWidth: 600,
      margin: "0 auto",
      ...style,
    }}>
      <Canvas camera={{ position: [0, 6, 10], fov: 45 }}>
        <Suspense fallback={null}>
          <LightRig />
          <PhasesRing segments={segments} />
        </Suspense>
      </Canvas>
      <div className="text-sm mt-3 text-gray-700 text-center max-w-md mx-auto">
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-4 rounded-lg">
          <h4 className="font-semibold mb-2">Your Menstrual Cycle Phases</h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {PHASE_DISPLAY.map(phase => (
              <div key={phase.key} className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: phase.color }}
                />
                <span>{phase.label}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-gray-600">
            Interactive 3D view of your cycle phases with clear color coding.
          </p>
        </div>
      </div>
    </div>
  );
};

export default OvulationPhases3D;
