import { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Sparkles, Upload, Image, FileImage, Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { SelectedElement } from '@/types/editor';
import { toast } from 'sonner';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  posterData?: string; // Can be HTML or image URL
}

interface AiChatPanelProps {
  selectedElement: SelectedElement | null;
  onStyleChange: (property: string, value: string) => void;
  onZIndexChange: (action: 'front' | 'back' | 'forward' | 'backward') => void;
  onPosterGenerated?: (posterData: string) => void;
}

export function AiChatPanel({ selectedElement, onStyleChange, onZIndexChange, onPosterGenerated }: AiChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Welcome! Upload a reference image and logo, then describe your poster to generate amazing designs.'
    }
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Form state for poster generation
  const [refImage, setRefImage] = useState<File | null>(null);
  const [refImagePreview, setRefImagePreview] = useState<string | null>(null);
  const [logo, setLogo] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [posterPrompt, setPosterPrompt] = useState('');
  const [visualPrompt, setVisualPrompt] = useState('');
  const [brandingPrompt, setBrandingPrompt] = useState('');

  const refInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleRefImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setRefImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setRefImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogo(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearRefImage = () => {
    setRefImage(null);
    setRefImagePreview(null);
    if (refInputRef.current) refInputRef.current.value = '';
  };

  const clearLogo = () => {
    setLogo(null);
    setLogoPreview(null);
    if (logoInputRef.current) logoInputRef.current.value = '';
  };

  const handleGeneratePoster = async () => {
    if (!refImage || !logo) {
      toast.error('Please upload both a reference image and a logo');
      return;
    }

    if (!brandingPrompt.trim()) {
      toast.error('Please enter a branding/logo position prompt');
      return;
    }

    setIsGenerating(true);

    // Add user message to chat
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: `Generate poster:\n• Prompt: ${posterPrompt || 'Not specified'}\n• Visual Style: ${visualPrompt || 'Not specified'}\n• Logo Position: ${brandingPrompt}`
    };
    setMessages(prev => [...prev, userMessage]);

    try {
      const formData = new FormData();
      formData.append('prompt', posterPrompt);
      formData.append('style_prompt', visualPrompt);
      formData.append('ref', refImage);
      formData.append('logo', logo);
      formData.append('branding_prompt', brandingPrompt);

      const apiKey = process.env.NEXT_PUBLIC_POSTER_API_KEY;

      console.log(process.env.NEXT_PUBLIC_POSTER_API_KEY)
      
      if (!apiKey) {
        throw new Error('API key not configured');
      }

      const response = await fetch('https://srvr.creo-dev.onesol.in/generate', {
        method: 'POST',
        headers: {
          'x-user-key': apiKey,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail?.[0]?.msg || `API error: ${response.status}`);
      }

      const result = await response.json();
      
      console.log('API Response:', result);
      console.log('Response type:', typeof result);
      
      // The API returns an object with layout_url pointing to the HTML
      let posterData: string;
      
      if (result.layout_url) {
        // Fetch the HTML from the layout_url
        console.log('Fetching HTML from:', result.layout_url);
        
        try {
          const htmlResponse = await fetch(result.layout_url);
          if (!htmlResponse.ok) {
            throw new Error(`Failed to fetch HTML: ${htmlResponse.status}`);
          }
          posterData = await htmlResponse.text();
          console.log('Fetched HTML preview:', posterData.substring(0, 200));
        } catch (fetchError) {
          console.error('Error fetching HTML:', fetchError);
          throw new Error('Failed to load generated poster HTML');
        }
      } else if (typeof result === 'string') {
        posterData = result;
      } else if (result.html) {
        posterData = result.html;
      } else if (result.image_url || result.imageUrl || result.url || result.intermediate_image_url) {
        posterData = result.image_url || result.imageUrl || result.url || result.intermediate_image_url;
      } else {
        throw new Error('Unexpected API response format');
      }
      
      console.log('Final poster data preview:', posterData.substring(0, 200));
      
      // Add assistant response
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Here\'s your generated poster! It has been loaded to the canvas. You can now edit and customize it.',
        posterData: posterData
      };
      setMessages(prev => [...prev, assistantMessage]);

      // Automatically load to canvas
      if (onPosterGenerated) {
        onPosterGenerated(posterData);
      }

      toast.success('Poster generated successfully!');

      // Clear form after successful generation
      setPosterPrompt('');
      setVisualPrompt('');
      setBrandingPrompt('');

    } catch (error) {
      console.error('Error generating poster:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `Sorry, there was an error generating your poster: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
      setMessages(prev => [...prev, errorMessage]);
      toast.error('Failed to generate poster');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="w-full bg-black flex flex-col h-full border-l border-neutral-800">
      {/* Header */}
      <div className="p-4 border-b border-neutral-800 flex items-center gap-2 bg-black">
        <Sparkles className="h-4 w-4 text-white" />
        <h3 className="font-semibold text-sm text-white">AI Poster Generator</h3>
      </div>

      <ScrollArea className="flex-1 bg-black" ref={scrollRef}>
        <div className="p-4 space-y-4">
          {/* Chat Messages */}
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${
                message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              <Avatar className="h-8 w-8 border border-neutral-800 shrink-0">
                {message.role === 'assistant' ? (
                  <>
                    <AvatarImage src="/bot-avatar.png" />
                    <AvatarFallback className="bg-neutral-900 text-white">
                      <Bot className="h-4 w-4" />
                    </AvatarFallback>
                  </>
                ) : (
                  <>
                    <AvatarImage src="/user-avatar.png" />
                    <AvatarFallback className="bg-neutral-800 text-neutral-400">
                      <User className="h-4 w-4" />
                    </AvatarFallback>
                  </>
                )}
              </Avatar>
              
              <div
                className={`rounded-lg p-3 text-xs max-w-[85%] leading-relaxed ${
                  message.role === 'user'
                    ? 'bg-neutral-800 text-white border border-neutral-700'
                    : 'bg-neutral-900 text-neutral-300 border border-neutral-800'
                }`}
              >
                <p className="whitespace-pre-wrap">{message.content}</p>
                {message.posterData && (
                  <div className="mt-3">
                    <Button
                      onClick={() => onPosterGenerated?.(message.posterData!)}
                      className="w-full bg-white text-black hover:bg-neutral-200 font-semibold text-xs h-8"
                    >
                      <Sparkles className="h-3 w-3 mr-2" />
                      Load to Canvas
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Poster Generation Form */}
      <div className="p-4 border-t border-neutral-800 bg-black space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {/* Reference Image Upload */}
          <div className="space-y-2">
            <Label className="text-[10px] uppercase font-bold text-neutral-500 tracking-wider">Reference Image *</Label>
            <input
              type="file"
              ref={refInputRef}
              accept="image/*"
              onChange={handleRefImageChange}
              className="hidden"
            />
            {refImagePreview ? (
              <div className="relative group">
                <img 
                  src={refImagePreview} 
                  alt="Reference" 
                  className="w-full h-20 object-cover rounded-md border border-neutral-800"
                />
                <button
                  onClick={clearRefImage}
                  className="absolute top-1 right-1 p-1 bg-red-900/80 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-800"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="w-full h-20 flex flex-col gap-1 border-neutral-800 bg-neutral-900 hover:bg-neutral-800 hover:text-white transition-colors"
                onClick={() => refInputRef.current?.click()}
              >
                <Image className="h-5 w-5 text-neutral-500" />
                <span className="text-[10px] text-neutral-500">Upload Reference</span>
              </Button>
            )}
          </div>

          {/* Logo Upload */}
          <div className="space-y-2">
            <Label className="text-[10px] uppercase font-bold text-neutral-500 tracking-wider">Logo *</Label>
            <input
              type="file"
              ref={logoInputRef}
              accept="image/*"
              onChange={handleLogoChange}
              className="hidden"
            />
            {logoPreview ? (
              <div className="relative group">
                <img 
                  src={logoPreview} 
                  alt="Logo" 
                  className="w-full h-20 object-contain rounded-md border border-neutral-800 bg-neutral-900 p-1"
                />
                <button
                  onClick={clearLogo}
                  className="absolute top-1 right-1 p-1 bg-red-900/80 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-800"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="w-full h-20 flex flex-col gap-1 border-neutral-800 bg-neutral-900 hover:bg-neutral-800 hover:text-white transition-colors"
                onClick={() => logoInputRef.current?.click()}
              >
                <FileImage className="h-5 w-5 text-neutral-500" />
                <span className="text-[10px] text-neutral-500">Upload Logo</span>
              </Button>
            )}
          </div>
        </div>

        {/* Poster Prompt */}
        <div className="space-y-2">
          <Label className="text-[10px] uppercase font-bold text-neutral-500 tracking-wider">Poster Prompt</Label>
          <Textarea
            value={posterPrompt}
            onChange={(e) => setPosterPrompt(e.target.value)}
            placeholder="Describe your poster concept..."
            className="min-h-[60px] text-xs resize-none bg-neutral-900 border-neutral-800 text-neutral-200 placeholder:text-neutral-600 focus-visible:ring-neutral-700 focus-visible:ring-1 focus-visible:ring-offset-0"
          />
        </div>

        {/* Visual Style Prompt */}
        <div className="space-y-2">
          <Label className="text-[10px] uppercase font-bold text-neutral-500 tracking-wider">Visual Style</Label>
          <Input
            value={visualPrompt}
            onChange={(e) => setVisualPrompt(e.target.value)}
            placeholder="e.g., minimalist, vibrant, retro..."
            className="h-8 text-xs bg-neutral-900 border-neutral-800 text-neutral-200 placeholder:text-neutral-600 focus-visible:ring-neutral-700 focus-visible:ring-1 focus-visible:ring-offset-0"
          />
        </div>

        {/* Branding/Logo Position Prompt */}
        <div className="space-y-2">
          <Label className="text-[10px] uppercase font-bold text-neutral-500 tracking-wider">Logo Position *</Label>
          <Input
            value={brandingPrompt}
            onChange={(e) => setBrandingPrompt(e.target.value)}
            placeholder="e.g., bottom right corner..."
            className="h-8 text-xs bg-neutral-900 border-neutral-800 text-neutral-200 placeholder:text-neutral-600 focus-visible:ring-neutral-700 focus-visible:ring-1 focus-visible:ring-offset-0"
          />
        </div>

        {/* Generate Button */}
        <Button
          onClick={handleGeneratePoster}
          disabled={isGenerating || !refImage || !logo || !brandingPrompt.trim()}
          className="w-full bg-white text-black hover:bg-neutral-200 font-semibold"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 mr-2" />
              Generate Poster
            </>
          )}
        </Button>
      </div>
    </div>
  );
}