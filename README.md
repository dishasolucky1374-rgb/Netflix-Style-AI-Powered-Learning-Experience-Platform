# Online Learning & Course Recommendation Platform

![Learnova demo](learnova-demo.png)

A full-stack learning platform with course discovery, enrollments, lesson progress, search, and hybrid course recommendations.

## Services

- `apps/web`: Next.js + Tailwind-style CSS frontend
- `apps/api`: NestJS REST API with Prisma/PostgreSQL-ready data models
- `apps/reco`: FastAPI content recommender
- `infra`: Docker Compose infrastructure

## Local setup

```powershell
npm install
npm run dev
```

The demo API starts at `http://localhost:3001`, the recommender at `http://localhost:8000`, and the web app at `http://localhost:3000`.

To run infrastructure and all services:

```powershell
docker compose -f infra/docker-compose.yml up --build
```
