const mongoose = require('mongoose');

const veiculosSchema = new mongoose.Schema({
  client: {
    type: String,
    required: [true, 'Cliente é obrigatório'],
    trim: true,
  },
  plate: {
    type: String,
    required: [true, 'Placa é obrigatório'],
    trim: true,
  },
  brand: {
    type: String,
    required: [true, 'Marca é obrigatório'],
    trim: true,
  },
  model: {
    type: String,
    required: [true, 'Modelo é obrigatório'],
    trim: true,
  },
  year: {
    type: Number,
  },
  color: {
    type: String,
    trim: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Veiculo', veiculosSchema);
