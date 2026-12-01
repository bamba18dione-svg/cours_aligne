import { randomUUID } from 'node:crypto'
import { initializeModels } from '../../database/models.js'
import { CourseModule } from '../../modules/courses/course-module.model.js'
import { Course } from '../../modules/courses/course.model.js'
import type {
  CreateCourseRecord,
  CreateLessonRecord,
  CreateModuleRecord,
  ICourseRepository,
  ListCoursesInput,
  UpdateCourseRecord,
} from '../../modules/courses/course.repository.js'
import { Lesson } from '../../modules/courses/lesson.model.js'
import { Enrollment, type EnrollmentStatus } from '../../modules/enrollments/enrollment.model.js'
import type { IEnrollmentRepository } from '../../modules/enrollments/enrollment.repository.js'
import { LessonProgress } from '../../modules/enrollments/lesson-progress.model.js'

initializeModels()

export class InMemoryCourseRepository implements ICourseRepository {
  readonly courses = new Map<string, Course>()
  readonly modules = new Map<string, CourseModule>()
  readonly lessons = new Map<string, Lesson>()

  create(data: CreateCourseRecord): Promise<Course> {
    const now = new Date()
    const course = Course.build(
      {
        id: randomUUID(),
        teacherId: data.teacherId,
        title: data.title.trim(),
        description: data.description.trim(),
        level: data.level ?? 'debutant',
        category: data.category ?? 'Dev',
        isPublished: data.isPublished ?? false,
        createdAt: now,
        updatedAt: now,
      },
      { isNewRecord: false },
    )
    this.courses.set(course.id, course)
    return Promise.resolve(course)
  }

  findById(id: string): Promise<Course | null> {
    const course = this.courses.get(id)
    if (!course) return Promise.resolve(null)

    const courseModules = [...this.modules.values()]
      .filter((mod) => mod.courseId === id)
      .sort((a, b) => a.position - b.position)

    for (const mod of courseModules) {
      mod.lessons = [...this.lessons.values()]
        .filter((lesson) => lesson.moduleId === mod.id)
        .sort((a, b) => a.position - b.position)
    }
    course.modules = courseModules
    return Promise.resolve(course)
  }

  async list(input: ListCoursesInput) {
    let rows = [...this.courses.values()]
    if (input.level) rows = rows.filter((c) => c.level === input.level)
    if (input.teacherId) rows = rows.filter((c) => c.teacherId === input.teacherId)
    if (input.isPublished !== undefined) {
      rows = rows.filter((c) => c.isPublished === input.isPublished)
    }
    if (input.search) {
      const q = input.search.toLowerCase()
      rows = rows.filter(
        (c) => c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q),
      )
    }
    const count = rows.length
    const offset = (input.page - 1) * input.perPage
    return { rows: rows.slice(offset, offset + input.perPage), count }
  }

  async update(id: string, data: UpdateCourseRecord): Promise<Course | null> {
    const course = this.courses.get(id)
    if (!course) return null
    course.set({
      ...(data.title !== undefined ? { title: data.title.trim() } : {}),
      ...(data.description !== undefined ? { description: data.description.trim() } : {}),
      ...(data.level !== undefined ? { level: data.level } : {}),
      ...(data.isPublished !== undefined ? { isPublished: data.isPublished } : {}),
      updatedAt: new Date(),
    })
    return course
  }

  async publish(id: string): Promise<Course | null> {
    const course = this.courses.get(id)
    if (!course) return null
    course.set({ isPublished: true, updatedAt: new Date() })
    return course
  }

  async delete(id: string): Promise<boolean> {
    return this.courses.delete(id)
  }

  findModuleById(moduleId: string): Promise<CourseModule | null> {
    return Promise.resolve(this.modules.get(moduleId) ?? null)
  }

  createModule(data: CreateModuleRecord): Promise<CourseModule> {
    const now = new Date()
    const mod = CourseModule.build(
      {
        id: randomUUID(),
        courseId: data.courseId,
        title: data.title.trim(),
        description: data.description ?? null,
        position: data.position ?? 1,
        createdAt: now,
        updatedAt: now,
      },
      { isNewRecord: false },
    )
    this.modules.set(mod.id, mod)
    return Promise.resolve(mod)
  }

  createLesson(data: CreateLessonRecord): Promise<Lesson> {
    const now = new Date()
    const lesson = Lesson.build(
      {
        id: randomUUID(),
        moduleId: data.moduleId,
        title: data.title.trim(),
        content: data.content.trim(),
        videoUrl: data.videoUrl ?? null,
        durationMinutes: data.durationMinutes ?? null,
        position: data.position ?? 1,
        createdAt: now,
        updatedAt: now,
      },
      { isNewRecord: false },
    )
    this.lessons.set(lesson.id, lesson)
    return Promise.resolve(lesson)
  }
}

export class InMemoryEnrollmentRepository implements IEnrollmentRepository {
  readonly enrollments = new Map<string, Enrollment>()
  readonly progresses: LessonProgress[] = []

  constructor(private readonly coursesRepo: InMemoryCourseRepository) {}

  findByCourseAndUser(courseId: string, userId: string): Promise<Enrollment | null> {
    const found = [...this.enrollments.values()].find(
      (e) => e.courseId === courseId && e.userId === userId,
    )
    return Promise.resolve(found ?? null)
  }

  findById(id: string): Promise<Enrollment | null> {
    return Promise.resolve(this.enrollments.get(id) ?? null)
  }

  create(courseId: string, userId: string): Promise<Enrollment> {
    const now = new Date()
    const enrollment = Enrollment.build(
      {
        id: randomUUID(),
        courseId,
        userId,
        status: 'active',
        progressPercent: 0,
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      },
      { isNewRecord: false },
    )
    this.enrollments.set(enrollment.id, enrollment)
    return Promise.resolve(enrollment)
  }

  listByCourse(courseId: string): Promise<Enrollment[]> {
    return Promise.resolve(
      [...this.enrollments.values()].filter((e) => e.courseId === courseId),
    )
  }

  listByUser(userId: string): Promise<Enrollment[]> {
    return Promise.resolve(
      [...this.enrollments.values()].filter((e) => e.userId === userId),
    )
  }

  async findLessonInCourse(lessonId: string, courseId: string): Promise<Lesson | null> {
    const lesson = this.coursesRepo.lessons.get(lessonId)
    if (!lesson) return null
    const mod = this.coursesRepo.modules.get(lesson.moduleId)
    if (!mod || mod.courseId !== courseId) return null
    return lesson
  }

  async upsertLessonProgress(
    enrollmentId: string,
    lessonId: string,
    isCompleted: boolean,
  ): Promise<LessonProgress> {
    const now = new Date()
    const existing = this.progresses.find(
      (p) => p.enrollmentId === enrollmentId && p.lessonId === lessonId,
    )
    if (existing) {
      existing.set({
        isCompleted,
        completedAt: isCompleted ? now : null,
        updatedAt: now,
      })
      return existing
    }
    const progress = LessonProgress.build(
      {
        id: randomUUID(),
        enrollmentId,
        lessonId,
        isCompleted,
        completedAt: isCompleted ? now : null,
        createdAt: now,
        updatedAt: now,
      },
      { isNewRecord: false },
    )
    this.progresses.push(progress)
    return progress
  }

  async countCourseLessons(courseId: string): Promise<number> {
    const moduleIds = new Set(
      [...this.coursesRepo.modules.values()]
        .filter((m) => m.courseId === courseId)
        .map((m) => m.id),
    )
    return [...this.coursesRepo.lessons.values()].filter((l) =>
      moduleIds.has(l.moduleId),
    ).length
  }

  async countCompletedLessons(enrollmentId: string): Promise<number> {
    return this.progresses.filter(
      (p) => p.enrollmentId === enrollmentId && p.isCompleted,
    ).length
  }

  async updateProgress(
    enrollmentId: string,
    progressPercent: number,
    status: EnrollmentStatus,
    completedAt: Date | null,
  ): Promise<Enrollment | null> {
    const enrollment = this.enrollments.get(enrollmentId)
    if (!enrollment) return null
    enrollment.set({ progressPercent, status, completedAt, updatedAt: new Date() })
    return enrollment
  }
}