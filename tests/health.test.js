import { api } from './helpers.js';

describe('health', () => {
  it('GET /health returns ok', async () => {
    const res = await api.get('/health');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });
});
