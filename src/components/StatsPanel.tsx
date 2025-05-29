import React from 'react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend
} from 'recharts';

interface StatsPanelProps {
  data: any[];
}

type DPEGrade = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';

const DPE_COLORS = {
  'A': '#2ECC71',
  'B': '#F1C40F',
  'C': '#E67E22',
  'D': '#E74C3C',
  'E': '#8B0000',
  'F': '#800080',
  'G': '#7F8C8D'
};

const calculateDPEDistribution = (data: any[]): any[] => {
  const distribution: { [key: string]: number } = {
    'A': 0, 'B': 0, 'C': 0, 'D': 0, 'E': 0, 'F': 0, 'G': 0
  };
  
  data.forEach(item => {
    const dpe = item.dpe || 'G';
    distribution[dpe]++;
  });

  return Object.entries(distribution).map(([name, value]) => ({
    name,
    value
  }));
};

const calculateSurfaceDistribution = (data: any[]): any[] => {
  const ranges = [
    { min: 0, max: 50, label: '0-50' },
    { min: 50, max: 100, label: '50-100' },
    { min: 100, max: 150, label: '100-150' },
    { min: 150, max: 200, label: '150-200' },
    { min: 200, max: Infinity, label: '200+' }
  ];

  const distribution = ranges.map(range => ({
    name: range.label,
    value: data.filter(item => {
      const surface = item.surface || 0;
      return surface >= range.min && surface < range.max;
    }).length
  }));

  return distribution;
};

const calculateAverages = (data: any[]) => {
  if (!data?.length) return { dpe: 'N/A', surface: 0, annee: 0 };

  const sum = data.reduce((acc, item) => ({
    surface: acc.surface + (item.surface || 0),
    annee: acc.annee + (item.annee || 0)
  }), { surface: 0, annee: 0 });

  return {
    surface: Math.round(sum.surface / data.length),
    annee: Math.round(sum.annee / data.length)
  };
};

const StatsPanel: React.FC<StatsPanelProps> = ({ data }) => {
  const dpeDistribution = calculateDPEDistribution(data);
  const surfaceDistribution = calculateSurfaceDistribution(data);
  const averages = calculateAverages(data);

  return (
    <div className="p-4 space-y-6">
      {/* Cartes des moyennes */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl">
          <p className="text-sm text-blue-600 font-medium">Surface moyenne</p>
          <p className="text-2xl font-bold text-blue-800">{averages.surface}m²</p>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl">
          <p className="text-sm text-green-600 font-medium">Année moyenne</p>
          <p className="text-2xl font-bold text-green-800">{averages.annee}</p>
        </div>
      </div>

      {/* Distribution DPE */}
      <div className="bg-white rounded-xl p-4 shadow-sm">
        <h4 className="text-base font-semibold mb-3 text-gray-700">Distribution DPE</h4>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={dpeDistribution}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={60}
                label={({ name, value }) => `${name}: ${value}`}
              >
                {dpeDistribution.map((entry) => (
                  <Cell 
                    key={entry.name}
                    fill={DPE_COLORS[entry.name as DPEGrade]}
                  />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: any) => [`${value} bâtiments`, 'Nombre']}
                labelStyle={{ color: '#374151' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Distribution des surfaces */}
      <div className="bg-white rounded-xl p-4 shadow-sm">
        <h4 className="text-base font-semibold mb-3 text-gray-700">Distribution des surfaces</h4>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={surfaceDistribution}>
              <Bar 
                dataKey="value" 
                fill="#3B82F6"
                radius={[4, 4, 0, 0]}
              >
                {surfaceDistribution.map((entry, index) => (
                  <Cell 
                    key={index}
                    fill={`hsl(214, 90%, ${65 - index * 5}%)`}
                  />
                ))}
              </Bar>
              <Tooltip 
                formatter={(value: any) => [`${value} bâtiments`, 'Nombre']}
                labelStyle={{ color: '#374151' }}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default StatsPanel;
