const pool = require('../config/db');

const ALLOWED_SORT_FIELDS = {
  id: 'id',
  name: 'name',
  price: 'price',
  category_id: 'category_id',
};

function normalizeCategoryId(categoryId) {
  if (categoryId === undefined || categoryId === null || categoryId === '') {
    return null;
  }
  return Number(categoryId);
}

function resolveSortClause(sort = 'name', order = 'ASC') {
  let rawField = String(sort || 'name').trim();
  let direction = String(order || 'ASC').trim().toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  if (rawField.startsWith('-')) {
    rawField = rawField.slice(1);
    direction = 'DESC';
  } else if (rawField.includes(':')) {
    const [fieldPart, dirPart] = rawField.split(':');
    rawField = fieldPart;
    if (dirPart && dirPart.toUpperCase() === 'DESC') {
      direction = 'DESC';
    } else if (dirPart && dirPart.toUpperCase() === 'ASC') {
      direction = 'ASC';
    }
  }

  const column = ALLOWED_SORT_FIELDS[rawField];
  if (!column) {
    throw new Error(`Invalid sort field: ${rawField}. Allowed fields: ${Object.keys(ALLOWED_SORT_FIELDS).join(', ')}`);
  }

  return `${column} ${direction}`;
}

async function getAll() {
  const [rows] = await pool.query('SELECT * FROM products ORDER BY id ASC');
  return rows;
}

async function getById(id) {
  const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [Number(id)]);
  return rows[0] || null;
}

async function create(product) {
  const name = product.name;
  const price = Number(product.price);
  const category_id = normalizeCategoryId(product.category_id);

  const [result] = await pool.execute(
    'INSERT INTO products (name, price, category_id) VALUES (?, ?, ?)',
    [name, price, category_id]
  );

  return { id: result.insertId, name, price, category_id };
}

async function update(id, product) {
  const productId = Number(id);
  const name = product.name;
  const price = Number(product.price);
  const category_id = normalizeCategoryId(product.category_id);

  await pool.execute(
    'UPDATE products SET name = ?, price = ?, category_id = ? WHERE id = ?',
    [name, price, category_id, productId]
  );

  return { id: productId, name, price, category_id };
}

async function remove(id) {
  await pool.execute('DELETE FROM products WHERE id = ?', [Number(id)]);
}

async function search({
  name,
  minPrice,
  maxPrice,
  categoryId,
  limit = 10,
  offset = 0,
  sort = 'name',
  order = 'ASC',
}) {
  let sql = 'SELECT * FROM products WHERE 1=1';
  const params = [];

  if (name !== undefined && name !== '') {
    sql += ' AND name LIKE ?';
    params.push(`%${name}%`);
  }
  if (minPrice !== undefined && minPrice !== '') {
    sql += ' AND price >= ?';
    params.push(Number(minPrice));
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    sql += ' AND price <= ?';
    params.push(Number(maxPrice));
  }
  if (categoryId !== undefined && categoryId !== '') {
    sql += ' AND category_id = ?';
    params.push(Number(categoryId));
  }

  const orderBy = resolveSortClause(sort, order);
  const parsedLimit = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
  const parsedOffset = Math.max(parseInt(offset, 10) || 0, 0);

  sql += ` ORDER BY ${orderBy} LIMIT ? OFFSET ?`;
  params.push(parsedLimit, parsedOffset);

  const [rows] = await pool.execute(sql, params);
  return rows;
}

module.exports = { getAll, getById, create, update, remove, search };
