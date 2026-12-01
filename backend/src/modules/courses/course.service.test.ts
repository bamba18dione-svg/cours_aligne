import { beforeEach, describe, expect, it } from 'vitest'
import { InMemoryCourseRepository } from '../../tests/fakes/course-fakes.js'
import { CourseService } from './course.service.js'

describe('CourseService', () => {
  let repo: InMemoryCourseRepository
  let service: CourseService
  const teacherA = { userId: '11111111-1111-4111-8111-111111111111', role: 'teacher' as const }
  const teacherB = { userId: '22222222-2222-4222-8222-222222222222', role: 'teacher' as const }
  const admin = { userId: '99999999-9999-4999-8999-999999999999', role: 'admin' as const }

  beforeEach(() => {
    repo = new InMemoryCourseRepository()
    service = new CourseService(repo)
  })

  it('crée un cours en brouillon par défaut et permet de le lister', async () => {
    const created = await service.create(teacherA.userId, {
      title: 'TypeScript Fondamental',
      description: 'Maîtriser le typage statique de A à Z.',
      level: 'debutant',
      is_published: false,
    })

    expect(created.teacher_id).toBe(teacherA.userId)
    expect(created.is_published).toBe(false)

    const list = await service.list({ page: 1, perPage: 10 })
    expect(list.courses).toHaveLength(1)
    expect(list.pagination.total).toBe(1)
  })

  it('empêche un autre professeur de modifier ou publier un cours qui ne lui appartient pas', async () => {
    const course = await service.create(teacherA.userId, {
      title: 'Cours de A',
      description: 'Description valide du cours de A.',
      level: 'debutant',
      is_published: false,
    })

    await expect(
      service.update(teacherB, course.id, { title: 'Piraté par B' }),
    ).rejects.toMatchObject({ status: 403 })

    await expect(service.publish(teacherB, course.id)).rejects.toMatchObject({
      status: 403,
    })

    const updatedByAdmin = await service.update(admin, course.id, {
      title: 'Modifié par Admin',
    })
    expect(updatedByAdmin.title).toBe('Modifié par Admin')
  })

  it('supprime un brouillon mais refuse de supprimer un cours déjà publié', async () => {
    const draft = await service.create(teacherA.userId, {
      title: 'Brouillon',
      description: 'Ce cours est encore en brouillon.',
      level: 'debutant',
      is_published: false,
    })

    await service.publish(teacherA, draft.id)

    await expect(service.remove(teacherA, draft.id)).rejects.toMatchObject({
      status: 409,
      code: 'COURSE_ALREADY_PUBLISHED',
    })
  })

  it('ajoute des modules et des leçons et les restitue dans show()', async () => {
    const course = await service.create(teacherA.userId, {
      title: 'Express 5',
      description: 'Architecture complète avec Express 5.',
      level: 'intermediaire',
      is_published: false,
    })

    const mod = await service.addModule(teacherA, course.id, {
      title: 'Module 1 : Middlewares',
      position: 1,
    })

    await service.addLesson(teacherA, mod.id, {
      title: 'Leçon 1 : Validation Zod',
      content: 'Contenu détaillé de la leçon 1.',
      duration_minutes: 20,
      position: 1,
    })

    const fullCourse = await service.show(course.id)
    expect(fullCourse.modules).toHaveLength(1)
    expect(fullCourse.modules?.[0]?.lessons).toHaveLength(1)
    expect(fullCourse.modules?.[0]?.lessons?.[0]?.title).toBe('Leçon 1 : Validation Zod')
  })
})