import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type Sequelize,
} from 'sequelize'
import type { CourseModule } from './course-module.model.js'

export const COURSE_LEVELS = ['debutant', 'intermediaire', 'avance'] as const
export type CourseLevel = (typeof COURSE_LEVELS)[number]

export const COURSE_CATEGORIES = ['Dev', 'Data', 'other'] as const
export type CourseCategory = (typeof COURSE_CATEGORIES)[number]

export class Course extends Model<InferAttributes<Course>, InferCreationAttributes<Course>> {
  declare id: CreationOptional<string>
  declare teacherId: string
  declare title: string
  declare description: string
  declare level: CreationOptional<CourseLevel>
  declare category: CreationOptional<CourseCategory>
  declare isPublished: CreationOptional<boolean>
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  declare modules?: CourseModule[]
  declare teacher?: { id: string; name: string; email: string }
  declare enrollments?: { id: string }[]

  static initModel(sequelize: Sequelize): typeof Course {
    Course.init(
      {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        teacherId: { type: DataTypes.UUID, allowNull: false, field: 'teacher_id' },
        title: { type: DataTypes.STRING(160), allowNull: false },
        description: { type: DataTypes.TEXT, allowNull: false },
        level: {
          type: DataTypes.ENUM(...COURSE_LEVELS),
          allowNull: false,
          defaultValue: 'debutant',
        },
        category: {
          type: DataTypes.ENUM(...COURSE_CATEGORIES),
          allowNull: false,
          defaultValue: 'Dev',
        },
        isPublished: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: 'is_published',
        },
        createdAt: { type: DataTypes.DATE, allowNull: false, field: 'created_at' },
        updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updated_at' },
      },
      { sequelize, tableName: 'courses', modelName: 'Course', underscored: true },
    )
    return Course
  }

  toSafeJSON() {
    const lessons = this.modules ? this.modules.flatMap((mod) => mod.lessons ?? []) : []
    const durationMinutes = lessons.reduce((sum, lesson) => sum + (lesson.durationMinutes ?? 0), 0)

    return {
      id: this.id,
      teacher_id: this.teacherId,
      title: this.title,
      description: this.description,
      level: this.level,
      category: this.category,
      is_published: this.isPublished,
      ...(this.teacher
        ? {
            teacher: {
              id: this.teacher.id,
              name: this.teacher.name,
              email: this.teacher.email,
            },
          }
        : {}),
      ...(this.modules
        ? {
            modules_count: this.modules.length,
            lessons_count: lessons.length,
            duration_minutes: durationMinutes,
            modules: this.modules.map((mod) => mod.toSafeJSON()),
          }
        : {}),
      ...(this.enrollments ? { enrollments_count: this.enrollments.length } : {}),
      created_at: this.createdAt,
      updated_at: this.updatedAt,
    }
  }
}