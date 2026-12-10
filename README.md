# PlaceAI — Campus Placement Intelligence Platform

Full-stack recruitment/placement platform built specifically around **placement ecosystem** — Zoho, Freshworks, TCS Chennai, Cognizant
Coimbatore, Infosys Mahindra City, Ashok Leyland, TVS Motor and more, instead
of generic "Silicon Valley" mockup data. Three portals: Student, Placement
Officer, and Recruiter, built with **Java Spring Boot + plain JDBC
(JdbcTemplate)**, **MySQL**, **React + Tailwind**, and selective **Gemini
API** integration for natural-language AI features only.

## What's Included (Phases 1–3)

**Phase 1 — Core Apply-to-Hire Loop (real, DB-backed)**
- Students browse real drives (seeded from DB) and **Apply** — saved to `applications` table
- **My Applications** page — students track status live (Applied → Interview Scheduled → Selected/Not Selected)
- **Officer Applications** review page — approve/reject/schedule interview, real DB updates
- **Recruiter** sees candidates marked `SELECTED` with no offer yet, issues real offers with package + department

**Phase 2 — Deeper AI Features**
- **AI Mock Interview** page — submit an answer, get Gemini-generated interviewer feedback
- **Career AI Agent** — live chat grounded in TN placement context
- **AI Resume Hub** — paste resume text, get Gemini skill extraction

**Phase 3 — Professional Polish**
- **Real dashboard analytics** — officer/recruiter stats pull from actual DB aggregates (offer counts, acceptance rate, etc.)

### Known limitations (time-boxed, not done yet)
- No actual PDF/file resume upload (still paste-text only)
- No WebSocket live updates (officer/recruiter dashboards need manual refresh)
- Email requires you to fill in real Gmail SMTP + App Password to actually send

## What makes this build different
- **Unique warm color system** — no generic dark "AI dashboard" look. Four
  built-in themes inspired by Tamil culture: Kumkum & Jasmine (terracotta +
  turmeric), Marina Teal (Chennai coastline), Sandalwood, and Kanchipuram
  Silk — switchable live from any page.
- **Real multi-page navigation** — every sidebar link (Resume Hub, Career AI
  Agent, Companies, Drives, Reports) is a real working page with its own
  route, not a placeholder `href="#"`.
- **Career AI Agent** — a real Gemini-powered chat assistant grounded in TN
  placement context (e.g. "How do I prep for Zoho's coding round?").
- **AI Resume Hub** — paste resume text, get a Gemini-generated skills/summary
  extraction.
- **TN-specific data** — companies, packages, and locations reflect real
  Tamil Nadu recruiters instead of placeholder "Nexus Systems" style names.

## Tech Stack

**Backend**
- Java 21, Spring Boot 3.3
- Spring JDBC (`JdbcTemplate`) — no Hibernate/JPA, pure SQL
- Spring Security + JWT (jjwt)
- MySQL 8
- Gemini API (via WebClient) — used ONLY for natural-language insights
  (match explanations, skill-gap tips, mock interview feedback, resume
  parsing). All numeric scores (readiness %, match %, ATS score) are
  computed by deterministic Java logic in `ScoringService`, not the AI.
- Lombok, Bean Validation, springdoc-openapi (Swagger UI)

**Frontend**
- React 18 + Vite
- Tailwind CSS with a CSS-variable based theme system — 4 built-in color
  themes (Neon Violet, Cyber Teal, Sunset Coral, Emerald Corporate),
  switchable live from the UI (palette icon, top right of every page)
- Recharts for charts/graphs
- Axios + React Router
  
## Setup (manual / IntelliJ)

### 1. Database
Install MySQL locally, then just make sure it's running — the app will
auto-create the `placeai_db` database and tables on first run
(`schema.sql` + `data.sql` run automatically via `spring.sql.init.mode=always`).

Update credentials in:
`backend/src/main/resources/application.properties`
```properties
spring.datasource.username=YOUR_MYSQL_USERNAME
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

### 2. Backend (IntelliJ)
1. Open the `backend` folder as a Maven project in IntelliJ.
2. Let Maven download dependencies (first open may take a minute).
3. Make sure Project SDK is set to **JDK 21** (File → Project Structure).
4. Enable annotation processing for Lombok: Settings → Build → Compiler →
   Annotation Processors → check "Enable annotation processing".
5. Set your Gemini API key (get a free one at
   https://aistudio.google.com/app/apikey) in `application.properties`:
   ```properties
   gemini.api.key=YOUR_GEMINI_API_KEY
   ```
6. Run `PlaceAiApplication.java`. Backend starts on **http://localhost:8080**.
7. Swagger UI available at **http://localhost:8080/swagger-ui.html**.

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on **http://localhost:5173** and proxies `/api` calls to the
backend automatically (see `vite.config.js`).

## Animated 3D Background (GRID-DISTORTION)

Every page now has a subtle animated 3D GRID-physics background (via
`three.js`), rendered once at the app root (`components/AppBackground.jsx`)
so it persists smoothly across page navigation instead of restarting on
every route change. Grid colors automatically match whichever theme is
active. It's intentionally kept faint (16% opacity, `pointer-events: none`)
so it never interferes with reading text or clicking buttons — it's ambient
decoration, not decoration you interact with.

Run `npm install` again after pulling this update — it adds `three` as a
new dependency.

## Changing the Color Theme

Click the palette icon (top-right of any page) to switch between 4 built-in
themes live, no reload needed:
- **Kumkum & Jasmine** (default) — terracotta red + turmeric gold on cream
- **Marina Teal** — deep teal + coral, Chennai coastline inspired
- **Sandalwood** — warm beige/wood tones
- **Kanchipuram Silk** — vibrant magenta + gold, silk-saree inspired

To add your own theme, add a new `[data-theme="yourname"]` block in
`frontend/src/styles/index.css` with your own CSS variable values, then add
it to the `THEMES` array in `frontend/src/context/ThemeContext.jsx`.

## Project Structure

```
placeai/
├── backend/
│   └── src/main/java/com/placeai/
│       ├── config/        → Security config
│       ├── controller/     → REST controllers (Auth, Student, Officer, Recruiter)
│       ├── dto/            → Request/response DTOs
│       ├── model/          → Plain Java model classes (no JPA annotations)
│       ├── repository/     → JdbcTemplate-based repositories (raw SQL)
│       ├── security/       → JWT filter + util
│       └── service/        → AuthService, ScoringService (rule-based),
│                              GeminiService (AI insights only)
│   └── src/main/resources/
│       ├── application.properties
│       ├── schema.sql       → All table definitions
│       └── data.sql         → Seed data
└── frontend/
    └── src/
        ├── api/             → Axios client
        ├── components/      → DashboardLayout, ThemeSwitcher
        ├── context/         → AuthContext, ThemeContext
        ├── pages/           → Login, Signup, Student/Officer/Recruiter dashboards
        └── styles/          → Theme CSS variables
```

## Where Gemini Is Used (and where it's deliberately NOT used)

| Feature | Powered by |
|---|---|
| Readiness %, Match %, ATS score | **Java rule-based logic** (`ScoringService`) — deterministic, explainable |
| "Why did I match this job?" explanation | **Gemini** (`GeminiService.explainMatch`) |
| Skill-gap coaching tips | **Gemini** (`GeminiService.explainSkillGap`) |
| Mock interview feedback | **Gemini** (`GeminiService.mockInterviewFeedback`) |
| Resume skill extraction | **Gemini** (`GeminiService.analyzeResume`) |
Resume skill extraction	Gemini (GeminiService.analyzeResume)

How I Used AI Coding Tools
- Used Claude and GitHub Copilot to scaffold and refactor Spring Boot controllers, JdbcTemplate repositories and React pages.
- Design decision: AI only writes natural-language output. All numeric scores (readiness %, match %, ATS score) are computed by deterministic Java logic in ScoringService, so results stay explainable and testable.
- I read and tested every generated change before keeping it. Example: [ONE REAL ISSUE the AI got wrong, and how you found and fixed it].

## Next Steps / Stretch Ideas
- WebSocket for live "Match Locked" / "AI Analyzing..." states on drives
- Apache POI for Excel export, iText for PDF offer letters
- Spring Cache for expensive aggregate queries
