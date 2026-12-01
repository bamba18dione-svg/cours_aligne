import type { Request, Response } from 'express'
import { sendSuccess } from '../../shared/api-response.js'
import type {
  EnrollLearnerInput,
  UpdateLessonProgressInput,
} from './enrollment.schema.js'
import { EnrollmentService } from './enrollment.service.js'

const service = new EnrollmentService()

export const EnrollmentController = {
  async selfEnroll(request: Request, response: Response) {
    const { courseId } = request.validated?.params as { courseId: string }
    const result = await service.selfEnroll(request.auth!.userId, courseId)
    return sendSuccess(response, result, 201)
  },

  async listCourseEnrollments(request: Request, response: Response) {
    const { courseId } = request.validated?.params as { courseId: string }
    const actor = { userId: request.auth!.userId, role: request.auth!.role }
    return sendSuccess(response, await service.listCourseEnrollments(actor, courseId))
  },

  async enrollLearner(request: Request, response: Response) {
    const { courseId } = request.validated?.params as { courseId: string }
    const { user_id } = request.validated?.body as EnrollLearnerInput
    const actor = { userId: request.auth!.userId, role: request.auth!.role }
    return sendSuccess(
      response,
      await service.enrollLearner(actor, courseId, user_id),
      201,
    )
  },

  async myEnrollments(request: Request, response: Response) {
    return sendSuccess(response, await service.myEnrollments(request.auth!.userId))
  },

  async updateLessonProgress(request: Request, response: Response) {
    const { enrollmentId, lessonId } = request.validated?.params as {
      enrollmentId: string
      lessonId: string
    }
    const { is_completed } = (request.validated?.body as UpdateLessonProgressInput) ?? {
      is_completed: true,
    }
    const actor = { userId: request.auth!.userId, role: request.auth!.role }
    return sendSuccess(
      response,
      await service.updateLessonProgress(actor, enrollmentId, lessonId, is_completed),
    )
  },
}