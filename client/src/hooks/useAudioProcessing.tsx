import { useState, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { ProcessingProgress } from "@shared/schema";

export function useAudioProcessing() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState<ProcessingProgress>({
    stage: 'transcription',
    progress: 0,
    message: 'Starting transcription...'
  });
  const { toast } = useToast();

  const simulateProgress = useCallback((stage: 'transcription' | 'generation') => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15 + 5; // Random progress between 5-20%
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
      }
      
      setProcessingProgress({
        stage,
        progress: Math.min(progress, 100),
        message: stage === 'transcription' 
          ? 'Converting speech to text...' 
          : 'Analyzing content and generating slides...'
      });
    }, 500);

    return interval;
  }, []);

  const processAudioFile = useCallback(async (file: File) => {
    setIsProcessing(true);
    
    try {
      // Start transcription simulation
      setProcessingProgress({
        stage: 'transcription',
        progress: 0,
        message: 'Starting audio transcription...'
      });

      const transcriptionInterval = simulateProgress('transcription');

      const formData = new FormData();
      formData.append('audio', file);

      const response = await apiRequest(
        'POST',
        '/api/presentations/process-audio',
        formData
      );

      clearInterval(transcriptionInterval);

      // Start generation simulation
      setProcessingProgress({
        stage: 'generation',
        progress: 0,
        message: 'Generating presentation slides...'
      });

      const generationInterval = simulateProgress('generation');

      // Wait for the actual response
      const result = await response.json();

      clearInterval(generationInterval);

      setProcessingProgress({
        stage: 'complete',
        progress: 100,
        message: 'Presentation generated successfully!'
      });

      return result;

    } catch (error) {
      toast({
        title: "Processing failed",
        description: error instanceof Error ? error.message : "Failed to process audio file",
        variant: "destructive"
      });
      throw error;
    } finally {
      setIsProcessing(false);
    }
  }, [simulateProgress, toast]);

  const processRecording = useCallback(async (audioData: string, fileName: string) => {
    setIsProcessing(true);
    
    try {
      // Start transcription simulation
      setProcessingProgress({
        stage: 'transcription',
        progress: 0,
        message: 'Starting recording transcription...'
      });

      const transcriptionInterval = simulateProgress('transcription');

      // Convert base64 to blob for more efficient transmission
      const base64Data = audioData.split(',')[1];
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'audio/webm' });
      
      // Use FormData for efficient binary upload
      const formData = new FormData();
      formData.append('audio', blob, fileName);
      formData.append('title', `Voice Recording - ${new Date().toLocaleDateString()}`);

      const response = await fetch('/api/presentations/process-recording', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`${response.status}: ${errorText}`);
      }

      clearInterval(transcriptionInterval);

      // Start generation simulation
      setProcessingProgress({
        stage: 'generation',
        progress: 0,
        message: 'Generating presentation slides...'
      });

      const generationInterval = simulateProgress('generation');

      const result = await response.json();

      clearInterval(generationInterval);

      setProcessingProgress({
        stage: 'complete',
        progress: 100,
        message: 'Presentation generated successfully!'
      });

      return result;

    } catch (error) {
      toast({
        title: "Processing failed", 
        description: error instanceof Error ? error.message : "Failed to process recording",
        variant: "destructive"
      });
      throw error;
    } finally {
      setIsProcessing(false);
    }
  }, [simulateProgress, toast]);

  return {
    isProcessing,
    processAudioFile,
    processRecording,
    processingProgress
  };
}
