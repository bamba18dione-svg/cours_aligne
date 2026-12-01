import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type Sequelize,
} from 'sequelize'
import type { Course } from '../courses/course.model.js'
import type { User } from '../users/user.model.js'
import type { LessonProgress } from './lesson-progress.model.js'

export const ENROLLMENT_STATUSES = ['active', 'completed'] as const
export type EnrollmentStatus = (typeof ENROLLMENT_STATUSES)[number]

export class Enrollment extends Model<
  InferAttributes<Enrollment>,
  InferCreationAttributes<Enrollment>
> {
  declare id: CreationOptional<string>
  declare courseId: string
  declare userId: string
  declare status: CreationOptional<EnrollmentStatus>
  declare progressPercent: CreationOptional<number>
  declare completedAt: CreationOptional<Date | null>
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  declare course?: Course
  declare user?: User
  declare lessonProgresses?: LessonProgress[]

  static initModel(sequelize: Sequelize): typeof Enrollment {
    Enrollment.init(
      {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        courseId: { type: DataTypes.UUID, allowNull: false, field: 'course_id' },
        userId: { type: DataTypes.UUID, allowNull: false, field: 'user_id' },
        status: {
          type: DataTypes.ENUM(...ENROLLMENT_STATUSES),
          allowNull: false,
          defaultValue: 'active',
        },
        progressPercent: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
          field: 'progress_percent',
        },
        completedAt: { type: DataTypes.DATE, allowNull: true, field: 'completed_at' },
        createdAt: { type: DataTypes.DATE, allowNull: false, field: 'created_at' },
        updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updated_at' },
      },
      { sequelize, tableName: 'enrollments', modelName: 'Enrollment', underscored: true },
    )
    return Enrollment
  }

  toSafeJSON() {
    return {
      id: this.id,
      course_id: this.courseId,
      user_id: this.userId,
      status: this.status,
      progress_percent: this.progressPercent,
      completed_at: this.completedAt ?? null,
      ...(this.course ? { course: this.course.toSafeJSON() } : {}),
      ...(this.user ? { user: this.user.toSafeJSON() } : {}),
      ...(this.lessonProgresses
        ? { lesson_progresses: this.lessonProgresses.map((item) => item.toSafeJSON()) }
        : {}),
      created_at: this.createdAt,
      updated_at: this.updatedAt,
    }
  }
}