import React, { useEffect, useState } from 'react';
import config from '../config';
import api from '../services/api';

export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get(config.resource.listPath)
      .then(({ data }) => {
        if (active) setItems(Array.isArray(data) ? data : (data.items || []));
      })
      .catch((err) => {
        if (active) setError((err.response && err.response.data && err.response.data.error) || 'Não foi possível carregar os dados');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <header className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">{config.description}</p>
        </div>
      </header>

      {error && <div className="alert">{error}</div>}

      <div className="stats-grid">
        {config.dashboardCards.map((card) => (
          <div className="stat-card" key={card.label}>
            <span className="stat-label">{card.label}</span>
            <strong className="stat-value">{card.value}</strong>
            <span className="stat-hint">{card.hint}</span>
          </div>
        ))}
        <div className="stat-card accent">
          <span className="stat-label">{config.resource.label} cadastrados</span>
          <strong className="stat-value">{items.length}</strong>
          <span className="stat-hint">registros no banco</span>
        </div>
      </div>

      <section className="panel">
        <h2>Visão geral</h2>
        <p className="muted">
          Este painel consome a API em <code>/api</code> e exibe os dados de {config.resource.label.toLowerCase()}.
        </p>
        <div className="quick-links">
          <a href={config.resource.route}>Ir para {config.resource.label} →</a>
        </div>
      </section>
    </div>
  );
}
