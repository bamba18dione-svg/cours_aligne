'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('enrollments', {
      id: { type: Sequelize.UUID, allowNull: false, primaryKey: true },
      course_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'courses', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      status: {
        type: Sequelize.ENUM('active', 'completed'),
        allowNull: false,
        defaultValue: 'active',
      },
      progress_percent: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      },
      completed_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    })

    await queryInterface.addIndex('enrollments', ['course_id', 'user_id'], {
      unique: true,
      name: 'enrollments_course_user_uq',
    })
    await queryInterface.addIndex('enrollments', ['user_id'], {
      name: 'enrollments_user_idx',
    })

    await queryInterface.createTable('lesson_progresses', {
      id: { type: Sequelize.UUID, allowNull: false, primaryKey: true },
      enrollment_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'enrollments', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      lesson_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'course_lessons', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      is_completed: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      completed_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    })

    await queryInterface.addIndex('lesson_progresses', ['enrollment_id', 'lesson_id'], {
      unique: true,
      name: 'lesson_progress_enrollment_lesson_uq',
    })
  },

  async down(queryInterface) {
    await queryInterface.dropTable('lesson_progresses')
    await queryInterface.dropTable('enrollments')
  },
}