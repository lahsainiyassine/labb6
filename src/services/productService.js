const pool = require('../config/db');
const productRepo = require('../repositories/productRepository');
const categoryRepo = require('../repositories/categoryRepository');

async function listProducts() {
  return await productRepo.getAll();
}

async function getProduct(id) {
  const product = await productRepo.getById(id);
  if (!product) throw new Error('Product not found');
  return product;
}

async function ensureCategoryExists(categoryId) {
  if (categoryId !== undefined && categoryId !== null && categoryId !== '') {
    const cat = await categoryRepo.getById(categoryId);
    if (!cat) throw new Error('Invalid category_id');
  }
}

async function createProduct(data) {
  await ensureCategoryExists(data.category_id);
  return await productRepo.create(data);
}

async function updateProduct(id, data) {
  const existing = await productRepo.getById(id);
  if (!existing) throw new Error('Product not found');
  await ensureCategoryExists(data.category_id);
  return await productRepo.update(id, data);
}

async function deleteProduct(id) {
  const existing = await productRepo.getById(id);
  if (!existing) throw new Error('Product not found');
  await productRepo.remove(id);
}

async function searchProducts(filters) {
  return await productRepo.search(filters);
}

/**
 * Crée un produit et sa catégorie (si absente) dans une transaction MySQL atomique.
 */
async function createProductWithCategory(product, categoryName) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    let categoryId = null;
    const trimmedCategoryName = typeof categoryName === 'string' ? categoryName.trim() : '';

    if (trimmedCategoryName) {
      const [catRows] = await connection.execute(
        'SELECT id FROM categories WHERE name = ?',
        [trimmedCategoryName]
      );
      if (catRows.length) {
        categoryId = catRows[0].id;
      } else {
        const [catResult] = await connection.execute(
          'INSERT INTO categories (name) VALUES (?)',
          [trimmedCategoryName]
        );
        categoryId = catResult.insertId;
      }
    }

    const price = Number(product.price);
    const [result] = await connection.execute(
      'INSERT INTO products (name, price, category_id) VALUES (?, ?, ?)',
      [product.name, price, categoryId]
    );

    await connection.commit();
    return {
      id: result.insertId,
      name: product.name,
      price,
      category_id: categoryId,
    };
  } catch (e) {
    await connection.rollback();
    throw e;
  } finally {
    connection.release();
  }
}

module.exports = {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  searchProducts,
  createProductWithCategory,
};
