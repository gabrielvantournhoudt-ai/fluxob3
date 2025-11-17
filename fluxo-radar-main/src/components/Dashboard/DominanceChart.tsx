import { useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { B3InvestorData, InvestorType } from '@/types';

interface DominanceChartProps {
  data: B3InvestorData;
}

const COLORS: Record<InvestorType, string> = {
  'Institucionais': 'hsl(var(--chart-blue))',
  'Instituições Financeiras': 'hsl(var(--chart-yellow))',
  'Investidor Estrangeiro': 'hsl(var(--chart-purple))',
  'Investidores Individuais': 'hsl(var(--chart-green))',
};

export const DominanceChart = ({ data }: DominanceChartProps) => {
  const chartData = useMemo(() => {
    return data.investors.map(inv => ({
      name: inv.type.replace('Investidor ', '').replace('Investidores ', ''),
      dominance: inv.buyPercentage + inv.sellPercentage,
      netFlow: (inv.netFlow / 1_000_000).toFixed(2),
    }));
  }, [data]);

  return (
    <Card className="p-6">
      <h3 className="text-xl font-bold mb-4">Dominância de Mercado (%)</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis 
            dataKey="name" 
            stroke="hsl(var(--muted-foreground))"
            tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }}
            angle={-15}
            textAnchor="end"
            height={80}
          />
          <YAxis 
            stroke="hsl(var(--muted-foreground))"
            tick={{ fill: 'hsl(var(--foreground))' }}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'hsl(var(--popover))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px',
            }}
            labelStyle={{ color: 'hsl(var(--foreground))' }}
          />
          <Bar dataKey="dominance" radius={[8, 8, 0, 0]}>
            {chartData.map((entry, index) => {
              const fullName = data.investors[index].type as InvestorType;
              return <Cell key={`cell-${index}`} fill={COLORS[fullName]} />;
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
};
