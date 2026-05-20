// Business logic for all quantity operations.
// Each method runs the calculation, then saves the result (success or error) to the DB.

const repo       = require('../repositories/measurementRepository');
const conversion = require('./conversionService');

// Saves result to DB and returns it. Called after every operation.
const saveAndReturn = async (data) => {
  try { return await repo.save(data); }
  catch (err) { console.error('DB save failed:', err.message); return data; }
};

const compare = async (thisQty, thatQty) => {
  const base = { thisValue: thisQty.value, thisUnit: thisQty.unit, thisMeasurementType: thisQty.measurementType,
                 thatValue: thatQty.value, thatUnit: thatQty.unit, thatMeasurementType: thatQty.measurementType,
                 operation: 'COMPARE' };
  try {
    conversion.ensureSameType(thisQty, thatQty, 'compare');
    const equal = Math.abs(conversion.toBase(thisQty) - conversion.toBase(thatQty)) < 0.000001;
    return await saveAndReturn({ ...base, resultString: String(equal), error: false });
  } catch (err) {
    return await saveAndReturn({ ...base, error: true, errorMessage: err.message });
  }
};

const convert = async (thisQty, thatQty) => {
  const base = { thisValue: thisQty.value, thisUnit: thisQty.unit, thisMeasurementType: thisQty.measurementType,
                 thatValue: thatQty.value, thatUnit: thatQty.unit, thatMeasurementType: thatQty.measurementType,
                 operation: 'CONVERT' };
  try {
    conversion.ensureSameType(thisQty, thatQty, 'convert');
    const resultValue = conversion.fromBase(conversion.toBase(thisQty), thatQty.unit, thisQty.measurementType);
    return await saveAndReturn({ ...base, resultValue, resultUnit: thatQty.unit,
                                 resultMeasurementType: thisQty.measurementType, error: false });
  } catch (err) {
    return await saveAndReturn({ ...base, error: true, errorMessage: err.message });
  }
};

const add = async (thisQty, thatQty, targetQty = null) => {
  const outputUnit = targetQty ? targetQty.unit : thisQty.unit;
  const base = { thisValue: thisQty.value, thisUnit: thisQty.unit, thisMeasurementType: thisQty.measurementType,
                 thatValue: thatQty.value, thatUnit: thatQty.unit, thatMeasurementType: thatQty.measurementType,
                 operation: 'ADD' };
  try {
    conversion.ensureSameType(thisQty, thatQty, 'add');
    const sum = conversion.toBase(thisQty) + conversion.toBase(thatQty);
    const resultValue = conversion.fromBase(sum, outputUnit, thisQty.measurementType);
    return await saveAndReturn({ ...base, resultValue, resultUnit: outputUnit,
                                 resultMeasurementType: thisQty.measurementType, error: false });
  } catch (err) {
    return await saveAndReturn({ ...base, error: true, errorMessage: err.message });
  }
};

const subtract = async (thisQty, thatQty, targetQty = null) => {
  const outputUnit = targetQty ? targetQty.unit : thisQty.unit;
  const base = { thisValue: thisQty.value, thisUnit: thisQty.unit, thisMeasurementType: thisQty.measurementType,
                 thatValue: thatQty.value, thatUnit: thatQty.unit, thatMeasurementType: thatQty.measurementType,
                 operation: 'SUBTRACT' };
  try {
    conversion.ensureSameType(thisQty, thatQty, 'subtract');
    const diff = conversion.toBase(thisQty) - conversion.toBase(thatQty);
    const resultValue = conversion.fromBase(diff, outputUnit, thisQty.measurementType);
    return await saveAndReturn({ ...base, resultValue, resultUnit: outputUnit,
                                 resultMeasurementType: thisQty.measurementType, error: false });
  } catch (err) {
    return await saveAndReturn({ ...base, error: true, errorMessage: err.message });
  }
};

const divide = async (thisQty, thatQty) => {
  const base = { thisValue: thisQty.value, thisUnit: thisQty.unit, thisMeasurementType: thisQty.measurementType,
                 thatValue: thatQty.value, thatUnit: thatQty.unit, thatMeasurementType: thatQty.measurementType,
                 operation: 'DIVIDE' };
  try {
    conversion.ensureSameType(thisQty, thatQty, 'divide');
    const divisor = conversion.toBase(thatQty);
    if (Math.abs(divisor) < 0.000001) throw new Error('Divide by zero');
    const resultValue = conversion.toBase(thisQty) / divisor;
    return await saveAndReturn({ ...base, resultValue, resultUnit: thisQty.unit,
                                 resultMeasurementType: thisQty.measurementType, error: false });
  } catch (err) {
    return await saveAndReturn({ ...base, error: true, errorMessage: err.message });
  }
};

const getHistory     = (operation) => repo.findByOperation(operation);
const getByType      = (type)      => repo.findByType(type);
const getCount       = (operation) => repo.countSuccess(operation);
const getErrorHistory = ()         => repo.findErrors();

module.exports = { compare, convert, add, subtract, divide, getHistory, getByType, getCount, getErrorHistory };