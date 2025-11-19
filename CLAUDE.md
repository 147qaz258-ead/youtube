# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Lovable-Clone** is a Next.js web application that analyzes YouTube video comments using AI to identify user pain points and generate actionable insights. The application follows a two-phase workflow:

1. **Comment Fetching**: Extract comments from YouTube videos using YouTube Data API v3
2. **AI Analysis**: Analyze comments using multiple AI providers (OpenAI, Claude, Gemini) to identify patterns, pain points, and provide evidence-backed reports

## Development Commands

### Install Dependencies
```bash
npm install
```

### Development Server
```bash
npm run dev
```
Runs on http://localhost:3000

### Build for Production
```bash
npm run build
```

### Start Production Server
```bash
npm start
```

### Lint
```bash
npm run lint
```

## Architecture

### Tech Stack
- **Framework**: Next.js 16.0.3 with App Router
- **Language**: TypeScript 5+ with strict mode
- **Styling**: Tailwind CSS 4
- **AI Provider Adapters**: OpenAI, Anthropic Claude, Google Gemini
- **PDF Generation**: jsPDF 3.0.3
- **Validation**: Zod 4.1.12

### Key Environment Variables
- `YOUTUBE_API_KEY` - YouTube Data API v3 (required)
- `OPENAI_API_KEY` - OpenAI API key (optional, at least one AI provider required)
- `CLAUDE_API_KEY` - Anthropic Claude API key (optional)
- `GEMINI_API_KEY` - Google Gemini API key (optional, default provider)
- `DEFAULT_AI_PROVIDER` - Default AI provider (defaults to 'gemini')

### Two-Phase API Workflow

The application uses a separated workflow pattern for better performance and error handling:

1. **Phase 1 - Fetch Comments**
   - API: `POST /api/comments`
   - Fetches YouTube comments and video metadata
   - Returns: `{ videoId, title, commentsCount, comments[] }`

2. **Phase 2 - Analyze Comments**
   - API: `POST /api/analyze-ai`
   - Analyzes provided comments using selected AI provider
   - Returns: `{ analysis, provider, commentsAnalyzed }`

### Directory Structure

```
src/
├── adapters/               # AI provider adapters (OpenAI, Claude, Gemini)
├── config/                 # Configuration (environment variables)
├── prompts/                # AI prompt builders and types
├── services/               # Business logic services
├── types/                  # TypeScript type definitions
├── utils/                  # Utility functions (youtube, logger, errors, etc.)
└── validators/             # Zod schemas for request validation

app/
├── api/
│   ├── analyze-ai/         # AI analysis endpoint (Phase 2)
│   ├── comments/           # Comments fetching endpoint (Phase 1)
│   └── export/             # PDF export endpoint
├── components/             # React components
│   ├── features/           # Feature-specific components (AnalysisForm, CommentList, etc.)
│   └── ui/                 # Reusable UI components (Button, Input, Toast, etc.)
├── hooks/                  # Custom React hooks
├── services/               # Frontend API service
└── layout.tsx & page.tsx   # Root layout and main page
```

### Key Components

**HomePage** (`app/page.tsx`): Main application page
- Orchestrates the two-phase workflow
- Uses `useSeparateAnalysis` hook to manage state
- Renders components conditionally based on loading states

**ContentAnalysisService** (`src/services/content-analysis.service.ts`): Core analysis logic
- Formats and sorts comments by like count
- Builds prompts using `ContentAnalyzerPromptBuilder`
- Calls AI adapter and parses responses
- Implements safety checks for response format

**Adapter Pattern** (`src/adapters/`): Multi-AI provider support
- `AIAdapter` interface standardizes AI provider calls
- `AdapterFactory` creates appropriate adapter based on provider
- Each adapter handles provider-specific authentication and API calls

## API Endpoints

### POST /api/comments
Fetch YouTube comments and video metadata.

**Request:**
```typescript
{
  url: string  // YouTube video URL
}
```

**Response:** `{ videoId, title, commentsCount, comments[] }`

### POST /api/analyze-ai
Analyze comments using AI (Phase 2).

**Request:**
```typescript
{
  comments: Comment[],
  provider: 'openai' | 'claude' | 'gemini',
  videoTitle?: string,
  maxComments?: number
}
```

**Response:** `{ analysis: { report, evidence[] }, provider, commentsAnalyzed }`

### POST /api/export
Generate PDF report from analysis results.

**Response:** PDF file (Content-Type: application/pdf)

## Frontend Patterns

### API Service Pattern
- `apiService` in `app/services/api.service.ts` encapsulates all API calls
- Provides typed methods for each endpoint
- Handles request/response formatting

### Hook Pattern
- `useSeparateAnalysis` manages the two-phase analysis workflow
- Maintains separate loading states for each phase
- Provides error handling and state reset capabilities

### Component Architecture
- Feature components in `app/components/features/` handle specific concerns
- UI components in `app/components/ui/` are reusable primitives
- Props drilling is accepted for simplicity in this application scale

## Type Definitions

### Core Types (`src/types/index.ts`)
- `AIProviderType`: Union type for supported AI providers
- `Comment`: YouTube comment structure
- `AnalysisResult`: AI analysis output format
- `Evidence`: Individual insight with quote and sentiment

### Error Handling
- Custom error classes: `ConfigurationError`, `AIProviderError`, `ValidationError`
- Global error handler middleware in API routes
- Consistent error response format: `{ success: false, error: { message, code, details? } }`

## Important Implementation Details

1. **Comment Sorting**: Comments are sorted by like count (descending) before AI analysis to prioritize popular feedback
2. **Response Parsing**: AI responses are sanitized to handle markdown code blocks and extract valid JSON
3. **Fallback Handling**: If AI returns invalid format, service returns a default message instead of crashing
4. **Environment Validation**: Application validates environment variables at startup using Zod schemas
5. **Security Headers**: Next.js config includes security headers (X-Frame-Options, X-XSS-Protection, etc.)

## Frontend Development Notes

- All React components use TypeScript with explicit typing
- Tailwind CSS classes use JIT compilation with gradient backgrounds
- Error toasts appear if API calls fail
- Loading states show different messages for comment fetching vs AI analysis
- PDF export uses jsPDF with UTF-8 support for non-English text

## Common Tasks

### Adding a New AI Provider
1. Create adapter in `src/adapters/new-provider.adapter.ts`
2. Implement `AIAdapter` interface
3. Add type to `AIProviderType` union
4. Update `AdapterFactory` to include new provider
5. Add API key environment variable validation

### Modifying Analysis Prompt
1. Edit `src/prompts/content-analyzer.prompt.ts`
2. The prompt builder accepts comments and metadata
3. Keep the expected JSON response format consistent

### Adding New Validation
1. Create Zod schema in `src/validators/`
2. Use consistent error response format
3. Apply validation in API route handlers
