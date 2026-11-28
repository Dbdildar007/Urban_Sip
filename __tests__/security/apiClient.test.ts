import {SecureKeys, secureSet} from '../../src/security/secureStorage';

const mockConfig = {apiBaseUrl: 'https://api.example.com', env: 'production'};
jest.mock('../../src/config/env', () => ({
  get AppConfigInstance() {
    return mockConfig;
  },
}));

import {ApiError, apiRequest} from '../../src/services/apiClient';

describe('apiRequest', () => {
  const realFetch = global.fetch;
  afterEach(() => {
    global.fetch = realFetch;
    mockConfig.apiBaseUrl = 'https://api.example.com';
  });

  it('blocks non-https endpoints', async () => {
    mockConfig.apiBaseUrl = 'http://api.example.com';
    await expect(apiRequest('/x')).rejects.toMatchObject({name: 'ApiError', status: 0});
  });

  it('sends the keychain token as a bearer header and parses JSON', async () => {
    await secureSet(SecureKeys.accessToken, 'tok123');
    const fetchMock = jest.fn().mockResolvedValue({ok: true, json: async () => ({hello: 'world'})});
    global.fetch = fetchMock as never;
    const out = await apiRequest<{hello: string}>('/menu', {method: 'POST', body: {a: 1}});
    expect(out).toEqual({hello: 'world'});
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.example.com/menu');
    expect(init.headers.Authorization).toBe('Bearer tok123');
    expect(init.body).toBe('{"a":1}');
  });

  it('omits auth when disabled and raises ApiError on HTTP failure', async () => {
    const fetchMock = jest.fn().mockResolvedValue({ok: false, status: 503});
    global.fetch = fetchMock as never;
    await expect(apiRequest('/x', {auth: false})).rejects.toBeInstanceOf(ApiError);
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });
});
