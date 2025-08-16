import { Settings, HelpCircle, Mic } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Header() {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Mic className="text-white" size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">AudioSpark</h1>
              <p className="text-sm text-gray-500">Voice-to-Slide Generator</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              size="sm"
              data-testid="help-button"
            >
              <HelpCircle size={18} />
            </Button>
            <Button 
              size="sm"
              data-testid="settings-button"
            >
              <Settings size={16} className="mr-2" />
              Settings
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
