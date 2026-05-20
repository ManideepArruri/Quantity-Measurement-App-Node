# Quantity Measurement API — Node.js + MySQL

REST API for quantity measurement operations built with Node.js, Express, and MySQL.

---

## Project structure

```
quantity-measurement-app/
├── src/
│   ├── config/
│   │   ├── db.js          → MySQL connection pool
│   │   └── migrate.js     → creates the DB table (run once)
│   ├── models/
│   │   └── measurement.js → valid units, operation types, row converter
│   ├── repositories/
│   │   └── measurementRepository.js → all SQL queries
│   ├── services/
│   │   ├── conversionService.js     → unit conversion logic
│   │   └── measurementService.js    → business logic for all operations
│   ├── controllers/
│   │   └── measurementController.js → handles HTTP req/res
│   ├── routes/
│   │   └── measurementRoutes.js     → maps URLs to controllers
│   ├── middleware/
│   │   ├── validate.js   → validates request bodies
│   │   └── errorHandler.js → global error handler
│   ├── app.js    → Express app setup
│   └── server.js → starts the server
├── tests/
│   └── measurement.test.js → Jest + Supertest tests
├── .env
└── package.json
```

---

## MVC flow

```
Request → Route → Middleware (validate) → Controller → Service → Repository → MySQL
                                                                      ↓
Response ←────────────────────────────── Controller ← Service ← Repository
```

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create MySQL database

Open MySQL Workbench (or terminal) and run:

```sql
CREATE DATABASE quantity_measurement_db;
```

### 3. Configure .env

Open `.env` and set your MySQL password:

```
DB_PASSWORD=your_actual_mysql_password
```

### 4. Create the table

```bash
node src/config/migrate.js
```

You should see: `✅ Table created: quantity_measurements`

### 5. Start the server

```bash
npm run dev
```

You should see:
```
✅ MySQL connected successfully
🚀 Server running at http://localhost:3000
```

---

## API endpoints

Base URL: `http://localhost:3000/api/v1/quantities`

### POST endpoints

| Method | URL | Description |
|---|---|---|
| POST | `/compare` | Compare two quantities |
| POST | `/convert` | Convert to target unit |
| POST | `/add` | Add two quantities |
| POST | `/add-with-target-unit` | Add, result in target unit |
| POST | `/subtract` | Subtract two quantities |
| POST | `/subtract-with-target-unit` | Subtract, result in target unit |
| POST | `/divide` | Divide two quantities |

### GET endpoints

| Method | URL | Description |
|---|---|---|
| GET | `/history/operation/:operation` | History by operation type |
| GET | `/history/type/:type` | History by measurement type |
| GET | `/count/:operation` | Count of successful operations |
| GET | `/history/errored` | All error records |

---

## Request body format

All POST endpoints use the same JSON format:

```json
{
  "thisQuantityDTO": {
    "value": 1.0,
    "unit": "FEET",
    "measurementType": "LengthUnit"
  },
  "thatQuantityDTO": {
    "value": 12.0,
    "unit": "INCHES",
    "measurementType": "LengthUnit"
  }
}
```

`/add-with-target-unit` and `/subtract-with-target-unit` also need:

```json
{
  "targetQuantityDTO": {
    "value": 0.0,
    "unit": "INCHES",
    "measurementType": "LengthUnit"
  }
}
```

---

## Valid units

| Type | Units |
|---|---|
| LengthUnit | FEET, INCHES, YARDS, CENTIMETERS, METERS, KILOMETERS, MILES |
| VolumeUnit | MILLILITER, LITRE, GALLON |
| WeightUnit | GRAM, KILOGRAM, MILLIGRAM, POUND, TONNE |
| TemperatureUnit | CELSIUS, FAHRENHEIT, KELVIN |

---

## Example curl commands

```bash
# Compare
curl -X POST http://localhost:3000/api/v1/quantities/compare \
  -H "Content-Type: application/json" \
  -d '{"thisQuantityDTO":{"value":1,"unit":"FEET","measurementType":"LengthUnit"},"thatQuantityDTO":{"value":12,"unit":"INCHES","measurementType":"LengthUnit"}}'

# Convert 100°C to °F
curl -X POST http://localhost:3000/api/v1/quantities/convert \
  -H "Content-Type: application/json" \
  -d '{"thisQuantityDTO":{"value":100,"unit":"CELSIUS","measurementType":"TemperatureUnit"},"thatQuantityDTO":{"value":0,"unit":"FAHRENHEIT","measurementType":"TemperatureUnit"}}'

# Get history
curl http://localhost:3000/api/v1/quantities/history/operation/COMPARE
```

---

## Run tests

```bash
npm test
```

Tests use Jest + Supertest. The service layer is mocked so no MySQL connection is needed to run tests.