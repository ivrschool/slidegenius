import multer from "multer";
import path from "path";
import fs from "fs";
import { promisify } from "util";

const writeFile = promisify(fs.writeFile);
const unlink = promisify(fs.unlink);

// Configure multer for audio file uploads
export const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'audio/mpeg', 
      'audio/wav', 
      'audio/mp4', 
      'audio/m4a',
      'audio/x-m4a',
      'audio/webm',
      'audio/ogg'
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      // Also check file extension as fallback
      const allowedExtensions = ['.mp3', '.wav', '.mp4', '.m4a', '.webm', '.ogg'];
      const fileExtension = file.originalname.toLowerCase().substring(file.originalname.lastIndexOf('.'));
      
      if (allowedExtensions.includes(fileExtension)) {
        cb(null, true);
      } else {
        cb(new Error('Invalid file type. Only MP3, WAV, M4A, MP4, WebM, and OGG files are allowed.'));
      }
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

export async function saveAudioFile(buffer: Buffer, originalName: string): Promise<string> {
  const uploadDir = path.join(process.cwd(), 'uploads');
  
  // Ensure upload directory exists
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const fileExtension = path.extname(originalName);
  const fileName = `audio_${Date.now()}${fileExtension}`;
  const filePath = path.join(uploadDir, fileName);

  await writeFile(filePath, buffer);
  return filePath;
}

export async function cleanupAudioFile(filePath: string): Promise<void> {
  try {
    if (fs.existsSync(filePath)) {
      await unlink(filePath);
    }
  } catch (error) {
    console.error('Error cleaning up audio file:', error);
  }
}

export function validateAudioDuration(durationSeconds: number): void {
  const maxDuration = 180; // 3 minutes
  if (durationSeconds > maxDuration) {
    throw new Error(`Audio duration exceeds maximum allowed time of ${maxDuration} seconds`);
  }
}
