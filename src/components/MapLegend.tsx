import React from 'react';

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
    <div className="p-6 space-y-6">
      {/* Description */}
      <div>
        <h3 className="text-lg font-bold mb-2">Filtres DPE</h3>
        <p className="text-sm text-gray-600">
          Sélectionnez les classes DPE à afficher sur la carte
        </p>
      </div>

      {/* Filtres DPE */}
      <div className="space-y-2">
        {Object.entries(DPE_COLORS).map(([dpe, colorClass]) => (
          <button
            key={dpe}
            onClick={() => handleToggleDPE(dpe)}
            className={`
              w-full flex items-center justify-between p-3 rounded-lg transition-all
              ${selectedDPE.includes(dpe) 
                ? `${colorClass} text-white shadow-md` 
                : 'bg-gray-50 text-gray-700 hover:bg-gray-100'}
            `}
          >
            <span className="text-base font-semibold">Classe {dpe}</span>
            <span className="text-sm">
              {selectedDPE.includes(dpe) ? '✓' : ''}
            </span>
          </button>
        ))}
      </div>

      {/* Légende des couleurs */}
      <div className="pt-4 border-t">
        <p className="text-sm text-gray-600 mb-2">Performance énergétique</p>
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>Excellente</span>
          <span>Médiocre</span>
        </div>
      </div>
    </div>
  );
};