// Receives HTTP requests, calls the service, and sends back JSON responses.
// No business logic here — just HTTP in, JSON out.

const service = require('../services/measurementService');

const compare = async (req, res, next) => {
  try {
    const { thisQuantityDTO, thatQuantityDTO } = req.body;
    const result = await service.compare(thisQuantityDTO, thatQuantityDTO);
    res.json(result);
  } catch (err) { next(err); }
};

const convert = async (req, res, next) => {
  try {
    const { thisQuantityDTO, thatQuantityDTO } = req.body;
    const result = await service.convert(thisQuantityDTO, thatQuantityDTO);
    res.json(result);
  } catch (err) { next(err); }
};

const add = async (req, res, next) => {
  try {
    const { thisQuantityDTO, thatQuantityDTO } = req.body;
    const result = await service.add(thisQuantityDTO, thatQuantityDTO);
    res.json(result);
  } catch (err) { next(err); }
};

const addWithTarget = async (req, res, next) => {
  try {
    const { thisQuantityDTO, thatQuantityDTO, targetQuantityDTO } = req.body;
    const result = await service.add(thisQuantityDTO, thatQuantityDTO, targetQuantityDTO);
    res.json(result);
  } catch (err) { next(err); }
};

const subtract = async (req, res, next) => {
  try {
    const { thisQuantityDTO, thatQuantityDTO } = req.body;
    const result = await service.subtract(thisQuantityDTO, thatQuantityDTO);
    res.json(result);
  } catch (err) { next(err); }
};

const subtractWithTarget = async (req, res, next) => {
  try {
    const { thisQuantityDTO, thatQuantityDTO, targetQuantityDTO } = req.body;
    const result = await service.subtract(thisQuantityDTO, thatQuantityDTO, targetQuantityDTO);
    res.json(result);
  } catch (err) { next(err); }
};

const divide = async (req, res, next) => {
  try {
    const { thisQuantityDTO, thatQuantityDTO } = req.body;
    const result = await service.divide(thisQuantityDTO, thatQuantityDTO);
    res.json(result);
  } catch (err) { next(err); }
};

const getHistory = async (req, res, next) => {
  try {
    const result = await service.getHistory(req.params.operation);
    res.json(result);
  } catch (err) { next(err); }
};

const getByType = async (req, res, next) => {
  try {
    const result = await service.getByType(req.params.type);
    res.json(result);
  } catch (err) { next(err); }
};

const getCount = async (req, res, next) => {
  try {
    const count = await service.getCount(req.params.operation);
    res.json({ operation: req.params.operation, count });
  } catch (err) { next(err); }
};

const getErrorHistory = async (req, res, next) => {
  try {
    const result = await service.getErrorHistory();
    res.json(result);
  } catch (err) { next(err); }
};

module.exports = {
  compare, convert, add, addWithTarget,
  subtract, subtractWithTarget, divide,
  getHistory, getByType, getCount, getErrorHistory,
};