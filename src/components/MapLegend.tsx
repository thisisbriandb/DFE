import React from 'react';
import * as Cesium from 'cesium';

interface MapLegendProps {
  onFilterChange: (selectedDPE: string[]) => void;
}

const DPE_COLORS = {
  A: 'bg-green-500',
  B: 'bg-yellow-500',
  C: 'bg-orange-500',
  D: 'bg-red-500',
  E: 'bg-maroon-500',
  F: 'bg-purple-500',
  G: 'bg-gray-500'
};

export const MapLegend: React.FC<MapLegendProps> = ({ onFilterChange }) => {
  const [selectedDPE, setSelectedDPE] = React.useState<string[]>(Object.keys(DPE_COLORS));

  const handleToggleDPE = (dpe: string) => {
    const newSelection = selectedDPE.includes(dpe)
      ? selectedDPE.filter(d => d !== dpe)
      : [...selectedDPE, dpe];
    setSelectedDPE(newSelection);
    onFilterChange(newSelection);
  };

  return (
    <div className="absolute bottom-8 left-8 bg-white p-4 rounded-lg shadow-lg z-10">
      <h3 className="text-lg font-bold mb-2">Légende DPE</h3>
      <div className="flex space-x-4">
        {Object.entries(DPE_COLORS).map(([dpe, colorClass]) => (
          <label key={dpe} className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={selectedDPE.includes(dpe)}
              onChange={() => handleToggleDPE(dpe)}
              className="rounded"
            />
            <span className={`w-6 h-6 ${colorClass} rounded`}></span>
            <span>DPE {dpe}</span>
          </label>
        ))}
      </div>
    </div>
  );
};