process.env.NODE_ENV = 'test';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../index');
const pool = require('../src/config/db');

let server;
let baseUrl;
const createdProductIds = [];
const createdCategoryIds = [];

async function request(method, path, body) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }
  const res = await fetch(`${baseUrl}${path}`, options);
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { status: res.status, headers: res.headers, data };
}

describe('LAB 6 - Product API integration tests', () => {
  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    for (const id of createdProductIds) {
      await pool.execute('DELETE FROM products WHERE id = ?', [id]);
    }
    for (const id of createdCategoryIds) {
      await pool.execute('DELETE FROM categories WHERE id = ?', [id]);
    }
    await new Promise((resolve) => server.close(resolve));
    await pool.end();
  });

  it('GET / serves interactive explorer HTML', async () => {
    const res = await request('GET', '/');
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /text\/html/);
    assert.match(String(res.data), /LAB 6/);
  });

  it('GET /api/health returns database ok', async () => {
    const res = await request('GET', '/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.data.status, 'ok');
    assert.equal(res.data.database, 'lab_product');
  });

  it('GET /api/products returns seeded products and GET /api/products/:id handles 200 & 404', async () => {
    const listRes = await request('GET', '/api/products');
    assert.equal(listRes.status, 200);
    assert.ok(Array.isArray(listRes.data));
    assert.ok(listRes.data.length >= 3);

    const oneRes = await request('GET', '/api/products/1');
    assert.equal(oneRes.status, 200);
    assert.equal(oneRes.data.name, 'Smartphone');

    const missingRes = await request('GET', '/api/products/999999');
    assert.equal(missingRes.status, 404);
  });

  it('POST /api/products validates input and creates products', async () => {
    const badValidation = await request('POST', '/api/products', { name: 'ab', price: -10 });
    assert.equal(badValidation.status, 400);
    assert.ok(Array.isArray(badValidation.data.errors));

    const badCategory = await request('POST', '/api/products', {
      name: 'Produit Invalide',
      price: 25,
      category_id: 999999,
    });
    assert.equal(badCategory.status, 400);
    assert.match(badCategory.data.error, /Invalid category_id/);

    const created = await request('POST', '/api/products', {
      name: 'Casque audio',
      price: 59.99,
      category_id: 1,
    });
    assert.equal(created.status, 201);
    assert.ok(created.data.id);
    assert.equal(created.data.name, 'Casque audio');
    assert.equal(Number(created.data.price), 59.99);
    createdProductIds.push(created.data.id);

    const noCat = await request('POST', '/api/products', {
      name: 'Cable USB-C',
      price: 9.99,
    });
    assert.equal(noCat.status, 201);
    assert.equal(noCat.data.category_id, null);
    createdProductIds.push(noCat.data.id);
  });

  it('PUT and DELETE /api/products/:id work properly', async () => {
    const created = await request('POST', '/api/products', {
      name: 'Souris',
      price: 29.99,
      category_id: 1,
    });
    assert.equal(created.status, 201);
    const id = created.data.id;

    const updated = await request('PUT', `/api/products/${id}`, {
      name: 'Souris Sans Fil',
      price: 39.99,
      category_id: 1,
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.name, 'Souris Sans Fil');

    const delRes = await request('DELETE', `/api/products/${id}`);
    assert.equal(delRes.status, 204);

    const afterDel = await request('GET', `/api/products/${id}`);
    assert.equal(afterDel.status, 404);
  });

  it('GET /api/products/search supports filtering, sorting, pagination and rejects invalid sort', async () => {
    const searchRes = await request(
      'GET',
      '/api/products/search?name=Smart&minPrice=100&maxPrice=1000&categoryId=1&sort=price&order=DESC&limit=5&offset=0'
    );
    assert.equal(searchRes.status, 200);
    assert.ok(searchRes.data.some((p) => p.name === 'Smartphone'));

    const pageRes = await request('GET', '/api/products/search?sort=id&order=ASC&limit=1&offset=1');
    assert.equal(pageRes.status, 200);
    assert.equal(pageRes.data.length, 1);

    const badSort = await request('GET', '/api/products/search?sort=id;DROP%20TABLE%20products');
    assert.equal(badSort.status, 400);
  });

  it('POST /api/products/with-category executes atomic transaction and reuses existing category', async () => {
    const uniqueCat = `TestCat_${Date.now()}`;
    const first = await request('POST', '/api/products/with-category', {
      name: 'Clavier Test',
      price: 89.9,
      categoryName: uniqueCat,
    });
    assert.equal(first.status, 201);
    assert.ok(first.data.id);
    assert.ok(first.data.category_id);
    createdProductIds.push(first.data.id);
    createdCategoryIds.push(first.data.category_id);

    const second = await request('POST', '/api/products/with-category', {
      name: 'Tapis Test',
      price: 19.9,
      categoryName: uniqueCat,
    });
    assert.equal(second.status, 201);
    assert.equal(second.data.category_id, first.data.category_id);
    createdProductIds.push(second.data.id);
  });

  it('Categories CRUD prevents deleting category with linked products and deletes unlinked ones', async () => {
    const uniqueCat = `CatDelete_${Date.now()}`;
    const catRes = await request('POST', '/api/categories', { name: uniqueCat });
    assert.equal(catRes.status, 201);
    const catId = catRes.data.id;
    createdCategoryIds.push(catId);

    const dupRes = await request('POST', '/api/categories', { name: uniqueCat });
    assert.equal(dupRes.status, 409);

    const updRes = await request('PUT', `/api/categories/${catId}`, { name: `${uniqueCat}_Updated` });
    assert.equal(updRes.status, 200);
    assert.equal(updRes.data.name, `${uniqueCat}_Updated`);

    const prodRes = await request('POST', '/api/products', {
      name: 'Produit Lie',
      price: 15.5,
      category_id: catId,
    });
    assert.equal(prodRes.status, 201);
    const prodId = prodRes.data.id;
    createdProductIds.push(prodId);

    const blockedDel = await request('DELETE', `/api/categories/${catId}`);
    assert.equal(blockedDel.status, 400);
    assert.match(blockedDel.data.error, /linked products/);

    const delProd = await request('DELETE', `/api/products/${prodId}`);
    assert.equal(delProd.status, 204);

    const allowedDel = await request('DELETE', `/api/categories/${catId}`);
    assert.equal(allowedDel.status, 204);

    const missingDel = await request('DELETE', `/api/categories/${catId}`);
    assert.equal(missingDel.status, 404);
  });
});
