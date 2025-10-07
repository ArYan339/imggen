
import { GoogleGenAI, Modality } from '@google/genai';
import type { UploadedImage, GeneratedContent, AspectRatio } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const upscaleImage = async (image: UploadedImage): Promise<string> => {
    const imagePart = {
        inlineData: {
            mimeType: image.mimeType,
            data: image.base64,
        },
    };
    const textPart = {
        text: "Upscale this image to a higher resolution. Enhance the details and clarity. Do not add or change any elements of the original image.",
    };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [imagePart, textPart],
        },
        config: {
            responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
    });

    if (response.candidates && response.candidates.length > 0) {
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            }
        }
    }

    throw new Error("Image upscaling failed. The model did not return an image.");
};

export const generateOrEditImage = async (
  prompt: string,
  image: UploadedImage | null,
  aspectRatio: AspectRatio = '1:1'
): Promise<GeneratedContent> => {
  if (image) {
    // --- Image Editing Logic ---
    const imagePart = {
      inlineData: {
        mimeType: image.mimeType,
        data: image.base64,
      },
    };
    const textPart = {
      text: prompt,
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [imagePart, textPart],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    const result: GeneratedContent = { images: [], text: null };
    
    if (response.candidates && response.candidates.length > 0) {
        for (const part of response.candidates[0].content.parts) {
            if (part.text) {
                result.text = (result.text || '') + part.text;
            } else if (part.inlineData) {
                const imageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
                result.images.push(imageUrl);
            }
        }
    }
    
    if (result.images.length === 0 && !result.text) {
        throw new Error("Model did not return any content. The prompt may have been blocked.");
    }
    
    return result;

  } else {
    // --- Image Generation Logic ---
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: prompt,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/png',
        aspectRatio: aspectRatio,
      },
    });

    if (!response.generatedImages || response.generatedImages.length === 0) {
      throw new Error('Image generation failed. No images were returned.');
    }

    const base64ImageBytes = response.generatedImages[0].image.imageBytes;
    const imageUrl = `data:image/png;base64,${base64ImageBytes}`;
    
    return { images: [imageUrl], text: null };
  }
};
