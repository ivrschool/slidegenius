import { type Slide } from "@shared/schema";
import puppeteer from "puppeteer";
import fs from "fs";
import path from "path";

export interface ExportOptions {
  includeSpeakerNotes: boolean;
  includeAnimations: boolean;
}

export async function generateHTMLPresentation(
  slides: Slide[], 
  title: string, 
  options: ExportOptions
): Promise<string> {
  
  const slideElements = slides.map((slide, index) => {
    const slideNumber = index + 1;
    const speakerNotesSection = options.includeSpeakerNotes 
      ? `<div class="speaker-notes">
           <h4>Speaker Notes:</h4>
           <p>${slide.speakerNotes}</p>
         </div>`
      : '';

    return `
      <section class="slide slide-${slide.slideType}" data-slide="${slideNumber}">
        <div class="slide-content">
          <h2 class="slide-title">${slide.title}</h2>
          <div class="slide-body">
            ${slide.content.split('\n').map(line => 
              line.trim().startsWith('•') || line.trim().startsWith('-') 
                ? `<li>${line.replace(/^[•-]\s*/, '')}</li>`
                : `<p>${line}</p>`
            ).join('')}
          </div>
        </div>
        ${speakerNotesSection}
        <div class="slide-number">${slideNumber} / ${slides.length}</div>
      </section>
    `;
  }).join('');

  const animationCSS = options.includeAnimations ? `
    @keyframes slideIn {
      from { opacity: 0; transform: translateX(30px); }
      to { opacity: 1; transform: translateX(0); }
    }
    
    .slide-content > * {
      animation: slideIn 0.5s ease-out;
    }
  ` : '';

  const htmlTemplate = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            overflow: hidden;
        }
        
        .presentation-container {
            width: 100vw;
            height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        
        .slide {
            width: 90%;
            max-width: 1200px;
            height: 80%;
            background: white;
            border-radius: 20px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.2);
            padding: 60px;
            display: none;
            flex-direction: column;
            position: relative;
        }
        
        .slide.active {
            display: flex;
        }
        
        .slide-title {
            font-size: 3rem;
            font-weight: 700;
            color: #1e293b;
            margin-bottom: 40px;
            text-align: center;
        }
        
        .slide-body {
            flex: 1;
            font-size: 1.5rem;
            line-height: 1.8;
            color: #475569;
        }
        
        .slide-body li {
            list-style: none;
            margin: 20px 0;
            padding-left: 30px;
            position: relative;
        }
        
        .slide-body li:before {
            content: "▶";
            position: absolute;
            left: 0;
            color: #6366f1;
            font-weight: bold;
        }
        
        .slide-title-slide .slide-title {
            font-size: 4rem;
            color: #6366f1;
        }
        
        .speaker-notes {
            background: #f8fafc;
            padding: 20px;
            border-radius: 10px;
            margin-top: 30px;
            border-left: 4px solid #6366f1;
        }
        
        .speaker-notes h4 {
            color: #6366f1;
            margin-bottom: 10px;
        }
        
        .slide-number {
            position: absolute;
            bottom: 20px;
            right: 30px;
            color: #64748b;
            font-size: 1rem;
        }
        
        .navigation {
            position: fixed;
            bottom: 30px;
            left: 50%;
            transform: translateX(-50%);
            display: flex;
            gap: 10px;
            z-index: 100;
        }
        
        .nav-btn {
            background: rgba(255,255,255,0.9);
            border: none;
            padding: 12px 20px;
            border-radius: 25px;
            cursor: pointer;
            font-weight: 600;
            color: #1e293b;
            transition: all 0.3s ease;
        }
        
        .nav-btn:hover {
            background: white;
            transform: translateY(-2px);
            box-shadow: 0 10px 25px rgba(0,0,0,0.15);
        }
        
        .nav-btn:disabled {
            opacity: 0.5;
            cursor: not-allowed;
        }
        
        ${animationCSS}
    </style>
</head>
<body>
    <div class="presentation-container">
        ${slideElements}
    </div>
    
    <div class="navigation">
        <button class="nav-btn" id="prevBtn" onclick="previousSlide()">← Previous</button>
        <button class="nav-btn" id="nextBtn" onclick="nextSlide()">Next →</button>
    </div>

    <script>
        let currentSlide = 0;
        const slides = document.querySelectorAll('.slide');
        const totalSlides = slides.length;
        
        function showSlide(n) {
            slides.forEach(slide => slide.classList.remove('active'));
            if (slides[n]) {
                slides[n].classList.add('active');
            }
            
            document.getElementById('prevBtn').disabled = n === 0;
            document.getElementById('nextBtn').disabled = n === totalSlides - 1;
        }
        
        function nextSlide() {
            if (currentSlide < totalSlides - 1) {
                currentSlide++;
                showSlide(currentSlide);
            }
        }
        
        function previousSlide() {
            if (currentSlide > 0) {
                currentSlide--;
                showSlide(currentSlide);
            }
        }
        
        // Keyboard navigation
        document.addEventListener('keydown', function(e) {
            if (e.key === 'ArrowRight' || e.key === ' ') {
                nextSlide();
            } else if (e.key === 'ArrowLeft') {
                previousSlide();
            }
        });
        
        // Initialize
        showSlide(0);
    </script>
</body>
</html>
  `;

  return htmlTemplate;
}

export async function generatePDFPresentation(
  slides: Slide[], 
  title: string, 
  options: ExportOptions
): Promise<Buffer> {
  
  const htmlContent = await generateHTMLPresentation(slides, title, options);
  
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  try {
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    
    const pdfBuffer = await page.pdf({
      format: 'A4',
      landscape: true,
      printBackground: true,
      margin: {
        top: '20px',
        bottom: '20px',
        left: '20px',
        right: '20px'
      }
    });
    
    return Buffer.from(pdfBuffer);
    
  } finally {
    await browser.close();
  }
}
