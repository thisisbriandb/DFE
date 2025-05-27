import React from 'react';

interface StatsPanelProps {
  data: any[];
}

type DPEGrade = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';

const dpeValues: Record<DPEGrade, number> = {
  'A': 1, 'B': 2, 'C': 3, 'D': 4, 'E': 5, 'F': 6, 'G': 7
};

// Fonction pour convertir le DPE en valeur numérique
const dpeToNumber = (dpe: string): number => {
  const dpeValues: { [key: string]: number } = {
    'A': 1, 'B': 2, 'C': 3, 'D': 4, 'E': 5, 'F': 6, 'G': 7
  };
  return dpeValues[dpe] || 0;
};

// Fonction pour convertir la valeur numérique en DPE
const numberToDPE = (num: number): string => {
  const dpeLetters = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
  return dpeLetters[Math.round(num) - 1] || 'N/A';
};

const calculateAverageDPE = (data: any[]): string => {
  if (!data?.length) return 'N/A';
  const sum = data.reduce((acc, item) => acc + (dpeValues[item.dpe as DPEGrade] || 7), 0);
  const avg = sum / data.length;
  const dpeLetters = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
  return dpeLetters[Math.round(avg - 1)] || 'N/A';
};

const calculateAverageSurface = (data: any[]): number => {
  if (!data?.length) return 0;
  const sum = data.reduce((acc, item) => acc + (item.surface || 0), 0);
  return Math.round(sum / data.length);
};

const calculateAverageYear = (data: any[]): number => {
  if (!data?.length) return 0;
  const sum = data.reduce((acc, item) => acc + (item.annee || 0), 0);
  return Math.round(sum / data.length);
};

const StatsPanel: React.FC<StatsPanelProps> = ({ data }) => {
  return (
    <div className="absolute left-4 top-36 bg-white p-4 rounded-lg shadow-lg z-10 w-64">
      <h3 className="text-lg font-bold mb-2">Statistiques</h3>
      <div className="space-y-2">
        <p>Moyenne DPE: {calculateAverageDPE(data)}</p>
        <p>Surface moyenne: {calculateAverageSurface(data)}m²</p>
        <p>Année moyenne: {calculateAverageYear(data)}</p>
      </div>
    </div>
  );
};

export default StatsPanel;
