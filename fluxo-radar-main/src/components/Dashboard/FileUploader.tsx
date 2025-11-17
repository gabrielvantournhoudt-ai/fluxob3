import { useCallback } from 'react';
import { Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

interface FileUploaderProps {
  onFilesSelected: (files: File[]) => void;
  acceptedTypes: string;
  label: string;
  description: string;
}

export const FileUploader = ({ onFilesSelected, acceptedTypes, label, description }: FileUploaderProps) => {
  const { toast } = useToast();

  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(event.target.files || []);
      if (files.length === 0) return;

      toast({
        title: 'Arquivos selecionados',
        description: `${files.length} arquivo(s) carregado(s)`,
      });

      onFilesSelected(files);
      event.target.value = '';
    },
    [onFilesSelected, toast]
  );

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const files = Array.from(event.dataTransfer.files);
      if (files.length === 0) return;

      toast({
        title: 'Arquivos adicionados',
        description: `${files.length} arquivo(s) carregado(s)`,
      });

      onFilesSelected(files);
    },
    [onFilesSelected, toast]
  );

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
  }, []);

  return (
    <Card className="p-6 border-dashed border-2">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className="flex flex-col items-center justify-center gap-4"
      >
        <Upload className="h-12 w-12 text-muted-foreground" />
        <div className="text-center">
          <h3 className="font-semibold text-lg mb-1">{label}</h3>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <label htmlFor={`file-upload-${label}`}>
          <Button variant="secondary" className="cursor-pointer" asChild>
            <span>Selecionar Arquivos</span>
          </Button>
          <input
            id={`file-upload-${label}`}
            type="file"
            accept={acceptedTypes}
            multiple
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      </div>
    </Card>
  );
};
