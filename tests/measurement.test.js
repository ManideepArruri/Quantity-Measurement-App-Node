// Tests all API endpoints using Supertest (sends real HTTP requests to the app).
// The DB calls in the service are mocked so no MySQL connection is needed.

const request = require('supertest');
const app     = require('../src/app');

// Mock the entire service so tests don't need a real DB
jest.mock('../src/services/measurementService', () => ({
  compare: jest.fn(),
  convert: jest.fn(),
  add:     jest.fn(),
  subtract:jest.fn(),
  divide:  jest.fn(),
  getHistory:     jest.fn(),
  getByType:      jest.fn(),
  getCount:       jest.fn(),
  getErrorHistory:jest.fn(),
}));

const service = require('../src/services/measurementService');

// Reusable request bodies
const FEET_INCHES = {
  thisQuantityDTO: { value: 1.0,  unit: 'FEET',   measurementType: 'LengthUnit' },
  thatQuantityDTO: { value: 12.0, unit: 'INCHES',  measurementType: 'LengthUnit' },
};
const CELSIUS_FAHRENHEIT = {
  thisQuantityDTO: { value: 100.0, unit: 'CELSIUS',    measurementType: 'TemperatureUnit' },
  thatQuantityDTO: { value: 0.0,   unit: 'FAHRENHEIT', measurementType: 'TemperatureUnit' },
};

// ── COMPARE ───────────────────────────────────────────────────────────────────
describe('POST /api/v1/quantities/compare', () => {
  test('returns true when 1 foot equals 12 inches', async () => {
    service.compare.mockResolvedValue({ operation: 'COMPARE', resultString: 'true', error: false });

    const res = await request(app).post('/api/v1/quantities/compare').send(FEET_INCHES);

    expect(res.status).toBe(200);
    expect(res.body.resultString).toBe('true');
    expect(res.body.error).toBe(false);
  });

  test('returns 400 when measurementType is invalid', async () => {
    const res = await request(app).post('/api/v1/quantities/compare').send({
      thisQuantityDTO: { value: 1, unit: 'FEET', measurementType: 'InvalidType' },
      thatQuantityDTO: { value: 12, unit: 'INCHES', measurementType: 'LengthUnit' },
    });
    expect(res.status).toBe(400);
  });

  test('returns 400 when unit is wrong for type', async () => {
    const res = await request(app).post('/api/v1/quantities/compare').send({
      thisQuantityDTO: { value: 1, unit: 'KILOGRAM', measurementType: 'LengthUnit' },
      thatQuantityDTO: { value: 12, unit: 'INCHES', measurementType: 'LengthUnit' },
    });
    expect(res.status).toBe(400);
  });
});

// ── CONVERT ───────────────────────────────────────────────────────────────────
describe('POST /api/v1/quantities/convert', () => {
  test('converts 100°C to 212°F', async () => {
    service.convert.mockResolvedValue({ operation: 'CONVERT', resultValue: 212.0, resultUnit: 'FAHRENHEIT', error: false });

    const res = await request(app).post('/api/v1/quantities/convert').send(CELSIUS_FAHRENHEIT);

    expect(res.status).toBe(200);
    expect(res.body.resultValue).toBe(212.0);
    expect(res.body.resultUnit).toBe('FAHRENHEIT');
  });
});

// ── ADD ───────────────────────────────────────────────────────────────────────
describe('POST /api/v1/quantities/add', () => {
  test('adds 1 foot + 12 inches = 2 feet', async () => {
    service.add.mockResolvedValue({ operation: 'ADD', resultValue: 2.0, resultUnit: 'FEET', error: false });

    const res = await request(app).post('/api/v1/quantities/add').send(FEET_INCHES);

    expect(res.status).toBe(200);
    expect(res.body.resultValue).toBe(2.0);
    expect(res.body.resultUnit).toBe('FEET');
  });

  test('returns error when adding incompatible types', async () => {
    service.add.mockResolvedValue({ operation: 'ADD', error: true, errorMessage: 'add: cannot operate on "LengthUnit" and "WeightUnit"' });

    const res = await request(app).post('/api/v1/quantities/add').send({
      thisQuantityDTO: { value: 1, unit: 'FEET',     measurementType: 'LengthUnit' },
      thatQuantityDTO: { value: 1, unit: 'KILOGRAM',  measurementType: 'WeightUnit' },
    });

    expect(res.status).toBe(200);
    expect(res.body.error).toBe(true);
    expect(res.body.errorMessage).toContain('cannot operate');
  });
});

// ── ADD WITH TARGET UNIT ──────────────────────────────────────────────────────
describe('POST /api/v1/quantities/add-with-target-unit', () => {
  test('adds 1 foot + 12 inches, result in INCHES = 24', async () => {
    service.add.mockResolvedValue({ operation: 'ADD', resultValue: 24.0, resultUnit: 'INCHES', error: false });

    const res = await request(app).post('/api/v1/quantities/add-with-target-unit').send({
      ...FEET_INCHES,
      targetQuantityDTO: { value: 0, unit: 'INCHES', measurementType: 'LengthUnit' },
    });

    expect(res.status).toBe(200);
    expect(res.body.resultValue).toBe(24.0);
    expect(res.body.resultUnit).toBe('INCHES');
  });

  test('returns 400 when targetQuantityDTO is missing', async () => {
    const res = await request(app).post('/api/v1/quantities/add-with-target-unit').send(FEET_INCHES);
    expect(res.status).toBe(400);
  });
});

// ── SUBTRACT ──────────────────────────────────────────────────────────────────
describe('POST /api/v1/quantities/subtract', () => {
  test('subtracts 12 inches from 2 feet = 1 foot', async () => {
    service.subtract.mockResolvedValue({ operation: 'SUBTRACT', resultValue: 1.0, resultUnit: 'FEET', error: false });

    const res = await request(app).post('/api/v1/quantities/subtract').send({
      thisQuantityDTO: { value: 2.0, unit: 'FEET',   measurementType: 'LengthUnit' },
      thatQuantityDTO: { value: 12.0, unit: 'INCHES', measurementType: 'LengthUnit' },
    });

    expect(res.status).toBe(200);
    expect(res.body.resultValue).toBe(1.0);
  });
});

// ── DIVIDE ────────────────────────────────────────────────────────────────────
describe('POST /api/v1/quantities/divide', () => {
  test('divides 1 yard by 1 foot = 3', async () => {
    service.divide.mockResolvedValue({ operation: 'DIVIDE', resultValue: 3.0, error: false });

    const res = await request(app).post('/api/v1/quantities/divide').send({
      thisQuantityDTO: { value: 1.0, unit: 'YARDS', measurementType: 'LengthUnit' },
      thatQuantityDTO: { value: 1.0, unit: 'FEET',  measurementType: 'LengthUnit' },
    });

    expect(res.status).toBe(200);
    expect(res.body.resultValue).toBe(3.0);
  });

  test('divide by zero — saves error record', async () => {
    service.divide.mockResolvedValue({ operation: 'DIVIDE', error: true, errorMessage: 'Divide by zero' });

    const res = await request(app).post('/api/v1/quantities/divide').send({
      thisQuantityDTO: { value: 1.0, unit: 'FEET',   measurementType: 'LengthUnit' },
      thatQuantityDTO: { value: 0.0, unit: 'INCHES', measurementType: 'LengthUnit' },
    });

    expect(res.status).toBe(200);
    expect(res.body.error).toBe(true);
    expect(res.body.errorMessage).toBe('Divide by zero');
  });
});

// ── HISTORY ───────────────────────────────────────────────────────────────────
describe('GET /api/v1/quantities/history/operation/:operation', () => {
  test('returns list of COMPARE operations', async () => {
    service.getHistory.mockResolvedValue([
      { operation: 'COMPARE', resultString: 'true', error: false },
    ]);

    const res = await request(app).get('/api/v1/quantities/history/operation/COMPARE');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body[0].operation).toBe('COMPARE');
  });
});

// ── GET BY TYPE ───────────────────────────────────────────────────────────────
describe('GET /api/v1/quantities/history/type/:type', () => {
  test('returns all LengthUnit measurements', async () => {
    service.getByType.mockResolvedValue([
      { thisMeasurementType: 'LengthUnit', operation: 'ADD', error: false },
    ]);

    const res = await request(app).get('/api/v1/quantities/history/type/LengthUnit');

    expect(res.status).toBe(200);
    expect(res.body[0].thisMeasurementType).toBe('LengthUnit');
  });
});

// ── COUNT ─────────────────────────────────────────────────────────────────────
describe('GET /api/v1/quantities/count/:operation', () => {
  test('returns count of COMPARE operations', async () => {
    service.getCount.mockResolvedValue(5);

    const res = await request(app).get('/api/v1/quantities/count/COMPARE');

    expect(res.status).toBe(200);
    expect(res.body.count).toBe(5);
    expect(res.body.operation).toBe('COMPARE');
  });
});

// ── ERROR HISTORY ─────────────────────────────────────────────────────────────
describe('GET /api/v1/quantities/history/errored', () => {
  test('returns all error records', async () => {
    service.getErrorHistory.mockResolvedValue([
      { operation: 'ADD', error: true, errorMessage: 'cannot operate on LengthUnit and WeightUnit' },
    ]);

    const res = await request(app).get('/api/v1/quantities/history/errored');

    expect(res.status).toBe(200);
    expect(res.body[0].error).toBe(true);
  });
});