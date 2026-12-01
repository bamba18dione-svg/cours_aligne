import { ConflictError, ForbiddenError, NotFoundError } from '../../shared/errors.js'
import type { UserRole } from '../users/user.model.js'
import {
  CourseRepository,
  type ICourseRepository,
  type ListCoursesInput,
} from './course.repository.js'
import type {
  CreateCourseInput,
  CreateLessonInput,
  CreateModuleInput,
  UpdateCourseInput,
} from './course.schema.js'

export interface CourseActor {
  userId: string
  role: UserRole
}

export class CourseService {
  constructor(private readonly courses: ICourseRepository = new CourseRepository()) {}

  async create(teacherId: string, input: CreateCourseInput) {
    const course = await this.courses.create({
      teacherId,
      title: input.title,
      description: input.description,
      level: input.level,
      category: input.category,
      isPublished: input.is_published,
    })
    return course.toSafeJSON()
  }

  async list(input: ListCoursesInput) {
    const result = await this.courses.list(input)
    return {
      courses: result.rows.map((course) => course.toSafeJSON()),
      pagination: {
        page: input.page,
        per_page: input.perPage,
        total: result.count,
        total_pages: Math.ceil(result.count / input.perPage),
      },
    }
  }

  async show(id: string) {
    const course = await this.requireCourse(id)
    return course.toSafeJSON()
  }

  async update(actor: CourseActor, id: string, input: UpdateCourseInput) {
    const course = await this.requireCourse(id)
    this.assertOwnerOrAdmin(actor, course.teacherId)

    const updated = await this.courses.update(id, {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.level !== undefined ? { level: input.level } : {}),
      ...(input.is_published !== undefined ? { isPublished: input.is_published } : {}),
    })
    if (!updated) throw new NotFoundError('Cours introuvable.')
    return updated.toSafeJSON()
  }

  async remove(actor: CourseActor, id: string) {
    const course = await this.requireCourse(id)
    this.assertOwnerOrAdmin(actor, course.teacherId)

    if (course.isPublished) {
      throw new ConflictError(
        'Seul un brouillon non publié peut être supprimé.',
        undefined,
        'COURSE_ALREADY_PUBLISHED',
      )
    }

    await this.courses.delete(id)
    return { message: 'Brouillon supprimé.' }
  }

  async publish(actor: CourseActor, id: string) {
    const course = await this.requireCourse(id)
    this.assertOwnerOrAdmin(actor, course.teacherId)

    const published = await this.courses.publish(id)
    if (!published) throw new NotFoundError('Cours introuvable.')
    return published.toSafeJSON()
  }

  async addModule(actor: CourseActor, courseId: string, input: CreateModuleInput) {
    const course = await this.requireCourse(courseId)
    this.assertOwnerOrAdmin(actor, course.teacherId)

    const courseModule = await this.courses.createModule({
      courseId,
      title: input.title,
      description: input.description ?? null,
      position: input.position,
    })
    return courseModule.toSafeJSON()
  }

  async addLesson(actor: CourseActor, moduleId: string, input: CreateLessonInput) {
    const courseModule = await this.courses.findModuleById(moduleId)
    if (!courseModule) throw new NotFoundError('Module introuvable.')

    const course = await this.requireCourse(courseModule.courseId)
    this.assertOwnerOrAdmin(actor, course.teacherId)

    const lesson = await this.courses.createLesson({
      moduleId,
      title: input.title,
      content: input.content,
      videoUrl: input.video_url ?? null,
      durationMinutes: input.duration_minutes ?? null,
      position: input.position,
    })
    return lesson.toSafeJSON()
  }

  private async requireCourse(id: string) {
    const course = await this.courses.findById(id)
    if (!course) throw new NotFoundError('Cours introuvable.')
    return course
  }

  private assertOwnerOrAdmin(actor: CourseActor, teacherId: string) {
    if (actor.role !== 'admin' && actor.userId !== teacherId) {
      throw new ForbiddenError('Vous ne pouvez gérer que vos propres cours.')
    }
  }
}