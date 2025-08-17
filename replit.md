# Overview

AudioSpark is a voice-to-slide presentation generator that converts audio recordings or uploaded audio files into structured slide presentations using AI. The application transcribes audio using OpenAI's Whisper API and then generates professional presentation slides from the transcribed content. Users can upload audio files, record audio directly in the browser, edit generated slides, and export presentations in HTML or PDF formats.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing (lightweight alternative to React Router)
- **State Management**: TanStack Query for server state management and caching
- **UI Components**: Radix UI primitives with shadcn/ui component library
- **Styling**: Tailwind CSS with CSS variables for theming support
- **File Upload**: Uppy.js for advanced file upload capabilities with drag-and-drop support

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints for audio processing and presentation management
- **File Processing**: Multer for handling multipart file uploads with memory storage
- **Audio Processing**: Integration with OpenAI Whisper API for speech-to-text transcription

## Data Storage
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Connection**: Neon Database (serverless PostgreSQL) via `@neondatabase/serverless`
- **Schema**: Presentations table storing audio metadata, transcriptions, slides, and processing statistics
- **Development Storage**: In-memory storage implementation for development/testing

## Authentication and Authorization
- No authentication system currently implemented - operates as a standalone application
- API key management handled client-side for OpenAI integration

## Core Features
- **Audio Input**: File upload (MP3, WAV, M4A) with 10MB limit and browser-based recording
- **AI Processing**: OpenAI Whisper for transcription and GPT-4o for slide generation
- **Slide Management**: CRUD operations for individual slides with real-time editing
- **Export Capabilities**: HTML and PDF generation with customizable options
- **Progress Tracking**: Real-time processing status updates during transcription and generation

## Documentation
- **README.md**: Comprehensive project documentation with setup, usage, and API details
- **License**: Educational use only under ivrschool.ai terms

# External Dependencies

## AI Services
- **OpenAI API**: Whisper model for audio transcription and GPT-4o for slide content generation
- **API Key**: Client-side storage and management of OpenAI API keys

## Cloud Storage
- **Google Cloud Storage**: File storage capabilities via `@google-cloud/storage`
- **AWS S3**: Alternative storage option through Uppy's AWS S3 plugin

## Database
- **Neon Database**: Serverless PostgreSQL hosting
- **Drizzle Kit**: Database migrations and schema management

## Development Tools
- **Replit Integration**: Custom Vite plugins for development environment
- **Puppeteer**: PDF generation from HTML presentations
- **esbuild**: Server-side bundling for production builds

## UI and UX
- **Radix UI**: Accessible component primitives for dialogs, forms, and navigation
- **Lucide React**: Icon library for consistent iconography
- **TailwindCSS**: Utility-first CSS framework with custom design tokens