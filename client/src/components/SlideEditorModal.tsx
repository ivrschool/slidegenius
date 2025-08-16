import { useState } from "react";
import { X, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Slide } from "@shared/schema";

interface SlideEditorModalProps {
  slide: Slide;
  onSave: (slide: Slide) => void;
  onClose: () => void;
  onDelete?: (slideId: string) => void;
}

export default function SlideEditorModal({ slide, onSave, onClose, onDelete }: SlideEditorModalProps) {
  const [editedSlide, setEditedSlide] = useState<Slide>(slide);

  const handleSave = () => {
    onSave(editedSlide);
  };

  const handleDelete = () => {
    if (onDelete && confirm('Are you sure you want to delete this slide?')) {
      onDelete(slide.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" data-testid="slide-editor-modal">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary text-white rounded flex items-center justify-center text-sm font-medium">
              <span>{slide.title.charAt(0)}</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Edit Slide</h3>
          </div>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={onClose}
            data-testid="close-modal"
          >
            <X size={20} />
          </Button>
        </div>
        
        <div className="p-6 space-y-6 overflow-y-auto custom-scrollbar" style={{ maxHeight: 'calc(90vh - 140px)' }}>
          <div>
            <Label htmlFor="slide-title" className="block text-sm font-medium text-gray-700 mb-2">
              Slide Title
            </Label>
            <Input 
              id="slide-title"
              value={editedSlide.title}
              onChange={(e) => setEditedSlide({ ...editedSlide, title: e.target.value })}
              data-testid="slide-title-input"
            />
          </div>

          <div>
            <Label htmlFor="slide-type" className="block text-sm font-medium text-gray-700 mb-2">
              Slide Type
            </Label>
            <Select 
              value={editedSlide.slideType} 
              onValueChange={(value: 'title' | 'content' | 'conclusion') => 
                setEditedSlide({ ...editedSlide, slideType: value })
              }
            >
              <SelectTrigger data-testid="slide-type-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="title">Title Slide</SelectItem>
                <SelectItem value="content">Content Slide</SelectItem>
                <SelectItem value="conclusion">Conclusion Slide</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="slide-content" className="block text-sm font-medium text-gray-700 mb-2">
              Slide Content
            </Label>
            <Textarea 
              id="slide-content"
              rows={8}
              value={editedSlide.content}
              onChange={(e) => setEditedSlide({ ...editedSlide, content: e.target.value })}
              placeholder="Enter slide content..."
              data-testid="slide-content-input"
            />
          </div>
          
          <div>
            <Label htmlFor="speaker-notes" className="block text-sm font-medium text-gray-700 mb-2">
              Speaker Notes
            </Label>
            <Textarea 
              id="speaker-notes"
              rows={6}
              value={editedSlide.speakerNotes}
              onChange={(e) => setEditedSlide({ ...editedSlide, speakerNotes: e.target.value })}
              placeholder="Enter speaker notes..."
              data-testid="speaker-notes-input"
            />
          </div>
        </div>
        
        <div className="flex justify-between items-center p-6 border-t border-gray-200">
          {onDelete && (
            <Button 
              variant="destructive"
              onClick={handleDelete}
              data-testid="delete-slide"
            >
              <Trash2 size={16} className="mr-2" />
              Delete Slide
            </Button>
          )}
          <div className="flex space-x-3 ml-auto">
            <Button 
              variant="outline"
              onClick={onClose}
              data-testid="cancel-edit"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSave}
              data-testid="save-slide"
            >
              <Save size={16} className="mr-2" />
              Save Changes
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
