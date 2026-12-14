import { fireEvent, screen, waitFor } from '@testing-library/react-native';

const mockSignIn = jest.fn();
const mockUseAuth = jest.fn();

jest.mock('@/context/auth-context', () => ({
  useAuth: () => mockUseAuth(),
}));

import { LoginModal } from '@/components/login-modal';
import { renderWithProviders } from '../helpers/render-with-providers';

describe('components/LoginModal', () => {
  beforeEach(() => {
    mockSignIn.mockResolvedValue({ error: null });
    mockUseAuth.mockReturnValue({ configured: true, signIn: mockSignIn });
  });

  it('validates missing credentials and displays auth errors', async () => {
    const onClose = jest.fn();
    await renderWithProviders(<LoginModal open onClose={onClose} />);

    await fireEvent.press(screen.getByRole('button', { name: 'Sign In' }));
    expect(screen.getByText('Enter your email and password.')).toBeOnTheScreen();
    expect(mockSignIn).not.toHaveBeenCalled();

    await fireEvent.changeText(screen.getByLabelText('Email address'), 'me@example.com');
    await fireEvent.changeText(screen.getByLabelText('Password'), 'badpass');

    mockSignIn.mockResolvedValueOnce({ error: 'Invalid credentials' });
    await fireEvent.press(screen.getByRole('button', { name: 'Sign In' }));

    await waitFor(() => {
      expect(screen.getByText('Invalid credentials')).toBeOnTheScreen();
    });
    expect(onClose).not.toHaveBeenCalled();
  });

  it('signs in cleanly and closes modal on success', async () => {
    const onClose = jest.fn();
    await renderWithProviders(<LoginModal open onClose={onClose} />);

    await fireEvent.changeText(screen.getByLabelText('Email address'), 'me@example.com');
    await fireEvent.changeText(screen.getByLabelText('Password'), 'goodpass');
    await fireEvent.press(screen.getByRole('button', { name: 'Sign In' }));

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith('me@example.com', 'goodpass');
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  it('shows setup notice when Supabase is not configured', async () => {
    mockUseAuth.mockReturnValue({ configured: false, signIn: mockSignIn });
    await renderWithProviders(<LoginModal open onClose={jest.fn()} />);
    expect(screen.getByText(/Supabase env vars are not configured/i)).toBeOnTheScreen();
  });
});
