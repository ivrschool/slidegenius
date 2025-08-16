import { type Presentation, type InsertPresentation } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getPresentation(id: string): Promise<Presentation | undefined>;
  createPresentation(presentation: InsertPresentation): Promise<Presentation>;
  updatePresentation(id: string, updates: Partial<Presentation>): Promise<Presentation | undefined>;
}

export class MemStorage implements IStorage {
  private presentations: Map<string, Presentation>;

  constructor() {
    this.presentations = new Map();
  }

  async getPresentation(id: string): Promise<Presentation | undefined> {
    return this.presentations.get(id);
  }

  async createPresentation(insertPresentation: InsertPresentation): Promise<Presentation> {
    const id = randomUUID();
    const presentation: Presentation = {
      id,
      title: insertPresentation.title,
      audioFileName: insertPresentation.audioFileName ?? null,
      transcription: insertPresentation.transcription ?? null,
      slides: insertPresentation.slides ? [...insertPresentation.slides] : null,
      createdAt: new Date(),
      duration: insertPresentation.duration ?? null,
      wordCount: insertPresentation.wordCount ?? null,
      processingTime: insertPresentation.processingTime ?? null,
    };
    this.presentations.set(id, presentation);
    return presentation;
  }

  async updatePresentation(id: string, updates: Partial<Presentation>): Promise<Presentation | undefined> {
    const existing = this.presentations.get(id);
    if (!existing) {
      return undefined;
    }
    
    const updated = { ...existing, ...updates };
    this.presentations.set(id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
