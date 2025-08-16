import { useState } from "react";
import Header from "@/components/Header";
import ApiKeyConfig from "@/components/ApiKeyConfig";
import AudioUpload from "@/components/AudioUpload";
import AudioRecorder from "@/components/AudioRecorder";
import ProcessingCard from "@/components/ProcessingCard";
import SlidePreview from "@/components/SlidePreview";
import ExportCard from "@/components/ExportCard";
import StatsCard from "@/components/StatsCard";
import SlideEditorModal from "@/components/SlideEditorModal";
import { useAudioProcessing } from "@/hooks/useAudioProcessing";
import type { Slide, GenerationStats } from "@shared/schema";

export default function Home() {
  const [apiKey, setApiKey] = useState(localStorage.getItem('openai_api_key') || '');
  const [slides, setSlides] = useState<Slide[]>([]);
  const [stats, setStats] = useState<GenerationStats | null>(null);
  const [currentPresentationId, setCurrentPresentationId] = useState<string | null>(null);
  const [editingSlide, setEditingSlide] = useState<Slide | null>(null);
  
  const {
    isProcessing,
    processAudioFile,
    processRecording,
    processingProgress
  } = useAudioProcessing();

  const handleAudioProcessed = (result: any) => {
    setSlides(result.slides);
    setStats(result.stats);
    setCurrentPresentationId(result.presentationId);
  };

  const handleSlideEdit = (slide: Slide) => {
    setEditingSlide(slide);
  };

  const handleSlideUpdate = (updatedSlide: Slide) => {
    setSlides(prev => 
      prev.map(slide => 
        slide.id === updatedSlide.id ? updatedSlide : slide
      )
    );
    setEditingSlide(null);
  };

  const isConfigured = apiKey.startsWith('sk-') && apiKey.length > 20;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ApiKeyConfig 
          apiKey={apiKey} 
          onApiKeyChange={setApiKey}
          isConfigured={isConfigured}
        />

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 mt-8">
          {/* Left Column: Upload & Record */}
          <div className="xl:col-span-2 space-y-6">
            <AudioUpload 
              onFileProcessed={handleAudioProcessed}
              processFile={processAudioFile}
              disabled={!isConfigured || isProcessing}
            />
            
            <AudioRecorder 
              onRecordingProcessed={handleAudioProcessed}
              processRecording={processRecording}
              disabled={!isConfigured || isProcessing}
            />
            
            {isProcessing && (
              <ProcessingCard progress={processingProgress} />
            )}
          </div>

          {/* Right Column: Preview & Export */}
          <div className="space-y-6">
            <SlidePreview 
              slides={slides}
              onSlideEdit={handleSlideEdit}
            />
            
            <ExportCard 
              presentationId={currentPresentationId}
              hasSlides={slides.length > 0}
              disabled={!isConfigured}
            />
            
            <StatsCard stats={stats} />
          </div>
        </div>
      </main>

      {editingSlide && (
        <SlideEditorModal
          slide={editingSlide}
          onSave={handleSlideUpdate}
          onClose={() => setEditingSlide(null)}
        />
      )}
    </div>
  );
}
