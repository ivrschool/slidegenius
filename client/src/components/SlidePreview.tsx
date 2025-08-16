import { useState } from "react";
import { Eye, Plus, Edit, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Slide } from "@shared/schema";

interface SlidePreviewProps {
  slides: Slide[];
  onSlideEdit: (slide: Slide) => void;
}

export default function SlidePreview({ slides, onSlideEdit }: SlidePreviewProps) {
  const getSlideTypeColor = (type: string) => {
    switch (type) {
      case 'title':
        return 'bg-blue-100 text-blue-700';
      case 'conclusion':
        return 'bg-purple-100 text-purple-700';
      default:
        return 'bg-green-100 text-green-700';
    }
  };

  const getSlideTypeLabel = (type: string) => {
    switch (type) {
      case 'title':
        return 'Title Slide';
      case 'conclusion':
        return 'Conclusion';
      default:
        return 'Content';
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <Eye className="text-green-600" size={18} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Slide Preview</h3>
              <p className="text-sm text-gray-500">Generated presentation</p>
            </div>
          </div>
          <span className="text-sm text-gray-500" data-testid="slide-count">
            {slides.length} slides
          </span>
        </div>

        {slides.length === 0 ? (
          <div className="text-center py-12" data-testid="empty-preview">
            <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <FileText className="text-2xl text-gray-400" size={32} />
            </div>
            <p className="text-gray-500 mb-2">No slides generated yet</p>
            <p className="text-sm text-gray-400">Upload or record audio to get started</p>
          </div>
        ) : (
          <div className="space-y-4" data-testid="slide-preview">
            {slides.map((slide, index) => (
              <div 
                key={slide.id}
                className="slide-preview-item"
                data-testid={`slide-item-${index}`}
              >
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-primary text-white rounded flex items-center justify-center text-sm font-medium flex-shrink-0">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900 truncate">{slide.title}</h4>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onSlideEdit(slide)}
                        data-testid={`edit-slide-${index}`}
                      >
                        <Edit size={14} />
                      </Button>
                    </div>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                      {slide.content.substring(0, 100)}...
                    </p>
                    <div className="flex items-center mt-2 space-x-2">
                      <Badge 
                        className={`text-xs ${getSlideTypeColor(slide.slideType)}`}
                        variant="secondary"
                      >
                        {getSlideTypeLabel(slide.slideType)}
                      </Badge>
                      <span className="text-xs text-gray-400">
                        {slide.speakerNotes ? `${slide.speakerNotes.split(' ').length} words in notes` : 'No speaker notes'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <Button 
              variant="outline"
              className="w-full mt-4 border-dashed"
              data-testid="add-custom-slide"
            >
              <Plus size={16} className="mr-2" />
              Add Custom Slide
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
