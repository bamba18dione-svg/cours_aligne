import { CourseModule } from '../courses/course-module.model.js'
import { Course } from '../courses/course.model.js'
import { Lesson } from '../courses/lesson.model.js'
import { User } from '../users/user.model.js'
import { Enrollment, type EnrollmentStatus } from './enrollment.model.js'
import { LessonProgress } from './lesson-progress.model.js'

export interface IEnrollmentRepository {
  findByCourseAndUser(courseId: string, userId: string): Promise<Enrollment | null>
  findById(id: string): Promise<Enrollment | null>
  create(courseId: string, userId: string): Promise<Enrollment>
  listByCourse(courseId: string): Promise<Enrollment[]>
  listByUser(userId: string): Promise<Enrollment[]>
  findLessonInCourse(lessonId: string, courseId: string): Promise<Lesson | null>
  upsertLessonProgress(
    enrollmentId: string,
    lessonId: string,
    isCompleted: boolean,
  ): Promise<LessonProgress>
  countCourseLessons(courseId: string): Promise<number>
  countCompletedLessons(enrollmentId: string): Promise<number>
  updateProgress(
    enrollmentId: string,
    progressPercent: number,
    status: EnrollmentStatus,
    completedAt: Date | null,
  ): Promise<Enrollment | null>
}

export class EnrollmentRepository implements IEnrollmentRepository {
  findByCourseAndUser(courseId: string, userId: string): Promise<Enrollment | null> {
    return Enrollment.findOne({ where: { courseId, userId } })
  }

  findById(id: string): Promise<Enrollment | null> {
    return Enrollment.findByPk(id, {
      include: [
        { model: Course, as: 'course' },
        { model: LessonProgress, as: 'lessonProgresses' },
      ],
    })
  }

  create(courseId: string, userId: string): Promise<Enrollment> {
    return Enrollment.create({
      courseId,
      userId,
      status: 'active',
      progressPercent: 0,
      completedAt: null,
    })
  }

  listByCourse(courseId: string): Promise<Enrollment[]> {
    return Enrollment.findAll({
      where: { courseId },
      include: [{ model: User, as: 'user' }],
      order: [['createdAt', 'DESC']],
    })
  }

  listByUser(userId: string): Promise<Enrollment[]> {
    return Enrollment.findAll({
      where: { userId },
      include: [
        { model: Course, as: 'course' },
        { model: LessonProgress, as: 'lessonProgresses' },
      ],
      order: [['createdAt', 'DESC']],
    })
  }

  async findLessonInCourse(lessonId: string, courseId: string): Promise<Lesson | null> {
    return Lesson.findOne({
      where: { id: lessonId },
      include: [
        {
          model: CourseModule,
          as: 'module',
          required: true,
          where: { courseId },
        },
      ],
    })
  }

  async upsertLessonProgress(
    enrollmentId: string,
    lessonId: string,
    isCompleted: boolean,
  ): Promise<LessonProgress> {
    const existing = await LessonProgress.findOne({
      where: { enrollmentId, lessonId },
    })
    const completedAt = isCompleted ? new Date() : null
    if (existing) {
      return existing.update({ isCompleted, completedAt })
    }
    return LessonProgress.create({
      enrollmentId,
      lessonId,
      isCompleted,
      completedAt,
    })
  }

  async countCourseLessons(courseId: string): Promise<number> {
    return Lesson.count({
      include: [
        {
          model: CourseModule,
          as: 'module',
          required: true,
          where: { courseId },
        },
      ],
    })
  }

  async countCompletedLessons(enrollmentId: string): Promise<number> {
    return LessonProgress.count({
      where: { enrollmentId, isCompleted: true },
    })
  }

  async updateProgress(
    enrollmentId: string,
    progressPercent: number,
    status: EnrollmentStatus,
    completedAt: Date | null,
  ): Promise<Enrollment | null> {
    const enrollment = await Enrollment.findByPk(enrollmentId)
    if (!enrollment) return null
    return enrollment.update({ progressPercent, status, completedAt })
  }
}