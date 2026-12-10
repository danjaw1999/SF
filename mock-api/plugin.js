// Mock API served by the Vite dev server. Data lives in memory and resets on restart.
// This file is not part of the task. You do not need to change it.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const NOTE_MAX_LENGTH = 1000;
const DELAY_MS = 600;
const SERVER_ERROR_MARKER = '[500]';

function loadDb() {
    const path = join(dirname(fileURLToPath(import.meta.url)), 'db.json');
    return JSON.parse(readFileSync(path, 'utf-8'));
}

function sendJson(res, status, payload) {
    setTimeout(() => {
        res.statusCode = status;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify(payload));
    }, DELAY_MS);
}

function readBody(req) {
    return new Promise((resolve) => {
        let raw = '';
        req.on('data', (chunk) => {
            raw += chunk;
        });
        req.on('end', () => {
            try {
                resolve(raw ? JSON.parse(raw) : {});
            } catch (e) {
                resolve(null);
            }
        });
    });
}

function contactView(db, contact, clientId) {
    const { clientIds, ...rest } = contact;
    return {
        ...rest,
        sharedWith: clientIds
            .filter((id) => id !== clientId)
            .map((id) => {
                const client = db.clients.find((c) => c.id === id);
                return { clientId: id, clientName: client ? client.name : '' };
            }),
    };
}

function createHandler() {
    const db = loadDb();
    let nextNoteId = 1000;

    return async function handler(req, res, next) {
        const url = new URL(req.url, 'http://localhost');
        const path = url.pathname.replace(/\/+$/, '');
        let match;

        // GET /api/clients/:id
        if (req.method === 'GET' && (match = path.match(/^\/clients\/(\d+)$/))) {
            const clientId = Number(match[1]);
            const client = db.clients.find((c) => c.id === clientId);
            if (!client) {
                return sendJson(res, 404, { message: 'Nie znaleziono klienta.' });
            }
            const contacts = db.contacts
                .filter((c) => c.clientIds.includes(clientId))
                .map((c) => contactView(db, c, clientId));
            return sendJson(res, 200, { ...client, contacts });
        }

        // GET /api/clients/:id/notes
        if (req.method === 'GET' && (match = path.match(/^\/clients\/(\d+)\/notes$/))) {
            const clientId = Number(match[1]);
            const notes = db.notes
                .filter((n) => n.clientId === clientId)
                .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
            return sendJson(res, 200, notes);
        }

        // POST /api/clients/:id/notes  { content: string }
        if (req.method === 'POST' && (match = path.match(/^\/clients\/(\d+)\/notes$/))) {
            const clientId = Number(match[1]);
            const body = await readBody(req);
            const content = body && typeof body.content === 'string' ? body.content.trim() : '';
            if (content.includes(SERVER_ERROR_MARKER)) {
                return sendJson(res, 500, { message: 'Wewnętrzny błąd serwera.' });
            }
            const errors = {};
            if (content === '') {
                errors.content = 'Treść notatki jest wymagana.';
            } else if (content.length > NOTE_MAX_LENGTH) {
                errors.content = `Treść notatki może mieć najwyżej ${NOTE_MAX_LENGTH} znaków.`;
            }
            if (Object.keys(errors).length > 0) {
                return sendJson(res, 422, { message: 'Błąd walidacji.', errors });
            }
            const note = {
                id: nextNoteId++,
                clientId,
                author: 'Ty',
                content,
                createdAt: new Date().toISOString(),
            };
            db.notes.push(note);
            return sendJson(res, 201, note);
        }

        // PATCH /api/contacts/:id  { active?: boolean, marketingConsent?: boolean, ... }
        // Fields missing from the body keep their current value.
        if (req.method === 'PATCH' && (match = path.match(/^\/contacts\/(\d+)$/))) {
            const contactId = Number(match[1]);
            const contact = db.contacts.find((c) => c.id === contactId);
            if (!contact) {
                return sendJson(res, 404, { message: 'Nie znaleziono kontaktu.' });
            }
            const body = await readBody(req);
            if (body === null) {
                return sendJson(res, 400, { message: 'Nieprawidłowy JSON.' });
            }
            ['active', 'marketingConsent'].forEach((field) => {
                if (field in body) {
                    contact[field] = body[field] === true || body[field] === 'true' || body[field] === 'on';
                }
            });
            ['email', 'phone', 'position'].forEach((field) => {
                if (typeof body[field] === 'string') {
                    contact[field] = body[field];
                }
            });
            const clientId = Number(url.searchParams.get('clientId')) || contact.clientIds[0];
            return sendJson(res, 200, contactView(db, contact, clientId));
        }

        return next();
    };
}

export default function mockApi() {
    const attach = (server) => {
        server.middlewares.use('/api', createHandler());
    };
    return {
        name: 'mock-api',
        configureServer: attach,
        configurePreviewServer: attach,
    };
}
