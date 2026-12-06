const mockCreate = jest.fn(() => ({fake: true}));
jest.mock('@supabase/supabase-js', () => ({
  createClient: (...a: unknown[]) => mockCreate(...(a as [])),
}));
const mockConfig = {supabaseUrl: '', supabaseAnonKey: ''};
jest.mock('../../src/config/env', () => ({
  get AppConfigInstance() {
    return mockConfig;
  },
}));

import {getSupabase, resetSupabaseForTests} from '../../src/services/supabase';

describe('getSupabase', () => {
  beforeEach(() => {
    resetSupabaseForTests();
    mockCreate.mockClear();
  });
  it('returns null when not configured', () => {
    expect(getSupabase()).toBeNull();
  });
  it('creates a non-persisting client once', () => {
    mockConfig.supabaseUrl = 'https://x.supabase.co';
    mockConfig.supabaseAnonKey = 'anon';
    expect(getSupabase()).toEqual({fake: true});
    getSupabase();
    expect(mockCreate).toHaveBeenCalledTimes(1);
    expect(mockCreate).toHaveBeenCalledWith('https://x.supabase.co', 'anon', {
      auth: {persistSession: false, autoRefreshToken: false, detectSessionInUrl: false},
    });
  });
});
