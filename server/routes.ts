import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { upload, saveAudioFile, cleanupAudioFile, validateAudioDuration } from "./services/audioProcessor";
import { transcribeAudio } from "./services/openai";
import { generatePresentationSlides } from "./services/slideGenerator";
import { generateHTMLPresentation, generatePDFPresentation } from "./services/exportService";
import { insertPresentationSchema, type Slide } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Upload and process audio file
  app.post("/api/presentations/process-audio", upload.single('audio'), async (req: Request & { file?: Express.Multer.File }, res) => {
    if (!req.file) {
      return res.status(400).json({ error: "No audio file provided" });
    }

    let tempFilePath: string | null = null;

    try {
      // Save uploaded file temporarily
      tempFilePath = await saveAudioFile(req.file.buffer, req.file.originalname);
      
      // Transcribe audio
      const transcriptionResult = await transcribeAudio(tempFilePath);
      
      // Validate audio duration
      validateAudioDuration(transcriptionResult.duration);
      
      // Generate slides from transcription
      const slides = await generatePresentationSlides(transcriptionResult.text);
      
      // Calculate processing stats
      const wordCount = transcriptionResult.text.split(/\s+/).length;
      const processingTime = Math.floor(Date.now() / 1000); // Simple processing time
      
      // Create presentation record
      const presentation = await storage.createPresentation({
        title: `Presentation from ${req.file.originalname}`,
        audioFileName: req.file.originalname,
        transcription: transcriptionResult.text,
        slides,
        duration: Math.floor(transcriptionResult.duration),
        wordCount,
        processingTime: 45 // Simulated processing time
      });

      res.json({
        presentationId: presentation.id,
        transcription: transcriptionResult.text,
        slides,
        stats: {
          duration: Math.floor(transcriptionResult.duration),
          words: wordCount,
          slides: slides.length,
          processingTime: 45
        }
      });

    } catch (error) {
      console.error("Error processing audio:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to process audio file" 
      });
    } finally {
      // Clean up temporary file
      if (tempFilePath) {
        await cleanupAudioFile(tempFilePath);
      }
    }
  });

  // Process audio from recording (base64 blob)
  app.post("/api/presentations/process-recording", async (req, res) => {
    try {
      const { audioData, fileName } = req.body;
      
      if (!audioData) {
        return res.status(400).json({ error: "No audio data provided" });
      }

      // Convert base64 to buffer
      const audioBuffer = Buffer.from(audioData.split(',')[1], 'base64');
      
      // Save audio file temporarily
      const tempFilePath = await saveAudioFile(audioBuffer, fileName || 'recording.wav');
      
      try {
        // Transcribe audio
        const transcriptionResult = await transcribeAudio(tempFilePath);
        
        // Validate duration
        validateAudioDuration(transcriptionResult.duration);
        
        // Generate slides
        const slides = await generatePresentationSlides(transcriptionResult.text);
        
        // Calculate stats
        const wordCount = transcriptionResult.text.split(/\s+/).length;
        
        // Create presentation record
        const presentation = await storage.createPresentation({
          title: "Presentation from Recording",
          audioFileName: fileName || 'recording.wav',
          transcription: transcriptionResult.text,
          slides,
          duration: Math.floor(transcriptionResult.duration),
          wordCount,
          processingTime: 45
        });

        res.json({
          presentationId: presentation.id,
          transcription: transcriptionResult.text,
          slides,
          stats: {
            duration: Math.floor(transcriptionResult.duration),
            words: wordCount,
            slides: slides.length,
            processingTime: 45
          }
        });

      } finally {
        await cleanupAudioFile(tempFilePath);
      }

    } catch (error) {
      console.error("Error processing recording:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to process audio recording" 
      });
    }
  });

  // Get presentation by ID
  app.get("/api/presentations/:id", async (req, res) => {
    try {
      const presentation = await storage.getPresentation(req.params.id);
      
      if (!presentation) {
        return res.status(404).json({ error: "Presentation not found" });
      }

      res.json(presentation);
    } catch (error) {
      console.error("Error fetching presentation:", error);
      res.status(500).json({ error: "Failed to fetch presentation" });
    }
  });

  // Update presentation slides
  app.put("/api/presentations/:id/slides", async (req, res) => {
    try {
      const { slides } = req.body;
      
      if (!Array.isArray(slides)) {
        return res.status(400).json({ error: "Invalid slides data" });
      }

      const updated = await storage.updatePresentation(req.params.id, { slides });
      
      if (!updated) {
        return res.status(404).json({ error: "Presentation not found" });
      }

      res.json(updated);
    } catch (error) {
      console.error("Error updating slides:", error);
      res.status(500).json({ error: "Failed to update slides" });
    }
  });

  // Export presentation as HTML
  app.post("/api/presentations/:id/export/html", async (req, res) => {
    try {
      const presentation = await storage.getPresentation(req.params.id);
      
      if (!presentation) {
        return res.status(404).json({ error: "Presentation not found" });
      }

      const { includeSpeakerNotes = true, includeAnimations = false } = req.body;
      
      const htmlContent = await generateHTMLPresentation(
        presentation.slides || [], 
        presentation.title,
        { includeSpeakerNotes, includeAnimations }
      );

      res.setHeader('Content-Type', 'text/html');
      res.setHeader('Content-Disposition', `attachment; filename="${presentation.title}.html"`);
      res.send(htmlContent);

    } catch (error) {
      console.error("Error exporting HTML:", error);
      res.status(500).json({ error: "Failed to export HTML presentation" });
    }
  });

  // Export presentation as PDF
  app.post("/api/presentations/:id/export/pdf", async (req, res) => {
    try {
      const presentation = await storage.getPresentation(req.params.id);
      
      if (!presentation) {
        return res.status(404).json({ error: "Presentation not found" });
      }

      const { includeSpeakerNotes = true, includeAnimations = false } = req.body;
      
      const pdfBuffer = await generatePDFPresentation(
        presentation.slides || [], 
        presentation.title,
        { includeSpeakerNotes, includeAnimations }
      );

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${presentation.title}.pdf"`);
      res.send(pdfBuffer);

    } catch (error) {
      console.error("Error exporting PDF:", error);
      res.status(500).json({ error: "Failed to export PDF presentation" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
