import { useState } from "react";
import { Download, Code, FileText, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface ExportCardProps {
  presentationId: string | null;
  hasSlides: boolean;
  disabled: boolean;
}

export default function ExportCard({ presentationId, hasSlides, disabled }: ExportCardProps) {
  const [includeSpeakerNotes, setIncludeSpeakerNotes] = useState(true);
  const [includeAnimations, setIncludeAnimations] = useState(false);
  const [isExportingHTML, setIsExportingHTML] = useState(false);
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const { toast } = useToast();

  const exportHTML = async () => {
    if (!presentationId) {
      toast({
        title: "Error",
        description: "No presentation to export",
        variant: "destructive"
      });
      return;
    }

    setIsExportingHTML(true);
    try {
      const response = await apiRequest(
        'POST',
        `/api/presentations/${presentationId}/export/html`,
        { includeSpeakerNotes, includeAnimations }
      );
      
      // Create blob and download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'presentation.html';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Success",
        description: "HTML presentation exported successfully!"
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: error instanceof Error ? error.message : "Failed to export HTML presentation",
        variant: "destructive"
      });
    } finally {
      setIsExportingHTML(false);
    }
  };

  const exportPDF = async () => {
    if (!presentationId) {
      toast({
        title: "Error", 
        description: "No presentation to export",
        variant: "destructive"
      });
      return;
    }

    setIsExportingPDF(true);
    try {
      const response = await apiRequest(
        'POST',
        `/api/presentations/${presentationId}/export/pdf`,
        { includeSpeakerNotes, includeAnimations }
      );
      
      // Create blob and download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'presentation.pdf';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Success",
        description: "PDF presentation exported successfully!"
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: error instanceof Error ? error.message : "Failed to export PDF presentation", 
        variant: "destructive"
      });
    } finally {
      setIsExportingPDF(false);
    }
  };

  const isDisabled = disabled || !hasSlides || !presentationId;

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
            <Download className="text-orange-600" size={18} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Export Options</h3>
            <p className="text-sm text-gray-500">Download your presentation</p>
          </div>
        </div>

        <div className="space-y-4">
          <Button 
            className="w-full"
            onClick={exportHTML}
            disabled={isDisabled || isExportingHTML}
            data-testid="export-html"
          >
            <Code size={16} className="mr-2" />
            {isExportingHTML ? "Exporting..." : "Export as HTML Presentation"}
          </Button>

          <Button 
            variant="secondary"
            className="w-full"
            onClick={exportPDF}
            disabled={isDisabled || isExportingPDF}
            data-testid="export-pdf"
          >
            <FileText size={16} className="mr-2" />
            {isExportingPDF ? "Exporting..." : "Export as PDF"}
          </Button>

          <div className="pt-4 border-t border-gray-200">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="speaker-notes" className="text-sm text-gray-600">
                  Include speaker notes
                </Label>
                <Switch 
                  id="speaker-notes"
                  checked={includeSpeakerNotes}
                  onCheckedChange={setIncludeSpeakerNotes}
                  data-testid="speaker-notes-toggle"
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="animations" className="text-sm text-gray-600">
                  Include slide animations
                </Label>
                <Switch 
                  id="animations"
                  checked={includeAnimations}
                  onCheckedChange={setIncludeAnimations}
                  data-testid="animations-toggle"
                />
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
