import React, { useEffect, useState } from 'react';
import config from '../config';
import api, { errorMessage } from '../services/api';

const emptyForm = (fields) =>
  (fields || []).reduce(
    (acc, field) => ({
      ...acc,
      [field.name]: field.default || (field.type === 'user' ? currentUserId() : ''),
    }),
    {}
  );

function currentUserId() {
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user.id || user._id || '';
  } catch (e) {
    return '';
  }
}

export default function ResourceList() {
  const { resource } = config;
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm(resource.fields));
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(resource.listPath);
      setItems(Array.isArray(data) ? data : (data.items || []));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {};
      (resource.fields || []).forEach((field) => {
        const raw = form[field.name];
        if (raw === '' || raw === undefined) return;
        payload[field.name] = field.type === 'number' ? Number(raw) : raw;
      });
      const { data } = await api.post(resource.createPath || resource.listPath, payload);
      setItems((prev) => [data, ...prev]);
      setForm(emptyForm(resource.fields));
      setShowForm(false);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!id || !window.confirm('Remover este registro?')) return;
    try {
      await api.delete(`${resource.listPath}/${id}`);
      setItems((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const valueOf = (item, key) => {
    const v = key.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), item);
    if (v === undefined || v === null) return '—';
    if (typeof v === 'boolean') return v ? 'Sim' : 'Não';
    if (typeof v === 'number') return v.toLocaleString('pt-BR');
    if (Array.isArray(v)) return v.join(', ');
    if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(v)) return new Date(v).toLocaleDateString('pt-BR');
    return String(v);
  };

  const canDelete = resource.canDelete !== false;

  return (
    <div>
      <header className="page-header">
        <div>
          <h1>{resource.label}</h1>
          <p className="muted">{resource.subtitle}</p>
        </div>
        <button className="btn primary" onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Cancelar' : '+ Novo'}
        </button>
      </header>

      {error && <div className="alert">{error}</div>}

      {showForm && (
        <form className="panel form-grid" onSubmit={handleSubmit}>
          {(resource.fields || []).map((field) => (
            <label key={field.name}>
              {field.label}
              {field.type === 'select' ? (
                <select
                  value={form[field.name] || ''}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  required={field.required}
                >
                  <option value="">Selecione...</option>
                  {(field.options || []).map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              ) : (
                <input
                  type={field.type === 'user' ? 'text' : field.type || 'text'}
                  value={form[field.name] || ''}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  placeholder={field.placeholder || ''}
                  required={field.required}
                  readOnly={field.type === 'user'}
                />
              )}
            </label>
          ))}
          <div className="form-actions">
            <button className="btn primary" type="submit" disabled={saving}>
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      )}

      <div className="panel table-wrap">
        {loading ? (
          <p className="muted">Carregando...</p>
        ) : items.length === 0 ? (
          <p className="muted">Nenhum registro encontrado. Clique em “+ Novo” para cadastrar o primeiro.</p>
        ) : (
          <table>
            <thead>
              <tr>
                {resource.columns.map((col) => (
                  <th key={col.key}>{col.label}</th>
                ))}
                {canDelete && <th />}
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id || JSON.stringify(item)}>
                  {resource.columns.map((col) => (
                    <td key={col.key}>{valueOf(item, col.key)}</td>
                  ))}
                  {canDelete && (
                    <td className="row-actions">
                      <button className="btn ghost danger" onClick={() => handleDelete(item._id)}>
                        Excluir
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
