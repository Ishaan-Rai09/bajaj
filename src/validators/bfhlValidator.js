function validateBfhlInput(body) {
    if (!body || typeof body !== 'object' || Object.keys(body).length === 0) {
        return { valid: false, status: 400, error: 'Request body must be a non-empty JSON object' };
    }

    if (!('data' in body)) {
        return { valid: false, status: 400, error: 'Request body must contain a "data" field' };
    }

    if (!Array.isArray(body.data)) {
        return { valid: false, status: 400, error: '"data" must be an array' };
    }

    return { valid: true, data: body.data };
}

module.exports = { validateBfhlInput };
