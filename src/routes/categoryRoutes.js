const express = require('express');
const categoryController = require('../controllers/categoryController');
const { idParamRule, categoryRules, validate } = require('../middlewares/validation');

const router = express.Router();

router.get('/', categoryController.getAll);
router.get('/:id', idParamRule, validate, categoryController.getOne);
router.post('/', categoryRules, validate, categoryController.create);
router.put('/:id', idParamRule, categoryRules, validate, categoryController.update);
router.delete('/:id', idParamRule, validate, categoryController.remove);

module.exports = router;
