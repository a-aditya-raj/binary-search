# Collaborative Coding Platform Development Prompt for Cursor

## Project Overview
Build a comprehensive collaborative coding platform similar to the defunct BinarySearch.com that allows friends to create coding contests, collaborate in real-time, and compete with each other. The platform should be deployable on Netlify, Render, Oracle Cloud, or AWS.

## Core Features Required

### 1. User Authentication & Management
- User registration and login system
- JWT-based authentication
- User profiles with stats (problems solved, contest history)
- Friend system (add/remove friends, friend lists)

### 2. Problem Management
- Problem database with categories (Arrays, Trees, Dynamic Programming, etc.)
- Problem difficulty levels (Easy, Medium, Hard)
- Problem statements with examples, constraints, and test cases
- Company-tagged problems (Google, Amazon, Meta, etc.)
- Search and filter functionality

### 3. Contest System
- Create private contest rooms with customizable settings:
  - Number of problems (1-10)
  - Time duration (15 minutes to 3 hours)
  - Difficulty mix
  - Topic selection
- Invite friends to contests via room codes
- Real-time leaderboard during contests
- Contest history and statistics

### 4. Real-time Collaborative Features
- Live cursor positions and user presence indicators
- Real-time code synchronization across participants
- Chat system within contest rooms
- Typing indicators
- User activity status (active, idle, coding)

### 5. Code Execution Environment
- Support for multiple programming languages (Python, JavaScript, C++, Java, C)
- Secure sandboxed code execution using Docker containers
- Real-time compilation and execution
- Test case validation with detailed feedback
- Memory and time limit enforcement
- Code submission history

### 6. Interactive Code Editor
- Monaco Editor integration with syntax highlighting
- Multiple theme support (dark/light mode)
- Auto-completion and IntelliSense
- Code formatting and linting
- Split-screen view for problem statement and code

## Technical Architecture

### Frontend (React + TypeScript)
```
src/
├── components/
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   ├── RegisterForm.tsx
│   │   └── ProtectedRoute.tsx
│   ├── editor/
│   │   ├── CodeEditor.tsx
│   │   ├── ProblemStatement.tsx
│   │   └── TestCasePanel.tsx
│   ├── contest/
│   │   ├── ContestRoom.tsx
│   │   ├── CreateContest.tsx
│   │   ├── JoinContest.tsx
│   │   └── Leaderboard.tsx
│   ├── dashboard/
│   │   ├── Dashboard.tsx
│   │   ├── ProblemList.tsx
│   │   └── UserStats.tsx
│   ├── chat/
│   │   ├── ChatWindow.tsx
│   │   └── MessageList.tsx
│   └── common/
│       ├── Header.tsx
│       ├── Sidebar.tsx
│       └── LoadingSpinner.tsx
├── hooks/
│   ├── useWebSocket.ts
│   ├── useAuth.ts
│   ├── useContest.ts
│   └── useCodeExecution.ts
├── services/
│   ├── api.ts
│   ├── websocket.ts
│   └── codeRunner.ts
├── store/
│   ├── authStore.ts
│   ├── contestStore.ts
│   └── editorStore.ts
├── types/
│   ├── auth.ts
│   ├── contest.ts
│   ├── problem.ts
│   └── user.ts
└── utils/
    ├── constants.ts
    ├── helpers.ts
    └── validators.ts
```

### Backend (Node.js + Express + TypeScript)
```
src/
├── controllers/
│   ├── authController.ts
│   ├── problemController.ts
│   ├── contestController.ts
│   ├── userController.ts
│   └── codeExecutionController.ts
├── middleware/
│   ├── auth.ts
│   ├── validation.ts
│   ├── rateLimiter.ts
│   └── errorHandler.ts
├── models/
│   ├── User.ts
│   ├── Problem.ts
│   ├── Contest.ts
│   ├── Submission.ts
│   └── Friendship.ts
├── routes/
│   ├── auth.ts
│   ├── problems.ts
│   ├── contests.ts
│   ├── users.ts
│   └── submissions.ts
├── services/
│   ├── authService.ts
│   ├── contestService.ts
│   ├── codeExecutionService.ts
│   └── websocketService.ts
├── utils/
│   ├── database.ts
│   ├── jwt.ts
│   ├── docker.ts
│   └── validators.ts
├── websocket/
│   ├── contestHandlers.ts
│   ├── chatHandlers.ts
│   └── collaborationHandlers.ts
└── docker/
    ├── Dockerfile.runner
    └── execution-scripts/
```

## Database Schema (MongoDB)

### Collections:
1. **users**: User profiles, authentication data, statistics
2. **problems**: Problem statements, test cases, metadata
3. **contests**: Contest configurations, participants, results
4. **submissions**: Code submissions, execution results, timestamps
5. **friendships**: Friend relationships between users
6. **chat_messages**: Contest room chat history

## Real-time Features Implementation

### WebSocket Events:
- `join-contest`: Join a contest room
- `leave-contest`: Leave a contest room
- `code-change`: Sync code changes
- `cursor-position`: Share cursor positions
- `user-typing`: Show typing indicators
- `submission-result`: Broadcast submission results
- `chat-message`: Real-time chat
- `leaderboard-update`: Update contest rankings

## Code Execution Security

### Docker Sandboxing:
- Isolated containers for each code execution
- Resource limits (CPU: 1 core, Memory: 512MB, Time: 10s)
- Network restrictions (no internet access)
- File system limitations (read-only except for temp directories)
- User privilege restrictions (non-root execution)

### Judge0 Integration Alternative:
```typescript
// Code execution service
class CodeExecutionService {
  async executeCode(language: string, code: string, input: string) {
    const container = await docker.createContainer({
      Image: `judge-runner-${language}`,
      Cmd: ['timeout', '10s', 'run-code'],
      Memory: 512 * 1024 * 1024, // 512MB
      CpuShares: 512,
      NetworkMode: 'none',
      ReadonlyRootfs: true,
      User: 'nobody',
    });
    
    // Execute and return results
  }
}
```

## Deployment Configuration

### Environment Variables:
```env
# Database
DATABASE_URL=mongodb://localhost:27017/coding-platform
REDIS_URL=redis://localhost:6379

# Authentication
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d

# Code Execution
DOCKER_HOST=unix:///var/run/docker.sock
EXECUTION_TIMEOUT=10000
MEMORY_LIMIT=512

# WebSocket
WEBSOCKET_PORT=3001
CORS_ORIGIN=http://localhost:3000

# Deployment
NODE_ENV=production
PORT=3000
```

### Docker Configuration:
```dockerfile
# Multi-stage build for production
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:18-alpine AS runtime
RUN apk add --no-cache docker
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## Hosting Platform Specific Configurations

### Netlify (Frontend Only):
```toml
# netlify.toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### Render (Full-Stack):
```yaml
# render.yaml
services:
  - type: web
    name: coding-platform-api
    env: node
    buildCommand: npm run build
    startCommand: npm start
    
  - type: web
    name: coding-platform-frontend
    env: static
    buildCommand: npm run build
    staticPublishPath: ./dist
```

### AWS/Oracle Cloud:
- Use containerized deployment with Docker
- Set up auto-scaling groups for backend services
- Use managed database services (RDS/MongoDB Atlas)
- Implement CDN for frontend assets

## Security Considerations

### Code Execution Security:
1. **Container Isolation**: Each execution in separate Docker container
2. **Resource Limits**: CPU, memory, and time restrictions
3. **Network Isolation**: No internet access for executed code
4. **File System Security**: Read-only root filesystem
5. **User Permissions**: Run containers as non-root user

### Application Security:
1. **Input Validation**: Sanitize all user inputs
2. **SQL Injection Prevention**: Use parameterized queries
3. **XSS Protection**: Implement Content Security Policy
4. **Rate Limiting**: Prevent API abuse
5. **CORS Configuration**: Restrict cross-origin requests

## Performance Optimizations

1. **Code Execution Queue**: Implement job queue for handling multiple submissions
2. **Caching**: Redis for session storage and frequently accessed data
3. **Database Indexing**: Optimize queries with proper indexes
4. **CDN Integration**: Serve static assets via CDN
5. **Connection Pooling**: Efficient database connections

## Testing Strategy

### Unit Tests:
- Authentication logic
- Code execution service
- Contest management
- WebSocket handlers

### Integration Tests:
- API endpoints
- Database operations
- Real-time features
- Security measures

### End-to-End Tests:
- User registration/login flow
- Contest creation and participation
- Code submission and execution
- Real-time collaboration features

## Implementation Priority

### Phase 1 (Core Features):
1. User authentication system
2. Basic problem database
3. Simple code editor with execution
4. Contest creation and joining

### Phase 2 (Collaboration):
1. Real-time code synchronization
2. WebSocket integration
3. Contest leaderboards
4. Chat functionality

### Phase 3 (Advanced Features):
1. Advanced problem filtering
2. User statistics and analytics
3. Performance optimizations
4. Mobile responsiveness

### Phase 4 (Polish):
1. UI/UX improvements
2. Advanced security features
3. Monitoring and logging
4. Deployment optimization

## Getting Started Commands

```bash
# Initialize project
npx create-react-app frontend --template typescript
mkdir backend && cd backend && npm init -y

# Install dependencies
# Frontend
npm install @monaco-editor/react socket.io-client axios react-router-dom

# Backend
npm install express socket.io mongoose jsonwebtoken bcryptjs cors helmet
npm install -D @types/node @types/express typescript ts-node nodemon

# Development setup
npm run dev:frontend  # Start React development server
npm run dev:backend   # Start Node.js development server
npm run dev:websocket # Start WebSocket server
```

## Success Metrics
- User can create and join contest rooms within 30 seconds
- Code execution completes within 5 seconds for most submissions
- Real-time synchronization latency under 100ms
- Support for 50+ concurrent users per contest
- 99.9% uptime for code execution service

This prompt provides a comprehensive roadmap for building a collaborative coding platform that recreates the beloved features of BinarySearch.com while ensuring security, scalability, and modern development practices.