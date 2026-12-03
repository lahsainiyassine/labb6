const productService = require('../services/productService');

async function getAll(req, res, next) {
  try {
    const products = await productService.listProducts();
    res.json(products);
  } catch (err) {
    next(err);
  }
}

async function getOne(req, res, next) {
  try {
    const product = await productService.getProduct(req.params.id);
    res.json(product);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const product = await productService.createProduct(req.body);
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const product = await productService.updateProduct(req.params.id, req.body);
    res.json(product);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    await productService.deleteProduct(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

async function search(req, res, next) {
  try {
    const { name, minPrice, maxPrice, categoryId, limit, offset, sort, order } = req.query;
    const products = await productService.searchProducts({
      name,
      minPrice,
      maxPrice,
      categoryId,
      limit,
      offset,
      sort,
      order,
    });
    res.json(products);
  } catch (err) {
    next(err);
  }
}

async function createWithCategory(req, res, next) {
  try {
    const productPayload = req.body.product || {
      name: req.body.name,
      price: req.body.price,
    };
    const categoryName = req.body.categoryName ?? req.body.category_name;
    const product = await productService.createProductWithCategory(productPayload, categoryName);
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAll,
  getOne,
  create,
  update,
  remove,
  search,
  createWithCategory,
};
