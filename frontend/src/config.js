const config = {
  "appName": "Oficina Mecânica",
  "description": "Gestão de Oficina Mecânica — clientes, veículos, ordens de serviço e peças.",
  "tagline": "Gestão de oficina",
  "resource": {
    "route": "/ordens",
    "listPath": "/api/ordens",
    "label": "Ordens de Serviço",
    "subtitle": "Ordens de serviço da oficina",
    "fields": [
      {
        "name": "vehicle",
        "label": "Veículo (placa)",
        "required": true
      },
      {
        "name": "client",
        "label": "Cliente",
        "required": true
      },
      {
        "name": "description",
        "label": "Descrição do serviço",
        "required": true
      },
      {
        "name": "status",
        "label": "Status",
        "type": "select",
        "options": [
          "aberta",
          "em andamento",
          "concluida",
          "cancelada"
        ],
        "default": "aberta"
      },
      {
        "name": "total",
        "label": "Total (R$)",
        "type": "number"
      }
    ],
    "columns": [
      {
        "key": "vehicle",
        "label": "Veículo"
      },
      {
        "key": "client",
        "label": "Cliente"
      },
      {
        "key": "description",
        "label": "Serviço"
      },
      {
        "key": "status",
        "label": "Status"
      },
      {
        "key": "total",
        "label": "Total"
      }
    ]
  },
  "dashboardCards": [
    {
      "label": "Módulos",
      "value": "4",
      "hint": "Clientes, veículos, ordens, peças"
    },
    {
      "label": "API",
      "value": "REST",
      "hint": "JWT + MongoDB"
    }
  ]
};

export default config;
