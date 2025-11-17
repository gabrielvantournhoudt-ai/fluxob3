import Papa from 'papaparse';
import { WINFUTCandle } from '@/types';

export const parseWINFUTCSV = async (file: File): Promise<WINFUTCandle[]> => {
  return new Promise((resolve) => {
    Papa.parse(file, {
      header: false,
      delimiter: ';',
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const rows = results.data as string[][];
          const candles: WINFUTCandle[] = [];
          
          // Skip header row (index 0)
          for (let i = 1; i < rows.length; i++) {
            const row = rows[i];
            if (!row[1] || !row[2]) continue; // Skip if no date/time
            
            const [day, month, year] = row[1].split('/');
            const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
            
            // Keep prices as integer points (DO NOT divide by 1000)
            const open = parseInt(row[3]?.replace(/\./g, '') || '0');
            const high = parseInt(row[4]?.replace(/\./g, '') || '0');
            const low = parseInt(row[5]?.replace(/\./g, '') || '0');
            const close = parseInt(row[6]?.replace(/\./g, '') || '0');
            
            // Convert volume to millions
            const volumeRaw = parseFloat(row[7]?.replace(/\./g, '').replace(',', '.') || '0');
            const volume = volumeRaw / 1_000_000;
            
            const quantity = parseInt(row[8]?.replace(/\./g, '') || '0');
            
            candles.push({
              date,
              time: row[2],
              open,
              high,
              low,
              close,
              volume,
              quantity,
            });
          }
          
          resolve(candles.sort((a, b) => a.date.getTime() - b.date.getTime()));
        } catch (error) {
          console.error('Error parsing WINFUT CSV:', error);
          resolve([]);
        }
      },
    });
  });
};

