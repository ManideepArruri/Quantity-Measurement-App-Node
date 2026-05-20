// Validates incoming request bodies before they reach the controller.
// Returns 400 with a clear message if anything is wrong.

const { VALID_UNITS, VALID_TYPES } = require('../models/measurement');

// Validates a single quantity object { value, unit, measurementType }
const validateQuantity = (qty, fieldName) => {
  if (qty === undefined || qty === null) return `${fieldName} is required`;
  if (qty.value === undefined || qty.value === null) return `${fieldName}.value is required`;
  if (isNaN(parseFloat(qty.value))) return `${fieldName}.value must be a number`;
  if (!qty.unit) return `${fieldName}.unit is required`;
  if (!qty.measurementType) return `${fieldName}.measurementType is required`;
  if (!VALID_TYPES.includes(qty.measurementType)) {
    return `${fieldName}.measurementType must be one of: ${VALID_TYPES.join(', ')}`;
  }
  const validUnits = VALID_UNITS[qty.measurementType];
  if (!validUnits.includes(qty.unit.toUpperCase())) {
    return `${fieldName}.unit "${qty.unit}" is not valid for "${qty.measurementType}". Valid: ${validUnits.join(', ')}`;
  }
  return null;
};

// Middleware: validates thisQuantityDTO and thatQuantityDTO
const validateTwoQuantities = (req, res, next) => {
  const { thisQuantityDTO, thatQuantityDTO } = req.body;
  const error = validateQuantity(thisQuantityDTO, 'thisQuantityDTO')
             || validateQuantity(thatQuantityDTO, 'thatQuantityDTO');
  if (error) return res.status(400).json({ status: 400, message: error });
  next();
};

// Middleware: validates all three (for add/subtract with target unit)
const validateThreeQuantities = (req, res, next) => {
  const { thisQuantityDTO, thatQuantityDTO, targetQuantityDTO } = req.body;
  const error = validateQuantity(thisQuantityDTO,  'thisQuantityDTO')
             || validateQuantity(thatQuantityDTO,  'thatQuantityDTO')
             || validateQuantity(targetQuantityDTO, 'targetQuantityDTO');
  if (error) return res.status(400).json({ status: 400, message: error });
  next();
};

module.exports = { validateTwoQuantities, validateThreeQuantities };