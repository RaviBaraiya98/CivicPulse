import request from 'supertest';
import app from '../app.js';

describe('CivicPulse API', () => {
  test('GET /api/health returns API status', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('CivicPulse API is running');
    expect(response.body.timestamp).toBeDefined();
  });

  test('unknown API routes return a JSON 404', async () => {
    const response = await request(app).get('/api/does-not-exist');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      success: false,
      message: 'Route not found'
    });
  });
});
