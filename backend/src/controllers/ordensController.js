const Model = require('../models/ordensModel');

const FILTER_KEYS = ["vehicle","client","description","status"];

exports.getAll = async (req, res) => {
  try {
    const query = {};
    FILTER_KEYS.forEach((key) => {
      if (req.query[key]) query[key] = req.query[key];
    });
    const items = await Model.find(query).sort({ createdAt: -1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar registros' });
  }
};

exports.getById = async (req, res) => {
  try {
    const item = await Model.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Registro não encontrado' });
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar registro' });
  }
};

exports.create = async (req, res) => {
  try {
    const item = await Model.create(req.body);
    res.status(201).json(item);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const item = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ error: 'Registro não encontrado' });
    res.json(item);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const item = await Model.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ error: 'Registro não encontrado' });
    res.json({ message: 'Registro removido com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover registro' });
  }
};
