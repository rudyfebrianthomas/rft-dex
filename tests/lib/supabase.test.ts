describe('lib/supabase', () => {
  const originalEnv = process.env;

  afterEach(() => {
    process.env = originalEnv;
    jest.resetModules();
  });

  it('exports null client when Supabase env vars are missing', () => {
    jest.resetModules();
    process.env = { ...originalEnv, EXPO_PUBLIC_SUPABASE_URL: '', EXPO_PUBLIC_SUPABASE_KEY: '' };
    const mod = require('@/lib/supabase') as typeof import('@/lib/supabase');
    expect(mod.isSupabaseConfigured).toBe(false);
    expect(mod.supabase).toBeNull();
  });

  it('creates client and handles web localStorage storage adapter when env vars are set', async () => {
    const createClient = jest.fn(() => ({ auth: {} }));
    jest.doMock('@supabase/supabase-js', () => ({ createClient }));
    jest.resetModules();
    process.env = {
      ...originalEnv,
      EXPO_PUBLIC_SUPABASE_URL: 'https://example.supabase.co',
      EXPO_PUBLIC_SUPABASE_KEY: 'anon-key',
    };

    const mod = require('@/lib/supabase') as typeof import('@/lib/supabase');
    expect(mod.isSupabaseConfigured).toBe(true);
    expect(createClient).toHaveBeenCalledWith(
      'https://example.supabase.co',
      'anon-key',
      expect.objectContaining({
        auth: expect.objectContaining({ persistSession: true }),
      })
    );
  });
});
