# AI 视频评论分析系统 - API 文档

## 项目概述

这是一个基于 Next.js 和 AI 服务的视频评论分析系统，能够从 YouTube 提取评论并使用 AI 分析用户痛点，生成详细的分析报告。

## 环境要求

- Node.js 16+
- Next.js 16.0.3
- TypeScript 5+
- 配置以下环境变量：
  - `YOUTUBE_API_KEY` - YouTube Data API v3 密钥
  - `OPENAI_API_KEY` - OpenAI API 密钥（可选）
  - `CLAUDE_API_KEY` - Anthropic Claude API 密钥（可选）
  - `GEMINI_API_KEY` - Google Gemini API 密钥（可选）
  - `GLM_API_KEY` - 智谱AI GLM API 密钥（可选）

## 技术栈

- **前端框架**: Next.js 16.0.3 (React 19.2.0 + TypeScript)
- **样式**: Tailwind CSS 4
- **AI 服务**: OpenAI, Claude, Gemini, GLM (通过适配器模式)
- **PDF 生成**: jsPDF 3.0.3
- **验证**: Zod 4.1.12

## API 接口文档

### 新增：两阶段分离架构

系统已升级为两阶段分离架构，提供更灵活的API调用方式：

1. **阶段一**: 提取YouTube视频评论
2. **阶段二**: AI分析评论内容

---

### 1. 评论提取接口 (新增)

#### 基本信息
- **端点**: `POST /api/comments`
- **描述**: 提取 YouTube 视频评论和元数据
- **认证**: 无需认证（客户端调用）

#### 请求参数
```typescript
{
  "url": string           // YouTube 视频 URL（必需）
}
```

#### 响应结构
**成功响应 (200)**:
```typescript
{
  "success": true,
  "data": {
    "videoId": string,              // YouTube 视频 ID
    "title": string,                // 视频标题
    "commentsCount": number,        // 提取的评论总数
    "comments": [...]               // 评论列表（结构同下）
  },
  "timestamp": string               // 响应时间戳
}
```

---

### 2. AI分析接口 (新增)

#### 基本信息
- **端点**: `POST /api/analyze-ai`
- **描述**: 使用 AI 分析评论内容
- **认证**: 无需认证

#### 请求参数
```typescript
{
  "comments": Array<{              // 评论数组（必需）
    "text": string,              // 评论内容
    "likeCount": number,          // 点赞数
    "author"?: string           // 作者（可选）
  }>,
  "provider": string,             // AI 提供商：'openai' | 'claude' | 'gemini' | 'glm' | 'local'
  "videoTitle"?: string,         // 视频标题（可选）
  "maxComments"?: number         // 最大分析评论数（可选，默认100）
}
```

#### 响应结构
**成功响应 (200)**:
```typescript
{
  "success": true,
  "data": {
    "analysis": {                   // AI 分析结果
      "report": string,             // 综合分析报告
      "evidence": [                 // 证据列表
        {
          "insight": string,        // 洞察点
          "quote": string,          // 引用的评论原文
          "sentiment": string       // 情感倾向
        }
      ]
    },
    "provider": string,             // 使用的 AI 提供商
    "commentsAnalyzed": number      // 实际分析的评论数
  },
  "timestamp": string               // 响应时间戳
}
```

---

### 3. 传统单一分析接口 (兼容性)

#### 基本信息
- **端点**: `POST /api/analyze`
- **描述**: 分析 YouTube 视频评论中的用户痛点
- **认证**: 无需认证（客户端调用）

#### 请求参数

```typescript
{
  "url": string,           // YouTube 视频 URL（必需）
  "provider": string,      // AI 提供商：'openai' | 'claude' | 'gemini' | 'glm' | 'local'（可选，默认 'gemini'）
  "maxComments": number    // 最大分析评论数：1-500（可选，默认 100）
}
```

#### 验证规则
- `url`: 必须是有效的 YouTube URL（支持 youtube.com, www.youtube.com, youtu.be）
- `provider`: 必须是支持的 AI 提供商之一
- `maxComments`: 整数，范围 1-500

#### 响应结构

**成功响应 (200)**:

```typescript
{
  "success": true,
  "data": {
    "videoId": string,              // YouTube 视频 ID
    "title": string,                // 视频标题
    "commentsCount": number,        // 提取的评论总数
    "comments": [                   // 评论列表
      {
        "author": string,           // 评论作者
        "text": string,             // 评论内容
        "likeCount": number,        // 点赞数
        "publishedAt"?: string,     // 发布时间
        "isReply"?: boolean,        // 是否为回复
        "parentId"?: string         // 父评论 ID（如果是回复）
      }
    ],
    "analysis": {                   // AI 分析结果
      "report": string,             // 综合分析报告
      "evidence": [                 // 证据列表
        {
          "insight": string,        // 洞察点
          "quote": string,          // 引用的评论原文
          "sentiment": string       // 情感倾向
        }
      ]
    }
  },
  "timestamp": string               // 响应时间戳
}
```

**错误响应**:

```typescript
{
  "success": false,
  "error": {
    "message": string,    // 错误描述
    "code": string,       // 错误代码
    "details"?: any       // 详细错误信息（可选）
  },
  "timestamp": string     // 响应时间戳
}
```

#### 错误代码
- `INVALID_URL`: URL 格式无效或不是 YouTube URL
- `NO_COMMENTS`: 视频没有评论
- `CONFIG_ERROR`: AI 服务未配置
- `AI_PROVIDER_ERROR`: AI 服务调用失败

#### 处理流程
1. 验证请求参数
2. 从 URL 提取视频 ID
3. 获取视频元数据（标题等）
4. 从 YouTube API 获取评论（最多 5 页，每页 100 条）
5. 按点赞数排序，选择 TOP N 条评论
6. 调用指定的 AI 提供商进行分析
7. 返回处理结果

---

### 2. PDF 报告导出接口

#### 基本信息
- **端点**: `POST /api/export`
- **描述**: 将分析结果导出为 PDF 报告
- **认证**: 无需认证

#### 请求参数

```typescript
{
  "videoTitle": string,      // 视频标题（必需，最大长度 200）
  "videoUrl": string,        // 视频 URL（必需）
  "commentsCount": number,   // 评论数量（必需，正整数）
  "analysis": {              // 分析结果（必需）
    "report": string,        // 分析报告文本（必需）
    "evidence": [            // 证据列表（必需）
      {
        "insight": string,   // 洞察点（必需）
        "quote": string,     // 引用评论（必需）
        "sentiment": string  // 情感倾向（必需）
      }
    ]
  }
}
```

#### 响应格式
- **Content-Type**: `application/pdf`
- **Content-Disposition**: `attachment; filename="analysis-report-{timestamp}.pdf"`
- **Body**: PDF 文件二进制数据

#### 报告结构
生成的 PDF 包含以下内容：
1. **标题**: AI Content Analysis Report
2. **元数据**: 视频标题、URL、导出日期、评论数量
3. **分析报告**: 综合分析结果
4. **用户证据**: 详细的洞察点和引用的评论
5. **页码**: 每页底部显示页码

---

## 核心类型定义

### 1. AI 提供商类型

```typescript
type AIProviderType = 'openai' | 'claude' | 'gemini' | 'glm' | 'local';
```

### 2. 评论结构

```typescript
interface Comment {
  id?: string;              // 评论 ID
  author: string;           // 作者名称
  text: string;             // 评论内容
  likeCount: number;        // 点赞数
  publishedAt?: string;     // 发布时间
  isReply?: boolean;        // 是否为回复
  parentId?: string;        // 父评论 ID
}
```

### 3. 分析结果

```typescript
interface AnalysisResult {
  report: string;           // 详细分析报告
  evidence: Evidence[];     // 支持证据
}

interface Evidence {
  insight: string;          // 洞察发现
  quote: string;            // 引用评论
  sentiment: string;        // 情感分析
}
```

### 4. API 响应格式

```typescript
interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  timestamp: string;
}

interface ApiErrorResponse {
  success: false;
  error: {
    message: string;
    code: string;
    details?: unknown;
  };
  timestamp: string;
}
```

---

## 前端接口

前端通过以下服务类调用 API：

### ApiService

```typescript
class ApiService {
  // 两阶段API

  // 阶段一：提取评论
  async fetchComments(url: string): Promise<CommentsResponse>

  // 阶段二：AI分析
  async analyzeWithAI(
    comments: Array<{ text: string; likeCount: number; author?: string }>,
    provider?: AIProviderType,
    videoTitle?: string,
    maxComments?: number
  ): Promise<AnalysisResponse>

  // 兼容性：传统单一分析接口
  async analyze(url: string, provider?: AIProviderType): Promise<LegacyAnalyzeResponse>

  // 导出 PDF 报告
  async exportToPDF(data: ExportRequest): Promise<Blob>
}
```

#### 使用方式：

**两阶段分离调用 (推荐):**
```typescript
import { apiService } from '@/app/services/api.service';

// 阶段一：提取评论
const commentsResponse = await apiService.fetchComments(
  'https://youtube.com/watch?v=xxxxxx'
);

if (commentsResponse.success && commentsResponse.data) {
  // 阶段二：AI分析
  const analysisResponse = await apiService.analyzeWithAI(
    commentsResponse.data.comments,
    'glm',  // 使用GLM模型
    commentsResponse.data.title,
    100
  );
}
```

**传统单一调用 (兼容性):**
```typescript
// 传统方式仍然可用
const result = await apiService.analyze(
  'https://youtube.com/watch?v=xxxxxx',
  'glm'
);

// 导出报告
const pdfBlob = await apiService.exportToPDF(exportData);
```

#### GLM提供商示例：
```typescript
// 使用GLM特定模型进行分析
const glmAnalysis = await apiService.analyzeWithAI(
  comments,
  'glm',
  videoTitle,
  50
);
```

---

## 错误处理

系统实现了统一的错误处理机制：

1. **请求验证**: 使用 Zod 验证请求参数
2. **业务错误**: 返回标准化的错误响应
3. **AI 服务错误**: 捕获并包装 AI 提供商的错误
4. **日志记录**: 所有错误都被记录到控制台

错误类型包括：
- `ConfigurationError`: 配置错误
- `AIProviderError`: AI 服务错误
- `ValidationError`: 验证错误

---

## AI 适配器架构

系统采用适配器模式支持多个 AI 提供商：

### 支持的提供商
- **OpenAI** (GPT 系列)
- **Claude** (Anthropic)
- **Gemini** (Google)
- **GLM** (智谱AI)
- **Local** (预留接口)

### 适配器接口
```typescript
interface AIAdapter {
  name: string;
  generate(request: AIRequest): Promise<AIResponse>;
  validateConfig(): boolean;
}
```

### 配置要求
每个 AI 提供商需要对应的 API 密钥环境变量：
- `OPENAI_API_KEY`
- `CLAUDE_API_KEY`
- `GEMINI_API_KEY`
- `GLM_API_KEY`

---

## GLM (智谱AI) 详细说明

### 模型列表与特性

GLM (General Language Model) 是智谱AI开发的大语言模型系列，系统支持以下模型：

| 模型名称 | 特性 | 适用场景 | Token限制 |
|----------|------|----------|-----------|
| **glm-4-flash** | 快速响应，成本最优 | 日常分析，实时处理 | 128k |
| **glm-4-plus** | 高质量增强 | 复杂分析，详细报告 | 128k |
| **glm-4-long** | 长上下文支持 | 大批量评论分析 | 1M |
| **glm-4-air** | 轻量经济型 | 成本敏感场景 | 128k |
| **glm-4v-plus** | 视觉增强版 | 包含图像的内容分析 | 128k |
| **glm-4v** | 纯视觉模型 | 图像分析任务 | 128k |

### 模型优先级策略

系统按以下优先级顺序尝试 GLM 模型：

1. **glm-4-flash** (默认首选)
2. **glm-4-plus** (质量增强版)
3. **glm-4-long** (长文本支持)
4. **glm-4-air** (经济版本)
5. **glm-4v-plus** (视觉增强)
6. **glm-4v** (视觉版本)

### API 配置

**环境变量：**
```bash
GLM_API_KEY=your_glm_api_key_here
```

**获取 API Key：**
1. 访问 [智谱AI开放平台](https://open.bigmodel.cn/)
2. 注册并完成实名认证
3. 创建 API 密钥
4. 复制密钥到环境变量

**API 端点：**
- 基础URL: `https://open.bigmodel.cn/api/paas/v4`
- 接口: `/chat/completions`
- 认证: Bearer Token

### 使用示例

```bash
# 使用 GLM 进行分析
curl -X POST http://localhost:3000/api/analyze-ai \
  -H "Content-Type: application/json" \
  -d '{
    "comments": [
      {"text": "这个视频很有帮助", "likeCount": 10}
    ],
    "provider": "glm",
    "videoTitle": "教程视频"
  }'
```

### 优势与限制

**优势：**
- 支持中文语境，理解力强
- 成本相对较低
- 响应速度快
- 支持长文本（glm-4-long）
- 支持多模态（视觉版本）

**限制：**
- 需要智谱AI账号实名认证
- API 配额限制
- 视觉模型需要额外权限

---

## YouTube 数据处理

### 功能特性
- 支持标准 YouTube URL 和短链接 (youtu.be)
- 自动处理分页，最多获取 500 条评论
- 提取主评论和回复
- 按点赞数排序，优先分析热门评论

### 限制
- 需要有效的 YouTube Data API v3 密钥
- API 有配额限制（参考 Google Cloud Console）
- 单个视频最多处理 500 条评论
