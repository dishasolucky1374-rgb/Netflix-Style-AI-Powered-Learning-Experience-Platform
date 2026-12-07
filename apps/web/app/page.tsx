'use client';

import { useEffect, useMemo, useState } from 'react';

type Course = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  level: string;
  skills: string[];
  thumbUrl: string;
  rating: number;
};

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3002';

export default function Home() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [recommended, setRecommended] = useState<Course[]>([]);
  const [query, setQuery] = useState('');
  const [enrolled, setEnrolled] = useState<string[]>([]);

  useEffect(() => {
    fetch(`${API}/courses`).then((r) => r.json()).then(setCourses);
    fetch(`${API}/recommendations/user`).then((r) => r.json()).then(async (result) => {
      const details = await Promise.all(result.items.map((id: string) => fetch(`${API}/courses/${id}`).then((r) => r.json())));
      setRecommended(details);
    });
  }, []);

  async function enroll(course: Course) {
    await fetch(`${API}/enrollments/${course.id}`, { method: 'POST' });
    await fetch(`${API}/interactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId: course.id, event: 'enroll' }),
    });
    setEnrolled((current) => [...new Set([...current, course.id])]);
  }

  const filtered = useMemo(() => {
    const needle = query.toLowerCase();
    return courses.filter((course) =>
      !needle ||
      course.title.toLowerCase().includes(needle) ||
      course.description.toLowerCase().includes(needle) ||
      course.skills.some((skill) => skill.toLowerCase().includes(needle)),
    );
  }, [courses, query]);

  function CourseCard({ course }: { course: Course }) {
    const isEnrolled = enrolled.includes(course.id);
    return (
      <article className="card">
        <img className="thumb" src={course.thumbUrl} alt="" />
        <div className="card-body">
          <span className="level">{course.level}</span>
          <h3>{course.title}</h3>
          <p>{course.subtitle}</p>
          <div className="card-footer">
            <span className="rating">★ {course.rating}</span>
            <button className={`button ${isEnrolled ? 'secondary' : ''}`} onClick={() => enroll(course)}>
              {isEnrolled ? 'Enrolled' : 'Enroll'}
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <div className="shell">
      <nav className="nav">
        <div className="brand"><span className="brand-mark">L</span> Learnova</div>
        <div className="nav-links"><a href="#">Home</a><a href="#catalog">Courses</a><a href="#">My Learning</a></div>
        <div className="avatar">DS</div>
      </nav>
      <main className="main">
        <header className="hero">
          <div><h1>Keep learning, Disha</h1><p>Explore new skills and continue your learning journey.</p></div>
        </header>
        <div className="search"><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search courses, skills, or topics" /></div>

        <section>
          <div className="section-title"><h2>Recommended for you</h2></div>
          <div className="grid">{recommended.map((course) => <CourseCard key={course.id} course={course} />)}</div>
        </section>

        <section id="catalog">
          <div className="section-title"><h2>Explore courses</h2></div>
          {filtered.length ? (
            <div className="grid">{filtered.map((course) => <CourseCard key={course.id} course={course} />)}</div>
          ) : (
            <div className="empty">No courses match “{query}”.</div>
          )}
        </section>
      </main>
    </div>
  );
}
