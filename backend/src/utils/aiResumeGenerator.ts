import OpenAI from 'openai';
import { Resume } from '../../../shared/types/resumeSchema';

export interface AIResumeRequest {
  userData: Resume;
  jobDescription: string;
  preferences?: {
    template?: string;
    colorScheme?: string;
    includePhoto?: boolean;
  };
}

export interface AIResumeResponse {
  resumeJSON: Resume;
  resumeHTML: string;
  optimizationNotes: string[];
}

export class AIResumeGenerator {
  private static openai: OpenAI | null = null;

  /**
   * Initialize OpenAI client
   */
  private static getOpenAIClient(): OpenAI {
    if (!this.openai) {
      const apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey) {
        throw new Error('OpenAI API key not configured');
      }
      
      this.openai = new OpenAI({
        apiKey,
      });
    }
    
    return this.openai;
  }

  /**
   * Generate optimized resume using AI
   */
  static async generateResume(request: AIResumeRequest): Promise<AIResumeResponse> {
    try {
      const openai = this.getOpenAIClient();
      
      const prompt = this.buildPrompt(request);
      
      const completion = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: this.getSystemPrompt(),
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 4000,
        response_format: { type: 'json_object' },
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error('No response from OpenAI');
      }

      const parsedResponse = JSON.parse(response);
      
      // Validate the response structure
      if (!parsedResponse.resumeJSON || !parsedResponse.resumeHTML) {
        throw new Error('Invalid response format from AI');
      }

      return {
        resumeJSON: parsedResponse.resumeJSON,
        resumeHTML: parsedResponse.resumeHTML,
        optimizationNotes: parsedResponse.optimizationNotes || [],
      };
    } catch (error) {
      console.error('Error generating AI resume:', error);
      throw new Error(`Failed to generate AI resume: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get system prompt for AI
   */
  private static getSystemPrompt(): string {
    return `You are an expert ATS-friendly resume writer and front-end designer with deep knowledge of:
- Applicant Tracking Systems (ATS) optimization
- Modern resume design principles
- TailwindCSS for styling
- Professional resume writing best practices
- Industry-specific keywords and terminology

Your task is to create tailored, ATS-optimized resumes that:
1. Pass through ATS filters effectively
2. Highlight relevant skills and experience for the specific job
3. Use strong action verbs and quantifiable achievements
4. Follow modern, clean design principles
5. Are formatted for both digital and print use

Always respond with valid JSON containing exactly these fields:
- resumeJSON: Complete resume data in the specified TypeScript format
- resumeHTML: Complete HTML document with TailwindCSS styling
- optimizationNotes: Array of strings explaining the optimizations made`;
  }

  /**
   * Build the user prompt
   */
  private static buildPrompt(request: AIResumeRequest): string {
    const { userData, jobDescription, preferences } = request;
    
    return `Please create a tailored, ATS-optimized resume based on the following:

**USER'S CURRENT RESUME DATA:**
${JSON.stringify(userData, null, 2)}

**TARGET JOB DESCRIPTION:**
${jobDescription}

**PREFERENCES:**
${preferences ? JSON.stringify(preferences, null, 2) : 'No specific preferences'}

**REQUIREMENTS:**

1. **Resume JSON Format:**
   - Follow the exact TypeScript interface structure
   - Optimize content for the target job
   - Enhance achievements with quantifiable metrics where possible
   - Reorder and prioritize experience/skills based on job relevance
   - Improve summary to align with job requirements

2. **Resume HTML Format:**
   - Create a complete HTML document with TailwindCSS
   - Use semantic HTML structure
   - Ensure print-friendly design (works well in PDF export)
   - Include responsive design for mobile/desktop
   - Use professional color scheme (blues, grays, whites)
   - Skills should be displayed as badges/capsules
   - Experience and education in clean timeline format
   - Contact information prominently displayed
   - Proper typography hierarchy

3. **ATS Optimization:**
   - Use keywords from the job description naturally
   - Avoid graphics, tables, or complex layouts that ATS can't read
   - Use standard section headers (Experience, Education, Skills, etc.)
   - Include relevant industry buzzwords
   - Optimize for keyword density without stuffing

4. **Content Enhancement:**
   - Strengthen action verbs (achieved, implemented, optimized, etc.)
   - Add quantifiable metrics where logical
   - Tailor experience descriptions to match job requirements
   - Highlight transferable skills
   - Ensure consistency in formatting and tense

5. **HTML Styling Guidelines:**
   - Use TailwindCSS classes exclusively
   - Ensure dark mode compatibility
   - Make it print-friendly with proper page breaks
   - Use consistent spacing and typography
   - Include proper meta tags and title

Respond with valid JSON containing resumeJSON, resumeHTML, and optimizationNotes fields.`;
  }

  /**
   * Generate resume suggestions based on job description
   */
  static async generateSuggestions(userData: Partial<Resume>, jobDescription: string): Promise<string[]> {
    try {
      const openai = this.getOpenAIClient();
      
      const prompt = `Based on this job description and user's current resume data, provide 5-7 specific suggestions for improvement:

**Job Description:**
${jobDescription}

**Current Resume Data:**
${JSON.stringify(userData, null, 2)}

Provide actionable suggestions for:
- Skills to highlight or add
- Experience descriptions to improve
- Keywords to include
- Sections to strengthen
- ATS optimization tips

Respond with a JSON array of suggestion strings.`;

      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are a professional resume consultant. Provide specific, actionable suggestions for resume improvement.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.5,
        max_tokens: 1000,
        response_format: { type: 'json_object' },
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error('No response from OpenAI');
      }

      const parsedResponse = JSON.parse(response);
      return parsedResponse.suggestions || [];
    } catch (error) {
      console.error('Error generating suggestions:', error);
      throw new Error(`Failed to generate suggestions: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Analyze job description and extract key requirements
   */
  static async analyzeJobDescription(jobDescription: string): Promise<{
    requiredSkills: string[];
    preferredSkills: string[];
    keyResponsibilities: string[];
    experienceLevel: string;
    industry: string;
  }> {
    try {
      const openai = this.getOpenAIClient();
      
      const prompt = `Analyze this job description and extract key information:

**Job Description:**
${jobDescription}

Extract and categorize:
1. Required skills (must-have technical and soft skills)
2. Preferred skills (nice-to-have skills)
3. Key responsibilities (main job duties)
4. Experience level (entry, mid, senior, executive)
5. Industry/domain

Respond with JSON containing these fields as arrays/strings.`;

      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are an expert job description analyst. Extract structured information from job postings.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 1000,
        response_format: { type: 'json_object' },
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error('No response from OpenAI');
      }

      const parsedResponse = JSON.parse(response);
      return {
        requiredSkills: parsedResponse.requiredSkills || [],
        preferredSkills: parsedResponse.preferredSkills || [],
        keyResponsibilities: parsedResponse.keyResponsibilities || [],
        experienceLevel: parsedResponse.experienceLevel || 'mid',
        industry: parsedResponse.industry || 'technology',
      };
    } catch (error) {
      console.error('Error analyzing job description:', error);
      throw new Error(`Failed to analyze job description: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Check if OpenAI API is available
   */
  static async checkAPIHealth(): Promise<boolean> {
    try {
      const openai = this.getOpenAIClient();
      
      // Make a simple API call to check connectivity
      await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: 'Hello' }],
        max_tokens: 5,
      });
      
      return true;
    } catch (error) {
      console.error('OpenAI API health check failed:', error);
      return false;
    }
  }
}
