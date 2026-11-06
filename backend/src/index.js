const express = require('express');
const cors = require('cors');
const { z } = require('zod');
const knexConfig = require('../knexfile');

const app = express();
app.use(cors());
app.use(express.json());

const knex = require('knex')(knexConfig.development);
const TENANT_ID = 1; // Isolamento lógico multi-tenant

// ==========================================
// HELPERS DE DOMÍNIO
// ==========================================

const generateCodeBackend = (name) => {
  if (!name) return 'CLI';
  const cleanName = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z\s]/g, '')
    .trim();
  if (!cleanName) return 'CLI';
  const words = cleanName.split(/\s+/).filter((w) => w.length > 0);
  if (words.length >= 3) {
    return (words[0][0] + words[1][0] + words[2][0]).toUpperCase();
  } else if (words.length === 2) {
    return (words[0].substring(0, 2) + words[1][0]).toUpperCase().padEnd(3, 'X');
  } else {
    return words[0].substring(0, 3).toUpperCase().padEnd(3, 'X');
  }
};

const buildAssetTag = async (assetId, templateId, clientId) => {
  const paddedId = String(assetId).padStart(3, '0');

  let clientCode = 'STK';
  if (clientId) {
    const client = await knex('clients').where({ id: clientId, tenant_id: TENANT_ID }).first();
    if (client && client.code) {
      clientCode = client.code;
    }
  }

  let templatePrefix = 'ASSET';
  if (templateId) {
    const template = await knex('templates').where({ id: templateId, tenant_id: TENANT_ID }).first();
    if (template && template.name) {
      templatePrefix = template.name
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    }
  }

  return `${templatePrefix}-${paddedId}-${clientCode}`;
};

// ==========================================
// SEED AUTOMÁTICO DE ENGENHARIA (SHOWN ON EMPTY DB)
// ==========================================

const seedInitialDataIfEmpty = async () => {
  const existingTemplates = await knex('templates').where({ tenant_id: TENANT_ID }).count('id as count').first();
  if (Number(existingTemplates?.count || 0) > 0) return;

  console.log('🌱 Populando base inicial de demonstração (Aaron Dev Showcase)...');

  const [tplFirewall] = await knex('templates').insert({
    tenant_id: TENANT_ID,
    name: 'Firewall UTM',
    custom_fields: JSON.stringify([
      { name: 'throughput_gbps', label: 'Throughput (Gbps)', type: 'select', options: '1 Gbps, 2.5 Gbps, 10 Gbps' },
      { name: 'ha_ativo', label: 'Alta Disponibilidade (HA)', type: 'boolean' },
      { name: 'firmware_os', label: 'Versão do Firmware', type: 'text' }
    ])
  });

  const [tplSwitch] = await knex('templates').insert({
    tenant_id: TENANT_ID,
    name: 'Switch Core L3',
    custom_fields: JSON.stringify([
      { name: 'portas_sfp', label: 'Portas/Densidade', type: 'select', options: '24x GbE + 4x SFP+, 48x GbE + 4x SFP+' },
      { name: 'poe_plus', label: 'Suporte PoE+', type: 'boolean' },
      { name: 'vlan_mgmt', label: 'VLAN de Gerência', type: 'text' }
    ])
  });

  const [tplRouter] = await knex('templates').insert({
    tenant_id: TENANT_ID,
    name: 'Roteador Borda BGP',
    custom_fields: JSON.stringify([
      { name: 'alimentacao', label: 'Fonte de Alimentação', type: 'select', options: 'Redundante AC, Redundante DC, Simples Bivolt' },
      { name: 'bgp_full_routing', label: 'BGP Full Routing', type: 'boolean' },
      { name: 'asn_local', label: 'ASN Configurado', type: 'text' }
    ])
  });

  const [tplServer] = await knex('templates').insert({
    tenant_id: TENANT_ID,
    name: 'Servidor Rack 2U',
    custom_fields: JSON.stringify([
      { name: 'raid_controller', label: 'Arranjo RAID', type: 'select', options: 'RAID 1 (NVMe), RAID 5 (SAS), RAID 10 (SSD)' },
      { name: 'idrac_ipmi', label: 'Gerência Out-of-Band (iDRAC/iLO)', type: 'boolean' },
      { name: 'cpu_ram', label: 'CPU / Memória ECC', type: 'text' }
    ])
  });

  const [cliVortex] = await knex('clients').insert({
    tenant_id: TENANT_ID,
    name: 'Vortex Telecomunicações S.A.',
    code: 'VTX',
    email: 'noc@vortextelecom.com.br',
    phone: '(11) 3090-4400'
  });

  const [cliMeridian] = await knex('clients').insert({
    tenant_id: TENANT_ID,
    name: 'Meridian Data Center Ltda',
    code: 'MDC',
    email: 'infra@meridiandc.com.br',
    phone: '(11) 4002-8910'
  });

  const [cliAtlas] = await knex('clients').insert({
    tenant_id: TENANT_ID,
    name: 'Atlas Logística Integrada',
    code: 'ALI',
    email: 'ti.redes@atlaslog.com.br',
    phone: '(41) 3321-7780'
  });

  const demoAssets = [
    {
      templateId: tplFirewall,
      clientId: cliVortex,
      status: 'Em_Transito_Tecnico',
      sn: 'FGT100F-998241',
      mac: '00:09:0F:AA:11:01',
      specs: { throughput_gbps: '10 Gbps', ha_ativo: true, firmware_os: 'v7.4.3 build2573' }
    },
    {
      templateId: tplSwitch,
      clientId: cliMeridian,
      status: 'Em_Transito_Tecnico',
      sn: 'CAT9300-774120',
      mac: '00:1A:2B:3C:4D:10',
      specs: { portas_sfp: '48x GbE + 4x SFP+', poe_plus: true, vlan_mgmt: 'VLAN 99 (10.99.0.2)' }
    },
    {
      templateId: tplRouter,
      clientId: null,
      status: 'Disponível',
      sn: 'CCR2116-550192',
      mac: '48:A9:8A:12:90:FE',
      specs: { alimentacao: 'Redundante AC', bgp_full_routing: true, asn_local: 'AS269999' }
    },
    {
      templateId: tplServer,
      clientId: cliMeridian,
      status: 'Em_Transito_Tecnico',
      sn: 'PE-R750-338109',
      mac: 'D0:94:66:21:BB:44',
      specs: { raid_controller: 'RAID 10 (SSD)', idrac_ipmi: true, cpu_ram: '2x Xeon Gold / 256GB ECC' }
    },
    {
      templateId: tplSwitch,
      clientId: cliAtlas,
      status: 'Defeito_Laboratorio',
      sn: 'USW-PRO-112098',
      mac: '74:83:C2:99:01:3B',
      specs: { portas_sfp: '24x GbE + 4x SFP+', poe_plus: false, vlan_mgmt: 'VLAN 10 (Bancada RMA)' }
    },
    {
      templateId: tplFirewall,
      clientId: null,
      status: 'Disponível',
      sn: 'XGS2100-665412',
      mac: '00:1A:8C:55:20:77',
      specs: { throughput_gbps: '2.5 Gbps', ha_ativo: false, firmware_os: 'SFOS 20.0.1 MR-1' }
    }
  ];

  for (const item of demoAssets) {
    const [insertedId] = await knex('assets').insert({
      tenant_id: TENANT_ID,
      name: 'TEMP',
      templateId: item.templateId,
      clientId: item.clientId,
      status: item.status,
      sn: item.sn,
      mac: item.mac,
      specs: JSON.stringify(item.specs)
    });
    const finalTag = await buildAssetTag(insertedId, item.templateId, item.clientId);
    await knex('assets').where({ id: insertedId }).update({ name: finalTag });
  }

  console.log('✅ Seed inicial concluído com sucesso.');
};

// ==========================================
// INICIALIZAÇÃO DO SCHEMA SQLITE
// ==========================================

const initializeDatabase = async () => {
  try {
    await knex.schema.dropTableIfExists('device_types');
    await knex.schema.dropTableIfExists('users');
    await knex.schema.dropTableIfExists('audit_logs');
    await knex.schema.dropTableIfExists('models');

    const hasTemplates = await knex.schema.hasTable('templates');
    if (!hasTemplates) {
      await knex.schema.createTable('templates', (table) => {
        table.increments('id').primary();
        table.integer('tenant_id').notNullable().defaultTo(1);
        table.string('name').notNullable();
        table.text('custom_fields');
      });
    } else {
      const hasCategory = await knex.schema.hasColumn('templates', 'category');
      if (hasCategory) {
        await knex.schema.alterTable('templates', (table) => {
          table.dropColumn('category');
        });
      }
    }

    const hasClients = await knex.schema.hasTable('clients');
    if (!hasClients) {
      await knex.schema.createTable('clients', (table) => {
        table.increments('id').primary();
        table.integer('tenant_id').notNullable().defaultTo(1);
        table.string('name').notNullable();
        table.string('code', 3).notNullable().defaultTo('CLI');
        table.string('phone').nullable();
        table.string('email').nullable();
      });
    } else {
      const hasPhone = await knex.schema.hasColumn('clients', 'phone');
      if (!hasPhone) {
        await knex.schema.alterTable('clients', (table) => table.string('phone').nullable());
      }
      const hasEmail = await knex.schema.hasColumn('clients', 'email');
      if (!hasEmail) {
        await knex.schema.alterTable('clients', (table) => table.string('email').nullable());
      }
      const hasTenantId = await knex.schema.hasColumn('clients', 'tenant_id');
      if (!hasTenantId) {
        await knex.schema.alterTable('clients', (table) => table.integer('tenant_id').notNullable().defaultTo(1));
      }
      const hasCode = await knex.schema.hasColumn('clients', 'code');
      if (!hasCode) {
        await knex.schema.alterTable('clients', (table) => table.string('code', 3).notNullable().defaultTo('CLI'));
      }
    }

    const hasAssets = await knex.schema.hasTable('assets');
    if (!hasAssets) {
      await knex.schema.createTable('assets', (table) => {
        table.increments('id').primary();
        table.integer('tenant_id').notNullable().defaultTo(1);
        table.string('name').notNullable();
        table.integer('templateId').notNullable();
        table.integer('clientId').nullable();
        table.string('status').notNullable();
        table.string('sn').notNullable();
        table.string('mac').nullable();
        table.text('specs');
        table.foreign('templateId').references('templates.id').onDelete('CASCADE');
        table.foreign('clientId').references('clients.id').onDelete('SET NULL');
      });
    } else {
      const hasTemplateId = await knex.schema.hasColumn('assets', 'templateId');
      if (!hasTemplateId) {
        await knex.schema.alterTable('assets', (table) => table.integer('templateId').notNullable().defaultTo(1));
      }
      const hasTenantId = await knex.schema.hasColumn('assets', 'tenant_id');
      if (!hasTenantId) {
        await knex.schema.alterTable('assets', (table) => table.integer('tenant_id').notNullable().defaultTo(1));
      }
    }

    await seedInitialDataIfEmpty();
    console.log('✅ Schema SQLite (Templates, Clientes, Ativos) inicializado e sincronizado.');
  } catch (err) {
    console.error('❌ Erro ao inicializar banco de dados:', err);
  }
};

initializeDatabase();

// ==========================================
// SCHEMAS ZOD DE VALIDAÇÃO
// ==========================================

const customFieldSchema = z.object({
  name: z.string().min(1),
  label: z.string().min(1),
  type: z.enum(['text', 'boolean', 'select']),
  options: z.string().optional().nullable()
});

const templateSchema = z.object({
  name: z.string().min(1, 'Nome do template é obrigatório'),
  custom_fields: z.array(customFieldSchema).optional()
});

const clientSchema = z.object({
  name: z.string().min(1, 'Razão social / nome do cliente é obrigatório'),
  code: z
    .string()
    .length(3, 'A sigla deve conter exatas 3 letras')
    .regex(/^[A-Z]{3}$/, 'A sigla deve conter apenas 3 letras maiúsculas')
    .optional()
    .nullable(),
  email: z.string().email('E-mail inválido').optional().nullable().or(z.literal('')),
  phone: z.string().optional().nullable()
});

const assetSchema = z.object({
  templateId: z.coerce.number().int().positive('Template é obrigatório'),
  clientId: z.preprocess(
    (val) => (val === '' || val === undefined || val === null ? null : Number(val)),
    z.number().int().positive().nullable()
  ),
  status: z.enum(['Disponível', 'Em_Transito_Tecnico', 'Defeito_Laboratorio']),
  sn: z.string().min(1, 'Número de Série (S/N) é obrigatório'),
  mac: z.string().optional().nullable(),
  specs: z.record(z.string(), z.any()).optional().nullable()
});

// ==========================================
// ROTAS DE TEMPLATES
// ==========================================

app.get('/api/templates', async (req, res) => {
  try {
    const rows = await knex('templates').where({ tenant_id: TENANT_ID }).orderBy('id', 'asc');
    const parsedRows = rows.map((row) => ({
      ...row,
      custom_fields: row.custom_fields ? JSON.parse(row.custom_fields) : []
    }));
    res.json(parsedRows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/templates', async (req, res) => {
  try {
    const parsed = templateSchema.parse(req.body);
    const [id] = await knex('templates').insert({
      tenant_id: TENANT_ID,
      name: parsed.name.trim(),
      custom_fields: parsed.custom_fields ? JSON.stringify(parsed.custom_fields) : '[]'
    });
    res.status(201).json({ id, ...parsed, tenant_id: TENANT_ID });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validação falhou', details: error.issues });
    }
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/templates/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const parsed = templateSchema.parse(req.body);

    const changes = await knex('templates')
      .where({ id, tenant_id: TENANT_ID })
      .update({
        name: parsed.name.trim(),
        custom_fields: parsed.custom_fields ? JSON.stringify(parsed.custom_fields) : '[]'
      });

    if (changes === 0) return res.status(404).json({ error: 'Template não encontrado' });

    // Atualiza prefixo das tags dos ativos vinculados a este template
    const linkedAssets = await knex('assets').where({ templateId: id, tenant_id: TENANT_ID });
    for (const asset of linkedAssets) {
      const updatedTag = await buildAssetTag(asset.id, Number(id), asset.clientId);
      await knex('assets').where({ id: asset.id }).update({ name: updatedTag });
    }

    res.json({ message: 'Template atualizado com sucesso.' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validação falhou', details: error.issues });
    }
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/templates/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await knex('templates').where({ id, tenant_id: TENANT_ID }).del();
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// ROTAS DE ATIVOS (ASSETS)
// ==========================================

app.get('/api/assets', async (req, res) => {
  try {
    const { templateId, status, clientId, search } = req.query;
    let query = knex('assets').select('*').where({ tenant_id: TENANT_ID }).orderBy('id', 'desc');

    if (templateId) query = query.where('templateId', Number(templateId));
    if (status) query = query.where('status', status);
    if (clientId === 'stock') {
      query = query.whereNull('clientId');
    } else if (clientId) {
      query = query.where('clientId', Number(clientId));
    }

    const rows = await query;
    let parsedRows = rows.map((row) => ({
      ...row,
      specs: row.specs ? JSON.parse(row.specs) : {}
    }));

    if (search && String(search).trim() !== '') {
      const term = String(search).toLowerCase().trim();
      parsedRows = parsedRows.filter(
        (a) =>
          (a.name && a.name.toLowerCase().includes(term)) ||
          (a.sn && a.sn.toLowerCase().includes(term)) ||
          (a.mac && a.mac.toLowerCase().includes(term))
      );
    }

    res.json(parsedRows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/assets', async (req, res) => {
  try {
    const parsed = assetSchema.parse(req.body);
    const specsStr = parsed.specs ? JSON.stringify(parsed.specs) : '{}';

    const [id] = await knex('assets').insert({
      tenant_id: TENANT_ID,
      name: 'PENDING',
      templateId: parsed.templateId,
      clientId: parsed.clientId,
      status: parsed.status,
      sn: parsed.sn.trim(),
      mac: parsed.mac ? parsed.mac.trim().toUpperCase() : null,
      specs: specsStr
    });

    const generatedName = await buildAssetTag(id, parsed.templateId, parsed.clientId);
    await knex('assets').where({ id }).update({ name: generatedName });

    res.status(201).json({
      id,
      name: generatedName,
      templateId: parsed.templateId,
      clientId: parsed.clientId,
      status: parsed.status,
      sn: parsed.sn.trim(),
      mac: parsed.mac ? parsed.mac.trim().toUpperCase() : null,
      specs: parsed.specs || {}
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validação falhou', details: error.issues });
    }
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/assets/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const parsed = assetSchema.parse(req.body);
    const specsStr = parsed.specs ? JSON.stringify(parsed.specs) : '{}';

    const regeneratedName = await buildAssetTag(Number(id), parsed.templateId, parsed.clientId);

    const changes = await knex('assets')
      .where({ id, tenant_id: TENANT_ID })
      .update({
        name: regeneratedName,
        templateId: parsed.templateId,
        clientId: parsed.clientId,
        status: parsed.status,
        sn: parsed.sn.trim(),
        mac: parsed.mac ? parsed.mac.trim().toUpperCase() : null,
        specs: specsStr
      });

    if (changes === 0) return res.status(404).json({ error: 'Ativo não encontrado' });
    res.json({ message: 'Ativo atualizado com sucesso.', name: regeneratedName });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validação falhou', details: error.issues });
    }
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/assets/:id', async (req, res) => {
  try {
    await knex('assets').where({ id: req.params.id, tenant_id: TENANT_ID }).del();
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// ROTAS DE CLIENTES (CLIENTS)
// ==========================================

app.get('/api/clients', async (req, res) => {
  try {
    const rows = await knex('clients').select('*').where({ tenant_id: TENANT_ID }).orderBy('name', 'asc');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/clients', async (req, res) => {
  try {
    let { name, code, email, phone } = req.body;
    if (!code) code = generateCodeBackend(name);
    const parsed = clientSchema.parse({ name, code: code.toUpperCase(), email: email || null, phone: phone || null });

    const [id] = await knex('clients').insert({
      tenant_id: TENANT_ID,
      name: parsed.name.trim(),
      code: parsed.code,
      email: parsed.email || null,
      phone: parsed.phone || null
    });

    res.status(201).json({
      id,
      name: parsed.name.trim(),
      code: parsed.code,
      email: parsed.email || null,
      phone: parsed.phone || null
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validação falhou', details: error.issues });
    }
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/clients/:id', async (req, res) => {
  try {
    const { id } = req.params;
    let { name, code, email, phone } = req.body;
    if (!code) code = generateCodeBackend(name);
    const parsed = clientSchema.parse({ name, code: code.toUpperCase(), email: email || null, phone: phone || null });

    const changes = await knex('clients')
      .where({ id, tenant_id: TENANT_ID })
      .update({
        name: parsed.name.trim(),
        code: parsed.code,
        email: parsed.email || null,
        phone: parsed.phone || null
      });

    if (changes === 0) return res.status(404).json({ error: 'Cliente não encontrado' });

    // Atualiza sufixo das tags dos ativos vinculados a este cliente
    const linkedAssets = await knex('assets').where({ clientId: id, tenant_id: TENANT_ID });
    for (const asset of linkedAssets) {
      const updatedTag = await buildAssetTag(asset.id, asset.templateId, Number(id));
      await knex('assets').where({ id: asset.id }).update({ name: updatedTag });
    }

    res.json({ message: 'Cliente atualizado com sucesso.' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validação falhou', details: error.issues });
    }
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/clients/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const affectedAssets = await knex('assets').where({ clientId: id, tenant_id: TENANT_ID });
    await knex('clients').where({ id, tenant_id: TENANT_ID }).del();

    // Recalcula tags dos ativos que voltaram para estoque (STK)
    for (const asset of affectedAssets) {
      const updatedTag = await buildAssetTag(asset.id, asset.templateId, null);
      await knex('assets').where({ id: asset.id }).update({ name: updatedTag, clientId: null });
    }

    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// ROTA DE MÉTRICAS DO DASHBOARD
// ==========================================

app.get('/api/dashboard/metrics', async (req, res) => {
  try {
    const total = await knex('assets').where({ tenant_id: TENANT_ID }).count('id as count').first();
    const stock = await knex('assets').where({ tenant_id: TENANT_ID, status: 'Disponível' }).count('id as count').first();
    const active = await knex('assets').where({ tenant_id: TENANT_ID, status: 'Em_Transito_Tecnico' }).count('id as count').first();
    const maintenance = await knex('assets').where({ tenant_id: TENANT_ID, status: 'Defeito_Laboratorio' }).count('id as count').first();

    const assetsByClient = await knex('assets')
      .where({ 'assets.tenant_id': TENANT_ID })
      .whereNotNull('clientId')
      .select('clientId')
      .count('id as assetCount')
      .groupBy('clientId');

    res.json({
      total: Number(total?.count || 0),
      stock: Number(stock?.count || 0),
      active: Number(active?.count || 0),
      maintenance: Number(maintenance?.count || 0),
      assetsByClient
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 [Aaron Dev | Mini-ERP API] rodando em http://localhost:${PORT}`);
});
