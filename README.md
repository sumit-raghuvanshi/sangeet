```markdown
# 🎵 Sangeet (Work in Progress 🚧)

> **Note:** This project is currently under active development. Some features might be incomplete, and we are actively looking for contributors to help bring Sangeet to life!

A real-time, music-centric social platform being built with Next.js 14, Fastify, and WebSockets. Our goal is to allow users to synchronize playback, discover music together, play retro arcade games, and showcase their voices.

## ✨ Planned Features (Current Status)

- 🚧 **Global Sync** - Worldwide synchronized music playback (In Progress)
- 🚧 **Retro Arcade** - 8-bit basketball and classic arcade games (In Progress)
- 🚧 **Voice Showcase** - Community voice clips with musician rankings (In Progress)
- ✅ **Real-time Chat** - Presence, typing indicators, reactions (Basic implementation done)
- ✅ **Authentication** - Clerk-powered auth with protected routes
- 🚧 **Live Gateway** - Service health monitoring & latency dashboard (Planning)

## 🏗 Architecture

```text
sangeet/
├── apps/
│   ├── api/          # Fastify + Socket.io + tRPC backend
│   └── web/          # Next.js 14 + React + Tailwind frontend
└── packages/
    └── shared/       # Shared TypeScript types & Zod schemas

```

**Stack:** Next.js 14 • Fastify • tRPC • Socket.io • Redis • PostgreSQL • Prisma • Clerk • Tailwind CSS • Turborepo

## 🚀 Quick Start (Local Setup)

Want to help us build Sangeet? Here is how to get the current code running locally:

### Prerequisites

* Node.js 20+
* pnpm 9+
* PostgreSQL (local or cloud)
* Redis (local or cloud)
* Clerk account

### Installation

```bash
# Clone and install
git clone [https://github.com/sumit-raghuvanshi/sangeet.git](https://github.com/sumit-raghuvanshi/sangeet.git)
cd sangeet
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
| --- | --- |
| Web App | http://localhost:3000 |
| API | http://localhost:3001 |
| Gateway | http://localhost:3000/gateway |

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
R2_BUCKET=sangeet-media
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
pnpm typecheck        # TypeScript check
pnpm lint             # ESLint

```

## 🛣 Roadmap & Where We Need Help

Since the project is a WIP, here are the main areas we are focusing on next:

* [ ] Finishing the core audio synchronization logic.
* [ ] Setting up the primary database schemas for user profiles and playlists.
* [ ] Designing the mobile-responsive UI for the player.
* [ ] Integrating the retro arcade game logic into the web app.

## 🤝 Contributing

We welcome all help! Whether it's fixing bugs, adding new features, or improving documentation.

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/amazing-feature`).
3. Commit your changes (`git commit -m 'Add amazing feature'`).
4. Push to the branch (`git push origin feature/amazing-feature`).
5. Open a Pull Request.

**Check out the "Issues" tab to see what we are currently working on!**

## 📄 License

MIT License - see [LICENSE](https://www.google.com/search?q=LICENSE) for details.

## 🙏 Acknowledgments

* [Clerk](https://clerk.com) for authentication
* [tRPC](https://trpc.io) for type-safe APIs
* [Socket.io](https://socket.io) for real-time communication
* [Tailwind CSS](https://tailwindcss.com) for styling
* [Turborepo](https://turbo.build) for monorepo management

```

### What changed?
1. Added a **"Work in Progress 🚧"** tag to the title and a clear warning note at the top.
2. Updated the **Features** section to show what is planned (🚧) vs what is currently done (✅).
3. Updated the **Roadmap** to highlight the immediate tasks needed to make the project functional, encouraging contributors to jump right in.

```
