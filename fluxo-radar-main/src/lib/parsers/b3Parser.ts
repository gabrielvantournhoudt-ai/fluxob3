import Papa from 'papaparse';
import { B3InvestorData } from '@/types';

export const parseB3CSV = async (file: File): Promise<B3InvestorData | null> => {
  return new Promise((resolve) => {
    Papa.parse(file, {
      encoding: 'ISO-8859-1',
      delimiter: ';',
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const rows = results.data as string[][];
          
          // Extract real date from line 2 (index 1)
          // Format: "Dados acumulados do início do mês até o dia DD/MM/YYYY"
          const dateLineMatch = rows[1]?.[0]?.match(/(\d{2})\/(\d{2})\/(\d{4})/);
          if (!dateLineMatch) {
            console.error('Failed to extract date from line 2');
            resolve(null);
            return;
          }
          
          const [, day, month, year] = dateLineMatch;
          const realDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
          
          // Find the header row (contains "Tipos de Investidores")
          const headerIndex = rows.findIndex(row => 
            row[0]?.includes('Tipos de Investidores')
          );
          
          if (headerIndex === -1) {
            console.error('Header row not found');
            resolve(null);
            return;
          }
          
          // Parse investor data (skip "Outros" category)
          const investors = [];
          for (let i = headerIndex + 1; i < rows.length; i++) {
            const row = rows[i];
            if (!row[0] || row[0].trim() === '' || row[0].includes('Outros')) continue;
            
            const type = row[0].trim();
            const buyVolume = parseFloat(row[1]?.replace(/\./g, '').replace(',', '.') || '0');
            const buyPercentage = parseFloat(row[2]?.replace(',', '.') || '0');
            const sellVolume = parseFloat(row[3]?.replace(/\./g, '').replace(',', '.') || '0');
            const sellPercentage = parseFloat(row[4]?.replace(',', '.') || '0');
            
            investors.push({
              type,
              buyVolume,
              buyPercentage,
              sellVolume,
              sellPercentage,
              netFlow: buyVolume - sellVolume,
            });
          }
          
          resolve({
            date: realDate,
            investors,
          });
        } catch (error) {
          console.error('Error parsing B3 CSV:', error);
          resolve(null);
        }
      },
    });
  });
};

export const parseBatchB3Files = async (files: File[]): Promise<B3InvestorData[]> => {
  const results = await Promise.all(files.map(file => parseB3CSV(file)));
  return results.filter((r): r is B3InvestorData => r !== null)
    .sort((a, b) => a.date.getTime() - b.date.getTime());
};
