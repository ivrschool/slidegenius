import { Card, CardContent } from "@/components/ui/card";
import type { GenerationStats } from "@shared/schema";

interface StatsCardProps {
  stats: GenerationStats | null;
}

export default function StatsCard({ stats }: StatsCardProps) {
  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Generation Stats</h3>
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Audio Duration</span>
            <span className="font-medium text-gray-900" data-testid="stats-duration">
              {stats?.duration || '--:--'}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Words Transcribed</span>
            <span className="font-medium text-gray-900" data-testid="stats-words">
              {stats?.words?.toLocaleString() || '---'}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Slides Generated</span>
            <span className="font-medium text-gray-900" data-testid="stats-slides">
              {stats?.slides || '---'}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Processing Time</span>
            <span className="font-medium text-gray-900" data-testid="stats-processing-time">
              {stats?.processingTime || '---'}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
