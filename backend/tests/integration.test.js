const crypto = require('crypto');

jest.setTimeout(20000);

describe('Oficina Mecânica - Estrutura do servidor', () => {
  it('deve exportar o app Express e a função de conexão MongoDB', () => {
    const { app, connectDb } = require('../server');
    expect(typeof app).toBe('function');
    expect(typeof connectDb).toBe('function');
  });
});

const describeIntegration = process.env.MONGO_URI ? describe : describe.skip;

describeIntegration('Oficina Mecânica - API Express com MongoDB', () => {
  const mongoose = require('mongoose');
  const { app, connectDb } = require('../server');

  let server;
  let baseUrl;
  let token;

  const request = async (method, url, { payload, authToken = token } = {}) => {
    const headers = {};
    if (authToken) headers.authorization = `Bearer ${authToken}`;
    if (payload !== undefined) headers['content-type'] = 'application/json';
    const response = await fetch(`${baseUrl}${url}`, {
      method,
      headers,
      body: payload !== undefined ? JSON.stringify(payload) : undefined,
    });
    const text = await response.text();
    let result;
    try {
      result = text ? JSON.parse(text) : null;
    } catch (error) {
      result = text;
    }
    return { statusCode: response.status, result };
  };

  beforeAll(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
    await connectDb(process.env.MONGO_URI);
    await mongoose.connection.dropDatabase();
    server = await new Promise((resolve, reject) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
      s.on('error', reject);
    });
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  afterAll(async () => {
    if (server) await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
  });

  it('responde health, registra/autentica e protege rotas', async () => {
    const health = await request('GET', '/api/health');
    expect(health.statusCode).toBe(200);
    expect(health.result.status).toBe('online');

    const unauthorized = await request('GET', '/api/ordens', { authToken: null });
    expect(unauthorized.statusCode).toBe(401);
    expect(unauthorized.result.error).toBe('Token não fornecido');

    const missing = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: { name: 'Sem Senha', email: 'sem@teste.com' },
    });
    expect(missing.statusCode).toBe(400);

    const shortPassword = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: { name: 'Curto', email: 'curto@teste.com', password: '123' },
    });
    expect(shortPassword.statusCode).toBe(400);

    const registered = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: {
        name: 'Gerente Teste',
        email: 'Gerente@Teste.com',
        password: 'senha123',
        role: 'gerente',
      },
    });
    expect(registered.statusCode).toBe(201);
    expect(registered.result.token).toBeTruthy();
    expect(registered.result.user).toMatchObject({
      name: 'Gerente Teste',
      email: 'gerente@teste.com',
      role: 'gerente',
    });
    expect(registered.result.user.password).toBeUndefined();
    token = registered.result.token;

    const duplicate = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: { name: 'Outro', email: 'gerente@teste.com', password: 'senha123' },
    });
    expect(duplicate.statusCode).toBe(400);

    const invalidRole = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: {
        name: 'Usuário Comum',
        email: 'comum@teste.com',
        password: 'senha123',
        role: 'superadmin',
      },
    });
    expect(invalidRole.statusCode).toBe(201);
    expect(invalidRole.result.user.role).toBe('funcionario');

    const wrongLogin = await request('POST', '/api/auth/login', {
      authToken: null,
      payload: { email: 'gerente@teste.com', password: 'errada' },
    });
    expect(wrongLogin.statusCode).toBe(401);

    const missingLogin = await request('POST', '/api/auth/login', {
      authToken: null,
      payload: { email: 'gerente@teste.com' },
    });
    expect(missingLogin.statusCode).toBe(400);

    const login = await request('POST', '/api/auth/login', {
      authToken: null,
      payload: { email: 'GERENTE@teste.com', password: 'senha123' },
    });
    expect(login.statusCode).toBe(200);
    expect(login.result.token).toBeTruthy();

    const invalidToken = await request('GET', '/api/ordens', { authToken: 'invalido' });
    expect(invalidToken.statusCode).toBe(401);
  });

  it('executa CRUD de clientes', async () => {
    const missing = await request('POST', '/api/clientes', {
      payload: { name: 'Sem telefone' },
    });
    expect(missing.statusCode).toBe(400);

    const created = await request('POST', '/api/clientes', {
      payload: {
        name: 'João Cliente',
        phone: '11999990000',
        email: 'joao@teste.com',
        document: '12345678900',
        address: 'Rua A, 100',
        campoInexistente: 'ignorado',
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.name).toBe('João Cliente');
    expect(created.result.campoInexistente).toBeUndefined();
    const clientId = created.result._id;

    const list = await request('GET', '/api/clientes?document=12345678900');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === clientId)).toBe(true);

    const invalidId = await request('GET', '/api/clientes/nao-e-id');
    expect(invalidId.statusCode).toBe(400);

    const byId = await request('GET', `/api/clientes/${clientId}`);
    expect(byId.statusCode).toBe(200);
    expect(byId.result.phone).toBe('11999990000');

    const updated = await request('PUT', `/api/clientes/${clientId}`, {
      payload: { name: 'João Silva', phone: '11988887777', address: 'Rua B, 200' },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.name).toBe('João Silva');
    expect(updated.result.address).toBe('Rua B, 200');

    const removed = await request('DELETE', `/api/clientes/${clientId}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/clientes/${clientId}`);
    expect(notFound.statusCode).toBe(404);
  });

  it('executa CRUD de veículos', async () => {
    const missing = await request('POST', '/api/veiculos', {
      payload: { client: 'João Cliente', plate: 'ABC-1234' },
    });
    expect(missing.statusCode).toBe(400);

    const created = await request('POST', '/api/veiculos', {
      payload: {
        client: 'João Cliente',
        plate: 'ABC-1234',
        brand: 'Fiat',
        model: 'Uno',
        year: 2020,
        color: 'Prata',
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.plate).toBe('ABC-1234');
    expect(created.result.year).toBe(2020);
    const vehicleId = created.result._id;

    const list = await request('GET', '/api/veiculos?plate=ABC-1234');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === vehicleId)).toBe(true);

    const invalidId = await request('GET', '/api/veiculos/nao-e-id');
    expect(invalidId.statusCode).toBe(400);

    const byId = await request('GET', `/api/veiculos/${vehicleId}`);
    expect(byId.statusCode).toBe(200);
    expect(byId.result.brand).toBe('Fiat');

    const updated = await request('PUT', `/api/veiculos/${vehicleId}`, {
      payload: { model: 'Uno Mille', color: 'Branco', year: 2021 },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.model).toBe('Uno Mille');
    expect(updated.result.color).toBe('Branco');
    expect(updated.result.year).toBe(2021);

    const removed = await request('DELETE', `/api/veiculos/${vehicleId}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/veiculos/${vehicleId}`);
    expect(notFound.statusCode).toBe(404);
  });

  it('executa CRUD de ordens de serviço', async () => {
    const missing = await request('POST', '/api/ordens', {
      payload: { vehicle: 'ABC-1234', client: 'João Cliente' },
    });
    expect(missing.statusCode).toBe(400);

    const negativeTotal = await request('POST', '/api/ordens', {
      payload: {
        vehicle: 'ABC-1234',
        client: 'João Cliente',
        description: 'Revisão',
        total: -10,
      },
    });
    expect(negativeTotal.statusCode).toBe(400);

    const created = await request('POST', '/api/ordens', {
      payload: {
        vehicle: 'ABC-1234',
        client: 'João Cliente',
        description: 'Troca de óleo',
        status: 'aberta',
        total: 250,
        openedAt: '2026-12-30T09:00:00.000Z',
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.status).toBe('aberta');
    expect(created.result.total).toBe(250);
    const orderId = created.result._id;

    const list = await request('GET', '/api/ordens?status=aberta');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === orderId)).toBe(true);

    const invalidId = await request('GET', '/api/ordens/nao-e-id');
    expect(invalidId.statusCode).toBe(400);

    const byId = await request('GET', `/api/ordens/${orderId}`);
    expect(byId.statusCode).toBe(200);
    expect(byId.result.vehicle).toBe('ABC-1234');

    const updated = await request('PUT', `/api/ordens/${orderId}`, {
      payload: { status: 'em andamento', total: 650, description: 'Troca de óleo e filtros' },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.status).toBe('em andamento');
    expect(updated.result.total).toBe(650);

    const invalidStatus = await request('PUT', `/api/ordens/${orderId}`, {
      payload: { status: 'pausada' },
    });
    expect(invalidStatus.statusCode).toBe(400);

    const removed = await request('DELETE', `/api/ordens/${orderId}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/ordens/${orderId}`);
    expect(notFound.statusCode).toBe(404);
  });

  it('executa CRUD de peças', async () => {
    const missing = await request('POST', '/api/pecas', {
      payload: { name: 'Sem código' },
    });
    expect(missing.statusCode).toBe(400);

    const negativeQuantity = await request('POST', '/api/pecas', {
      payload: { name: 'Filtro de óleo', code: 'FO-001', quantity: -1 },
    });
    expect(negativeQuantity.statusCode).toBe(400);

    const negativePrice = await request('POST', '/api/pecas', {
      payload: { name: 'Filtro de óleo', code: 'FO-001', unitPrice: -1 },
    });
    expect(negativePrice.statusCode).toBe(400);

    const created = await request('POST', '/api/pecas', {
      payload: {
        name: 'Filtro de óleo',
        code: 'FO-001',
        quantity: 10,
        unitPrice: 35.5,
        supplier: 'Fornecedor Teste',
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.code).toBe('FO-001');
    expect(created.result.quantity).toBe(10);
    const partId = created.result._id;

    const list = await request('GET', '/api/pecas?code=FO-001');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === partId)).toBe(true);

    const invalidId = await request('GET', '/api/pecas/nao-e-id');
    expect(invalidId.statusCode).toBe(400);

    const byId = await request('GET', `/api/pecas/${partId}`);
    expect(byId.statusCode).toBe(200);
    expect(byId.result.unitPrice).toBe(35.5);

    const updated = await request('PUT', `/api/pecas/${partId}`, {
      payload: { quantity: 8, unitPrice: 39.9, supplier: 'Outro Fornecedor' },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.quantity).toBe(8);
    expect(updated.result.unitPrice).toBe(39.9);
    expect(updated.result.supplier).toBe('Outro Fornecedor');

    const removed = await request('DELETE', `/api/pecas/${partId}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/pecas/${partId}`);
    expect(notFound.statusCode).toBe(404);
  });
});
