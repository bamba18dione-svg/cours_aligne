import { Op, type WhereOptions } from 'sequelize'
import { Enrollment } from '../enrollments/enrollment.model.js'
import { User } from '../users/user.model.js'
import { CourseModule } from './course-module.model.js'
import { Course, type CourseCategory, type CourseLevel } from './course.model.js'
import { Lesson } from './lesson.model.js'

export interface CreateCourseRecord {
  teacherId: string
  title: string
  description: string
  level?: CourseLevel
  category?: CourseCategory
  isPublished?: boolean
}

export interface UpdateCourseRecord {
  title?: string
  description?: string
  level?: CourseLevel
  category?: CourseCategory
  isPublished?: boolean
}

export interface CreateModuleRecord {
  courseId: string
  title: string
  description?: string | null
  position?: number
}

export interface CreateLessonRecord {
  moduleId: string
  title: string
  content: string
  videoUrl?: string | null
  durationMinutes?: number | null
  position?: number
}

export interface ListCoursesInput {
  page: number
  perPage: number
  level?: CourseLevel
  category?: CourseCategory
  search?: string
  isPublished?: boolean
  teacherId?: string
}

export interface ICourseRepository {
  create(data: CreateCourseRecord): Promise<Course>
  findById(id: string): Promise<Course | null>
  list(input: ListCoursesInput): Promise<{ rows: Course[]; count: number }>
  update(id: string, data: UpdateCourseRecord): Promise<Course | null>
  publish(id: string): Promise<Course | null>
  delete(id: string): Promise<boolean>
  findModuleById(moduleId: string): Promise<CourseModule | null>
  createModule(data: CreateModuleRecord): Promise<CourseModule>
  createLesson(data: CreateLessonRecord): Promise<Lesson>
}

export class CourseRepository implements ICourseRepository {
  create(data: CreateCourseRecord): Promise<Course> {
    return Course.create({
      teacherId: data.teacherId,
      title: data.title.trim(),
      description: data.description.trim(),
      level: data.level ?? 'debutant',
      category: data.category ?? 'Dev',
      isPublished: data.isPublished ?? false,
    })
  }

  findById(id: string): Promise<Course | null> {
    return Course.findByPk(id, {
      include: [
        { model: User, as: 'teacher', attributes: ['id', 'name', 'email'] },
        {
          model: CourseModule,
          as: 'modules',
          include: [{ model: Lesson, as: 'lessons' }],
        },
        { model: Enrollment, as: 'enrollments', attributes: ['id'] },
      ],
      order: [
        [{ model: CourseModule, as: 'modules' }, 'position', 'ASC'],
        [
          { model: CourseModule, as: 'modules' },
          { model: Lesson, as: 'lessons' },
          'position',
          'ASC',
        ],
      ],
    })
  }

  async list(input: ListCoursesInput): Promise<{ rows: Course[]; count: number }> {
    const where: WhereOptions = {
      ...(input.level ? { level: input.level } : {}),
      ...(input.category ? { category: input.category } : {}),
      ...(input.teacherId ? { teacherId: input.teacherId } : {}),
      ...(input.isPublished === undefined ? {} : { isPublished: input.isPublished }),
      ...(input.search
        ? {
            [Op.or]: [
              { title: { [Op.like]: `%${input.search}%` } },
              { description: { [Op.like]: `%${input.search}%` } },
            ],
          }
        : {}),
    }

    return Course.findAndCountAll({
      where,
      include: [
        { model: User, as: 'teacher', attributes: ['id', 'name', 'email'] },
        {
          model: CourseModule,
          as: 'modules',
          attributes: ['id', 'courseId', 'title', 'description', 'position', 'createdAt', 'updatedAt'],
          include: [
            {
              model: Lesson,
              as: 'lessons',
              attributes: ['id', 'moduleId', 'title', 'content', 'videoUrl', 'durationMinutes', 'position', 'createdAt', 'updatedAt'],
            },
          ],
        },
        { model: Enrollment, as: 'enrollments', attributes: ['id'] },
      ],
      distinct: true,
      limit: input.perPage,
      offset: (input.page - 1) * input.perPage,
      order: [['createdAt', 'DESC']],
    })
  }

  async update(id: string, data: UpdateCourseRecord): Promise<Course | null> {
    const course = await Course.findByPk(id)
    if (!course) return null
    return course.update({
      ...(data.title !== undefined ? { title: data.title.trim() } : {}),
      ...(data.description !== undefined ? { description: data.description.trim() } : {}),
      ...(data.level !== undefined ? { level: data.level } : {}),
      ...(data.isPublished !== undefined ? { isPublished: data.isPublished } : {}),
    })
  }

  async publish(id: string): Promise<Course | null> {
    const course = await Course.findByPk(id)
    if (!course) return null
    return course.update({ isPublished: true })
  }

  async delete(id: string): Promise<boolean> {
    const deleted = await Course.destroy({ where: { id } })
    return deleted > 0
  }

  findModuleById(moduleId: string): Promise<CourseModule | null> {
    return CourseModule.findByPk(moduleId)
  }

  createModule(data: CreateModuleRecord): Promise<CourseModule> {
    return CourseModule.create({
      courseId: data.courseId,
      title: data.title.trim(),
      description: data.description?.trim() ?? null,
      position: data.position ?? 1,
    })
  }

  createLesson(data: CreateLessonRecord): Promise<Lesson> {
    return Lesson.create({
      moduleId: data.moduleId,
      title: data.title.trim(),
      content: data.content.trim(),
      videoUrl: data.videoUrl?.trim() ?? null,
      durationMinutes: data.durationMinutes ?? null,
      position: data.position ?? 1,
    })
  }
}