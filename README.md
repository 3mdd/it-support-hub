# IT Support Hub

A full-stack bilingual (English and Arabic) IT & ERP operations platform for organizing client environments, support procedures, technical knowledge, approved software, SQL references, and operational audit history. The interface supports RTL/LTR direction and language-aware layout.

## Key Features & Security

- Role-based access control with `ADMIN`, `APPROVER`, `TECHNICIAN`, and `READ_ONLY` roles.
- Argon2id password hashing and cookie-based session authentication.
- Client credential vault using AES-256-GCM encryption, masked secret display, controlled reveal/copy, and audit events for sensitive access.
- Maker-checker checklist governance with version history and approval review. Execution is blocked unless the latest checklist version is approved (the application also recognizes the legacy `PUBLISHED` status).
- Quick Import for turning pasted notes into checklist steps, plus a copyable AI formatting prompt helper.
- Append-only audit event records for security and operational actions.
- Attachment storage outside the public web root, with file metadata and integrity hashes.

## Modules

| Module | What it covers |
| --- | --- |
| Overview Dashboard | Operational counts, recent activity, and audit events |
| Clients | Client technical profiles, data collection, specifications, Passwords Vault, network shares, and client checklists |
| Task Checklists | Versioned procedure authoring, review, approval, and execution tracking |
| Guides & Fixes | Published knowledge articles (`KB-XXXX`) and problem/solution records (`PRB-XXXX`) |
| Software & Tools | Approved software catalog and deployment notes |
| SQL Commands | SQL reference snippets tagged by execution risk |
| Settings & Audit | User/role administration and searchable compliance/security audit trail |

## Tech Stack

- **Frontend:** React 19, TypeScript 5.9, Vite 6, React Router 7, Tailwind CSS 4
- **Backend:** Node.js, Express 5, TypeScript 5.9, Zod, Multer
- **Database:** Microsoft SQL Server with Prisma ORM 6.4
- **Authentication & vault:** Argon2id and Node.js crypto AES-256-GCM
- **Workspace scripts:** npm and `concurrently`

## Repository Structure

```text
client/          React + Vite frontend
server/          Express API, Prisma schema, migrations, and seed data
shared/          Shared TypeScript types and domain constants
```

## Local Setup

Prerequisites: Node.js/npm and a reachable Microsoft SQL Server instance. The Prisma datasource uses SQL Server. Create a development database (for example, `ITSupportHub`) and configure a SQL Server connection string.

1. Create the backend environment file:

   ```powershell
   Copy-Item server/.env.example server/.env
   ```

   Edit `server/.env`: set `DATABASE_URL` for your local SQL Server and replace `CREDENTIAL_ENCRYPTION_KEY` with a fresh 32-byte (64-character hex) key. Generate one with:

   ```powershell
   node -e "require('crypto').randomBytes(32).toString('hex')"
   ```

   Keep `server/.env` private. The checked-in example contains placeholders only. Back up the vault key securely: existing encrypted credentials cannot be decrypted without the key used to encrypt them.

2. Install dependencies:

   ```powershell
   npm install
   npm install --prefix server
   npm install --prefix client
   ```

3. Apply the Prisma development migration and seed demo data:

   ```powershell
   npm run prisma:migrate
   npm run prisma:seed
   ```

4. Start the frontend and backend together:

   ```powershell
   npm run dev
   ```

   Vite serves the client at `http://localhost:5173`; the API defaults to port `5000`.

5. Build both applications:

   ```powershell
   npm run build
   ```

### Seeded Demo Accounts

The seed creates these fictional users. It assigns them all the same prototype password in `server/prisma/seed.ts`; for security, this README does not reproduce that password. Change or remove demo credentials before using a deployed environment.

| Username | Email | Role |
| --- | --- | --- |
| `admin` | `admin@supporthub.internal` | `ADMIN` |
| `david` | `david@supporthub.internal` | `APPROVER` |
| `tariq` | `tariq@supporthub.internal` | `TECHNICIAN` |
| `viewer` | `viewer@supporthub.internal` | `READ_ONLY` |

## Backend Environment Variables

See [`server/.env.example`](server/.env.example) for all backend variables. The API reads `PORT`, `NODE_ENV`, `APP_TIMEZONE`, `CLIENT_ORIGIN`, `CREDENTIAL_ENCRYPTION_KEY`, `CREDENTIAL_KEY_VERSION`, and `STORAGE_ROOT_PATH`; Prisma reads `DATABASE_URL`.
