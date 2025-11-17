import { useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { WINFUTCandle } from '@/types';
import { format } from 'date-fns';

interface WINFUTChartProps {
  data: WINFUTCandle[];
}

export const WINFUTChart = ({ data }: WINFUTChartProps) => {
  const chartData = useMemo(() => {
    // Group by day and get OHLC
    const dailyData = new Map<string, WINFUTCandle[]>();
    
    data.forEach(candle => {
      const dateKey = format(candle.date, 'dd/MM/yyyy');
      if (!dailyData.has(dateKey)) {
        dailyData.set(dateKey, []);
      }
      dailyData.get(dateKey)!.push(candle);
    });

    return Array.from(dailyData.entries()).map(([dateKey, candles]) => {
      candles.sort((a, b) => a.time.localeCompare(b.time));
      const open = candles[0].open;
      const close = candles[candles.length - 1].close;
      const high = Math.max(...candles.map(c => c.high));
      const low = Math.min(...candles.map(c => c.low));
      const volume = candles.reduce((sum, c) => sum + c.volume, 0);
      
      return {
        date: dateKey,
        open,
        high,
        low,
        close,
        volume: volume.toFixed(2),
        change: ((close - open) / open * 100).toFixed(2),
      };
    });
  }, [data]);

  return (
    <Card className="p-6">
      <h3 className="text-xl font-bold mb-4">WINFUT - Preço e Volume</h3>
      <ResponsiveContainer width="100%" height={400}>
        <ComposedChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis 
            dataKey="date" 
            stroke="hsl(var(--muted-foreground))"
            tick={{ fill: 'hsl(var(--foreground))', fontSize: 11 }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis 
            yAxisId="left"
            stroke="hsl(var(--muted-foreground))"
            tick={{ fill: 'hsl(var(--foreground))' }}
            label={{ value: 'Pontos', angle: -90, position: 'insideLeft', fill: 'hsl(var(--foreground))' }}
          />
          <YAxis 
            yAxisId="right"
            orientation="right"
            stroke="hsl(var(--muted-foreground))"
            tick={{ fill: 'hsl(var(--foreground))' }}
            label={{ value: 'Volume (Mi)', angle: 90, position: 'insideRight', fill: 'hsl(var(--foreground))' }}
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
          <Bar yAxisId="right" dataKey="volume" fill="hsl(var(--chart-blue))" opacity={0.3} name="Volume" />
          <Line 
            yAxisId="left"
            type="monotone" 
            dataKey="close" 
            stroke="hsl(var(--chart-green))" 
            strokeWidth={2}
            dot={{ fill: 'hsl(var(--chart-green))', r: 3 }}
            name="Fechamento"
          />
        </ComposedChart>
      </ResponsiveContainer>
    </Card>
  );
};
