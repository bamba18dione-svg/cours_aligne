'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('course_modules', {
      id: { type: Sequelize.UUID, allowNull: false, primaryKey: true },
      course_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'courses', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      title: { type: Sequelize.STRING(160), allowNull: false },
      description: { type: Sequelize.TEXT, allowNull: true },
      position: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1 },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    })

    await queryInterface.addIndex('course_modules', ['course_id', 'position'], {
      name: 'course_modules_course_pos_idx',
    })

    await queryInterface.createTable('course_lessons', {
      id: { type: Sequelize.UUID, allowNull: false, primaryKey: true },
      module_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'course_modules', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      title: { type: Sequelize.STRING(160), allowNull: false },
      content: { type: Sequelize.TEXT, allowNull: false },
      video_url: { type: Sequelize.STRING(500), allowNull: true },
      duration_minutes: { type: Sequelize.INTEGER.UNSIGNED, allowNull: true },
      position: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1 },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    })

    await queryInterface.addIndex('course_lessons', ['module_id', 'position'], {
      name: 'course_lessons_module_pos_idx',
    })
  },

  async down(queryInterface) {
    await queryInterface.dropTable('course_lessons')
    await queryInterface.dropTable('course_modules')
  },
}