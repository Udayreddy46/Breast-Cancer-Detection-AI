import React from 'react';

interface ProbabilityGaugeProps {
  probability: number;
}

const ProbabilityGauge: React.FC<ProbabilityGaugeProps> = ({ probability }) => {
  const radius = 80;
  const strokeWidth = 8;
  const normalizedRadius = radius - strokeWidth * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDasharray = `${circumference} ${circumference}`;
  const strokeDashoffset = circumference - (probability * circumference);

  const getColor = (prob: number): string => {
    if (prob < 0.2) return '#10B981'; // green
    if (prob < 0.4) return '#F59E0B'; // yellow
    if (prob < 0.6) return '#F97316'; // orange
    return '#EF4444'; // red
  };

  return (
    <div className="relative">
      <svg
        height={radius * 2}
        width={radius * 2}
        className="transform -rotate-90"
      >
        {/* Background circle */}
        <circle
          stroke="#E5E7EB"
          fill="transparent"
          strokeWidth={strokeWidth}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        
        {/* Progress circle */}
        <circle
          stroke={getColor(probability)}
          fill="transparent"
          strokeWidth={strokeWidth}
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      
      {/* Center text */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-900">
            {(probability * 100).toFixed(0)}%
          </div>
          <div className="text-xs text-gray-500 mt-1">
            Risk Level
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProbabilityGauge;