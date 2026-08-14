# VibeSync

A real-time, music-centric social platform built with Next.js 14, Fastify, and WebSockets. Synchronize playback, discover music together, play retro arcade games, and showcase your voice.

## ✨ Features

- **🎵 Global Sync** - Worldwide synchronized music playback with sub-100ms latency
- **🎮 Retro Arcade** - 8-bit basketball and classic arcade games
- **🎤 Voice Showcase** - Community voice clips with musician rankings
- **💬 Real-time Chat** - Presence, typing indicators, reactions
- **🔐 Authentication** - Clerk-powered auth with protected routes
- **⚡ Live Gateway** - Service health monitoring & latency dashboard

## 🏗 Architecture

```
vibesyrc/
├── apps/
│   ├── api/          # Fastify + Socket.io + tRPC backend
│   └── web/          # Next.js 14 + React + Tailwind frontend
└── packages/
    └── shared/       # Shared TypeScript types & Zod schemas
```

**Stack:** Next.js 14 • Fastify • tRPC • Socket.io • Redis • PostgreSQL • Prisma • Clerk • Tailwind CSS • Turborepo

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- pnpm 9+
- PostgreSQL (local or cloud)
- Redis (local or cloud)
- Clerk account

### Installation

```bash
# Clone and install
git clone https://github.com/yourusername/vibesyrc.git
cd vibesyrc
pnpm install

# Setup environment
cp apps/web/.env.example apps/web/.env.local
cp apps/api/.env.example apps/api/.env
# Edit both .env files with your credentials

# Database
pnpm db:generate
pnpm db:push

# Start development
pnpm dev
```

### Services

| Service | URL |
|---------|-----|
| Web App | http://localhost:3000 |
| API     | http://localhost:3001 |
| Gateway | http://localhost:3000/gateway |

## 📁 Project Structure

```
apps/
├── api/
│   ├── src/
│   │   ├── main.ts              # Fastify entry point
│   │   ├── trpc/                # tRPC routers & procedures
│   │   ├── websockets/          # Socket.io handlers
│   │   ├── services/            # Redis, R2, game logic
│   │   └── lib/                 # Prisma, env validation
│   └── prisma/schema.prisma     # Database schema
│
├── web/
│   ├── src/
│   │   ├── app/                 # Next.js App Router pages
│   │   │   ├── page.tsx         # Landing page
│   │   │   ├── dashboard/       # User dashboard
│   │   │   ├── sync/            # Global sync room
│   │   │   ├── arcade/          # Retro arcade
│   │   │   ├── voice/           # Voice showcase
│   │   │   └── gateway/         # Health dashboard
│   │   ├── components/          # React components
│   │   ├── hooks/               # Custom React hooks
│   │   ├── context/             # React context providers
│   │   └── utils/               # tRPC client, helpers
│   └── tailwind.config.js
│
└── packages/shared/
    └── src/
        ├── schemas/             # Zod validation schemas
        └── constants/           # Shared enums & limits
```

## 🔧 Environment Variables

### Frontend (`apps/web/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WS_URL=ws://localhost:3001
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
NEXT_PUBLIC_R2_PUBLIC_BASE_URL=http://localhost:9000
```

### Backend (`apps/api/.env`)
```env
NODE_ENV=development
PORT=3001
DATABASE_URL=postgresql://...
REDIS_URL=redis://localhost:6379
CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SECRET=whsec_...
R2_ENDPOINT=http://localhost:9000
R2_BUCKET=vibesyrc-media
R2_ACCESS_KEY_ID=minioadmin
R2_SECRET_ACCESS_KEY=minioadmin
R2_PUBLIC_BASE_URL=http://localhost:9000
```

## 🧪 Commands

```bash
# Development
pnpm dev              # Start all services
pnpm dev --filter=web # Frontend only

# Database
pnpm db:generate      # Generate Prisma client
pnpm db:push          # Push schema to DB
pnpm db:migrate       # Run migrations
pnpm db:studio        # Open Prisma Studio

# Code Quality
pnpm typecheck        # TypeScript check
pnpm lint             # ESLint
pnpm build            # Production build
```

## 🐳 Docker (Production)

```bash
# Build images
docker compose -f docker-compose.prod.yml build

# Deploy
docker compose -f docker-compose.prod.yml up -d
```

## 📸 Screenshots

| Home | Gateway | Arcade | Voice |
|------|---------|--------|-------|
| ![Home](docs/home.png) | ![Gateway](docs/gateway.png) | ![Arcade](docs/arcade.png) | ![Voice](docs/voice.png) |

## 🛣 Roadmap

- [ ] Mobile-responsive layouts
- [ ] Push notifications
- [ ] Friend system & DMs
- [ ] Music recommendation engine
- [ ] Tournament brackets for arcade
- [ ] Voice clip remixing

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

## 🙏 Acknowledgments

- [Clerk](https://clerk.com) for authentication
- [tRPC](https://trpc.io) for type-safe APIs
- [Socket.io](https://socket.io) for real-time communication
- [Tailwind CSS](https://tailwindcss.com) for styling
- [Turborepo](https://turbo.build) for monorepo management