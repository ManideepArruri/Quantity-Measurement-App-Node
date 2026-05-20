// Handles all unit conversions.
// Base units: INCHES (length), MILLILITER (volume), GRAM (weight), CELSIUS (temperature)

const { AppError } = require('../middleware/errorHandler');

const TO_BASE = {
  LengthUnit: {
    INCHES: v => v, FEET: v => v * 12, YARDS: v => v * 36,
    CENTIMETERS: v => v / 2.54, METERS: v => v / 2.54 * 100,
    KILOMETERS: v => v / 2.54 * 100000, MILES: v => v * 63360,
  },
  VolumeUnit: {
    MILLILITER: v => v, LITRE: v => v * 1000, GALLON: v => v * 3785.41,
  },
  WeightUnit: {
    GRAM: v => v, KILOGRAM: v => v * 1000, MILLIGRAM: v => v / 1000,
    POUND: v => v * 453.592, TONNE: v => v * 1_000_000,
  },
  TemperatureUnit: {
    CELSIUS: v => v, FAHRENHEIT: v => (v - 32) * 5 / 9, KELVIN: v => v - 273.15,
  },
};

const FROM_BASE = {
  LengthUnit: {
    INCHES: v => v, FEET: v => v / 12, YARDS: v => v / 36,
    CENTIMETERS: v => v * 2.54, METERS: v => v * 2.54 / 100,
    KILOMETERS: v => v * 2.54 / 100000, MILES: v => v / 63360,
  },
  VolumeUnit: {
    MILLILITER: v => v, LITRE: v => v / 1000, GALLON: v => v / 3785.41,
  },
  WeightUnit: {
    GRAM: v => v, KILOGRAM: v => v / 1000, MILLIGRAM: v => v * 1000,
    POUND: v => v / 453.592, TONNE: v => v / 1_000_000,
  },
  TemperatureUnit: {
    CELSIUS: v => v, FAHRENHEIT: v => v * 9 / 5 + 32, KELVIN: v => v + 273.15,
  },
};

const toBase = (qty) => {
  const fn = TO_BASE[qty.measurementType]?.[qty.unit.toUpperCase()];
  if (!fn) throw new AppError(`Unknown unit "${qty.unit}" for type "${qty.measurementType}"`);
  return fn(parseFloat(qty.value));
};

const fromBase = (baseValue, unit, measurementType) => {
  const fn = FROM_BASE[measurementType]?.[unit.toUpperCase()];
  if (!fn) throw new AppError(`Unknown unit "${unit}" for type "${measurementType}"`);
  return fn(baseValue);
};

const ensureSameType = (a, b, op) => {
  if (a.measurementType !== b.measurementType) {
    throw new AppError(
      `${op}: cannot operate on "${a.measurementType}" and "${b.measurementType}"`
    );
  }
};

module.exports = { toBase, fromBase, ensureSameType };