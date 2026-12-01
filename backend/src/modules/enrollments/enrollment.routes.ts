import { Router } from 'express'
import {
  authenticate,
  authorize,
  requireVerifiedEmail,
} from '../../middlewares/authenticate.js'
import { validateBody, validateParams } from '../../middlewares/validate.js'
import { asyncHandler } from '../../shared/async-handler.js'
import { EnrollmentController } from './enrollment.controller.js'
import {
  courseEnrollmentParamsSchema,
  enrollLearnerSchema,
  lessonProgressParamsSchema,
  updateLessonProgressSchema,
} from './enrollment.schema.js'

export const enrollmentRouter = Router()

enrollmentRouter.post(
  '/courses/:courseId/enroll',
  authenticate,
  requireVerifiedEmail,
  validateParams(courseEnrollmentParamsSchema),
  asyncHandler(EnrollmentController.selfEnroll),
)

enrollmentRouter.get(
  '/courses/:courseId/enrollments',
  authenticate,
  requireVerifiedEmail,
  authorize('admin', 'teacher'),
  validateParams(courseEnrollmentParamsSchema),
  asyncHandler(EnrollmentController.listCourseEnrollments),
)

enrollmentRouter.post(
  '/courses/:courseId/enrollments',
  authenticate,
  requireVerifiedEmail,
  authorize('admin', 'teacher'),
  validateParams(courseEnrollmentParamsSchema),
  validateBody(enrollLearnerSchema),
  asyncHandler(EnrollmentController.enrollLearner),
)

enrollmentRouter.get(
  '/enrollments/me',
  authenticate,
  asyncHandler(EnrollmentController.myEnrollments),
)

enrollmentRouter.put(
  '/enrollments/:enrollmentId/lessons/:lessonId/progress',
  authenticate,
  requireVerifiedEmail,
  validateParams(lessonProgressParamsSchema),
  validateBody(updateLessonProgressSchema),
  asyncHandler(EnrollmentController.updateLessonProgress),
)