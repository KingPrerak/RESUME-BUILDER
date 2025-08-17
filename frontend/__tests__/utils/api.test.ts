import { validateFileType, validateFileSize, formatFileSize, isValidUrl, detectPortfolioType } from '@/utils/api';

describe('API Utilities', () => {
  describe('validateFileType', () => {
    it('should validate PDF files', () => {
      const file = new File([''], 'test.pdf', { type: 'application/pdf' });
      const allowedTypes = ['application/pdf'];
      expect(validateFileType(file, allowedTypes)).toBe(true);
    });

    it('should reject invalid file types', () => {
      const file = new File([''], 'test.txt', { type: 'text/plain' });
      const allowedTypes = ['application/pdf'];
      expect(validateFileType(file, allowedTypes)).toBe(false);
    });
  });

  describe('validateFileSize', () => {
    it('should validate file size within limit', () => {
      const file = new File(['a'.repeat(1024)], 'test.txt'); // 1KB file
      expect(validateFileSize(file, 1)).toBe(true); // 1MB limit
    });

    it('should reject files exceeding size limit', () => {
      const file = new File(['a'.repeat(2 * 1024 * 1024)], 'test.txt'); // 2MB file
      expect(validateFileSize(file, 1)).toBe(false); // 1MB limit
    });
  });

  describe('formatFileSize', () => {
    it('should format bytes correctly', () => {
      expect(formatFileSize(0)).toBe('0 Bytes');
      expect(formatFileSize(1024)).toBe('1 KB');
      expect(formatFileSize(1024 * 1024)).toBe('1 MB');
      expect(formatFileSize(1024 * 1024 * 1024)).toBe('1 GB');
    });
  });

  describe('isValidUrl', () => {
    it('should validate correct URLs', () => {
      expect(isValidUrl('https://example.com')).toBe(true);
      expect(isValidUrl('http://example.com')).toBe(true);
      expect(isValidUrl('https://github.com/user')).toBe(true);
    });

    it('should reject invalid URLs', () => {
      expect(isValidUrl('not-a-url')).toBe(false);
      expect(isValidUrl('ftp://example.com')).toBe(false);
      expect(isValidUrl('')).toBe(false);
    });
  });

  describe('detectPortfolioType', () => {
    it('should detect GitHub URLs', () => {
      expect(detectPortfolioType('https://github.com/user')).toBe('github');
      expect(detectPortfolioType('http://github.com/user/repo')).toBe('github');
    });

    it('should detect LinkedIn URLs', () => {
      expect(detectPortfolioType('https://linkedin.com/in/user')).toBe('linkedin');
      expect(detectPortfolioType('http://www.linkedin.com/in/user')).toBe('linkedin');
    });

    it('should default to website for other URLs', () => {
      expect(detectPortfolioType('https://example.com')).toBe('website');
      expect(detectPortfolioType('https://user.dev')).toBe('website');
    });
  });
});
