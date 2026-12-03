const pool = require('../config/db');

async function getAll() {
  const [rows] = await pool.query('SELECT * FROM categories ORDER BY id ASC');
  return rows;
}

async function getById(id) {
  const [rows] = await pool.query('SELECT * FROM categories WHERE id = ?', [Number(id)]);
  return rows[0] || null;
}

async function create(category) {
  const [result] = await pool.execute('INSERT INTO categories (name) VALUES (?)', [category.name]);
  return { id: result.insertId, name: category.name };
}

async function update(id, category) {
  const categoryId = Number(id);
  await pool.execute('UPDATE categories SET name = ? WHERE id = ?', [category.name, categoryId]);
  return { id: categoryId, name: category.name };
}

async function remove(id) {
  await pool.execute('DELETE FROM categories WHERE id = ?', [Number(id)]);
}

module.exports = { getAll, getById, create, update, remove };
