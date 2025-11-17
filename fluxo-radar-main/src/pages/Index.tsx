import { useState } from 'react';
import { FileUploader } from '@/components/Dashboard/FileUploader';
import { FlowChart } from '@/components/Dashboard/FlowChart';
import { DominanceChart } from '@/components/Dashboard/DominanceChart';
import { FlowTable } from '@/components/Dashboard/FlowTable';
import { WINFUTChart } from '@/components/Dashboard/WINFUTChart';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { parseBatchB3Files } from '@/lib/parsers/b3Parser';
import { parseWINFUTCSV } from '@/lib/parsers/winfutParser';
import { analyzeFlowChanges, getMarketSummary } from '@/lib/analysis/flowAnalysis';
import { B3InvestorData, WINFUTCandle, FlowAnalysis, EWZData } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { TrendingUp, Download, BarChart3 } from 'lucide-react';
import { format, addDays } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';

const Index = () => {
  const { toast } = useToast();
  const [b3Data, setB3Data] = useState<B3InvestorData[]>([]);
  const [winfutData, setWINFUTData] = useState<WINFUTCandle[]>([]);
  const [flowAnalyses, setFlowAnalyses] = useState<FlowAnalysis[]>([]);
  const [ewzData, setEwzData] = useState<EWZData[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleB3Files = async (files: File[]) => {
    setIsLoading(true);
    try {
      const parsed = await parseBatchB3Files(files);
      setB3Data(parsed);
      
      if (parsed.length > 0) {
        const analyses = analyzeFlowChanges(parsed);
        setFlowAnalyses(analyses);
        
        // Fetch EWZ data for D+2 projection
        await fetchEWZProjection(parsed);
        
        toast({
          title: 'Dados B3 processados',
          description: `${parsed.length} arquivo(s) analisado(s)`,
        });
      }
    } catch (error) {
      toast({
        title: 'Erro ao processar arquivos B3',
        description: 'Verifique o formato dos arquivos',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchEWZProjection = async (b3DataArray: B3InvestorData[]) => {
    try {
      // Get the last date from B3 data and add 2 days for projection
      const lastDate = b3DataArray[b3DataArray.length - 1].date;
      const startDate = format(lastDate, 'yyyy-MM-dd');
      const endDate = format(addDays(lastDate, 4), 'yyyy-MM-dd'); // Add extra days to ensure we get D+2
      
      const { data, error } = await supabase.functions.invoke('fetch-ewz-data', {
        body: { startDate, endDate }
      });

      if (error) {
        console.error('Error fetching EWZ data:', error);
        return;
      }

      if (data?.data) {
        setEwzData(data.data);
        console.log('EWZ data fetched:', data.data);
      }
    } catch (error) {
      console.error('Error in fetchEWZProjection:', error);
    }
  };

  const handleWINFUTFiles = async (files: File[]) => {
    setIsLoading(true);
    try {
      const allCandles: WINFUTCandle[] = [];
      for (const file of files) {
        const candles = await parseWINFUTCSV(file);
        allCandles.push(...candles);
      }
      
      // Sort by date
      allCandles.sort((a, b) => a.date.getTime() - b.date.getTime());
      setWINFUTData(allCandles);
      
      toast({
        title: 'Dados WINFUT processados',
        description: `${allCandles.length} candles carregados`,
      });
    } catch (error) {
      toast({
        title: 'Erro ao processar arquivos WINFUT',
        description: 'Verifique o formato dos arquivos',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const exportAnalysis = () => {
    const exportData = {
      b3Data,
      flowAnalyses,
      summary: b3Data.length > 0 ? getMarketSummary(b3Data[b3Data.length - 1]) : null,
      exportDate: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analise-b3-${format(new Date(), 'dd-MM-yyyy')}.json`;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: 'Análise exportada',
      description: 'Arquivo JSON baixado com sucesso',
    });
  };

  const latestData = b3Data.length > 0 ? b3Data[b3Data.length - 1] : null;
  const summary = latestData ? getMarketSummary(latestData) : null;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BarChart3 className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold">Dashboard B3 + WINFUT</h1>
                <p className="text-sm text-muted-foreground">Análise Quantitativa e Macro</p>
              </div>
            </div>
            {b3Data.length > 0 && (
              <Button onClick={exportAnalysis} variant="secondary">
                <Download className="mr-2 h-4 w-4" />
                Exportar Análise
              </Button>
            )}
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        {/* Upload Section */}
        {b3Data.length === 0 && winfutData.length === 0 && (
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <FileUploader
              onFilesSelected={handleB3Files}
              acceptedTypes=".csv"
              label="Dados B3 (Participação dos Investidores)"
              description="Upload de múltiplos arquivos CSV da B3"
            />
            <FileUploader
              onFilesSelected={handleWINFUTFiles}
              acceptedTypes=".csv"
              label="Dados WINFUT (Mini Índice)"
              description="Upload de arquivos CSV do Profit (15min)"
            />
          </div>
        )}

        {/* Summary Cards */}
        {summary && (
          <div className="grid md:grid-cols-4 gap-4 mb-8">
            <Card className="p-6">
              <div className="text-sm text-muted-foreground mb-1">Compras Totais</div>
              <div className="text-2xl font-bold">
                R$ {(summary.totalBuyVolume / 1_000_000).toFixed(2)}B
              </div>
            </Card>
            <Card className="p-6">
              <div className="text-sm text-muted-foreground mb-1">Vendas Totais</div>
              <div className="text-2xl font-bold">
                R$ {(summary.totalSellVolume / 1_000_000).toFixed(2)}B
              </div>
            </Card>
            <Card className="p-6">
              <div className="text-sm text-muted-foreground mb-1">Investidor Dominante</div>
              <div className="text-lg font-bold">{summary.dominantInvestor}</div>
            </Card>
            <Card className="p-6">
              <div className="text-sm text-muted-foreground mb-1">Direção do Fluxo</div>
              <div className={`text-2xl font-bold ${
                summary.flowDirection === 'bullish' ? 'text-success' : 
                summary.flowDirection === 'bearish' ? 'text-destructive' : ''
              }`}>
                {summary.flowDirection === 'bullish' ? '↑ Alta' : 
                 summary.flowDirection === 'bearish' ? '↓ Baixa' : '→ Neutro'}
              </div>
            </Card>
          </div>
        )}

        {/* Charts */}
        {b3Data.length > 0 && (
          <div className="space-y-6">
            <FlowChart data={b3Data} ewzData={ewzData} />
            
            {latestData && (
              <DominanceChart data={latestData} />
            )}
            
            {flowAnalyses.length > 0 && (
              <FlowTable analyses={flowAnalyses} />
            )}
          </div>
        )}

        {winfutData.length > 0 && (
          <div className="mt-6">
            <WINFUTChart data={winfutData} />
          </div>
        )}

        {/* Empty State */}
        {b3Data.length === 0 && winfutData.length === 0 && (
          <Card className="p-12 text-center border-dashed">
            <TrendingUp className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-2xl font-bold mb-2">Bem-vindo ao Dashboard</h2>
            <p className="text-muted-foreground mb-6">
              Faça upload dos arquivos CSV para começar a análise
            </p>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Index;
