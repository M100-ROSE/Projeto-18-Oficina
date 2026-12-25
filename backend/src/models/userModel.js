const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nome completo é obrigatório'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'E-mail é obrigatório'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+(\.\w+)*(\.\w{2,3})$/, 'E-mail inválido'],
  },
  password: {
    type: String,
    required: [true, 'Senha é obrigatória'],
    minlength: [6, 'Senha precisa ter ao menos 6 caracteres'],
  },
  role: {
    type: String,
    enum: ['admin', 'gerente', 'funcionario', 'cliente'],
    default: 'funcionario',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('User', userSchema);
