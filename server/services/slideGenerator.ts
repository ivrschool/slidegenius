import { type Slide } from "@shared/schema";
import { generateSlides, type SlideGenerationResult } from "./openai";

export interface SlideGenerationOptions {
  includeAnimations?: boolean;
  customTemplate?: string;
}

export async function generatePresentationSlides(
  transcriptionText: string, 
  options: SlideGenerationOptions = {}
): Promise<Slide[]> {
  
  if (!transcriptionText || transcriptionText.trim().length < 50) {
    throw new Error("Transcription text is too short to generate meaningful slides");
  }

  try {
    const result: SlideGenerationResult = await generateSlides(transcriptionText);
    
    // Ensure we have at least 5 slides as required
    if (result.slides.length < 5) {
      throw new Error("Generated presentation must contain at least 5 slides");
    }

    return result.slides.map(slide => ({
      id: slide.id,
      title: slide.title,
      content: slide.content,
      speakerNotes: slide.speakerNotes,
      slideType: slide.slideType as 'title' | 'content' | 'conclusion'
    }));

  } catch (error) {
    console.error("Error generating slides:", error);
    throw new Error(`Failed to generate presentation slides: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export function validateSlideStructure(slides: Slide[]): boolean {
  if (!Array.isArray(slides) || slides.length < 5) {
    return false;
  }

  return slides.every(slide => 
    slide.id && 
    slide.title && 
    slide.content && 
    slide.speakerNotes &&
    ['title', 'content', 'conclusion'].includes(slide.slideType)
  );
}
