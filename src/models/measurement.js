// Defines valid units, operation types, and converts a DB row to a clean response object.

const VALID_UNITS = {
  LengthUnit:      ['FEET', 'INCHES', 'YARDS', 'CENTIMETERS', 'METERS', 'KILOMETERS', 'MILES'],
  VolumeUnit:      ['MILLILITER', 'LITRE', 'GALLON'],
  WeightUnit:      ['GRAM', 'KILOGRAM', 'MILLIGRAM', 'POUND', 'TONNE'],
  TemperatureUnit: ['CELSIUS', 'FAHRENHEIT', 'KELVIN'],
};

const VALID_TYPES = Object.keys(VALID_UNITS);

const OPERATIONS = ['COMPARE', 'CONVERT', 'ADD', 'SUBTRACT', 'DIVIDE'];

// Converts a MySQL row (snake_case) to a camelCase response object
const fromRow = (row) => ({
  id:                   row.id,
  thisValue:            parseFloat(row.this_value),
  thisUnit:             row.this_unit,
  thisMeasurementType:  row.this_measurement_type,
  thatValue:            parseFloat(row.that_value),
  thatUnit:             row.that_unit,
  thatMeasurementType:  row.that_measurement_type,
  operation:            row.operation,
  resultValue:          row.result_value !== null ? parseFloat(row.result_value) : null,
  resultUnit:           row.result_unit         || null,
  resultMeasurementType:row.result_measurement_type || null,
  resultString:         row.result_string       || null,
  error:                Boolean(row.is_error),
  errorMessage:         row.error_message       || null,
  createdAt:            row.created_at,
  updatedAt:            row.updated_at,
});

module.exports = { VALID_UNITS, VALID_TYPES, OPERATIONS, fromRow };