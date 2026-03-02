
const fs = require('fs');
const path = require('path');
const { sequelize } = require('../config/database');

require('dotenv').config();

const migrationPath = process.argv[2] || 'src/migrations/002_add_boards_status_column.sql';
const fullPath = path.isAbsolute(migrationPath) ? migrationPath : path.join(process.cwd(), migrationPath);

async function run() {
  if (!fs.existsSync(fullPath)) {
    console.error('Файл миграции не найден:', fullPath);
    process.exit(1);
  }
  const sql = fs.readFileSync(fullPath, 'utf8');
  try {
    await sequelize.authenticate();
    await sequelize.query(sql);
    console.log('Миграция выполнена:', path.basename(fullPath));
  } catch (err) {
    console.error('Ошибка миграции:', err.message);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

run();
