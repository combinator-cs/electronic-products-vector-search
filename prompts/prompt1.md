Create a new Node + TypeScript project scaffold for a Fastify API. Include:

Folder structure: src/, src/routes/, src/lib/

TypeScript config suitable for Node 18+ (ESM or CJS is fine but be consistent)

Scripts: dev, build, start, lint

dotenv support

Basic linting (ESLint) and formatting optional but consistent

A minimal src/server.ts with Fastify instance and /health endpoint
Acceptance:

npm run dev starts server

GET /health returns { ok: true }
