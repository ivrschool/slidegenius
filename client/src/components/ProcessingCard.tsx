import { Loader2, Mic, FileText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { ProcessingProgress } from "@shared/schema";

interface ProcessingCardProps {
  progress: ProcessingProgress;
}

export default function ProcessingCard({ progress }: ProcessingCardProps) {
  return (
    <Card data-testid="processing-card">
      <CardContent className="p-6">
        <div className="space-y-6">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <Loader2 className="text-purple-600 animate-spin" size={18} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Processing Your Audio</h3>
              <p className="text-sm text-gray-500">Converting speech to slides using AI</p>
            </div>
          </div>

          {/* Transcription Phase */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                  <Mic className="text-blue-600" size={14} />
                </div>
                <span className="font-medium text-gray-900">Transcribing Audio</span>
              </div>
              <div className="flex items-center space-x-2">
                {progress.stage === 'transcription' && (
                  <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
                )}
                <span className="text-sm text-gray-500" data-testid="transcription-progress">
                  {progress.stage === 'transcription' ? `${progress.progress}%` : 
                   progress.stage === 'generation' || progress.stage === 'complete' ? '100%' : '0%'}
                </span>
              </div>
            </div>
            <Progress 
              value={progress.stage === 'transcription' ? progress.progress : 
                     progress.stage === 'generation' || progress.stage === 'complete' ? 100 : 0} 
              className="h-2"
            />
            <p className="text-sm text-gray-500">Using OpenAI Whisper to convert speech to text...</p>
          </div>

          {/* Generation Phase */}
          <div className={`space-y-3 ${progress.stage === 'transcription' ? 'opacity-50' : ''}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center">
                  <FileText className="text-purple-600" size={14} />
                </div>
                <span className="font-medium text-gray-900">Generating Slides</span>
              </div>
              <div className="flex items-center space-x-2">
                {progress.stage === 'generation' && (
                  <Loader2 className="w-4 h-4 text-purple-600 animate-spin" />
                )}
                <span className="text-sm text-gray-500" data-testid="generation-progress">
                  {progress.stage === 'generation' ? `${progress.progress}%` : 
                   progress.stage === 'complete' ? '100%' : 'Waiting...'}
                </span>
              </div>
            </div>
            <Progress 
              value={progress.stage === 'generation' ? progress.progress : 
                     progress.stage === 'complete' ? 100 : 0} 
              className="h-2"
            />
            <p className="text-sm text-gray-500">Creating presentation structure and content...</p>
          </div>

          {progress.message && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-700" data-testid="processing-message">
                {progress.message}
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
