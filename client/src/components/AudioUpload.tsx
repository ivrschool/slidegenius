import { useState, useRef } from "react";
import { Upload, CloudUpload, FolderOpen, FileAudio, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

interface AudioUploadProps {
  onFileProcessed: (result: any) => void;
  processFile: (file: File) => Promise<any>;
  disabled: boolean;
}

export default function AudioUpload({ onFileProcessed, processFile, disabled }: AudioUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const validateFile = (file: File): boolean => {
    const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/m4a'];
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Invalid file type",
        description: "Please upload MP3, WAV, or M4A files only",
        variant: "destructive"
      });
      return false;
    }

    if (file.size > maxSize) {
      toast({
        title: "File too large",
        description: "Please upload files smaller than 10MB",
        variant: "destructive"
      });
      return false;
    }

    return true;
  };

  const handleFileSelect = (file: File) => {
    if (validateFile(file)) {
      setSelectedFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (disabled) return;
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleProcessFile = async () => {
    if (!selectedFile) return;
    
    setIsProcessing(true);
    try {
      const result = await processFile(selectedFile);
      onFileProcessed(result);
      toast({
        title: "Success",
        description: "Audio processed and slides generated successfully!"
      });
    } catch (error) {
      toast({
        title: "Processing failed",
        description: error instanceof Error ? error.message : "Failed to process audio file",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <Upload className="text-blue-600" size={18} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Upload Audio File</h3>
            <p className="text-sm text-gray-500">Support for MP3, WAV, M4A files up to 10MB</p>
          </div>
        </div>

        <div 
          className={`upload-zone ${isDragOver ? 'border-primary bg-blue-50' : ''}`}
          onDrop={handleDrop}
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onClick={() => !disabled && fileInputRef.current?.click()}
          data-testid="upload-zone"
        >
          <div className="space-y-4">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
              <CloudUpload className="text-2xl text-gray-400" size={32} />
            </div>
            <div>
              <p className="text-lg font-medium text-gray-900">Drop your audio file here</p>
              <p className="text-sm text-gray-500">or click to browse</p>
            </div>
            <Button 
              disabled={disabled}
              data-testid="choose-file-button"
            >
              <FolderOpen size={16} className="mr-2" />
              Choose File
            </Button>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          onChange={handleFileInputChange}
          className="hidden"
          data-testid="file-input"
        />

        {selectedFile && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg" data-testid="file-info">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FileAudio className="text-blue-600" size={20} />
                <div>
                  <p className="font-medium text-gray-900">{selectedFile.name}</p>
                  <p className="text-sm text-gray-500">
                    {formatFileSize(selectedFile.size)}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  onClick={handleProcessFile}
                  disabled={disabled || isProcessing}
                  data-testid="process-file-button"
                >
                  {isProcessing ? "Processing..." : "Process Audio"}
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setSelectedFile(null)}
                  data-testid="remove-file-button"
                >
                  <Trash2 size={16} />
                </Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
