# Cookbook

A full-stack recipe and ingredient management application consisting of a React frontend (`cookbook-react`) and an Express/PostgreSQL backend (`cookbookexpress`).

## Repository Structure

```text
├── cookbook-react/      # Frontend client (React 19, Vite, Tailwind CSS)
└── cookbookexpress/     # Backend REST API (Express 5, Drizzle ORM, PostgreSQL)
```

---

## Tech Stack

### Frontend (`cookbook-react`)

- **Framework:** React 19
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Linter:** Oxlint

### Backend (`cookbookexpress`)

- **Runtime & Framework:** Node.js, Express 5, TypeScript
- **Database & ORM:** PostgreSQL (`pg`), Drizzle ORM (`v1.0.0-rc.6`), Drizzle Kit
- **Validation & Auth:** Zod v4, JSON Web Tokens (`jsonwebtoken`)
- **Dev Runner:** `tsx`

---

## Prerequisites

- **Node.js** (v20+ recommended)
- **PostgreSQL** (local instance or hosted database URL)

---

## Getting Started

### 1. Backend Setup (`cookbookexpress`)

1. Navigate to the backend directory and install dependencies:

   ```bash
   cd cookbookexpress
   npm install
   ```

2. Create a `.env` file in `cookbookexpress/` with your database and auth configuration:

   ```env
   PORT=3000
   DATABASE_URL=postgres://user:password@localhost:5432/cookbook
   JWT_SECRET=your_jwt_secret
   ```

3. Push your Drizzle schema to PostgreSQL:

   ```bash
   npx drizzle-kit push
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

### 2. Frontend Setup (`cookbook-react`)

1. Open a new terminal, navigate to the frontend directory, and install dependencies:

   ```bash
   cd cookbook-react
   npm install
   ```

2. Create a `.env` file in `cookbook-react/` pointing to your backend API:

   ```env
   VITE_API_URL=http://localhost:3000/api
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```

---

## Available Scripts

### Backend (`cookbookexpress`)

| Command         | Description                                           |
| :-------------- | :---------------------------------------------------- |
| `npm run dev`   | Starts the Express server in watch mode using `tsx`.  |
| `npm run build` | Compiles TypeScript source files into `dist/`.        |
| `npm start`     | Runs the compiled production build (`dist/index.js`). |

### Frontend (`cookbook-react`)

| Command           | Description                                                   |
| :---------------- | :------------------------------------------------------------ |
| `npm run dev`     | Starts the Vite local dev server with HMR.                    |
| `npm run build`   | Builds the production bundle into `dist/`.                    |
| `npm run watch`   | Rebuilds the production bundle automatically on file changes. |
| `npm run lint`    | Runs `oxlint` across the frontend codebase.                   |
| `npm run preview` | Locally previews the production build.                        |
