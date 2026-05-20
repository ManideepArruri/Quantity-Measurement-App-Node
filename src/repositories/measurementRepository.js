// All MySQL queries for the quantity_measurements table.
// The service calls these functions — no SQL anywhere else.

const { pool } = require('../config/db');
const { fromRow } = require('../models/measurement');

const save = async (data) => {
  const sql = `
    INSERT INTO quantity_measurements
      (this_value, this_unit, this_measurement_type,
       that_value, that_unit, that_measurement_type,
       operation, result_value, result_unit, result_measurement_type,
       result_string, is_error, error_message)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;
  const values = [
    data.thisValue, data.thisUnit, data.thisMeasurementType,
    data.thatValue, data.thatUnit, data.thatMeasurementType,
    data.operation,
    data.resultValue   ?? null,
    data.resultUnit    ?? null,
    data.resultMeasurementType ?? null,
    data.resultString  ?? null,
    data.error         ? 1 : 0,
    data.errorMessage  ?? null,
  ];
  const [result] = await pool.query(sql, values);
  const [rows]   = await pool.query('SELECT * FROM quantity_measurements WHERE id = ?', [result.insertId]);
  return fromRow(rows[0]);
};

const findByOperation = async (operation) => {
  const [rows] = await pool.query(
    'SELECT * FROM quantity_measurements WHERE operation = ? ORDER BY created_at DESC',
    [operation.toUpperCase()]
  );
  return rows.map(fromRow);
};

const findByType = async (type) => {
  const [rows] = await pool.query(
    'SELECT * FROM quantity_measurements WHERE this_measurement_type = ? ORDER BY created_at DESC',
    [type]
  );
  return rows.map(fromRow);
};

const countSuccess = async (operation) => {
  const [rows] = await pool.query(
    'SELECT COUNT(*) AS count FROM quantity_measurements WHERE operation = ? AND is_error = 0',
    [operation.toUpperCase()]
  );
  return parseInt(rows[0].count, 10);
};

const findErrors = async () => {
  const [rows] = await pool.query(
    'SELECT * FROM quantity_measurements WHERE is_error = 1 ORDER BY created_at DESC'
  );
  return rows.map(fromRow);
};

module.exports = { save, findByOperation, findByType, countSuccess, findErrors };