import fs from 'fs/promises';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const RESUMES_FILE = path.join(DATA_DIR, 'resumes.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// Ensure data directory exists
export const initializeStorage = async (): Promise<void> => {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    
    // Initialize files if they don't exist
    try {
      await fs.access(RESUMES_FILE);
    } catch {
      await fs.writeFile(RESUMES_FILE, JSON.stringify([], null, 2));
    }
    
    try {
      await fs.access(USERS_FILE);
    } catch {
      await fs.writeFile(USERS_FILE, JSON.stringify([], null, 2));
    }
    
    console.log('File storage initialized successfully');
  } catch (error) {
    console.error('Failed to initialize file storage:', error);
    throw error;
  }
};

// Generic file operations
export const readJsonFile = async (filePath: string): Promise<any[]> => {
  try {
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error reading file ${filePath}:`, error);
    return [];
  }
};

export const writeJsonFile = async (filePath: string, data: any[]): Promise<void> => {
  try {
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error(`Error writing file ${filePath}:`, error);
    throw error;
  }
};

// Resume operations
export const getAllResumes = async (): Promise<any[]> => {
  return await readJsonFile(RESUMES_FILE);
};

export const getResumeById = async (id: string): Promise<any | null> => {
  const resumes = await getAllResumes();
  return resumes.find(resume => resume.id === id) || null;
};

export const saveResume = async (resumeData: any): Promise<any> => {
  const resumes = await getAllResumes();
  const id = resumeData.id || generateId();
  const timestamp = new Date().toISOString();
  
  const resume = {
    ...resumeData,
    id,
    createdAt: resumeData.createdAt || timestamp,
    updatedAt: timestamp,
  };
  
  const existingIndex = resumes.findIndex(r => r.id === id);
  if (existingIndex >= 0) {
    resumes[existingIndex] = resume;
  } else {
    resumes.push(resume);
  }
  
  await writeJsonFile(RESUMES_FILE, resumes);
  return resume;
};

export const deleteResume = async (id: string): Promise<boolean> => {
  const resumes = await getAllResumes();
  const filteredResumes = resumes.filter(resume => resume.id !== id);
  
  if (filteredResumes.length === resumes.length) {
    return false; // Resume not found
  }
  
  await writeJsonFile(RESUMES_FILE, filteredResumes);
  return true;
};

// User operations (for future use)
export const getAllUsers = async (): Promise<any[]> => {
  return await readJsonFile(USERS_FILE);
};

export const getUserById = async (id: string): Promise<any | null> => {
  const users = await getAllUsers();
  return users.find(user => user.id === id) || null;
};

export const saveUser = async (userData: any): Promise<any> => {
  const users = await getAllUsers();
  const id = userData.id || generateId();
  const timestamp = new Date().toISOString();
  
  const user = {
    ...userData,
    id,
    createdAt: userData.createdAt || timestamp,
    updatedAt: timestamp,
  };
  
  const existingIndex = users.findIndex(u => u.id === id);
  if (existingIndex >= 0) {
    users[existingIndex] = user;
  } else {
    users.push(user);
  }
  
  await writeJsonFile(USERS_FILE, users);
  return user;
};

// Utility function to generate IDs
const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Health check
export const checkStorageHealth = async (): Promise<boolean> => {
  try {
    await fs.access(DATA_DIR);
    await fs.access(RESUMES_FILE);
    await fs.access(USERS_FILE);
    return true;
  } catch {
    return false;
  }
};
