const { body, param, query, validationResult } = require('express-validator');

const idParamRule = [
  param('id').isInt({ gt: 0 }).withMessage('id must be a positive integer'),
];

const productRules = [
  body('name')
    .isString()
    .trim()
    .isLength({ min: 3 })
    .withMessage('Name must be at least 3 chars'),
  body('price')
    .isFloat({ gt: 0 })
    .withMessage('Price must be positive'),
  body('category_id')
    .optional({ values: 'null' })
    .isInt({ gt: 0 })
    .withMessage('category_id must be a positive integer'),
];

const productWithCategoryRules = [
  body('name')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 3 })
    .withMessage('Name must be at least 3 chars'),
  body('product.name')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 3 })
    .withMessage('Product name must be at least 3 chars'),
  body('price')
    .optional()
    .isFloat({ gt: 0 })
    .withMessage('Price must be positive'),
  body('product.price')
    .optional()
    .isFloat({ gt: 0 })
    .withMessage('Product price must be positive'),
  body().custom((value) => {
    const productName = value?.product?.name ?? value?.name;
    const productPrice = value?.product?.price ?? value?.price;
    if (typeof productName !== 'string' || productName.trim().length < 3) {
      throw new Error('Name must be at least 3 chars');
    }
    if (productPrice === undefined || Number.isNaN(Number(productPrice)) || Number(productPrice) <= 0) {
      throw new Error('Price must be positive');
    }
    return true;
  }),
  body('categoryName')
    .optional({ values: 'null' })
    .isString()
    .trim()
    .isLength({ min: 2 })
    .withMessage('categoryName must be at least 2 chars'),
];

const categoryRules = [
  body('name')
    .isString()
    .trim()
    .isLength({ min: 2 })
    .withMessage('Category name too short'),
];

const searchProductRules = [
  query('minPrice').optional({ values: 'falsy' }).isFloat({ min: 0 }).withMessage('minPrice must be >= 0'),
  query('maxPrice').optional({ values: 'falsy' }).isFloat({ min: 0 }).withMessage('maxPrice must be >= 0'),
  query('categoryId').optional({ values: 'falsy' }).isInt({ gt: 0 }).withMessage('categoryId must be a positive integer'),
  query('limit').optional({ values: 'falsy' }).isInt({ min: 1, max: 100 }).withMessage('limit must be between 1 and 100'),
  query('offset').optional({ values: 'falsy' }).isInt({ min: 0 }).withMessage('offset must be >= 0'),
];

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  return next();
}

module.exports = {
  idParamRule,
  productRules,
  productWithCategoryRules,
  categoryRules,
  searchProductRules,
  validate,
};
