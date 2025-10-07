
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { PromptSelector } from './components/PromptSelector';
import { ImageUploader, UploadedImage } from './components/ImageUploader';
import { Spinner } from './components/Spinner';
import { SparklesIcon } from './components/icons/SparklesIcon';
import { generateOrEditImage, upscaleImage } from './services/geminiService';
import { PROMPT_CATEGORIES } from './constants';
import type { GeneratedContent, AspectRatio, HistoryItem } from './types';
import { useHistory } from './hooks/useHistory';
import { HistoryPanel } from './components/HistoryPanel';

const DownloadIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
  </svg>
);

const UpscaleIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
      <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM14 11a1 1 0 011 1v1h1a1 1 0 110 2h-1v1a1 1 0 11-2 0v-1h-1a1 1 0 110-2h1v-1a1 1 0 011-1z" />
    </svg>
);

const RATIOS: AspectRatio[] = ['1:1', '16:9', '9:16', '4:3', '3:4'];

interface AspectRatioSelectorProps {
    selected: AspectRatio;
    onChange: (ratio: AspectRatio) => void;
    disabled: boolean;
}

const AspectRatioSelector: React.FC<AspectRatioSelectorProps> = ({ selected, onChange, disabled }) => {
    return (
        <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Aspect Ratio</label>
            {disabled && <p className="text-xs text-gray-500 mb-2 -mt-2">Available for new image generation only.</p>}
            <div className={`grid grid-cols-5 gap-2 ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}>
                {RATIOS.map(ratio => (
                    <button
                        key={ratio}
                        onClick={() => onChange(ratio)}
                        disabled={disabled}
                        className={`py-2 px-1 text-xs sm:text-sm rounded-md transition-colors duration-200 border-2 ${
                            selected === ratio 
                            ? 'bg-sky-600 border-sky-500 text-white' 
                            : 'bg-slate-700 border-slate-600 hover:bg-slate-600'
                        }`}
                        title={`Aspect Ratio ${ratio}`}
                    >
                        {ratio}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default function App(): React.ReactElement {
  const [prompt, setPrompt] = useState<string>('');
  const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [upscalingIndex, setUpscalingIndex] = useState<number | null>(null);
  const { history, addHistoryItem, clearHistory } = useHistory();

  const handlePromptSelect = useCallback((selectedPrompt: string) => {
    setPrompt(selectedPrompt);
  }, []);

  const handleImageUpload = useCallback((image: UploadedImage | null) => {
    setUploadedImage(image);
  }, []);

  const handleSubmit = async () => {
    if (!prompt) {
      setError('Please enter a prompt.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedContent(null);

    try {
      const result = await generateOrEditImage(prompt, uploadedImage, aspectRatio);
      setGeneratedContent(result);
      const newHistoryItem: HistoryItem = {
        id: crypto.randomUUID(),
        prompt,
        generatedContent: result,
        timestamp: Date.now(),
        aspectRatio,
        isEdit: !!uploadedImage,
      };
      addHistoryItem(newHistoryItem);
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleDownload = useCallback((imageUrl: string, index: number) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `gemini-studio-image-${index + 1}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, []);

  const handleUpscale = useCallback(async (imageUrl: string, index: number) => {
    setUpscalingIndex(index);
    setError(null);

    try {
      const [header, base64Data] = imageUrl.split(',');
      if (!base64Data) {
        throw new Error("Invalid image format for upscaling.");
      }
      const mimeType = header.match(/:(.*?);/)?.[1] || 'image/png';
      const imageToUpscale: UploadedImage = { base64: base64Data, mimeType };

      const newImageUrl = await upscaleImage(imageToUpscale);

      setGeneratedContent(prevContent => {
        if (!prevContent) return null;
        const newImages = [...prevContent.images];
        newImages[index] = newImageUrl;
        return { ...prevContent, images: newImages };
      });

    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : 'An unknown error occurred during upscaling.');
    } finally {
      setUpscalingIndex(null);
    }
  }, []);

  const handleHistorySelect = useCallback((item: HistoryItem) => {
    setPrompt(item.prompt);
    setGeneratedContent(item.generatedContent);
    setAspectRatio(item.aspectRatio);
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const isBusy = isLoading || upscalingIndex !== null;

  return (
    <div className="min-h-screen bg-slate-900 text-gray-200 font-sans">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Controls Column */}
          <div className="flex flex-col gap-6">
            <div className="bg-slate-800 rounded-lg p-6 shadow-lg">
              <h2 className="text-xl font-bold mb-4 text-sky-400">1. Craft Your Prompt</h2>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., A photorealistic image of a knight in shining armor..."
                className="w-full h-32 p-3 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition duration-200 resize-none"
              />
            </div>
            
            <PromptSelector categories={PROMPT_CATEGORIES} onSelect={handlePromptSelect} />

            <HistoryPanel history={history} onSelect={handleHistorySelect} onClear={clearHistory} />

            <div className="bg-slate-800 rounded-lg p-6 shadow-lg">
                <h2 className="text-xl font-bold mb-4 text-sky-400">2. Generation Settings</h2>
                <AspectRatioSelector
                    selected={aspectRatio}
                    onChange={setAspectRatio}
                    disabled={!!uploadedImage}
                />
            </div>

            <div className="bg-slate-800 rounded-lg p-6 shadow-lg">
              <h2 className="text-xl font-bold mb-4 text-sky-400">
                3. Upload an Image <span className="text-sm font-normal text-gray-400">(Optional - for editing)</span>
              </h2>
              <ImageUploader onImageUpload={handleImageUpload} />
            </div>

            <button
              onClick={handleSubmit}
              disabled={isBusy || !prompt}
              className="w-full flex items-center justify-center gap-3 bg-sky-600 hover:bg-sky-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition duration-300 shadow-md disabled:shadow-none"
            >
              {isLoading ? (
                <>
                  <Spinner />
                  Generating...
                </>
              ) : (
                <>
                  <SparklesIcon />
                  Generate
                </>
              )}
            </button>
          </div>

          {/* Output Column */}
          <div className="bg-slate-800 rounded-lg p-6 shadow-lg flex flex-col items-center justify-center min-h-[400px] lg:min-h-0">
            <h2 className="text-2xl font-bold mb-4 text-sky-400 self-start">4. Result</h2>
            {isLoading && (
              <div className="flex flex-col items-center gap-4">
                <Spinner className="w-16 h-16" />
                <p className="text-gray-400 animate-pulse">The AI is thinking...</p>
              </div>
            )}
            {error && (
              <div className="text-center text-red-400 bg-red-900/50 p-4 rounded-lg">
                <p className="font-bold">An error occurred</p>
                <p>{error}</p>
              </div>
            )}
            {generatedContent && !isLoading && (
              <div className="w-full flex flex-col gap-4 items-center">
                {generatedContent.images.map((imgSrc, index) => (
                   <div key={index} className="relative group w-full max-w-lg">
                     <img
                       src={imgSrc}
                       alt={`Generated image ${index + 1}`}
                       className="rounded-lg shadow-2xl w-full object-contain"
                     />
                     {upscalingIndex === index && (
                        <div className="absolute inset-0 bg-slate-900/70 flex flex-col items-center justify-center rounded-lg">
                           <Spinner className="w-12 h-12" />
                           <p className="text-lg mt-4 animate-pulse">Upscaling...</p>
                        </div>
                     )}
                     <div className="absolute bottom-4 right-4 flex gap-2 transition-all duration-300 opacity-0 group-hover:opacity-100">
                        <button
                            onClick={() => handleUpscale(imgSrc, index)}
                            disabled={isBusy}
                            className="bg-purple-600 text-white font-bold py-2 px-4 rounded-lg flex items-center gap-2 hover:bg-purple-500 shadow-lg whitespace-nowrap disabled:bg-slate-600 disabled:cursor-not-allowed"
                            title="Upscale image"
                        >
                            <UpscaleIcon />
                            <span>Upscale</span>
                        </button>
                        <button
                            onClick={() => handleDownload(imgSrc, index)}
                            disabled={isBusy}
                            className="bg-sky-600 text-white font-bold py-2 px-4 rounded-lg flex items-center gap-2 hover:bg-sky-500 shadow-lg whitespace-nowrap disabled:bg-slate-600 disabled:cursor-not-allowed"
                            title="Download image"
                        >
                            <DownloadIcon />
                            <span>Download</span>
                        </button>
                     </div>
                   </div>
                ))}
                {generatedContent.text && (
                  <p className="text-gray-300 bg-slate-700 p-4 rounded-md mt-4 w-full">
                    {generatedContent.text}
                  </p>
                )}
              </div>
            )}
             {!isLoading && !error && !generatedContent && (
                <div className="text-center text-gray-500">
                    <p>Your generated image will appear here.</p>
                </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
