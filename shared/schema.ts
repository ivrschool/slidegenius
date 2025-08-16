import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, json, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const presentations = pgTable("presentations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  audioFileName: text("audio_file_name"),
  transcription: text("transcription"),
  slides: json("slides").$type<Slide[]>().default([]),
  createdAt: timestamp("created_at").defaultNow(),
  duration: integer("duration"), // in seconds
  wordCount: integer("word_count"),
  processingTime: integer("processing_time"), // in seconds
});

export interface Slide {
  id: string;
  title: string;
  content: string;
  speakerNotes: string;
  slideType: 'title' | 'content' | 'conclusion';
}

export interface ProcessingProgress {
  stage: 'transcription' | 'generation' | 'complete';
  progress: number;
  message: string;
}

export interface AudioProcessingRequest {
  audioFile?: File;
  audioBlob?: Blob;
}

export interface GenerationStats {
  duration: string;
  words: number;
  slides: number;
  processingTime: string;
}

export const insertPresentationSchema = createInsertSchema(presentations).pick({
  title: true,
  audioFileName: true,
  transcription: true,
  slides: true,
  duration: true,
  wordCount: true,
  processingTime: true,
});

export type InsertPresentation = z.infer<typeof insertPresentationSchema>;
export type Presentation = typeof presentations.$inferSelect;
