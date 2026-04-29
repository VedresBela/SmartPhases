import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface StyleProfileChartProps {
  styleRatios: Record<string, number>;
}

const COLORS = ['#D98B2B', '#0F2E48', '#E4A255', '#1A4A71', '#EFB980', '#25669A', '#F9D0AB', '#3182C3', '#C37D27', '#0B2236'];

export const StyleProfileChart: React.FC<StyleProfileChartProps> = ({ styleRatios }) => {
  const data = Object.entries(styleRatios)
    .filter(([_, value]: [string, number]) => value > 0)
    .map(([name, value]) => ({ name, value }));

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};
