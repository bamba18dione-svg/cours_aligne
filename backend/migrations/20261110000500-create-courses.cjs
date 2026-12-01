'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('courses', {
      id: { type: Sequelize.UUID, allowNull: false, primaryKey: true },
      teacher_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      title: { type: Sequelize.STRING(160), allowNull: false },
      description: { type: Sequelize.TEXT, allowNull: false },
      level: {
        type: Sequelize.ENUM('debutant', 'intermediaire', 'avance'),
        allowNull: false,
        defaultValue: 'debutant',
      },
      category: {
        type: Sequelize.ENUM('Dev', 'Data', 'other'),
        allowNull: false,
        defaultValue: 'Dev',
      },
      is_published: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    })

    await queryInterface.addIndex('courses', ['teacher_id'], { name: 'courses_teacher_idx' })
    await queryInterface.addIndex('courses', ['is_published', 'level'], {
      name: 'courses_published_level_idx',
    })
  },

  async down(queryInterface) {
    await queryInterface.dropTable('courses')
  },
}