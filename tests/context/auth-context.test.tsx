import { act, renderHook, waitFor } from '@testing-library/react-native';

const mockGetSession = jest.fn();
const mockOnAuthStateChange = jest.fn();
const mockSignInWithPassword = jest.fn();
const mockSignOut = jest.fn();
const mockStartAutoRefresh = jest.fn();
const mockStopAutoRefresh = jest.fn();
const mockUnsubscribe = jest.fn();

jest.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: (...args: unknown[]) => mockGetSession(...args),
      onAuthStateChange: (...args: unknown[]) => mockOnAuthStateChange(...args),
      signInWithPassword: (...args: unknown[]) => mockSignInWithPassword(...args),
      signOut: (...args: unknown[]) => mockSignOut(...args),
      startAutoRefresh: (...args: unknown[]) => mockStartAutoRefresh(...args),
      stopAutoRefresh: (...args: unknown[]) => mockStopAutoRefresh(...args),
    },
  },
}));

import { AuthProvider, useAuth } from '@/context/auth-context';

describe('context/auth-context', () => {
  beforeEach(() => {
    mockGetSession.mockResolvedValue({ data: { session: null } });
    mockOnAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: mockUnsubscribe } },
    });
    mockSignInWithPassword.mockResolvedValue({ error: null });
    mockSignOut.mockResolvedValue({ error: null });
  });

  it('throws when useAuth is used outside AuthProvider', async () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    await expect(renderHook(() => useAuth())).rejects.toThrow(
      'useAuth must be used inside AuthProvider'
    );
    spy.mockRestore();
  });

  it('loads session user, handles signIn trimming + errors, and signs out', async () => {
    const fakeUser = { id: 'user-1', email: 'trainer@example.com' };
    mockGetSession.mockResolvedValue({ data: { session: { user: fakeUser } } });

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AuthProvider>{children}</AuthProvider>
    );

    const { result } = await renderHook(() => useAuth(), { wrapper });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    expect(result.current.user).toEqual(fakeUser);
    expect(result.current.configured).toBe(true);

    let signInRes = await result.current.signIn('  trainer@example.com ', 'secret');
    expect(signInRes).toEqual({ error: null });
    expect(mockSignInWithPassword).toHaveBeenCalledWith({
      email: 'trainer@example.com',
      password: 'secret',
    });

    mockSignInWithPassword.mockResolvedValueOnce({ error: { message: 'Invalid login' } });
    signInRes = await result.current.signIn('a@b.com', 'wrong');
    expect(signInRes).toEqual({ error: 'Invalid login' });

    await act(async () => {
      await result.current.signOut();
    });
    expect(mockSignOut).toHaveBeenCalledTimes(1);
  });
});
