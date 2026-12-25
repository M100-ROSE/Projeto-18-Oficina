const mongoose = require('mongoose');

const pecasSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nome é obrigatório'],
    trim: true,
  },
  code: {
    type: String,
    required: [true, 'Código é obrigatório'],
    trim: true,
  },
  quantity: {
    type: Number,
    min: [0, 'Quantidade inválido'],
  },
  unitPrice: {
    type: Number,
    min: [0, 'Preço unitário inválido'],
  },
  supplier: {
    type: String,
    trim: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Peca', pecasSchema);
