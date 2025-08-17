import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { Resume } from '../../../shared/types/resumeSchema';

export interface ExportOptions {
  template?: string;
  includeMetadata?: boolean;
  watermark?: boolean;
  quality?: 'low' | 'medium' | 'high';
}

export class ResumeExporter {
  private static browser: puppeteer.Browser | null = null;

  /**
   * Initialize browser for PDF generation
   */
  private static async initBrowser(): Promise<puppeteer.Browser> {
    if (!this.browser) {
      this.browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
      });
    }
    return this.browser;
  }

  /**
   * Close browser
   */
  static async closeBrowser(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }

  /**
   * Generate HTML content for resume
   */
  static generateHTML(resumeData: Resume, template: string = 'modern'): string {
    const modernTemplate = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${resumeData.name} - Resume</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        @media print {
            body { -webkit-print-color-adjust: exact; }
            .no-print { display: none !important; }
            .print-break-before { page-break-before: always; }
            .print-break-after { page-break-after: always; }
            .print-break-inside-avoid { page-break-inside: avoid; }
        }
        .gradient-bg {
            background: linear-gradient(135deg, #3B82F6 0%, #1E40AF 100%);
        }
    </style>
</head>
<body class="bg-white text-gray-900">
    <div class="max-w-4xl mx-auto bg-white shadow-lg">
        <!-- Header -->
        <div class="gradient-bg text-white p-8">
            <div class="text-center">
                <h1 class="text-4xl font-bold mb-3">${resumeData.name}</h1>
                <div class="flex flex-wrap justify-center gap-4 text-sm opacity-90">
                    ${resumeData.contact.email ? `<span>${resumeData.contact.email}</span>` : ''}
                    ${resumeData.contact.phone ? `<span>${resumeData.contact.phone}</span>` : ''}
                    ${resumeData.contact.location ? `<span>${resumeData.contact.location}</span>` : ''}
                </div>
                ${(resumeData.contact.linkedin || resumeData.contact.github || resumeData.contact.portfolio) ? `
                <div class="flex flex-wrap justify-center gap-4 mt-2 text-sm">
                    ${resumeData.contact.linkedin ? `<a href="${resumeData.contact.linkedin}" class="hover:underline">LinkedIn</a>` : ''}
                    ${resumeData.contact.github ? `<a href="${resumeData.contact.github}" class="hover:underline">GitHub</a>` : ''}
                    ${resumeData.contact.portfolio ? `<a href="${resumeData.contact.portfolio}" class="hover:underline">Portfolio</a>` : ''}
                </div>
                ` : ''}
            </div>
        </div>

        <div class="p-8 space-y-8">
            ${resumeData.summary ? `
            <!-- Summary -->
            <section class="print-break-inside-avoid">
                <h2 class="text-xl font-bold text-gray-900 mb-3 pb-1 border-b-2 border-blue-600">Professional Summary</h2>
                <p class="text-gray-700 leading-relaxed">${resumeData.summary}</p>
            </section>
            ` : ''}

            ${resumeData.skills && resumeData.skills.length > 0 ? `
            <!-- Skills -->
            <section class="print-break-inside-avoid">
                <h2 class="text-xl font-bold text-gray-900 mb-3 pb-1 border-b-2 border-blue-600">Technical Skills</h2>
                <div class="flex flex-wrap gap-2">
                    ${resumeData.skills.map(skill => `
                        <span class="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">${skill}</span>
                    `).join('')}
                </div>
            </section>
            ` : ''}

            ${resumeData.experience && resumeData.experience.length > 0 ? `
            <!-- Experience -->
            <section>
                <h2 class="text-xl font-bold text-gray-900 mb-4 pb-1 border-b-2 border-blue-600">Professional Experience</h2>
                <div class="space-y-6">
                    ${resumeData.experience.map(exp => `
                    <div class="print-break-inside-avoid relative pl-6 border-l-2 border-gray-200">
                        <div class="absolute w-3 h-3 bg-blue-600 rounded-full -left-2 top-1"></div>
                        <div class="flex flex-col lg:flex-row lg:justify-between lg:items-start mb-2">
                            <div>
                                <h3 class="text-lg font-semibold text-gray-900">${exp.role}</h3>
                                <p class="text-blue-600 font-medium">${exp.company}</p>
                                ${exp.location ? `<p class="text-sm text-gray-600">${exp.location}</p>` : ''}
                            </div>
                            <span class="text-sm text-gray-600 lg:text-right">${exp.startDate} - ${exp.endDate || 'Present'}</span>
                        </div>
                        <ul class="list-disc list-inside space-y-1 text-gray-700 ml-4">
                            ${exp.achievements.map(achievement => `<li class="leading-relaxed">${achievement}</li>`).join('')}
                        </ul>
                    </div>
                    `).join('')}
                </div>
            </section>
            ` : ''}

            ${resumeData.education && resumeData.education.length > 0 ? `
            <!-- Education -->
            <section class="print-break-inside-avoid">
                <h2 class="text-xl font-bold text-gray-900 mb-4 pb-1 border-b-2 border-blue-600">Education</h2>
                <div class="space-y-4">
                    ${resumeData.education.map(edu => `
                    <div class="flex flex-col lg:flex-row lg:justify-between">
                        <div>
                            <h3 class="text-lg font-semibold text-gray-900">${edu.degree}</h3>
                            <p class="text-blue-600 font-medium">${edu.institution}</p>
                            ${edu.location ? `<p class="text-sm text-gray-600">${edu.location}</p>` : ''}
                            ${edu.gpa ? `<p class="text-sm text-gray-600">GPA: ${edu.gpa}</p>` : ''}
                        </div>
                        <span class="text-sm text-gray-600 lg:text-right">${edu.startDate} - ${edu.endDate}</span>
                    </div>
                    `).join('')}
                </div>
            </section>
            ` : ''}

            ${resumeData.projects && resumeData.projects.length > 0 ? `
            <!-- Projects -->
            <section>
                <h2 class="text-xl font-bold text-gray-900 mb-4 pb-1 border-b-2 border-blue-600">Notable Projects</h2>
                <div class="space-y-4">
                    ${resumeData.projects.map(project => `
                    <div class="print-break-inside-avoid">
                        <div class="flex items-start justify-between mb-2">
                            <h3 class="text-lg font-semibold text-gray-900">${project.name}</h3>
                            ${project.link ? `<a href="${project.link}" class="text-blue-600 hover:underline text-sm">View Project</a>` : ''}
                        </div>
                        <p class="text-gray-700 mb-2 leading-relaxed">${project.description}</p>
                        ${project.techStack && project.techStack.length > 0 ? `
                        <div class="flex flex-wrap gap-2">
                            ${project.techStack.map(tech => `
                                <span class="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">${tech}</span>
                            `).join('')}
                        </div>
                        ` : ''}
                    </div>
                    `).join('')}
                </div>
            </section>
            ` : ''}

            ${resumeData.certifications && resumeData.certifications.length > 0 ? `
            <!-- Certifications -->
            <section class="print-break-inside-avoid">
                <h2 class="text-xl font-bold text-gray-900 mb-4 pb-1 border-b-2 border-blue-600">Certifications</h2>
                <div class="space-y-3">
                    ${resumeData.certifications.map(cert => `
                    <div class="flex flex-col lg:flex-row lg:justify-between">
                        <div>
                            <h3 class="font-semibold text-gray-900">${cert.name}</h3>
                            <p class="text-blue-600">${cert.issuer}</p>
                            ${cert.credentialId ? `<p class="text-sm text-gray-600">ID: ${cert.credentialId}</p>` : ''}
                        </div>
                        <div class="text-sm text-gray-600 lg:text-right">
                            <p>${cert.issueDate}</p>
                            ${cert.expiryDate ? `<p>Expires: ${cert.expiryDate}</p>` : ''}
                        </div>
                    </div>
                    `).join('')}
                </div>
            </section>
            ` : ''}
        </div>
    </div>
</body>
</html>`;

    return modernTemplate;
  }

  /**
   * Export resume as PDF
   */
  static async exportToPDF(
    resumeData: Resume, 
    options: ExportOptions = {}
  ): Promise<{ filename: string; buffer: Buffer }> {
    const browser = await this.initBrowser();
    const page = await browser.newPage();

    try {
      const html = this.generateHTML(resumeData, options.template);
      await page.setContent(html, { waitUntil: 'networkidle0' });

      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '0.5in',
          right: '0.5in',
          bottom: '0.5in',
          left: '0.5in',
        },
      });

      const filename = `${resumeData.name.replace(/\s+/g, '_')}_Resume.pdf`;
      
      return {
        filename,
        buffer: pdfBuffer,
      };
    } finally {
      await page.close();
    }
  }

  /**
   * Export resume as HTML
   */
  static exportToHTML(
    resumeData: Resume, 
    options: ExportOptions = {}
  ): { filename: string; content: string } {
    const html = this.generateHTML(resumeData, options.template);
    const filename = `${resumeData.name.replace(/\s+/g, '_')}_Resume.html`;
    
    return {
      filename,
      content: html,
    };
  }

  /**
   * Export resume as JSON
   */
  static exportToJSON(resumeData: Resume): { filename: string; content: string } {
    const filename = `${resumeData.name.replace(/\s+/g, '_')}_Resume.json`;
    const content = JSON.stringify(resumeData, null, 2);
    
    return {
      filename,
      content,
    };
  }

  /**
   * Save file to exports directory
   */
  static async saveFile(filename: string, content: Buffer | string): Promise<string> {
    const exportsDir = path.join(__dirname, '../../exports');
    
    // Ensure exports directory exists
    if (!fs.existsSync(exportsDir)) {
      fs.mkdirSync(exportsDir, { recursive: true });
    }

    const filePath = path.join(exportsDir, filename);
    
    if (Buffer.isBuffer(content)) {
      fs.writeFileSync(filePath, content);
    } else {
      fs.writeFileSync(filePath, content, 'utf8');
    }

    return `/api/export/download/${filename}`;
  }
}
