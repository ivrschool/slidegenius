import { useState } from "react";
import { Key, Check, AlertTriangle, Eye, EyeOff, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";

interface ApiKeyConfigProps {
  apiKey: string;
  onApiKeyChange: (key: string) => void;
  isConfigured: boolean;
}

export default function ApiKeyConfig({ apiKey, onApiKeyChange, isConfigured }: ApiKeyConfigProps) {
  const [showKey, setShowKey] = useState(false);
  const [inputValue, setInputValue] = useState(apiKey);
  const { toast } = useToast();

  const handleSave = () => {
    const trimmedKey = inputValue.trim();
    
    if (!trimmedKey) {
      toast({
        title: "Error",
        description: "Please enter an API key",
        variant: "destructive"
      });
      return;
    }
    
    if (!trimmedKey.startsWith('sk-') || trimmedKey.length < 20) {
      toast({
        title: "Error", 
        description: "Please enter a valid OpenAI API key",
        variant: "destructive"
      });
      return;
    }

    localStorage.setItem('openai_api_key', trimmedKey);
    onApiKeyChange(trimmedKey);
    
    toast({
      title: "Success",
      description: "API key saved successfully"
    });
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Key className="text-yellow-600" size={18} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">API Configuration</h3>
              <p className="text-sm text-gray-500">Configure your OpenAI API key to get started</p>
            </div>
          </div>
          <span 
            className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 ${
              isConfigured 
                ? 'bg-green-100 text-green-700' 
                : 'bg-red-100 text-red-700'
            }`}
            data-testid="api-status"
          >
            {isConfigured ? (
              <>
                <Check size={14} />
                Configured
              </>
            ) : (
              <>
                <AlertTriangle size={14} />
                Not Configured
              </>
            )}
          </span>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="openai-key" className="block text-sm font-medium text-gray-700 mb-2">
              OpenAI API Key
            </Label>
            <div className="relative">
              <Input 
                id="openai-key"
                type={showKey ? "text" : "password"}
                placeholder="sk-..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="pr-10"
                data-testid="api-key-input"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0"
                onClick={() => setShowKey(!showKey)}
                data-testid="toggle-key-visibility"
              >
                {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
              </Button>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Your API key is stored locally and never sent to our servers
            </p>
          </div>
          <div className="flex items-end">
            <Button 
              onClick={handleSave}
              className="w-full"
              data-testid="save-api-key"
            >
              <Save size={16} className="mr-2" />
              Save Configuration
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
