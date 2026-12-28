const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/;

function isValidObjectId(id) {
  return typeof id === 'string' && OBJECT_ID_PATTERN.test(id);
}

function pick(source, fields) {
  const result = {};
  fields.forEach((field) => {
    if (source && source[field] !== undefined) {
      result[field] = source[field];
    }
  });
  return result;
}

function handleError(res, error, fallbackMessage) {
  if (error && error.name === 'ValidationError') {
    return res.status(400).json({ error: error.message });
  }
  if (error && error.name === 'CastError') {
    return res.status(400).json({ error: 'ID ou valor inválido' });
  }
  if (error && error.code === 11000) {
    return res.status(400).json({ error: 'Registro duplicado' });
  }
  return res.status(500).json({ error: fallbackMessage });
}

module.exports = { isValidObjectId, pick, handleError };
