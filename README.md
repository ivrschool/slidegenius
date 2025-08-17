# AudioSpark - Voice-to-Slide Presentation Generator

A powerful web application that converts 3-minute audio recordings into polished slide presentations using AI. Simply upload an audio file or record directly in your browser, and let AudioSpark transform your spoken content into professional HTML or PDF presentations.

## Features

- **Audio Input Options**
  - Upload audio files (MP3, WAV, M4A) up to 10MB
  - Record directly in browser with built-in audio recorder
  - Support for various audio formats and quality levels

- **AI-Powered Processing**
  - Automatic speech-to-text transcription using OpenAI Whisper
  - Intelligent slide generation with GPT-4o
  - Minimum 5 slides with speaker notes generated automatically

- **Professional Output**
  - Export presentations as HTML for web viewing
  - Generate PDF files for sharing and printing
  - Clean, modern slide design with customizable themes

- **User-Friendly Interface**
  - Drag-and-drop file upload
  - Real-time processing progress indicators
  - Intuitive slide editing and management
  - Responsive design for desktop and mobile

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- OpenAI API key for transcription and slide generation

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up your OpenAI API key:
   - Add your API key to the environment variables
   - The application will prompt you for the key on first use

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open your browser to `http://localhost:5000`

## Usage

1. **Upload or Record Audio**
   - Drag and drop an audio file or click to browse
   - Alternatively, use the built-in recorder for live audio capture
   - Ensure audio is clear and no longer than 3 minutes

2. **AI Processing**
   - The system will automatically transcribe your audio
   - AI generates professional slides based on the content
   - Progress indicators show real-time processing status

3. **Review and Edit**
   - Preview generated slides
   - Edit content, titles, and speaker notes as needed
   - Adjust slide order and formatting

4. **Export**
   - Download as HTML for web presentations
   - Generate PDF for sharing and offline use

## Technology Stack

- **Frontend**: React 18 with TypeScript, Vite, TailwindCSS
- **Backend**: Node.js, Express.js, TypeScript
- **AI Services**: OpenAI Whisper (transcription), GPT-4o (content generation)
- **Database**: PostgreSQL with Drizzle ORM
- **Storage**: In-memory development storage with file system backup

## Architecture

The application follows a modern full-stack architecture:

- **Client**: React-based SPA with component-driven UI
- **Server**: RESTful API handling file uploads and AI processing
- **Database**: Structured data storage for presentations and metadata
- **AI Integration**: Direct integration with OpenAI APIs for processing

## API Endpoints

- `POST /api/presentations/upload` - Upload and process audio files
- `POST /api/presentations/process-recording` - Process recorded audio
- `GET /api/presentations/:id` - Retrieve presentation data
- `PUT /api/presentations/:id/slides` - Update slide content
- `GET /api/presentations/:id/export` - Export presentation

## Contributing

This project is designed for educational purposes. When contributing:

1. Follow the existing code style and patterns
2. Ensure all new features include proper error handling
3. Test audio processing with various file formats
4. Maintain compatibility with the OpenAI API requirements

## Troubleshooting

- **Upload Errors**: Check file size (max 10MB) and format (MP3, WAV, M4A)
- **Processing Failures**: Ensure OpenAI API key is valid and has sufficient credits
- **Audio Quality**: Use clear audio with minimal background noise for best results

## License

This project is licensed under the terms specified by **ivrschool.ai** and is intended for **educational purposes only**.

All rights reserved. This software is provided for educational and learning purposes. Commercial use, redistribution, or modification without explicit permission from ivrschool.ai is prohibited.

For questions about licensing or commercial use, please contact ivrschool.ai.

## Acknowledgments

- OpenAI for Whisper and GPT-4o APIs
- The open-source community for various libraries and tools
- ivrschool.ai for project guidance and educational framework

---

**Note**: This application requires an active OpenAI API key to function. Processing costs are based on OpenAI's current pricing for Whisper transcription and GPT-4o generation services.