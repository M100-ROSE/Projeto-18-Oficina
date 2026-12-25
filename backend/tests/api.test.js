const fs = require('fs');
const path = require('path');

const src = path.join(__dirname, '..', 'src');
const entities = [{"k":"clientes","M":"Cliente"},{"k":"veiculos","M":"Veiculo"},{"k":"ordens","M":"Ordem"},{"k":"pecas","M":"Peca"}];

describe('Oficina Mecânica - API', () => {
  it('possui todos os arquivos de models, controllers e routes', () => {
    entities.forEach(({ k }) => {
      expect(fs.existsSync(path.join(src, 'models', `${k}Model.js`))).toBe(true);
      expect(fs.existsSync(path.join(src, 'controllers', `${k}Controller.js`))).toBe(true);
      expect(fs.existsSync(path.join(src, 'routes', `${k}.js`))).toBe(true);
    });
    ['controllers/authController.js', 'routes/auth.js', 'middleware/auth.js', 'models/userModel.js'].forEach((f) =>
      expect(fs.existsSync(path.join(src, f))).toBe(true)
    );
  });

  entities.forEach(({ k, M }) => {
    const Model = require(`../src/models/${k}Model`);
    const controller = require(`../src/controllers/${k}Controller`);
    const router = require(`../src/routes/${k}`);

    describe(`${M}`, () => {
      it('rejeita registro sem campos obrigatórios', () => {
        const errors = new Model({}).validateSync();
        expect(errors).toBeDefined();
      });

      it('aceita registro válido', () => {
        const sample = {"clientes":[["name","Teste"],["phone","Teste"]],"veiculos":[["client","Teste"],["plate","Teste"],["brand","Teste"],["model","Teste"]],"ordens":[["vehicle","Teste"],["client","Teste"],["description","Teste"]],"pecas":[["name","Teste"],["code","Teste"]]};
        const data = {};
        sample[k].forEach(([key, value]) => {
          data[key] = value === '@DATE@' ? new Date('2026-12-25') : value;
        });
        const errors = new Model(data).validateSync();
        expect(errors).toBeUndefined();
      });

      it('controller exporta CRUD', () => {
        ['getAll', 'getById', 'create', 'update', 'remove'].forEach((fn) =>
          expect(typeof controller[fn]).toBe('function')
        );
      });

      it('rota é um router do Express', () => {
        expect(typeof router).toBe('function');
      });
    });
  });
});
