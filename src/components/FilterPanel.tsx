import React, { useState } from 'react';

interface FilterPanelProps {
  onFilterChange: (filters: FilterCriteria) => void;
}

interface FilterCriteria {
  dpe: string[];
  surfaceRange: [number, number];
  yearRange: [number, number];
  consommationMax: number;
}

const FilterPanel: React.FC<FilterPanelProps> = ({ onFilterChange }) => {
  const [filters, setFilters] = useState<FilterCriteria>({
    dpe: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
    surfaceRange: [0, 1000],
    yearRange: [1800, 2024],
    consommationMax: 1000
  });

  const handleDPEChange = (dpe: string) => {
    const newDPE = filters.dpe.includes(dpe)
      ? filters.dpe.filter(d => d !== dpe)
      : [...filters.dpe, dpe];
    
    const newFilters = { ...filters, dpe: newDPE };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleRangeChange = (
    type: 'surfaceRange' | 'yearRange',
    value: [number, number]
  ) => {
    const newFilters = { ...filters, [type]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleConsommationChange = (value: number) => {
    const newFilters = { ...filters, consommationMax: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  return (
    <div className="absolute right-4 top-4 bg-white p-4 rounded-lg shadow-lg z-10 w-64">
      <h3 className="text-lg font-bold mb-4">Filtres</h3>
      
      {/* Filtres DPE */}
      <div className="mb-4">
        <h4 className="font-semibold mb-2">DPE</h4>
        <div className="flex flex-wrap gap-2">
          {['A', 'B', 'C', 'D', 'E', 'F', 'G'].map(dpe => (
            <button
              key={dpe}
              className={`px-3 py-1 rounded ${
                filters.dpe.includes(dpe)
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200'
              }`}
              onClick={() => handleDPEChange(dpe)}
            >
              {dpe}
            </button>
          ))}
        </div>
      </div>

      {/* Filtre Surface */}
      <div className="mb-4">
        <h4 className="font-semibold mb-2">Surface (m²)</h4>
        <input
          type="range"
          min="0"
          max="1000"
          value={filters.surfaceRange[1]}
          onChange={(e) => handleRangeChange('surfaceRange', [0, parseInt(e.target.value)])}
          className="w-full"
        />
        <div className="text-sm text-gray-600">
          0 - {filters.surfaceRange[1]} m²
        </div>
      </div>

      {/* Filtre Année */}
      <div className="mb-4">
        <h4 className="font-semibold mb-2">Année de construction</h4>
        <div className="flex gap-2">
          <input
            type="number"
            min="1800"
            max="2024"
            value={filters.yearRange[0]}
            onChange={(e) => handleRangeChange('yearRange', [parseInt(e.target.value), filters.yearRange[1]])}
            className="w-24 px-2 py-1 border rounded"
          />
          <span className="self-center">-</span>
          <input
            type="number"
            min="1800"
            max="2024"
            value={filters.yearRange[1]}
            onChange={(e) => handleRangeChange('yearRange', [filters.yearRange[0], parseInt(e.target.value)])}
            className="w-24 px-2 py-1 border rounded"
          />
        </div>
      </div>

      {/* Filtre Consommation */}
      <div>
        <h4 className="font-semibold mb-2">Consommation max (kWhEP/m²/an)</h4>
        <input
          type="number"
          min="0"
          max="1000"
          value={filters.consommationMax}
          onChange={(e) => handleConsommationChange(parseInt(e.target.value))}
          className="w-full px-2 py-1 border rounded"
        />
      </div>
    </div>
  );
};

export default FilterPanel;
