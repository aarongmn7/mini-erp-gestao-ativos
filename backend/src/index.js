const express = require('express');
const cors = require('cors');
const { z } = require('zod');
const knexConfig = require('../knexfile');

const app = express();
app.use(cors());
app.use(express.json());

const knex = require('knex')(knexConfig.development);

// Inicialização das Tabelas e Schema Reset
const initializeDatabase = async () => {
    try {
        // Remover lixo antigo
        await knex.schema.dropTableIfExists('device_types');
        await knex.schema.dropTableIfExists('users');
        await knex.schema.dropTableIfExists('audit_logs');
        await knex.schema.dropTableIfExists('models');

        const hasTemplates = await knex.schema.hasTable('templates');
        if (!hasTemplates) {
            await knex.schema.createTable('templates', table => {
                table.increments('id').primary();
                table.integer('tenant_id').notNullable().defaultTo(1);
                table.string('name').notNullable();
                table.text('custom_fields'); // JSON
            });
        } else {
            const hasCategory = await knex.schema.hasColumn('templates', 'category');
            if (hasCategory) {
                await knex.schema.alterTable('templates', table => {
                    table.dropColumn('category');
                });
            }
        }

        const hasClients = await knex.schema.hasTable('clients');
        if (!hasClients) {
            await knex.schema.createTable('clients', table => {
                table.increments('id').primary();
                table.integer('tenant_id').notNullable().defaultTo(1);
                table.string('name').notNullable();
                table.string('phone').nullable();
                table.string('email').nullable();
            });
        } else {
            const hasPhone = await knex.schema.hasColumn('clients', 'phone');
            if (!hasPhone) {
                await knex.schema.alterTable('clients', table => {
                    table.string('phone').nullable();
                });
            }
            const hasEmail = await knex.schema.hasColumn('clients', 'email');
            if (!hasEmail) {
                await knex.schema.alterTable('clients', table => {
                    table.string('email').nullable();
                });
            }
            const hasTenantId = await knex.schema.hasColumn('clients', 'tenant_id');
            if (!hasTenantId) {
                await knex.schema.alterTable('clients', table => {
                    table.integer('tenant_id').notNullable().defaultTo(1);
                });
            }
            const hasCode = await knex.schema.hasColumn('clients', 'code');
            if (!hasCode) {
                await knex.schema.alterTable('clients', table => {
                    table.string('code', 3).notNullable().defaultTo('AAA');
                });
            }
        }

        const hasAssets = await knex.schema.hasTable('assets');
        if (!hasAssets) {
            await knex.schema.createTable('assets', table => {
                table.increments('id').primary();
                table.integer('tenant_id').notNullable().defaultTo(1);
                table.string('name').notNullable();
                table.integer('templateId').notNullable();
                table.integer('clientId');
                table.string('status').notNullable();
                table.string('sn');
                table.string('mac');
                table.text('specs'); // JSON
                table.foreign('templateId').references('templates.id').onDelete('CASCADE');
                table.foreign('clientId').references('clients.id').onDelete('SET NULL');
            });
        } else {
            // Verificar colunas essenciais na refatoração
            const hasTemplateId = await knex.schema.hasColumn('assets', 'templateId');
            if (!hasTemplateId) {
                await knex.schema.alterTable('assets', table => {
                    table.integer('templateId').notNullable().defaultTo(1);
                });
            }
            const hasTenantId = await knex.schema.hasColumn('assets', 'tenant_id');
            if (!hasTenantId) {
                await knex.schema.alterTable('assets', table => {
                    table.integer('tenant_id').notNullable().defaultTo(1);
                });
            }
        }

        console.log("✅ Schema simplificado (Templates, Clientes, Ativos) inicializado com sucesso.");
    } catch (err) {
        console.error("❌ Erro ao inicializar schema:", err);
    }
};

initializeDatabase();

// --- ROTAS DA API ---

const TENANT_ID = 1; // Mock fixo para isolamento de locatário

// ==========================================
// TEMPLATES
// ==========================================

const customFieldSchema = z.object({
  name: z.string().min(1),
  label: z.string().min(1),
  type: z.enum(['text', 'boolean', 'select']),
  options: z.string().optional()
});

const templateSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  custom_fields: z.array(customFieldSchema).optional()
});

const clientSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  code: z.string().length(3, 'O código deve ter exatas 3 letras').regex(/^[A-Z]{3}$/, 'O código deve conter apenas 3 letras maiúsculas').optional().nullable(),
  email: z.string().email('E-mail inválido').optional().nullable(),
  phone: z.string().optional().nullable()
});

const generateCodeBackend = (name) => {
    if (!name) return 'AAA';
    const cleanName = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z\s]/g, '').trim();
    if (!cleanName) return 'AAA';
    const words = cleanName.split(/\s+/).filter(w => w.length > 0);
    if (words.length >= 3) {
      return (words[0][0] + words[1][0] + words[2][0]).toUpperCase();
    } else if (words.length === 2) {
      return (words[0].substring(0, 2) + words[1][0]).toUpperCase().padEnd(3, 'X');
    } else {
      return words[0].substring(0, 3).toUpperCase().padEnd(3, 'X');
    }
};

app.get('/api/templates', async (req, res) => {
    try {
        const rows = await knex('templates').where({ tenant_id: TENANT_ID });
        
        const parsedRows = rows.map(row => ({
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
            name: parsed.name,
            custom_fields: parsed.custom_fields ? JSON.stringify(parsed.custom_fields) : '[]'
        });
        
        res.status(201).json({ id, ...parsed, tenant_id: TENANT_ID });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: 'Validação falhou', details: error.errors });
        }
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/templates/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const parsed = templateSchema.parse(req.body);
        
        const changes = await knex('templates').where({ id, tenant_id: TENANT_ID }).update({
            name: parsed.name,
            custom_fields: parsed.custom_fields ? JSON.stringify(parsed.custom_fields) : '[]'
        });
        
        if (changes === 0) return res.status(404).json({ error: 'Template não encontrado' });
        
        res.json({ message: 'Template atualizado com sucesso.' });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: 'Validação falhou', details: error.errors });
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
// ATIVOS (ASSETS)
// ==========================================

app.post('/api/assets', async (req, res) => {
    try {
        let { templateId, clientId, status, sn, mac, specs } = req.body;

        templateId = (templateId === "" || templateId === undefined) ? null : parseInt(templateId, 10);
        clientId = (clientId === "" || clientId === undefined || clientId === null) ? null : parseInt(clientId, 10);

        if (!templateId || !status) {
            return res.status(400).json({ error: 'Contrato violado: Campos obrigatórios ausentes ou inválidos.' });
        }

        // Logic to generate the name tag
        const totalAssets = await knex('assets').count('id as count');
        const nextNumber = String(Number(totalAssets[0].count) + 1).padStart(3, '0');

        let clientCode = 'STK';
        if (clientId) {
            const client = await knex('clients').where({ id: clientId, tenant_id: TENANT_ID }).first();
            if (client && client.code) {
                clientCode = client.code;
            }
        }

        let templateName = 'ASSET';
        const template = await knex('templates').where({ id: templateId, tenant_id: TENANT_ID }).first();
        if (template && template.name) {
            templateName = template.name.toUpperCase().replace(/\s+/g, '-');
        }

        const generatedName = `${templateName}-${nextNumber}-${clientCode}`;
        const specsStr = specs ? JSON.stringify(specs) : null;

        const [id] = await knex('assets').insert({
            tenant_id: TENANT_ID,
            name: generatedName, templateId, clientId, status, sn, mac, specs: specsStr
        });
        
        res.status(201).json({ id, name: generatedName, templateId, clientId, status, sn, mac, specs });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/assets/:id', async (req, res) => {
    try {
        const { id } = req.params;
        let { name, templateId, clientId, status, sn, mac, specs } = req.body;

        templateId = (templateId === "" || templateId === undefined) ? null : parseInt(templateId, 10);
        clientId = (clientId === "" || clientId === undefined || clientId === null) ? null : parseInt(clientId, 10);

        const specsStr = specs ? JSON.stringify(specs) : null;

        const changes = await knex('assets').where({ id, tenant_id: TENANT_ID }).update({
            name, templateId, clientId, status, sn, mac, specs: specsStr
        });

        if (changes === 0) return res.status(404).json({ error: 'Ativo não encontrado' });
        res.json({ message: 'Ativo atualizado com sucesso.' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/assets', async (req, res) => {
    try {
        const { templateId, status, clientId } = req.query;
        let query = knex('assets').select('*').where({ tenant_id: TENANT_ID });
        
        if (templateId) query = query.where('templateId', Number(templateId));
        if (status) query = query.where('status', status);
        if (clientId) query = query.where('clientId', Number(clientId));
        
        const rows = await query;
        const parsedRows = rows.map(row => ({
            ...row,
            specs: row.specs ? JSON.parse(row.specs) : {}
        }));
        res.json(parsedRows);
    } catch (error) {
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
// CLIENTES (CLIENTS)
// ==========================================

app.get('/api/clients', async (req, res) => {
    try {
        const rows = await knex('clients').select('*').where({ tenant_id: TENANT_ID });
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/clients', async (req, res) => {
    try {
        let { name, code, email, phone } = req.body;
        if (!code) code = generateCodeBackend(name);
        const parsed = clientSchema.parse({ name, code, email, phone });
        const [id] = await knex('clients').insert({ 
            tenant_id: TENANT_ID,
            name: parsed.name, 
            code: parsed.code,
            email: parsed.email, 
            phone: parsed.phone 
        });
        res.status(201).json({ id, name: parsed.name, code: parsed.code, email: parsed.email, phone: parsed.phone });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: 'Validação falhou', details: error.errors });
        }
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/clients/:id', async (req, res) => {
    try {
        const { id } = req.params;
        let { name, code, email, phone } = req.body;
        if (!code) code = generateCodeBackend(name);
        const parsed = clientSchema.parse({ name, code, email, phone });
        await knex('clients').where({ id, tenant_id: TENANT_ID }).update({ 
            name: parsed.name, 
            code: parsed.code,
            email: parsed.email, 
            phone: parsed.phone 
        });
        res.json({ message: 'Cliente atualizado com sucesso.' });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: 'Validação falhou', details: error.errors });
        }
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/clients/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await knex('clients').where({ id, tenant_id: TENANT_ID }).del();
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ==========================================
// DASHBOARD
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

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});
