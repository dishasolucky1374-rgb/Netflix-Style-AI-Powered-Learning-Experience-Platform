import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { Module, Controller, Get, Post, Param, Body, Query } from '@nestjs/common';

type Course = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  skills: string[];
  tags: string[];
  thumbUrl: string;
  rating: number;
};

const courses: Course[] = [
  { id: 'react', title: 'Modern React & Next.js', subtitle: 'Build production-ready web apps', description: 'Learn React, Next.js, TypeScript, state management, and deployment.', level: 'INTERMEDIATE', skills: ['React', 'Next.js', 'TypeScript'], tags: ['web', 'frontend'], thumbUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3', rating: 4.9 },
  { id: 'python', title: 'Python for Data Science', subtitle: 'Analyze data and build models', description: 'Master Python, pandas, visualization, and practical machine learning.', level: 'BEGINNER', skills: ['Python', 'pandas', 'Machine Learning'], tags: ['data', 'ai'], thumbUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71', rating: 4.8 },
  { id: 'ux', title: 'UX Research Fundamentals', subtitle: 'Design better user experiences', description: 'Plan research, run interviews, synthesize insights, and test prototypes.', level: 'BEGINNER', skills: ['UX Research', 'Figma', 'Prototyping'], tags: ['design'], thumbUrl: 'https://images.unsplash.com/photo-1558655146-d09347e92766', rating: 4.7 },
  { id: 'cloud', title: 'Cloud Engineering Essentials', subtitle: 'Deploy resilient systems', description: 'Learn Docker, containers, CI/CD, networking, and cloud architecture.', level: 'ADVANCED', skills: ['Docker', 'AWS', 'DevOps'], tags: ['cloud', 'backend'], thumbUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa', rating: 4.8 },
  { id: 'ml', title: 'Applied Machine Learning', subtitle: 'Move from notebook to product', description: 'Build, evaluate, and serve real-world machine learning systems.', level: 'ADVANCED', skills: ['Python', 'Scikit-learn', 'ML Ops'], tags: ['ai', 'data'], thumbUrl: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c', rating: 4.9 },
  { id: 'sql', title: 'SQL & Database Design', subtitle: 'Query and model data confidently', description: 'Use SQL, relational design, joins, indexes, and analytics queries.', level: 'BEGINNER', skills: ['SQL', 'PostgreSQL', 'Data Modeling'], tags: ['data', 'backend'], thumbUrl: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d', rating: 4.6 }
];

const enrollments = new Set<string>();
const interactions: Array<{ courseId: string; event: string; ts: string }> = [];

@Controller()
class AppController {
  @Get('health')
  health() {
    return { ok: true, service: 'lms-api' };
  }

  @Get('courses')
  listCourses(@Query('q') q = '', @Query('level') level = '') {
    const needle = q.toLowerCase();
    return courses.filter((course) =>
      (!needle ||
        course.title.toLowerCase().includes(needle) ||
        course.description.toLowerCase().includes(needle) ||
        course.skills.some((skill) => skill.toLowerCase().includes(needle))) &&
      (!level || course.level === level.toUpperCase()) ,
    );
  }

  @Get('courses/:id')
  getCourse(@Param('id') id: string) {
    return courses.find((course) => course.id === id) ?? { error: 'Course not found' };
  }

  @Post('enrollments/:courseId')
  enroll(@Param('courseId') courseId: string) {
    if (!courses.some((course) => course.id === courseId)) return { error: 'Course not found' };
    enrollments.add(courseId);
    interactions.push({ courseId, event: 'enroll', ts: new Date().toISOString() });
    return { ok: true, courseId };
  }

  @Get('recommendations/user')
  recommendations() {
    const ranked = enrollments.size
      ? courses.filter((course) => !enrollments.has(course.id)).sort((a, b) => b.rating - a.rating)
      : [...courses].sort((a, b) => b.rating - a.rating);
    return { items: ranked.slice(0, 4).map((course) => course.id) };
  }

  @Get('recommendations/similar/:courseId')
  similar(@Param('courseId') courseId: string) {
    const seed = courses.find((course) => course.id === courseId);
    const ranked = courses
      .filter((course) => course.id !== courseId)
      .sort((a, b) => {
        const score = (course: Course) => seed
          ? course.skills.filter((skill) => seed.skills.includes(skill)).length + course.tags.filter((tag) => seed.tags.includes(tag)).length
          : 0;
        return score(b) - score(a);
      });
    return { items: ranked.slice(0, 4).map((course) => course.id) };
  }

  @Post('interactions')
  track(@Body() body: { courseId: string; event: string }) {
    interactions.push({ courseId: body.courseId, event: body.event, ts: new Date().toISOString() });
    return { ok: true };
  }
}

@Module({ controllers: [AppController] })
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: true, credentials: true });
  await app.listen(process.env.PORT ?? 3001);
}

bootstrap();
