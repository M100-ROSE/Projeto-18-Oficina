const Model = require('../models/ordensModel');
const { isValidObjectId, pick, handleError } = require('../utils/http');

const FIELDS = ['vehicle', 'client', 'description', 'status', 'total', 'openedAt'];
const FILTER_KEYS = ['vehicle', 'client', 'description', 'status'];

exports.getAll = async (req, res) => {
  try {
    const query = {};
    FILTER_KEYS.forEach((key) => {
      if (req.query[key]) query[key] = req.query[key];
    });
    const items = await Model.find(query).sort({ createdAt: -1 });
    return res.json(items);
  } catch (error) {
    return handleError(res, error, 'Erro ao listar registros');
  }
};

exports.getById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    const item = await Model.findById(id);
    if (!item) {
      return res.status(404).json({ error: 'Registro não encontrado' });
    }
    return res.json(item);
  } catch (error) {
    return handleError(res, error, 'Erro ao buscar registro');
  }
};

exports.create = async (req, res) => {
  try {
    const item = await Model.create(pick(req.body, FIELDS));
    return res.status(201).json(item);
  } catch (error) {
    return handleError(res, error, 'Erro ao criar registro');
  }
};

exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    const item = await Model.findByIdAndUpdate(id, pick(req.body, FIELDS), {
      new: true,
      runValidators: true,
    });
    if (!item) {
      return res.status(404).json({ error: 'Registro não encontrado' });
    }
    return res.json(item);
  } catch (error) {
    return handleError(res, error, 'Erro ao atualizar registro');
  }
};

exports.remove = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    const item = await Model.findByIdAndDelete(id);
    if (!item) {
      return res.status(404).json({ error: 'Registro não encontrado' });
    }
    return res.json({ message: 'Registro removido com sucesso' });
  } catch (error) {
    return handleError(res, error, 'Erro ao remover registro');
  }
};
