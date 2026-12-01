import type { Request, Response } from 'express'
import { sendSuccess } from '../../shared/api-response.js'
import { User } from '../users/user.model.js'
import type {
  CreateCourseInput,
  CreateLessonInput,
  CreateModuleInput,
  ListCoursesQuery,
  UpdateCourseInput,
} from './course.schema.js'
import { CourseService } from './course.service.js'

const service = new CourseService()

export const CourseController = {
   async index(request: Request, response: Response) {
    const query = request.validated?.query as ListCoursesQuery
    const searchTerm = query.recherche || query.search
    const category = query.categorie ?? query.category
    const canSeeDrafts =
      request.auth?.role === 'teacher' || request.auth?.role === 'admin'
    const isPublished = canSeeDrafts ? query.is_published : true

    const result = await service.list({
      page: query.page,
      perPage: query.per_page,
      ...(query.level ? { level: query.level } : {}),
      ...(category ? { category } : {}),
      ...(searchTerm ? { search: searchTerm } : {}),
      ...(query.teacher_id ? { teacherId: query.teacher_id } : {}),
      ...(isPublished === undefined ? {} : { isPublished }),
    })

    const currentUser = request.auth
      ? await User.findByPk(request.auth.userId, {
          attributes: { exclude: ['passwordHash'] },
        })
      : null

    return response.status(200).json({
      success: true,
      courses: result.courses,
      Extra: result.pagination,
      user: currentUser ? currentUser.toSafeJSON() : null,
    })
  },
  async create(request: Request, response: Response) {
    const input = request.validated?.body as CreateCourseInput
    const course = await service.create(request.auth!.userId, input)
    return sendSuccess(response, course, 201)
  },

  async show(request: Request, response: Response) {
    const { id } = request.validated?.params as { id: string }
    return sendSuccess(response, await service.show(id))
  },

  async update(request: Request, response: Response) {
    const { id } = request.validated?.params as { id: string }
    const input = request.validated?.body as UpdateCourseInput
    const actor = { userId: request.auth!.userId, role: request.auth!.role }
    return sendSuccess(response, await service.update(actor, id, input))
  },

  async remove(request: Request, response: Response) {
    const { id } = request.validated?.params as { id: string }
    const actor = { userId: request.auth!.userId, role: request.auth!.role }
    return sendSuccess(response, await service.remove(actor, id))
  },

  async publish(request: Request, response: Response) {
    const { id } = request.validated?.params as { id: string }
    const actor = { userId: request.auth!.userId, role: request.auth!.role }
    return sendSuccess(response, await service.publish(actor, id))
  },

  async addModule(request: Request, response: Response) {
    const { id } = request.validated?.params as { id: string }
    const input = request.validated?.body as CreateModuleInput
    const actor = { userId: request.auth!.userId, role: request.auth!.role }
    return sendSuccess(response, await service.addModule(actor, id, input), 201)
  },

  async addLesson(request: Request, response: Response) {
    const { moduleId } = request.validated?.params as { moduleId: string }
    const input = request.validated?.body as CreateLessonInput
    const actor = { userId: request.auth!.userId, role: request.auth!.role }
    return sendSuccess(response, await service.addLesson(actor, moduleId, input), 201)
  },
}