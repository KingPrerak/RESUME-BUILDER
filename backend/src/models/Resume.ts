import mongoose, { Schema, Document } from 'mongoose';
import { Resume as ResumeType } from '../../../shared/types/resumeSchema';

// Extend the Resume type to include MongoDB document properties
export interface ResumeDocument extends ResumeType, Document {
  userId?: string;
  createdAt: Date;
  updatedAt: Date;
  isPublic: boolean;
  version: number;
  metadata: {
    generatedFrom?: 'manual' | 'upload' | 'portfolio';
    originalFilename?: string;
    jobDescription?: string;
    aiOptimized: boolean;
    lastExported?: Date;
    exportCount: number;
  };
}

// Contact schema
const ContactSchema = new Schema({
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
  },
  phone: {
    type: String,
    required: true,
    trim: true,
  },
  location: {
    type: String,
    trim: true,
  },
  linkedin: {
    type: String,
    trim: true,
  },
  github: {
    type: String,
    trim: true,
  },
  portfolio: {
    type: String,
    trim: true,
  },
}, { _id: false });

// Experience schema
const ExperienceSchema = new Schema({
  company: {
    type: String,
    required: true,
    trim: true,
  },
  role: {
    type: String,
    required: true,
    trim: true,
  },
  startDate: {
    type: String,
    required: true,
  },
  endDate: {
    type: String,
  },
  achievements: [{
    type: String,
    trim: true,
  }],
  location: {
    type: String,
    trim: true,
  },
  isCurrentRole: {
    type: Boolean,
    default: false,
  },
}, { _id: false });

// Education schema
const EducationSchema = new Schema({
  institution: {
    type: String,
    required: true,
    trim: true,
  },
  degree: {
    type: String,
    required: true,
    trim: true,
  },
  startDate: {
    type: String,
    required: true,
  },
  endDate: {
    type: String,
    required: true,
  },
  gpa: {
    type: String,
    trim: true,
  },
  location: {
    type: String,
    trim: true,
  },
  honors: [{
    type: String,
    trim: true,
  }],
}, { _id: false });

// Project schema
const ProjectSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  link: {
    type: String,
    trim: true,
  },
  techStack: [{
    type: String,
    trim: true,
  }],
  startDate: {
    type: String,
  },
  endDate: {
    type: String,
  },
  achievements: [{
    type: String,
    trim: true,
  }],
}, { _id: false });

// Certification schema
const CertificationSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  issuer: {
    type: String,
    required: true,
    trim: true,
  },
  issueDate: {
    type: String,
    required: true,
  },
  expiryDate: {
    type: String,
  },
  credentialId: {
    type: String,
    trim: true,
  },
  credentialUrl: {
    type: String,
    trim: true,
  },
}, { _id: false });

// Main Resume schema
const ResumeSchema = new Schema<ResumeDocument>({
  name: {
    type: String,
    required: true,
    trim: true,
    index: true,
  },
  contact: {
    type: ContactSchema,
    required: true,
  },
  summary: {
    type: String,
    required: true,
    trim: true,
  },
  skills: [{
    type: String,
    trim: true,
  }],
  experience: [ExperienceSchema],
  education: [EducationSchema],
  projects: [ProjectSchema],
  certifications: [CertificationSchema],
  languages: [{
    type: String,
    trim: true,
  }],
  interests: [{
    type: String,
    trim: true,
  }],
  
  // Additional fields for database management
  userId: {
    type: String,
    index: true,
  },
  isPublic: {
    type: Boolean,
    default: false,
  },
  version: {
    type: Number,
    default: 1,
  },
  metadata: {
    generatedFrom: {
      type: String,
      enum: ['manual', 'upload', 'portfolio'],
      default: 'manual',
    },
    originalFilename: {
      type: String,
    },
    jobDescription: {
      type: String,
    },
    aiOptimized: {
      type: Boolean,
      default: false,
    },
    lastExported: {
      type: Date,
    },
    exportCount: {
      type: Number,
      default: 0,
    },
  },
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
});

// Indexes for better query performance
ResumeSchema.index({ userId: 1, createdAt: -1 });
ResumeSchema.index({ 'contact.email': 1 });
ResumeSchema.index({ 'metadata.aiOptimized': 1 });
ResumeSchema.index({ isPublic: 1 });

// Virtual for full name search
ResumeSchema.virtual('searchText').get(function() {
  return `${this.name} ${this.contact.email} ${this.summary}`;
});

// Pre-save middleware
ResumeSchema.pre('save', function(next) {
  if (this.isModified() && !this.isNew) {
    this.version += 1;
  }
  next();
});

// Static methods
ResumeSchema.statics.findByUserId = function(userId: string) {
  return this.find({ userId }).sort({ createdAt: -1 });
};

ResumeSchema.statics.findPublic = function() {
  return this.find({ isPublic: true }).sort({ createdAt: -1 });
};

// Instance methods
ResumeSchema.methods.incrementExportCount = function() {
  this.metadata.exportCount += 1;
  this.metadata.lastExported = new Date();
  return this.save();
};

ResumeSchema.methods.toResumeType = function(): ResumeType {
  return {
    name: this.name,
    contact: this.contact,
    summary: this.summary,
    skills: this.skills,
    experience: this.experience,
    education: this.education,
    projects: this.projects,
    certifications: this.certifications,
    languages: this.languages,
    interests: this.interests,
  };
};

export const Resume = mongoose.model<ResumeDocument>('Resume', ResumeSchema);
export default Resume;
