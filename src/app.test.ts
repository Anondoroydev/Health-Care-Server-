import request from 'supertest';

jest.mock('node-cron', () => ({
  __esModule: true,
  default: { schedule: jest.fn() },
}));

import app from './app';

describe('health and root endpoints', () => {
  it('returns API health status', async () => {
    const response = await request(app).get('/health').expect(200);
    expect(response.body.status).toBe('ok');
  });

  it('returns API documentation spec', async () => {
    await request(app).get('/api-docs.json').expect(200);
  });
});
