import fs from 'fs';
import path from 'path';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import { Resume } from '../../../shared/types/resumeSchema';

export interface ParsedResumeData {
  text: string;
  metadata: {
    filename: string;
    fileType: string;
    fileSize: number;
    pageCount?: number;
  };
  extractedData: Partial<Resume>;
}

export class ResumeParser {
  /**
   * Parse a resume file and extract structured data
   */
  static async parseFile(filePath: string, originalName: string): Promise<ParsedResumeData> {
    const fileExtension = path.extname(originalName).toLowerCase();
    const fileStats = fs.statSync(filePath);
    
    let text: string;
    let pageCount: number | undefined;

    try {
      switch (fileExtension) {
        case '.pdf':
          const pdfResult = await this.parsePDF(filePath);
          text = pdfResult.text;
          pageCount = pdfResult.pageCount;
          break;
        
        case '.docx':
          text = await this.parseDOCX(filePath);
          break;
        
        case '.doc':
          // For .doc files, we'll try to use mammoth as well
          // In production, you might want to use a different library
          text = await this.parseDOCX(filePath);
          break;
        
        default:
          throw new Error(`Unsupported file type: ${fileExtension}`);
      }

      // Extract structured data from text
      const extractedData = await this.extractStructuredData(text);

      return {
        text,
        metadata: {
          filename: originalName,
          fileType: fileExtension,
          fileSize: fileStats.size,
          pageCount,
        },
        extractedData,
      };
    } catch (error) {
      console.error('Error parsing resume file:', error);
      throw new Error(`Failed to parse resume file: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Parse PDF file
   */
  private static async parsePDF(filePath: string): Promise<{ text: string; pageCount: number }> {
    const dataBuffer = fs.readFileSync(filePath);
    const pdfData = await pdfParse(dataBuffer);
    
    return {
      text: pdfData.text,
      pageCount: pdfData.numpages,
    };
  }

  /**
   * Parse DOCX file
   */
  private static async parseDOCX(filePath: string): Promise<string> {
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value;
  }

  /**
   * Extract structured data from raw text
   */
  private static async extractStructuredData(text: string): Promise<Partial<Resume>> {
    const extractedData: Partial<Resume> = {};

    try {
      // Extract name (usually the first line or prominent text)
      const nameMatch = this.extractName(text);
      if (nameMatch) {
        extractedData.name = nameMatch;
      }

      // Extract contact information
      const contact = this.extractContactInfo(text);
      if (Object.keys(contact).length > 0) {
        extractedData.contact = contact;
      }

      // Extract skills
      const skills = this.extractSkills(text);
      if (skills.length > 0) {
        extractedData.skills = skills;
      }

      // Extract experience
      const experience = this.extractExperience(text);
      if (experience.length > 0) {
        extractedData.experience = experience;
      }

      // Extract education
      const education = this.extractEducation(text);
      if (education.length > 0) {
        extractedData.education = education;
      }

      // Extract summary/objective
      const summary = this.extractSummary(text);
      if (summary) {
        extractedData.summary = summary;
      }

    } catch (error) {
      console.error('Error extracting structured data:', error);
      // Return partial data even if some extraction fails
    }

    return extractedData;
  }

  /**
   * Extract name from text
   */
  private static extractName(text: string): string | null {
    const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    
    // Try to find name in first few lines
    for (let i = 0; i < Math.min(5, lines.length); i++) {
      const line = lines[i];
      
      // Skip common headers
      if (line.toLowerCase().includes('resume') || 
          line.toLowerCase().includes('curriculum vitae') ||
          line.toLowerCase().includes('cv')) {
        continue;
      }
      
      // Look for name pattern (2-4 words, proper case)
      const namePattern = /^[A-Z][a-z]+ [A-Z][a-z]+( [A-Z][a-z]+)?( [A-Z][a-z]+)?$/;
      if (namePattern.test(line) && line.length < 50) {
        return line;
      }
    }
    
    return null;
  }

  /**
   * Extract contact information
   */
  private static extractContactInfo(text: string): Partial<Resume['contact']> {
    const contact: Partial<Resume['contact']> = {};

    // Email pattern
    const emailPattern = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
    const emailMatch = text.match(emailPattern);
    if (emailMatch && emailMatch[0]) {
      contact.email = emailMatch[0];
    }

    // Phone pattern
    const phonePattern = /(\+?1?[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/g;
    const phoneMatch = text.match(phonePattern);
    if (phoneMatch && phoneMatch[0]) {
      contact.phone = phoneMatch[0].replace(/\D/g, '');
    }

    // LinkedIn pattern
    const linkedinPattern = /linkedin\.com\/in\/[\w-]+/gi;
    const linkedinMatch = text.match(linkedinPattern);
    if (linkedinMatch && linkedinMatch[0]) {
      contact.linkedin = `https://${linkedinMatch[0]}`;
    }

    // GitHub pattern
    const githubPattern = /github\.com\/[\w-]+/gi;
    const githubMatch = text.match(githubPattern);
    if (githubMatch && githubMatch[0]) {
      contact.github = `https://${githubMatch[0]}`;
    }

    return contact;
  }

  /**
   * Extract skills from text
   */
  private static extractSkills(text: string): string[] {
    const skills: string[] = [];
    const skillsSection = this.findSection(text, ['skills', 'technical skills', 'technologies']);
    
    if (skillsSection) {
      // Common skill patterns
      const skillPatterns = [
        /\b(JavaScript|TypeScript|Python|Java|C\+\+|C#|PHP|Ruby|Go|Rust|Swift|Kotlin)\b/gi,
        /\b(React|Angular|Vue|Node\.js|Express|Django|Flask|Spring|Laravel)\b/gi,
        /\b(HTML|CSS|SCSS|Sass|Bootstrap|Tailwind)\b/gi,
        /\b(MongoDB|PostgreSQL|MySQL|Redis|Elasticsearch)\b/gi,
        /\b(AWS|Azure|GCP|Docker|Kubernetes|Jenkins)\b/gi,
        /\b(Git|GitHub|GitLab|Jira|Confluence)\b/gi,
      ];

      skillPatterns.forEach(pattern => {
        const matches = skillsSection.match(pattern);
        if (matches) {
          skills.push(...matches);
        }
      });

      // Remove duplicates and clean up
      return [...new Set(skills)].map(skill => skill.trim());
    }

    return skills;
  }

  /**
   * Extract work experience
   */
  private static extractExperience(text: string): Resume['experience'] {
    const experience: Resume['experience'] = [];
    const experienceSection = this.findSection(text, ['experience', 'work experience', 'employment', 'professional experience']);
    
    if (experienceSection) {
      // This is a simplified extraction - in production, you'd want more sophisticated parsing
      const lines = experienceSection.split('\n').filter(line => line.trim().length > 0);
      
      let currentJob: Partial<Resume['experience'][0]> = {};
      
      for (const line of lines) {
        // Look for job titles and companies
        if (line.includes('|') || line.includes('–') || line.includes('-')) {
          if (currentJob.company && currentJob.role) {
            experience.push(currentJob as Resume['experience'][0]);
          }
          
          const parts = line.split(/[|–-]/).map(part => part.trim());
          if (parts.length >= 2) {
            currentJob = {
              role: parts[0],
              company: parts[1],
              startDate: '',
              achievements: [],
            };
          }
        }
      }
      
      if (currentJob.company && currentJob.role) {
        experience.push(currentJob as Resume['experience'][0]);
      }
    }

    return experience;
  }

  /**
   * Extract education
   */
  private static extractEducation(text: string): Resume['education'] {
    const education: Resume['education'] = [];
    const educationSection = this.findSection(text, ['education', 'academic background', 'qualifications']);
    
    if (educationSection) {
      // Look for degree patterns
      const degreePattern = /(Bachelor|Master|PhD|B\.S\.|M\.S\.|B\.A\.|M\.A\.|MBA)/gi;
      const matches = educationSection.match(degreePattern);
      
      if (matches) {
        // This is simplified - you'd want more sophisticated parsing
        education.push({
          degree: matches[0],
          institution: 'Institution Name', // Would need better parsing
          startDate: '',
          endDate: '',
        });
      }
    }

    return education;
  }

  /**
   * Extract summary/objective
   */
  private static extractSummary(text: string): string | null {
    const summarySection = this.findSection(text, ['summary', 'objective', 'profile', 'about']);
    
    if (summarySection) {
      const lines = summarySection.split('\n').filter(line => line.trim().length > 0);
      if (lines.length > 0) {
        return lines.join(' ').trim();
      }
    }

    return null;
  }

  /**
   * Find a section in the text by keywords
   */
  private static findSection(text: string, keywords: string[]): string | null {
    const lines = text.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].toLowerCase().trim();
      
      if (keywords.some(keyword => line.includes(keyword))) {
        // Found section header, extract content until next section
        const sectionLines = [];
        for (let j = i + 1; j < lines.length; j++) {
          const nextLine = lines[j].trim();
          
          // Stop if we hit another section header
          if (this.isSectionHeader(nextLine)) {
            break;
          }
          
          sectionLines.push(nextLine);
        }
        
        return sectionLines.join('\n');
      }
    }
    
    return null;
  }

  /**
   * Check if a line is likely a section header
   */
  private static isSectionHeader(line: string): boolean {
    const sectionKeywords = [
      'experience', 'education', 'skills', 'projects', 'certifications',
      'summary', 'objective', 'profile', 'about', 'contact', 'references'
    ];
    
    const lowerLine = line.toLowerCase();
    return sectionKeywords.some(keyword => lowerLine.includes(keyword)) && line.length < 50;
  }
}
