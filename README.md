# 🚀 AI Resume Builder

> **Build ATS-optimized resumes with AI-powered optimization in minutes**

[![AI Resume Builder](https://img.shields.io/badge/AI-Powered-FF6B6B?style=for-the-badge)](https://github.com/KingPrerak/RESUME-BUILDER)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-3178C6?style=for-the-badge)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-14-000000?style=for-the-badge)](https://nextjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge)](https://nodejs.org/)

![Demo Screenshot](./demo-screenshot.png)

## ✨ Features

### 🤖 AI-Powered Optimization
- **GPT-4 Integration**: Optimizes resumes for specific job descriptions
- **Keyword Analysis**: Ensures ATS compatibility with job-specific keywords
- **Content Enhancement**: AI suggests improvements for better impact

### 📝 Multiple Input Methods
- **Manual Form**: Step-by-step guided form with validation
- **File Upload**: Parse existing PDF/DOCX resumes
- **Portfolio Integration**: Auto-fetch from GitHub & LinkedIn
- **Template Library**: 20+ professional templates

### 🎯 ATS-Friendly Design
- **Keyword Optimization**: Tailored for Applicant Tracking Systems
- **Format Compliance**: Industry-standard formatting
- **Section Structuring**: Optimized resume sections

### 📄 Export Options
- **PDF Export**: High-quality, print-ready PDFs
- **DOCX Export**: Editable Word documents
- **JSON Export**: Structured data for APIs
- **HTML Export**: Web-ready versions

### 🎨 Modern UI/UX
- **Real-time Preview**: Live resume preview as you type
- **Dark/Light Mode**: Comfortable viewing experience
- **Responsive Design**: Works on all devices
- **Drag & Drop**: Intuitive section reordering

## 🛠️ Tech Stack

### Frontend Architecture
```mermaid
graph TD
    A[Next.js 14] --> B[TypeScript]
    A --> C[Tailwind CSS]
    A --> D[Framer Motion]
    B --> E[React Hook Form]
    C --> F[Responsive Design]
    D --> G[Smooth Animations]
```

### Backend Architecture
```mermaid
graph TD
    A[Node.js + Express] --> B[TypeScript]
    A --> C[MongoDB]
    A --> D[OpenAI API]
    C --> E[Mongoose ODM]
    D --> F[GPT-4 Integration]
```

### Core Technologies
| Technology | Purpose |
|------------|---------|
| **Next.js 14** | React framework with App Router |
| **TypeScript** | Type safety across stack |
| **Tailwind CSS** | Utility-first styling |
| **MongoDB** | Document database |
| **OpenAI GPT-4** | AI resume optimization |
| **Puppeteer** | PDF generation |
| **Zustand** | State management |
| **React Query** | Server state |

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ ([Download](https://nodejs.org/))
- MongoDB ([Local](https://www.mongodb.com/try/download/community) or [Atlas](https://www.mongodb.com/atlas))
- OpenAI API key ([Get here](https://platform.openai.com/api-keys))

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/KingPrerak/RESUME-BUILDER.git
   cd RESUME-BUILDER
   ```

2. **Install dependencies**
   ```bash
   npm run install:all
   ```

3. **Environment setup**
   ```bash
   # Backend
   cp backend/.env.example backend/.env
   
   # Frontend
   cp frontend/.env.example frontend/.env.local
   ```

4. **Configure environment variables**

   **Backend (.env)**
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/resume-builder
   OPENAI_API_KEY=your_openai_api_key_here
   JWT_SECRET=your_jwt_secret_here
   CORS_ORIGIN=http://localhost:3000
   ```

   **Frontend (.env.local)**
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

5. **Start development servers**
   ```bash
   npm run dev
   ```

   **Access the application:**
   - Frontend: http://localhost:3000
   - Backend: http://localhost:5000
   - API Docs: http://localhost:5000/api-docs

## 📁 Project Structure

```
RESUME-BUILDER/
├── frontend/                 # Next.js React application
│   ├── pages/               # Next.js pages
│   ├── components/          # React components
│   │   ├── ManualForm/     # Manual resume builder
│   │   ├── ResumePreview/  # Resume preview components
│   │   └── UploadForm/     # File upload components
│   ├── store/              # Zustand stores
│   ├── utils/              # Frontend utilities
│   └── styles/             # Global styles
├── backend/                 # Express.js API
│   ├── src/
│   │   ├── routes/         # API endpoints
│   │   ├── models/         # MongoDB models
│   │   ├── middleware/     # Express middleware
│   │   └── utils/          # Backend utilities
│   └── data/               # Sample data
├── shared/                  # Shared TypeScript types
└── docs/                    # Documentation
```

## 🎯 Usage Guide

### Creating Your First Resume

1. **Choose Input Method**
   - **Manual**: Fill step-by-step form
   - **Upload**: Parse existing resume
   - **Portfolio**: Import from GitHub/LinkedIn

2. **AI Optimization**
   - Enter job description
   - Get AI-powered suggestions
   - Apply recommended improvements

3. **Customize Design**
   - Select from 20+ templates
   - Adjust colors and fonts
   - Preview in real-time

4. **Export Options**
   - Download as PDF
   - Export as DOCX
   - Share via link

### API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/resume/generate` | POST | Generate AI-optimized resume |
| `/api/upload/parse` | POST | Parse uploaded resume file |
| `/api/portfolio/github` | POST | Fetch GitHub portfolio |
| `/api/portfolio/linkedin` | POST | Fetch LinkedIn data |
| `/api/export/pdf` | POST | Export resume as PDF |
| `/api/export/docx` | POST | Export resume as DOCX |
| `/api/templates` | GET | Get available templates |

## 🧪 Testing

### Running Tests
```bash
# Run all tests
npm test

# Run frontend tests
npm run test:frontend

# Run backend tests
npm run test:backend

# Run with coverage
npm run test:coverage
```

### Test Coverage
- **Unit Tests**: 85% coverage
- **Integration Tests**: API endpoints
- **E2E Tests**: Critical user flows

## 🚀 Deployment

### Vercel (Frontend)
```bash
npm run deploy:vercel
```

### Railway (Backend)
```bash
npm run deploy:railway
```

### Docker
```bash
# Build and run with Docker
docker-compose up --build
```

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md).

### Quick Contribution Steps
1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📊 Performance

- **Lighthouse Score**: 95+ across all metrics
- **Bundle Size**: < 200KB (gzipped)
- **API Response**: < 500ms average
- **PDF Generation**: < 2 seconds

## 🐛 Troubleshooting

### Common Issues

**MongoDB Connection Failed**
```bash
# Check MongoDB service
sudo systemctl status mongod

# Start MongoDB
sudo systemctl start mongod
```

**OpenAI API Key Error**
- Verify API key in `.env`
- Check OpenAI account credits
- Ensure API key has GPT-4 access

**Port Already in Use**
```bash
# Kill process on port 3000
npx kill-port 3000

# Kill process on port 5000
npx kill-port 5000
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [OpenAI](https://openai.com/) for GPT-4 API
- [Next.js](https://nextjs.org/) team for the amazing framework
- [Tailwind CSS](https://tailwindcss.com/) for utility-first CSS
- All our contributors and users

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/KingPrerak/RESUME-BUILDER/issues)
- **Discussions**: [GitHub Discussions](https://github.com/KingPrerak/RESUME-BUILDER/discussions)
- **Email**: support@resume-builder.dev

---

<div align="center">
  <p>⭐ Star this repo if you find it helpful!</p>
  <p>Made with ❤️ by the Resume Builder Team</p>
</div>
