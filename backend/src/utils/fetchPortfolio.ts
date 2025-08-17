import axios from 'axios';
import * as cheerio from 'cheerio';
import { chromium, Browser, Page } from 'playwright';
import { Resume } from '../../../shared/types/resumeSchema';

export interface PortfolioData {
  url: string;
  type: 'github' | 'linkedin' | 'website';
  extractedData: Partial<Resume>;
  metadata: {
    title?: string;
    description?: string;
    lastUpdated?: string;
    profileImage?: string;
    isPublic: boolean;
    scrapedAt: string;
  };
}

export class PortfolioScraper {
  private static browser: Browser | null = null;

  /**
   * Initialize browser for scraping
   */
  private static async initBrowser(): Promise<Browser> {
    if (!this.browser) {
      this.browser = await chromium.launch({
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
   * Fetch portfolio data from URL
   */
  static async fetchPortfolio(url: string, type: 'github' | 'linkedin' | 'website'): Promise<PortfolioData> {
    try {
      switch (type) {
        case 'github':
          return await this.scrapeGitHub(url);
        case 'linkedin':
          return await this.scrapeLinkedIn(url);
        case 'website':
          return await this.scrapeWebsite(url);
        default:
          throw new Error(`Unsupported portfolio type: ${type}`);
      }
    } catch (error) {
      console.error(`Error fetching portfolio from ${url}:`, error);
      throw new Error(`Failed to fetch portfolio: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Scrape GitHub profile
   */
  private static async scrapeGitHub(url: string): Promise<PortfolioData> {
    try {
      // Extract username from URL
      const usernameMatch = url.match(/github\.com\/([^\/]+)/);
      if (!usernameMatch) {
        throw new Error('Invalid GitHub URL format');
      }
      
      const username = usernameMatch[1];
      
      // Use GitHub API for better data
      const apiUrl = `https://api.github.com/users/${username}`;
      const reposUrl = `https://api.github.com/users/${username}/repos?sort=updated&per_page=10`;
      
      const [profileResponse, reposResponse] = await Promise.all([
        axios.get(apiUrl, {
          headers: {
            'User-Agent': 'AI-Resume-Builder',
            ...(process.env.GITHUB_TOKEN && { 'Authorization': `token ${process.env.GITHUB_TOKEN}` }),
          },
        }),
        axios.get(reposUrl, {
          headers: {
            'User-Agent': 'AI-Resume-Builder',
            ...(process.env.GITHUB_TOKEN && { 'Authorization': `token ${process.env.GITHUB_TOKEN}` }),
          },
        }),
      ]);

      const profile = profileResponse.data;
      const repos = reposResponse.data;

      // Extract skills from repositories
      const languages = new Set<string>();
      const projects: Resume['projects'] = [];

      repos.forEach((repo: any) => {
        if (repo.language) {
          languages.add(repo.language);
        }
        
        if (!repo.fork && repo.description) {
          projects.push({
            name: repo.name,
            description: repo.description,
            link: repo.html_url,
            techStack: repo.language ? [repo.language] : [],
          });
        }
      });

      const extractedData: Partial<Resume> = {
        name: profile.name || username,
        contact: {
          email: profile.email || '',
          phone: '',
          github: profile.html_url,
          portfolio: profile.blog || '',
          location: profile.location || '',
        },
        summary: profile.bio || '',
        skills: Array.from(languages),
        projects: projects.slice(0, 5), // Limit to top 5 projects
      };

      return {
        url,
        type: 'github',
        extractedData,
        metadata: {
          title: profile.name || username,
          description: profile.bio,
          profileImage: profile.avatar_url,
          isPublic: !profile.private,
          scrapedAt: new Date().toISOString(),
        },
      };
    } catch (error) {
      console.error('Error scraping GitHub:', error);
      throw new Error(`Failed to scrape GitHub profile: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Scrape LinkedIn profile (limited due to anti-scraping measures)
   */
  private static async scrapeLinkedIn(url: string): Promise<PortfolioData> {
    // Note: LinkedIn has strong anti-scraping measures
    // This is a basic implementation that may not work reliably
    // In production, you'd want to use LinkedIn's official API
    
    try {
      const browser = await this.initBrowser();
      const page = await browser.newPage();
      
      // Set user agent to avoid detection
      await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
      
      await page.goto(url, { waitUntil: 'networkidle' });
      
      // Wait for content to load
      await page.waitForTimeout(2000);
      
      const content = await page.content();
      const $ = cheerio.load(content);
      
      // Extract basic information (this is very limited)
      const name = $('h1').first().text().trim();
      const headline = $('.text-body-medium').first().text().trim();
      
      const extractedData: Partial<Resume> = {
        name: name || '',
        summary: headline || '',
        contact: {
          email: '',
          phone: '',
          linkedin: url,
        },
      };

      return {
        url,
        type: 'linkedin',
        extractedData,
        metadata: {
          title: name,
          description: headline,
          isPublic: true,
          scrapedAt: new Date().toISOString(),
        },
      };
    } catch (error) {
      console.error('Error scraping LinkedIn:', error);
      throw new Error(`Failed to scrape LinkedIn profile: ${error instanceof Error ? error.message : 'LinkedIn scraping is limited'}`);
    }
  }

  /**
   * Scrape personal website
   */
  private static async scrapeWebsite(url: string): Promise<PortfolioData> {
    try {
      const browser = await this.initBrowser();
      const page = await browser.newPage();
      
      await page.goto(url, { waitUntil: 'networkidle' });
      
      const content = await page.content();
      const $ = cheerio.load(content);
      
      // Extract basic information
      const title = $('title').text() || $('h1').first().text();
      const description = $('meta[name="description"]').attr('content') || 
                         $('meta[property="og:description"]').attr('content');
      
      // Try to extract contact information
      const emailMatch = content.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/);
      const phoneMatch = content.match(/(\+?1?[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/);
      
      // Extract skills from common sections
      const skills = this.extractSkillsFromWebsite($);
      
      // Extract projects
      const projects = this.extractProjectsFromWebsite($);
      
      // Try to extract name from common patterns
      const name = this.extractNameFromWebsite($);
      
      const extractedData: Partial<Resume> = {
        name: name || '',
        contact: {
          email: emailMatch ? emailMatch[0] : '',
          phone: phoneMatch ? phoneMatch[0] : '',
          portfolio: url,
        },
        summary: description || '',
        skills,
        projects,
      };

      return {
        url,
        type: 'website',
        extractedData,
        metadata: {
          title,
          description,
          isPublic: true,
          scrapedAt: new Date().toISOString(),
        },
      };
    } catch (error) {
      console.error('Error scraping website:', error);
      throw new Error(`Failed to scrape website: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Extract skills from website content
   */
  private static extractSkillsFromWebsite($: cheerio.CheerioAPI): string[] {
    const skills = new Set<string>();
    
    // Look for skills in common sections
    const skillsSections = $('[class*="skill"], [id*="skill"], [class*="tech"], [id*="tech"]');
    
    skillsSections.each((_, element) => {
      const text = $(element).text();
      const skillMatches = text.match(/\b(JavaScript|TypeScript|Python|Java|React|Node\.js|HTML|CSS|SQL|MongoDB|PostgreSQL|AWS|Docker|Git)\b/gi);
      if (skillMatches) {
        skillMatches.forEach(skill => skills.add(skill));
      }
    });
    
    return Array.from(skills);
  }

  /**
   * Extract projects from website content
   */
  private static extractProjectsFromWebsite($: cheerio.CheerioAPI): Resume['projects'] {
    const projects: Resume['projects'] = [];
    
    // Look for project sections
    const projectSections = $('[class*="project"], [id*="project"], [class*="portfolio"], [id*="portfolio"]');
    
    projectSections.each((_, element) => {
      const $element = $(element);
      const title = $element.find('h1, h2, h3, h4').first().text().trim();
      const description = $element.find('p').first().text().trim();
      const link = $element.find('a').first().attr('href');
      
      if (title && description) {
        projects.push({
          name: title,
          description,
          link: link && link.startsWith('http') ? link : undefined,
        });
      }
    });
    
    return projects.slice(0, 5); // Limit to 5 projects
  }

  /**
   * Extract name from website content
   */
  private static extractNameFromWebsite($: cheerio.CheerioAPI): string {
    // Try different selectors for name
    const nameSelectors = [
      '[class*="name"]',
      '[id*="name"]',
      '[class*="author"]',
      '[id*="author"]',
      'h1',
      '.hero h1',
      '.intro h1',
    ];
    
    for (const selector of nameSelectors) {
      const element = $(selector).first();
      if (element.length) {
        const text = element.text().trim();
        // Check if it looks like a name (2-4 words, proper case)
        if (/^[A-Z][a-z]+ [A-Z][a-z]+( [A-Z][a-z]+)?( [A-Z][a-z]+)?$/.test(text) && text.length < 50) {
          return text;
        }
      }
    }
    
    return '';
  }

  /**
   * Validate URL accessibility
   */
  static async validateUrl(url: string): Promise<{ isValid: boolean; error?: string }> {
    try {
      const response = await axios.head(url, {
        timeout: 10000,
        headers: {
          'User-Agent': 'AI-Resume-Builder',
        },
      });
      
      return {
        isValid: response.status >= 200 && response.status < 400,
      };
    } catch (error) {
      return {
        isValid: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}
