import { useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import { B3InvestorData, InvestorType, EWZData } from '@/types';
import { format } from 'date-fns';

interface FlowChartProps {
  data: B3InvestorData[];
  ewzData?: EWZData[];
}

const INVESTOR_COLORS: Record<InvestorType, string> = {
  'Institucionais': 'hsl(var(--chart-blue))',
  'Instituições Financeiras': 'hsl(var(--chart-yellow))',
  'Investidor Estrangeiro': 'hsl(var(--chart-purple))',
  'Investidores Individuais': 'hsl(var(--chart-green))',
};

export const FlowChart = ({ data, ewzData }: FlowChartProps) => {
  const chartData = useMemo(() => {
    const b3Points = data.map(d => {
      const point: any = {
        date: format(d.date, 'dd/MM'),
        fullDate: format(d.date, 'dd/MM/yyyy'),
        isProjection: false,
      };
      
      d.investors.forEach(inv => {
        point[inv.type] = parseFloat((inv.netFlow / 1_000_000).toFixed(2)); // Convert to billions
      });
      
      return point;
    });

    // Add EWZ projection points (D+2)
    if (ewzData && ewzData.length > 0) {
      const lastB3Date = data[data.length - 1].date;
      const ewzProjection = ewzData
        .filter(ewz => new Date(ewz.date) > lastB3Date)
        .slice(0, 2) // Only take next 2 days (D+2)
        .map(ewz => {
          // Normalize EWZ close price to billions scale for visualization
          const normalizedValue = (ewz.close - 30) * 2; // Scale EWZ values to match flow scale
          
          return {
            date: format(new Date(ewz.date), 'dd/MM'),
            fullDate: format(new Date(ewz.date), 'dd/MM/yyyy'),
            'Proxy EWZ (D+2)': parseFloat(normalizedValue.toFixed(2)),
            isProjection: true,
          };
        });

      return [...b3Points, ...ewzProjection];
    }

    return b3Points;
  }, [data, ewzData]);

  // Calculate Y-axis domain to show all data including EWZ
  const yDomain = useMemo(() => {
    const allValues: number[] = [];
    chartData.forEach(point => {
      Object.entries(INVESTOR_COLORS).forEach(([type]) => {
        if (point[type] !== undefined) {
          allValues.push(point[type]);
        }
      });
      if (point['Proxy EWZ (D+2)'] !== undefined) {
        allValues.push(point['Proxy EWZ (D+2)']);
      }
    });
    
    const min = Math.min(...allValues);
    const max = Math.max(...allValues);
    const padding = Math.abs(max - min) * 0.1; // 10% padding
    
    return [Math.floor(min - padding), Math.ceil(max + padding)];
  }, [chartData]);

  // Find the index where projection starts
  const projectionStartIndex = chartData.findIndex(point => point.isProjection);

  return (
    <Card className="p-6">
      <h3 className="text-xl font-bold mb-4">Fluxo Líquido por Investidor (R$ Bilhões)</h3>
      <p className="text-sm text-muted-foreground mb-4">
        Linha tracejada representa projeção D+2 baseada no proxy EWZ (Investidor Estrangeiro)
      </p>
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis 
            dataKey="date" 
            stroke="hsl(var(--muted-foreground))"
            tick={{ fill: 'hsl(var(--foreground))' }}
          />
          <YAxis 
            stroke="hsl(var(--muted-foreground))"
            tick={{ fill: 'hsl(var(--foreground))' }}
            domain={yDomain}
            tickFormatter={(value) => value.toFixed(1)}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'hsl(var(--popover))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px',
            }}
            labelStyle={{ color: 'hsl(var(--foreground))' }}
          />
          <Legend />
          {/* Reference line to separate actual data from projection */}
          {projectionStartIndex > 0 && (
            <ReferenceLine 
              x={chartData[projectionStartIndex - 1].date} 
              stroke="hsl(var(--muted-foreground))" 
              strokeDasharray="5 5"
              label={{ value: 'Projeção D+2', position: 'top', fill: 'hsl(var(--foreground))' }}
            />
          )}
          {Object.entries(INVESTOR_COLORS).map(([type, color]) => (
            <Line
              key={type}
              type="monotone"
              dataKey={type}
              stroke={color}
              strokeWidth={2}
              dot={{ fill: color, r: 4 }}
              activeDot={{ r: 6 }}
            />
          ))}
          {/* EWZ Projection Line */}
          {ewzData && ewzData.length > 0 && (
            <Line
              type="monotone"
              dataKey="Proxy EWZ (D+2)"
              stroke="hsl(var(--chart-orange))"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{ fill: 'hsl(var(--chart-orange))', r: 4 }}
              activeDot={{ r: 6 }}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
};
