import { beforeEach, describe, expect, it } from 'vitest'
import { InMemoryUserRepository } from '../../tests/fakes/auth-fakes.js'
import {
  InMemoryCourseRepository,
  InMemoryEnrollmentRepository,
} from '../../tests/fakes/course-fakes.js'
import { CourseService } from '../courses/course.service.js'
import { EnrollmentService } from './enrollment.service.js'

describe('EnrollmentService', () => {
  let users: InMemoryUserRepository
  let coursesRepo: InMemoryCourseRepository
  let enrollmentsRepo: InMemoryEnrollmentRepository
  let courseService: CourseService
  let enrollmentService: EnrollmentService

  beforeEach(() => {
    users = new InMemoryUserRepository()
    coursesRepo = new InMemoryCourseRepository()
    enrollmentsRepo = new InMemoryEnrollmentRepository(coursesRepo)
    courseService = new CourseService(coursesRepo)
    enrollmentService = new EnrollmentService(enrollmentsRepo, coursesRepo, users)
  })

  it('refuse l’auto-inscription à un cours non publié et empêche les doublons', async () => {
    const teacher = await users.create({
      name: 'Prof',
      email: 'prof@test.sn',
      passwordHash: 'hash',
      role: 'teacher',
    })
    const learner = await users.create({
      name: 'Élève',
      email: 'eleve@test.sn',
      passwordHash: 'hash',
      role: 'learner',
    })

    const course = await courseService.create(teacher.id, {
      title: 'Cours SQL',
      description: 'Apprendre les jointures et transactions SQL.',
      level: 'debutant',
      is_published: false,
    })

    await expect(
      enrollmentService.selfEnroll(learner.id, course.id),
    ).rejects.toMatchObject({ status: 400 })

    await courseService.publish({ userId: teacher.id, role: 'teacher' }, course.id)

    const enrollment = await enrollmentService.selfEnroll(learner.id, course.id)
    expect(enrollment.status).toBe('active')
    expect(enrollment.progress_percent).toBe(0)

    await expect(
      enrollmentService.selfEnroll(learner.id, course.id),
    ).rejects.toMatchObject({ status: 409, code: 'ALREADY_ENROLLED' })
  })

  it('calcule automatiquement la progression et passe le statut à completed à 100%', async () => {
    const teacher = { userId: '11111111-1111-4111-8111-111111111111', role: 'teacher' as const }
    const learner = { userId: '22222222-2222-4222-8222-222222222222', role: 'learner' as const }

    const course = await courseService.create(teacher.userId, {
      title: 'Cours Complet',
      description: 'Cours avec 2 leçons pour tester la progression.',
      level: 'debutant',
      is_published: true,
    })
    const mod = await courseService.addModule(teacher, course.id, {
      title: 'Module 1',
      position: 1,
    })
    const lesson1 = await courseService.addLesson(teacher, mod.id, {
      title: 'Leçon 1',
      content: 'Contenu de la leçon 1',
      position: 1,
    })
    const lesson2 = await courseService.addLesson(teacher, mod.id, {
      title: 'Leçon 2',
      content: 'Contenu de la leçon 2',
      position: 2,
    })

    const enrollment = await enrollmentService.selfEnroll(learner.userId, course.id)

    const step1 = await enrollmentService.updateLessonProgress(
      learner,
      enrollment.id,
      lesson1.id,
      true,
    )
    expect(step1.enrollment.progress_percent).toBe(50)
    expect(step1.enrollment.status).toBe('active')

    const step2 = await enrollmentService.updateLessonProgress(
      learner,
      enrollment.id,
      lesson2.id,
      true,
    )
    expect(step2.enrollment.progress_percent).toBe(100)
    expect(step2.enrollment.status).toBe('completed')
    expect(step2.enrollment.completed_at).toBeInstanceOf(Date)
  })
})