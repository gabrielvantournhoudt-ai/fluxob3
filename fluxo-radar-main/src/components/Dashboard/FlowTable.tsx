import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { FlowAnalysis } from '@/types';
import { format } from 'date-fns';
import { ArrowUp, ArrowDown, TrendingUp } from 'lucide-react';

interface FlowTableProps {
  analyses: FlowAnalysis[];
}

export const FlowTable = ({ analyses }: FlowTableProps) => {
  // Get only direction changes
  const directionChanges = analyses.filter(a => a.directionChange);

  return (
    <Card className="p-6">
      <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
        <TrendingUp className="h-5 w-5" />
        Mudanças de Direção de Fluxo
      </h3>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data</TableHead>
              <TableHead>Investidor</TableHead>
              <TableHead className="text-right">Fluxo Líquido (R$ Mi)</TableHead>
              <TableHead className="text-right">Mudança (R$ Mi)</TableHead>
              <TableHead className="text-right">Dominância (%)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {directionChanges.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  Nenhuma mudança de direção detectada
                </TableCell>
              </TableRow>
            ) : (
              directionChanges.map((analysis, idx) => (
                <TableRow key={idx}>
                  <TableCell className="font-medium">
                    {format(analysis.date, 'dd/MM/yyyy')}
                  </TableCell>
                  <TableCell>{analysis.investorType}</TableCell>
                  <TableCell className="text-right">
                    <span className={analysis.netFlow > 0 ? 'text-success' : 'text-destructive'}>
                      {analysis.netFlow > 0 ? (
                        <ArrowUp className="inline h-4 w-4 mr-1" />
                      ) : (
                        <ArrowDown className="inline h-4 w-4 mr-1" />
                      )}
                      {(analysis.netFlow / 1000).toFixed(2)}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    {(analysis.flowChange / 1000).toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right">
                    {analysis.dominance.toFixed(2)}%
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
};
