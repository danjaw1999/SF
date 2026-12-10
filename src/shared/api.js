export class ApiError extends Error {
    constructor(message, status, errors = {}) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.errors = errors;
    }
}

async function request(method, url, body) {
    const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
    });

    let data = null;
    try {
        data = await response.json();
    } catch (e) {
        data = null;
    }

    if (!response.ok) {
        throw new ApiError(
            (data && data.message) || 'Nie udało się połączyć z serwerem.',
            response.status,
            (data && data.errors) || {},
        );
    }

    return data;
}

export function getClient(clientId) {
    return request('GET', `/api/clients/${clientId}`);
}

export function getNotes(clientId) {
    return request('GET', `/api/clients/${clientId}/notes`);
}

export function createNote(clientId, content) {
    return request('POST', `/api/clients/${clientId}/notes`, { content });
}

export function updateContact(contactId, clientId, changes) {
    return request('PATCH', `/api/contacts/${contactId}?clientId=${clientId}`, changes);
}
