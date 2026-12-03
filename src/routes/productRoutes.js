const express = require('express');
const productController = require('../controllers/productController');
const {
  idParamRule,
  productRules,
  productWithCategoryRules,
  searchProductRules,
  validate,
} = require('../middlewares/validation');

const router = express.Router();

router.get('/', productController.getAll);
router.get('/search', searchProductRules, validate, productController.search);
router.post('/with-category', productWithCategoryRules, validate, productController.createWithCategory);
router.get('/:id', idParamRule, validate, productController.getOne);
router.post('/', productRules, validate, productController.create);
router.put('/:id', idParamRule, productRules, validate, productController.update);
router.delete('/:id', idParamRule, validate, productController.remove);

module.exports = router;
