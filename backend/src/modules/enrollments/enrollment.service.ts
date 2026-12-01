import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../shared/errors.js'
import { CourseRepository, type ICourseRepository } from '../courses/course.repository.js'
import type { UserRole } from '../users/user.model.js'
import { UserRepository, type IUserRepository } from '../users/user.repository.js'
import {
  EnrollmentRepository,
  type IEnrollmentRepository,
} from './enrollment.repository.js'

export interface EnrollmentActor {
  userId: string
  role: UserRole
}

export class EnrollmentService {
  constructor(
    private readonly enrollments: IEnrollmentRepository = new EnrollmentRepository(),
    private readonly courses: ICourseRepository = new CourseRepository(),
    private readonly users: IUserRepository = new UserRepository(),
  ) {}

  async selfEnroll(userId: string, courseId: string) {
    const course = await this.courses.findById(courseId)
    if (!course) throw new NotFoundError('Cours introuvable.')
    if (!course.isPublished) {
      throw new BadRequestError('Impossible de s’inscrire à un cours non publié.')
    }

    if (await this.enrollments.findByCourseAndUser(courseId, userId)) {
      throw new ConflictError(
        'Vous êtes déjà inscrit à ce cours.',
        undefined,
        'ALREADY_ENROLLED',
      )
    }

    const enrollment = await this.enrollments.create(courseId, userId)
    return enrollment.toSafeJSON()
  }

  async enrollLearner(actor: EnrollmentActor, courseId: string, learnerId: string) {
    const course = await this.courses.findById(courseId)
    if (!course) throw new NotFoundError('Cours introuvable.')
    this.assertCourseOwnerOrAdmin(actor, course.teacherId)

    const learner = await this.users.findById(learnerId)
    if (!learner || !learner.isActive) {
      throw new NotFoundError('Apprenant introuvable ou inactif.')
    }

    if (await this.enrollments.findByCourseAndUser(courseId, learnerId)) {
      throw new ConflictError(
        'Cet apprenant est déjà inscrit à ce cours.',
        undefined,
        'ALREADY_ENROLLED',
      )
    }

    const enrollment = await this.enrollments.create(courseId, learnerId)
    return enrollment.toSafeJSON()
  }

  async listCourseEnrollments(actor: EnrollmentActor, courseId: string) {
    const course = await this.courses.findById(courseId)
    if (!course) throw new NotFoundError('Cours introuvable.')
    this.assertCourseOwnerOrAdmin(actor, course.teacherId)

    const items = await this.enrollments.listByCourse(courseId)
    return items.map((item) => item.toSafeJSON())
  }

  async myEnrollments(userId: string) {
    const items = await this.enrollments.listByUser(userId)
    return items.map((item) => item.toSafeJSON())
  }

  async updateLessonProgress(
    actor: EnrollmentActor,
    enrollmentId: string,
    lessonId: string,
    isCompleted: boolean,
  ) {
    const enrollment = await this.enrollments.findById(enrollmentId)
    if (!enrollment) throw new NotFoundError('Inscription introuvable.')

    if (actor.role !== 'admin' && enrollment.userId !== actor.userId) {
      throw new ForbiddenError('Vous ne pouvez modifier que votre propre progression.')
    }

    const lesson = await this.enrollments.findLessonInCourse(lessonId, enrollment.courseId)
    if (!lesson) {
      throw new NotFoundError('Leçon introuvable dans ce cours.')
    }

    const progress = await this.enrollments.upsertLessonProgress(
      enrollmentId,
      lessonId,
      isCompleted,
    )

    const totalLessons = await this.enrollments.countCourseLessons(enrollment.courseId)
    const completedLessons = await this.enrollments.countCompletedLessons(enrollmentId)
    const progressPercent =
      totalLessons > 0 ? Math.min(100, Math.round((completedLessons / totalLessons) * 100)) : 0
    const status = progressPercent === 100 && totalLessons > 0 ? 'completed' : 'active'
    const completedAt = status === 'completed' ? (enrollment.completedAt ?? new Date()) : null

    const updatedEnrollment = await this.enrollments.updateProgress(
      enrollmentId,
      progressPercent,
      status,
      completedAt,
    )

    return {
      lesson_progress: progress.toSafeJSON(),
      enrollment: (updatedEnrollment ?? enrollment).toSafeJSON(),
    }
  }

  private assertCourseOwnerOrAdmin(actor: EnrollmentActor, teacherId: string) {
    if (actor.role !== 'admin' && actor.userId !== teacherId) {
      throw new ForbiddenError('Vous ne pouvez gérer que les inscriptions de vos propres cours.')
    }
  }
}