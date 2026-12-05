# PortfolioGenie

## Project Name

PortfolioGenie

## Project Idea

PortfolioGenie is a web app that helps developers create a professional portfolio from their public GitHub profile. It gathers profile and repository information, uses Gemini AI to help write portfolio content and select a visual style, and publishes the result as a shareable portfolio page.

## Team Members

- Karl Ramy
- Eng. Martin Mounir

## Work Plan

1. Define the project scope, user needs, and portfolio requirements.
2. Build the React frontend for entering profile details, selecting projects, and choosing a design.
3. Implement the Express API, MongoDB data models, and GitHub profile integration.
4. Integrate Gemini AI for portfolio content generation and template recommendations.
5. Connect the frontend and backend, then test portfolio creation and viewing.
6. Fix issues, prepare project documentation, and present the completed project.

## Roles & Responsibilities

- Karl Ramy: Full Stack Developer
- Eng. Martin Mounir: Front-End Developer

## KPIs

Measure the following targets during project testing:

| KPI                         | How it is measured                                                                          | Target                                                   |
| --------------------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Portfolio creation success  | Successful shareable pages from 20 valid portfolio submissions                              | At least 18 of 20 submissions succeed (90%)              |
| Portfolio page availability | Successful loads from 20 requests to created portfolio URLs                                 | At least 19 of 20 requests succeed (95%)                 |
| GitHub import completeness  | Expected profile and repository fields returned for 10 valid public GitHub accounts         | At least 9 of 10 accounts have all expected fields (90%) |
| AI generation quality       | Average team rating of generated content for 5 test profiles, using a 1–5 scale             | Average rating of at least 4 out of 5                    |
| Responsive usability        | Core builder and portfolio-viewing flows tested at 375px, 768px, and 1440px viewport widths | All core flows pass at all three widths                  |

## Instructor

instructor's name: Eng. Omar Mosleh.

## Project Files

- `DEPI-Project/` — React and Vite frontend.
  - `src/` — Application pages, portfolio builder, generated portfolio, and styles.
  - `public/` — Static assets served by the frontend.
- `Server/` — Express API and backend.
  - `src/controllers/` — Request handlers, including portfolio, GitHub, and AI operations.
  - `src/models/` — MongoDB models.
  - `src/routes/` — API route definitions.
  - `server.js` — Backend entry point.
- `package.json` and `package-lock.json` — Root-level dependencies.

### Requirements

- Node.js and npm
- A MongoDB connection string
- A Gemini API key for AI generation

### Configure the server

Create `Server/config.env` locally. Do not commit this file.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
```

The server loads configuration from `Server/config.env` and connects to MongoDB before it starts.

### Run locally

In one terminal:

```bash
cd Server
npm install
npm run dev
```

In a second terminal:

```bash
cd DEPI-Project
npm install
npm run dev
```

Vite prints the frontend URL when it starts. The frontend uses `http://localhost:5000` for the API by default. To use a different API URL, create `DEPI-Project/.env.local` with:

```env
VITE_API_URL=http://localhost:5000
```

### Build the frontend

```bash
cd DEPI-Project
npm run build
```

### AI usage and credentials

Portfolio generation and AI writing use the configured Gemini model. Availability and request limits depend on the Gemini API key's quota; free-tier limits may apply.

Keep `Server/config.env` and other files containing credentials private. Never put real API keys in source code or documentation.
