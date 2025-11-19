# YouTube Comment Analyzer

🤖 An intelligent Next.js application that analyzes YouTube video comments using AI to identify user pain points and generate actionable insights.

## ✨ Features

- **🎥 YouTube Integration**: Extract comments from any YouTube video using the YouTube Data API v3
- **🤖 Multi-AI Support**: Analyze comments using OpenAI GPT, Anthropic Claude, or Google Gemini
- **📊 Smart Analysis**: Identifies patterns, pain points, and provides evidence-backed insights
- **📱 Responsive Design**: Modern, mobile-friendly interface built with Tailwind CSS
- **📄 PDF Export**: Generate professional PDF reports from analysis results
- **⚡ Two-Phase Workflow**: Efficient separated workflow for comment fetching and AI analysis
- **🔒 Type Safety**: Full TypeScript implementation with strict mode

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm, yarn, pnpm, or bun
- YouTube Data API v3 key
- At least one AI provider API key (OpenAI, Claude, or Gemini)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/jinhongw840-wq/youtube.git
   cd youtube
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```

   Configure your API keys in `.env.local`:
   ```env
   # Required
   YOUTUBE_API_KEY=your_youtube_api_key

   # At least one AI provider is required
   OPENAI_API_KEY=your_openai_api_key      # Optional
   CLAUDE_API_KEY=your_claude_api_key      # Optional
   GEMINI_API_KEY=your_gemini_api_key      # Optional (default provider)

   # Optional
   DEFAULT_AI_PROVIDER=gemini              # Defaults to 'gemini'
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open [http://localhost:3000](http://localhost:3000)** in your browser

## 📖 Usage

### Basic Workflow

1. **Enter YouTube URL**: Paste any YouTube video URL into the input field
2. **Fetch Comments**: Click "Fetch Comments" to extract comments using YouTube API
3. **Select AI Provider**: Choose your preferred AI provider (OpenAI, Claude, or Gemini)
4. **Analyze**: Click "Analyze Comments" to process comments with AI
5. **View Results**: Review the analysis report with identified pain points and evidence
6. **Export**: Download the analysis as a PDF report for sharing or documentation

### Features Overview

#### Comment Analysis
The application extracts and analyzes:
- **User Pain Points**: Common issues and frustrations expressed by viewers
- **Feature Requests**: Suggestions and improvements requested by users
- **Sentiment Analysis**: Overall emotional tone and patterns
- **Evidence-Backed Insights**: Direct quotes supporting each finding

#### AI Provider Options
- **OpenAI GPT**: Advanced reasoning and analysis capabilities
- **Anthropic Claude**: Nuanced understanding with safety-focused responses
- **Google Gemini**: Fast, cost-effective analysis (default provider)

## 🏗️ Architecture

### Tech Stack

- **Frontend**: Next.js 16.0.3 with App Router
- **Language**: TypeScript 5+ with strict mode
- **Styling**: Tailwind CSS 4 with JIT compilation
- **AI Integration**: Multi-provider adapter pattern
- **PDF Generation**: jsPDF 3.0.3 with UTF-8 support
- **Validation**: Zod 4.1.12 for runtime type checking

### Project Structure

```
├── src/                          # Core application logic
│   ├── adapters/                 # AI provider adapters
│   │   ├── openai.adapter.ts
│   │   ├── claude.adapter.ts
│   │   └── gemini.adapter.ts
│   ├── config/                   # Configuration management
│   ├── prompts/                  # AI prompt builders
│   ├── services/                 # Business logic services
│   ├── types/                    # TypeScript type definitions
│   ├── utils/                    # Utility functions
│   └── validators/               # Zod validation schemas
├── app/
│   ├── api/                      # API routes
│   │   ├── comments/             # YouTube comment fetching
│   │   ├── analyze-ai/           # AI analysis endpoint
│   │   └── export/               # PDF export
│   ├── components/               # React components
│   │   ├── features/            # Feature-specific components
│   │   └── ui/                  # Reusable UI components
│   ├── hooks/                   # Custom React hooks
│   └── services/                # Frontend API service
└── public/                      # Static assets
```

### Two-Phase API Workflow

**Phase 1: Comment Fetching**
```
POST /api/comments
Input: { url: string }
Output: { videoId, title, commentsCount, comments[] }
```

**Phase 2: AI Analysis**
```
POST /api/analyze-ai
Input: { comments[], provider, videoTitle?, maxComments? }
Output: { analysis: { report, evidence[] }, provider, commentsAnalyzed }
```

## 🔧 Configuration

### API Keys Setup

#### YouTube Data API v3
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable YouTube Data API v3
4. Create credentials → API Key
5. Copy key to `YOUTUBE_API_KEY` environment variable

#### AI Providers

**OpenAI**
- Get API key from [OpenAI Platform](https://platform.openai.com/api-keys)
- Set `OPENAI_API_KEY` environment variable

**Anthropic Claude**
- Get API key from [Anthropic Console](https://console.anthropic.com/)
- Set `CLAUDE_API_KEY` environment variable

**Google Gemini**
- Get API key from [Google AI Studio](https://aistudio.google.com/app/apikey)
- Set `GEMINI_API_KEY` environment variable

## 🎯 Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

### Adding New AI Providers

1. Create adapter in `src/adapters/new-provider.adapter.ts`
2. Implement `AIAdapter` interface
3. Add type to `AIProviderType` union
4. Update `AdapterFactory`
5. Add environment variable validation

### Customizing Analysis Prompts

Edit `src/prompts/content-analyzer.prompt.ts` to modify:
- Analysis criteria and focus areas
- Response format requirements
- Prompt engineering for better results

## 📊 API Reference

### Core Endpoints

#### `POST /api/comments`
Fetch YouTube comments and video metadata.

**Request:**
```json
{
  "url": "https://www.youtube.com/watch?v=VIDEO_ID"
}
```

**Response:**
```json
{
  "videoId": "VIDEO_ID",
  "title": "Video Title",
  "commentsCount": 150,
  "comments": [
    {
      "id": "comment_id",
      "text": "Comment text",
      "author": "Author name",
      "likeCount": 10,
      "publishedAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

#### `POST /api/analyze-ai`
Analyze comments using selected AI provider.

**Request:**
```json
{
  "comments": [...],
  "provider": "openai" | "claude" | "gemini",
  "videoTitle": "Optional video title",
  "maxComments": 50
}
```

**Response:**
```json
{
  "analysis": {
    "report": "Comprehensive analysis report",
    "evidence": [
      {
        "quote": "Direct user quote",
        "sentiment": "positive" | "negative" | "neutral",
        "category": "pain point" | "feature request" | "general"
      }
    ]
  },
  "provider": "gemini",
  "commentsAnalyzed": 50
}
```

#### `POST /api/export`
Generate PDF report from analysis results.

**Response:** PDF file (Content-Type: application/pdf)

## 🔒 Security Features

- **Input Validation**: All API inputs validated with Zod schemas
- **API Key Protection**: Environment variables for sensitive data
- **XSS Protection**: Security headers configured in Next.js
- **Type Safety**: TypeScript strict mode prevents runtime errors
- **Error Handling**: Comprehensive error handling with safe fallbacks

## 🌍 Deployment

### Vercel (Recommended)

1. **Connect Repository**
   ```bash
   npm install -g vercel
   vercel link
   ```

2. **Set Environment Variables**
   ```bash
   vercel env add YOUTUBE_API_KEY
   vercel env add OPENAI_API_KEY
   # Add other API keys as needed
   ```

3. **Deploy**
   ```bash
   vercel --prod
   ```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Environment Variables for Production

Ensure all required environment variables are set in your hosting platform:
- `YOUTUBE_API_KEY`
- `OPENAI_API_KEY` or `CLAUDE_API_KEY` or `GEMINI_API_KEY`
- `DEFAULT_AI_PROVIDER`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -m 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript strict mode conventions
- Use descriptive commit messages
- Add proper error handling for new features
- Update documentation for API changes
- Ensure all environment variables are documented

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Issues**: Report bugs via [GitHub Issues](https://github.com/jinhongw840-wq/youtube/issues)
- **Features**: Request features via [GitHub Discussions](https://github.com/jinhongw840-wq/youtube/discussions)
- **Documentation**: Check this README and inline code comments

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - React framework
- [YouTube Data API](https://developers.google.com/youtube/v3) - Comment data source
- [OpenAI](https://openai.com/), [Anthropic](https://anthropic.com/), [Google](https://ai.google.dev/) - AI providers
- [Tailwind CSS](https://tailwindcss.com/) - Styling framework
- [jsPDF](https://github.com/parallax/jsPDF) - PDF generation

---

**Built with ❤️ for understanding user feedback through AI-powered analysis**