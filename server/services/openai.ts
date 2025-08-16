import OpenAI from "openai";
import fs from "fs";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export interface TranscriptionResult {
  text: string;
  duration: number;
}

export interface SlideGenerationResult {
  slides: Array<{
    id: string;
    title: string;
    content: string;
    speakerNotes: string;
    slideType: 'title' | 'content' | 'conclusion';
  }>;
}

export async function transcribeAudio(audioFilePath: string): Promise<TranscriptionResult> {
  try {
    const audioReadStream = fs.createReadStream(audioFilePath);

    const transcription = await openai.audio.transcriptions.create({
      file: audioReadStream,
      model: "whisper-1",
    });

    return {
      text: transcription.text,
      duration: 0, // Whisper API doesn't return duration in transcription response
    };
  } catch (error) {
    console.error("Transcription error:", error);
    throw new Error(`Failed to transcribe audio: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function generateSlides(transcriptionText: string): Promise<SlideGenerationResult> {
  try {
    const prompt = `
You are an expert presentation designer. Convert the following transcribed speech into a professional slide presentation with at least 5 slides.

Transcription: "${transcriptionText}"

Create a well-structured presentation with:
1. A compelling title slide
2. At least 3-4 content slides covering the main points
3. A conclusion slide
4. Detailed speaker notes for each slide (2-3 sentences)

Return the response as JSON in this exact format:
{
  "slides": [
    {
      "id": "unique_id",
      "title": "Slide Title",
      "content": "Bullet points or main content",
      "speakerNotes": "Detailed speaker notes for this slide",
      "slideType": "title" | "content" | "conclusion"
    }
  ]
}

Ensure each slide has substantial content and the speaker notes provide context and talking points.
`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert presentation designer who creates engaging, professional slide decks from transcribed speech."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    // Validate the response structure
    if (!result.slides || !Array.isArray(result.slides) || result.slides.length < 5) {
      throw new Error("Generated presentation must have at least 5 slides");
    }

    // Add unique IDs if not present
    result.slides = result.slides.map((slide: any, index: number) => ({
      ...slide,
      id: slide.id || `slide_${index + 1}_${Date.now()}`
    }));

    return result;
  } catch (error) {
    console.error("Slide generation error:", error);
    throw new Error(`Failed to generate slides: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
