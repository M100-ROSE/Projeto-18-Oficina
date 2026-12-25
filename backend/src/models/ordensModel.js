const mongoose = require('mongoose');

const ordensSchema = new mongoose.Schema({
  vehicle: {
    type: String,
    required: [true, 'Veículo é obrigatório'],
    trim: true,
  },
  client: {
    type: String,
    required: [true, 'Cliente é obrigatório'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Descrição é obrigatório'],
    trim: true,
  },
  status: {
    type: String,
    enum: ["aberta","em andamento","concluida","cancelada"],
    default: "aberta",
  },
  total: {
    type: Number,
    min: [0, 'Total inválido'],
  },
  openedAt: {
    type: Date,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Ordem', ordensSchema);
