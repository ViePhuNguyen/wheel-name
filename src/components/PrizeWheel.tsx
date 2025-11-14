import { useState } from 'react';
import { motion } from 'framer-motion';

interface Prize {
  name: string;
  color: string;
  probability: number;
  remaining?: number;
  image?: string;
}

interface PrizeWheelProps {
  prizes: Prize[];
  onSpinComplete: (prize: string) => void;
  disabled?: boolean;
}

export function PrizeWheel({ prizes, onSpinComplete, disabled = false }: PrizeWheelProps) {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);

  const handleSpin = () => {
    if (isSpinning || disabled) return;

    setIsSpinning(true);

    // Select a prize based on probability
    const random = Math.random();
    let cumulative = 0;
    let selectedPrize = prizes[0];

    for (const prize of prizes) {
      cumulative += prize.probability;
      if (random <= cumulative) {
        selectedPrize = prize;
        break;
      }
    }

    // Calculate rotation
    const prizeIndex = prizes.findIndex(p => p.name === selectedPrize.name);
    const segmentAngle = 360 / prizes.length;
    const targetAngle = 360 - (prizeIndex * segmentAngle + segmentAngle / 2);
    const spins = 5; // Number of full rotations
    const finalRotation = rotation + spins * 360 + targetAngle;

    setRotation(finalRotation);

    setTimeout(() => {
      setIsSpinning(false);
      onSpinComplete(selectedPrize.name);
    }, 4000);
  };

  const segmentAngle = 360 / prizes.length;

  return (
    <div className="relative flex items-center justify-center">
      {/* Pointer */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-20">
        <div className="w-0 h-0 border-l-[20px] border-l-transparent border-r-[20px] border-r-transparent border-t-[40px] border-t-error drop-shadow-lg" />
      </div>

      {/* Wheel */}
      <motion.div
        className="relative w-[400px] h-[400px] md:w-[500px] md:h-[500px] rounded-full shadow-2xl"
        animate={{ rotate: rotation }}
        transition={{ duration: 4, ease: [0.17, 0.67, 0.12, 0.99] }}
      >
        <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90">
          {prizes.map((prize, index) => {
            const startAngle = (index * segmentAngle * Math.PI) / 180;
            const endAngle = ((index + 1) * segmentAngle * Math.PI) / 180;

            const x1 = 100 + 100 * Math.cos(startAngle);
            const y1 = 100 + 100 * Math.sin(startAngle);
            const x2 = 100 + 100 * Math.cos(endAngle);
            const y2 = 100 + 100 * Math.sin(endAngle);

            const largeArcFlag = segmentAngle > 180 ? 1 : 0;

            const pathData = `M 100 100 L ${x1} ${y1} A 100 100 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;

            // Calculate text position
            const midAngle = (startAngle + endAngle) / 2;
            const textRadius = 65;
            const textX = 100 + textRadius * Math.cos(midAngle);
            const textY = 100 + textRadius * Math.sin(midAngle);
            const textAngle = (midAngle * 180) / Math.PI + 90;

            return (
              <g key={index}>
                <path d={pathData} fill={prize.color} stroke="#fff" strokeWidth="2" />
                <text
                  x={textX}
                  y={textY}
                  fill="#fff"
                  fontSize="10"
                  fontWeight="bold"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  transform={`rotate(${textAngle}, ${textX}, ${textY})`}
                >
                  {prize.name}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Center button */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <button
            onClick={handleSpin}
            disabled={isSpinning || disabled}
            className={`
              w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-primary to-primary/80 
              text-white shadow-2xl flex items-center justify-center
              transition-transform hover:scale-110 active:scale-95
              ${isSpinning || disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
          >
            <span className="rotate-90">SPIN</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
