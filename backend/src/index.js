const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const { z } = require('zod');

const app = express();
app.use(cors());
app.use(express.json());

// Conexão com a Base de Dados
const dbPath = path.resolve(__dirname, 'data', 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Erro ao conectar ao SQLite:', err.message);
    } else {
        console.log('Conectado à base de dados SQLite.');
    }
});

const knex = require('knex')({
  client: 'sqlite3',
  connection: {
    filename: dbPath
  },
  useNullAsDefault: true
});

// ==========================================
// CORREÇÃO 1: Ativação das Foreign Keys
// ==========================================
db.run("PRAGMA foreign_keys = ON;", (err) => {
    if (err) {
        console.error("Erro fatal: Falha ao ativar PRAGMA foreign_keys", err.message);
    } else {
        console.log("🔒 Integridade relacional (Foreign Keys) ATIVADA com sucesso!");
    }
});

// Inicialização das Tabelas e Schema Reset
const initializeDatabase = async () => {
    try {
        await knex.schema.dropTableIfExists('device_types');

        const hasUsers = await knex.schema.hasTable('users');
        if (!hasUsers) {
            await knex.schema.createTable('users', table => {
                table.increments('id').primary();
                table.string('name').notNullable();
                table.string('email').unique().notNullable();
            });
        }

        const hasClients = await knex.schema.hasTable('clients');
        if (!hasClients) {
            await knex.schema.createTable('clients', table => {
                table.increments('id').primary();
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
        }

        const hasModels = await knex.schema.hasTable('models');
        if (!hasModels) {
            await knex.schema.createTable('models', table => {
                table.increments('id').primary();
                table.integer('tenant_id').notNullable().defaultTo(1);
                table.string('name').notNullable();
                table.string('category').notNullable().defaultTo('Geral');
                table.text('custom_fields'); // JSON
            });
        } else {
            const hasCategory = await knex.schema.hasColumn('models', 'category');
            if (!hasCategory) {
                await knex.schema.alterTable('models', table => {
                    table.string('category').notNullable().defaultTo('Geral');
                });
            }
        }

        const hasAssets = await knex.schema.hasTable('assets');
        if (!hasAssets) {
            await knex.schema.createTable('assets', table => {
                table.increments('id').primary();
                table.string('name').notNullable();
                table.integer('modelId').notNullable();
                table.integer('clientId');
                table.string('status').notNullable();
                table.string('sn');
                table.string('mac');
                table.text('specs'); // JSON
                table.foreign('modelId').references('models.id').onDelete('CASCADE');
                table.foreign('clientId').references('clients.id').onDelete('SET NULL');
            });
        }

        const hasLogs = await knex.schema.hasTable('audit_logs');
        if (!hasLogs) {
            await knex.schema.createTable('audit_logs', table => {
                table.increments('id').primary();
                table.string('action').notNullable();
                table.string('module').notNullable();
                table.text('details');
                table.timestamp('created_at').defaultTo(knex.fn.now());
            });
        }

        console.log("✅ Schema simplificado (Models + Assets) inicializado com sucesso.");
    } catch (err) {
        console.error("❌ Erro ao inicializar schema:", err);
    }
};

initializeDatabase();

// --- ROTAS DA API ---

// ==========================================
// MODELOS E TEMPLATES
// ==========================================

const customFieldSchema = z.object({
  name: z.string().min(1),
  label: z.string().min(1),
  type: z.enum(['text', 'boolean', 'select']),
  options: z.string().optional()
});

const modelSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  category: z.string().min(1).default('Geral'),
  custom_fields: z.array(customFieldSchema).optional()
});

const clientSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  email: z.string().email('E-mail inválido').optional().nullable(),
  phone: z.string().optional().nullable()
});

app.get('/api/models', async (req, res) => {
    try {
        const tenant_id = 1; // mock
        const rows = await knex('models').where({ tenant_id });
        
        const parsedRows = rows.map(row => ({
            ...row,
            custom_fields: row.custom_fields ? JSON.parse(row.custom_fields) : []
        }));
        
        res.json(parsedRows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/models', async (req, res) => {
    try {
        const tenant_id = 1; // mock
        const parsed = modelSchema.parse(req.body);
        
        const [id] = await knex('models').insert({
            tenant_id,
            name: parsed.name,
            category: parsed.category,
            custom_fields: parsed.custom_fields ? JSON.stringify(parsed.custom_fields) : '[]'
        });
        
        res.status(201).json({ id, ...parsed, tenant_id });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: 'Validação falhou', details: error.errors });
        }
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/models/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const tenant_id = 1; // mock
        const parsed = modelSchema.parse(req.body);
        
        const changes = await knex('models').where({ id, tenant_id }).update({
            name: parsed.name,
            category: parsed.category,
            custom_fields: parsed.custom_fields ? JSON.stringify(parsed.custom_fields) : '[]'
        });
        
        if (changes === 0) return res.status(404).json({ error: 'Modelo não encontrado' });
        
        res.json({ message: 'Modelo atualizado com sucesso.' });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: 'Validação falhou', details: error.errors });
        }
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/models/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const tenant_id = 1; // mock
        await knex('models').where({ id, tenant_id }).del();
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
        let { name, modelId, clientId, status, sn, mac, specs } = req.body;

        modelId = (modelId === "" || modelId === undefined) ? null : parseInt(modelId, 10);
        clientId = (clientId === "" || clientId === undefined || clientId === null) ? null : parseInt(clientId, 10);

        if (!modelId || !status) {
            return res.status(400).json({ error: 'Contrato violado: Campos obrigatórios ausentes ou inválidos.' });
        }

        const specsStr = specs ? JSON.stringify(specs) : null;

        const [id] = await knex('assets').insert({
            name, modelId, clientId, status, sn, mac, specs: specsStr
        });
        
        await knex('audit_logs').insert({
            action: 'Criação de Ativo',
            module: 'Inventário',
            details: `O ativo ${name || sn} foi cadastrado no sistema (Status: ${status}).`
        });
        
        res.status(201).json({ id, name, modelId, clientId, status, sn, mac, specs });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/assets/:id', async (req, res) => {
    try {
        const { id } = req.params;
        let { name, modelId, clientId, status, sn, mac, specs } = req.body;

        modelId = (modelId === "" || modelId === undefined) ? null : parseInt(modelId, 10);
        clientId = (clientId === "" || clientId === undefined || clientId === null) ? null : parseInt(clientId, 10);

        const specsStr = specs ? JSON.stringify(specs) : null;

        const changes = await knex('assets').where({ id }).update({
            name, modelId, clientId, status, sn, mac, specs: specsStr
        });

        if (changes > 0) {
            await knex('audit_logs').insert({
                action: 'Atualização de Ativo',
                module: 'Inventário',
                details: `O ativo ${name || sn} teve seu status/informações atualizados para: ${status}.`
            });
        }

        if (changes === 0) return res.status(404).json({ error: 'Ativo não encontrado' });
        res.json({ message: 'Ativo atualizado com sucesso.' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/assets', async (req, res) => {
    try {
        const { modelId, status, clientId } = req.query;
        let query = knex('assets').select('*');
        if (modelId) query = query.where('modelId', Number(modelId));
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
        await knex('assets').where({ id: req.params.id }).del();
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
        const rows = await knex('clients').select('*');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/clients', async (req, res) => {
    try {
        const { name, email, phone } = req.body;
        const parsed = clientSchema.parse({ name, email, phone });
        const [id] = await knex('clients').insert({ name: parsed.name, email: parsed.email, phone: parsed.phone });
        res.status(201).json({ id, name: parsed.name, email: parsed.email, phone: parsed.phone });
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
        const { name, email, phone } = req.body;
        const parsed = clientSchema.parse({ name, email, phone });
        await knex('clients').where({ id }).update({ name: parsed.name, email: parsed.email, phone: parsed.phone });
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
        await knex('clients').where({ id }).del();
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ==========================================
// AUDITORIA (LOGS)
// ==========================================

app.get('/api/logs', async (req, res) => {
    try {
        const rows = await knex('audit_logs').orderBy('created_at', 'desc').limit(15);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});
