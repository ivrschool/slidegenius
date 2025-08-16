import { useState, useRef, useEffect } from "react";
import { Mic, Square, Play, Pause, RotateCcw, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { AudioRecorderUtil, createFileFromBlob } from "@/lib/audioUtils";

interface AudioRecorderProps {
  onRecordingProcessed: (result: any) => void;
  processRecording: (audioData: string, fileName: string) => Promise<any>;
  disabled: boolean;
}

export default function AudioRecorder({ onRecordingProcessed, processRecording, disabled }: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [hasRecording, setHasRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  
  const audioRecorderRef = useRef<AudioRecorderUtil | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { toast } = useToast();

  const maxRecordingTime = 180; // 3 minutes

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const startTimer = () => {
    timerRef.current = setInterval(() => {
      setRecordingTime(prev => {
        const newTime = prev + 1;
        if (newTime >= maxRecordingTime) {
          stopRecording();
          return maxRecordingTime;
        }
        return newTime;
      });
    }, 1000);
  };

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const startRecording = async () => {
    try {
      audioRecorderRef.current = new AudioRecorderUtil();
      await audioRecorderRef.current.startRecording();
      
      setIsRecording(true);
      setRecordingTime(0);
      setHasRecording(false);
      setAudioBlob(null);
      startTimer();
      
      toast({
        title: "Recording started",
        description: "Speak clearly into your microphone"
      });
      
    } catch (error) {
      console.error("Error starting recording:", error);
      toast({
        title: "Recording failed",
        description: "Could not access microphone. Please check permissions.",
        variant: "destructive"
      });
    }
  };

  const stopRecording = async () => {
    if (audioRecorderRef.current && isRecording) {
      try {
        const audioBlob = await audioRecorderRef.current.stopRecording();
        setAudioBlob(audioBlob);
        setHasRecording(true);
        setIsRecording(false);
        setIsPaused(false);
        stopTimer();

        // Create audio URL for playback
        const audioUrl = URL.createObjectURL(audioBlob);
        if (audioRef.current) {
          audioRef.current.src = audioUrl;
        }

        toast({
          title: "Recording completed",
          description: `Recorded ${Math.floor(recordingTime / 60)}:${(recordingTime % 60).toString().padStart(2, '0')}`
        });

      } catch (error) {
        console.error("Error stopping recording:", error);
        toast({
          title: "Recording failed",
          description: "Failed to stop recording properly",
          variant: "destructive"
        });
      }
    }
  };

  const pauseRecording = () => {
    if (audioRecorderRef.current && isRecording) {
      if (isPaused) {
        audioRecorderRef.current.resumeRecording();
        startTimer();
        setIsPaused(false);
      } else {
        audioRecorderRef.current.pauseRecording();
        stopTimer();
        setIsPaused(true);
      }
    }
  };

  const resetRecording = () => {
    setHasRecording(false);
    setRecordingTime(0);
    setAudioBlob(null);
    if (audioRef.current) {
      audioRef.current.src = '';
    }
  };

  const processRecordingData = async () => {
    if (!audioBlob) return;

    setIsProcessing(true);
    try {
      // Create a File object from the blob with proper extension based on MIME type
      let fileName = `recording_${Date.now()}`;
      if (audioBlob.type.includes('webm')) {
        fileName += '.webm';
      } else if (audioBlob.type.includes('mp4')) {
        fileName += '.mp4';
      } else if (audioBlob.type.includes('wav')) {
        fileName += '.wav';
      } else {
        fileName += '.webm'; // Default fallback
      }
      
      const audioFile = createFileFromBlob(audioBlob, fileName);
      
      // Convert to base64 for transmission
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Data = reader.result as string;
        const result = await processRecording(base64Data, fileName);
        onRecordingProcessed(result);
        toast({
          title: "Success",
          description: "Recording processed and slides generated successfully!"
        });
        resetRecording();
      };
      reader.readAsDataURL(audioFile);
    } catch (error) {
      toast({
        title: "Processing failed",
        description: error instanceof Error ? error.message : "Failed to process recording",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progressPercentage = (recordingTime / maxRecordingTime) * 100;

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
              <Mic className="text-red-600" size={18} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Record Audio</h3>
              <p className="text-sm text-gray-500">Record directly in your browser</p>
            </div>
          </div>
          <span className="text-sm text-gray-500">Max: 3 minutes</span>
        </div>

        <div className="text-center space-y-6">
          <div className="relative">
            <div className="w-32 h-32 bg-red-50 rounded-full flex items-center justify-center mx-auto relative">
              <Button
                size="lg"
                className={`w-20 h-20 rounded-full ${
                  isRecording 
                    ? 'bg-red-500 hover:bg-red-600' 
                    : 'bg-red-500 hover:bg-red-600'
                }`}
                onClick={isRecording ? stopRecording : startRecording}
                disabled={disabled}
                data-testid="record-button"
              >
                {isRecording ? (
                  <Square className="text-white" size={24} />
                ) : (
                  <Mic className="text-white" size={24} />
                )}
              </Button>
              
              {isRecording && (
                <div className="absolute inset-0 border-4 border-red-500 rounded-full animate-ping opacity-75" />
              )}
            </div>
          </div>

          {!isRecording && !hasRecording && (
            <div data-testid="recording-status">
              <p className="text-lg font-medium text-gray-900">Ready to Record</p>
              <p className="text-sm text-gray-500">Click the microphone to start recording</p>
            </div>
          )}

          {isRecording && (
            <div className="space-y-4" data-testid="recording-timer">
              <div>
                <p className="text-lg font-medium text-red-600">
                  {isPaused ? 'Recording Paused' : 'Recording...'}
                </p>
                <p className="text-sm text-gray-500">
                  {isPaused ? 'Click pause to resume' : 'Speak clearly into your microphone'}
                </p>
              </div>
              
              <div className="text-3xl font-mono font-bold text-red-600">
                {formatTime(recordingTime)}
              </div>
              
              <div className="w-64 mx-auto">
                <Progress value={progressPercentage} className="h-2" />
              </div>
              
              <div className="flex justify-center space-x-4" data-testid="recording-controls">
                <Button
                  variant="outline"
                  onClick={pauseRecording}
                  data-testid="pause-button"
                >
                  {isPaused ? (
                    <>
                      <Play size={16} className="mr-2" />
                      Resume
                    </>
                  ) : (
                    <>
                      <Pause size={16} className="mr-2" />
                      Pause
                    </>
                  )}
                </Button>
                <Button
                  variant="destructive"
                  onClick={stopRecording}
                  data-testid="stop-button"
                >
                  <Square size={16} className="mr-2" />
                  Stop
                </Button>
              </div>
            </div>
          )}

          {hasRecording && (
            <div className="space-y-4" data-testid="recorded-audio">
              <div>
                <p className="text-lg font-medium text-green-600">Recording Complete</p>
                <p className="text-sm text-gray-500">Duration: {formatTime(recordingTime)}</p>
              </div>
              
              <audio 
                ref={audioRef}
                controls 
                className="w-full mb-3"
                data-testid="audio-playback"
              >
                Your browser does not support the audio element.
              </audio>
              
              <div className="flex justify-center space-x-3">
                <Button
                  onClick={processRecordingData}
                  disabled={disabled || isProcessing}
                  data-testid="use-recording-button"
                >
                  <Check size={16} className="mr-2" />
                  {isProcessing ? "Processing..." : "Use Recording"}
                </Button>
                <Button
                  variant="outline"
                  onClick={resetRecording}
                  data-testid="re-record-button"
                >
                  <RotateCcw size={16} className="mr-2" />
                  Re-record
                </Button>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
