from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

app = FastAPI(title="Learnova Recommender")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

COURSES = pd.DataFrame([
    {"id": "react", "title": "Modern React & Next.js", "desc": "React Next.js TypeScript frontend web", "tags": ["web", "frontend"], "skills": ["React", "Next.js", "TypeScript"]},
    {"id": "python", "title": "Python for Data Science", "desc": "Python pandas visualization machine learning", "tags": ["data", "ai"], "skills": ["Python", "pandas", "Machine Learning"]},
    {"id": "ux", "title": "UX Research Fundamentals", "desc": "UX research Figma prototyping design", "tags": ["design"], "skills": ["UX Research", "Figma", "Prototyping"]},
    {"title": "Cloud Engineering Essentials", "id": "cloud", "desc": "Docker AWS DevOps cloud backend", "tags": ["cloud", "backend"], "skills": ["Docker", "AWS", "DevOps"]},
    {"id": "ml", "title": "Applied Machine Learning", "desc": "Python scikit-learn ML ops AI data", "tags": ["ai", "data"], "skills": ["Python", "Scikit-learn", "ML Ops"]},
    {"id": "sql", "title": "SQL & Database Design", "desc": "SQL PostgreSQL data modeling backend", "tags": ["data", "backend"], "skills": ["SQL", "PostgreSQL", "Data Modeling"]}
])

text = (
    COURSES["title"].fillna("") + " " +
    COURSES["desc"].fillna("") + " " +
    COURSES["tags"].apply(lambda values: " ".join(values))
)
vectorizer = TfidfVectorizer(max_features=20000, ngram_range=(1, 2))
matrix = vectorizer.fit_transform(text)


@app.get("/health")
def health():
    return {"ok": True, "service": "recommender"}


@app.get("/recommend/user")
def recommend_user(user_id: str = "anonymous", k: int = 12):
    popular = ["react", "python", "cloud", "ml", "ux", "sql"]
    return {"items": popular[:k]}


@app.get("/recommend/similar")
def recommend_similar(course_id: str, k: int = 12):
    matches = COURSES.index[COURSES["id"] == course_id]
    if not len(matches):
        return {"items": []}
    scores = cosine_similarity(matrix[matches[0]], matrix).ravel()
    order = scores.argsort()[::-1]
    items = [
        COURSES.iloc[index]["id"]
        for index in order
        if COURSES.iloc[index]["id"] != course_id
    ]
    return {"items": items[:k]}


@app.post("/recommend/skillgap")
def recommend_skill_gap(user_skills: list[str], target_skills: list[str], k: int = 12):
    missing = set(target_skills) - set(user_skills)
    items = []
    for _, course in COURSES.iterrows():
        if missing.intersection(set(course["skills"])):
            items.append(course["id"])
    return {"items": items[:k]}
