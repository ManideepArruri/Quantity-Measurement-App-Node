// Maps every API endpoint to its controller function and validation middleware.

const express  = require('express');
const router   = express.Router();
const ctrl     = require('../controllers/measurementController');
const { validateTwoQuantities, validateThreeQuantities } = require('../middleware/validate');

// POST — operations
router.post('/compare',                   validateTwoQuantities,   ctrl.compare);
router.post('/convert',                   validateTwoQuantities,   ctrl.convert);
router.post('/add',                       validateTwoQuantities,   ctrl.add);
router.post('/add-with-target-unit',      validateThreeQuantities, ctrl.addWithTarget);
router.post('/subtract',                  validateTwoQuantities,   ctrl.subtract);
router.post('/subtract-with-target-unit', validateThreeQuantities, ctrl.subtractWithTarget);
router.post('/divide',                    validateTwoQuantities,   ctrl.divide);

// GET — history and analytics
router.get('/history/operation/:operation', ctrl.getHistory);
router.get('/history/type/:type',           ctrl.getByType);
router.get('/count/:operation',             ctrl.getCount);
router.get('/history/errored',              ctrl.getErrorHistory);

module.exports = router;