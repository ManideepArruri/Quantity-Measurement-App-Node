// Creates the quantity_measurements table in MySQL.
// Run once before starting the app: node src/config/migrate.js

require('dotenv').config();
const { pool } = require('./db');

const createTable = `
  CREATE TABLE IF NOT EXISTS quantity_measurements (
    id                      INT AUTO_INCREMENT PRIMARY KEY,
    this_value              DECIMAL(20, 6)  NOT NULL,
    this_unit               VARCHAR(50)     NOT NULL,
    this_measurement_type   VARCHAR(50)     NOT NULL,
    that_value              DECIMAL(20, 6)  NOT NULL,
    that_unit               VARCHAR(50)     NOT NULL,
    that_measurement_type   VARCHAR(50)     NOT NULL,
    operation               VARCHAR(20)     NOT NULL,
    result_value            DECIMAL(20, 6),
    result_unit             VARCHAR(50),
    result_measurement_type VARCHAR(50),
    result_string           VARCHAR(10),
    is_error                BOOLEAN         NOT NULL DEFAULT FALSE,
    error_message           TEXT,
    created_at              DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at              DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_operation           (operation),
    INDEX idx_measurement_type    (this_measurement_type),
    INDEX idx_is_error            (is_error)
  )
`;

const migrate = async () => {
  try {
    await pool.query(createTable);
    console.log('✅ Table created: quantity_measurements');
    process.exit(0);
  } catch (err) {
    console.error('❌ Migration failed:', err.message);
    process.exit(1);
  }
};

migrate();