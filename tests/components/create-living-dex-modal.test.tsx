import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { CreateLivingDexModal } from '@/components/create-living-dex-modal';
import { findGameById } from '@/constants/games';
import { renderWithProviders } from '../helpers/render-with-providers';

describe('components/CreateLivingDexModal', () => {
  it('requires list name, lets user choose mode, shiny variant, and game, and submits', async () => {
    const onCreate = jest.fn().mockResolvedValue(undefined);
    const onClose = jest.fn();

    await renderWithProviders(<CreateLivingDexModal open onClose={onClose} onCreate={onCreate} />);

    const submitBtn = screen.getByRole('button', { name: 'Create Living Dex' });
    expect(submitBtn).toBeDisabled();

    await fireEvent.changeText(screen.getByLabelText('Living Dex list name'), 'Paldea Shinies');
    await fireEvent.press(screen.getByRole('button', { name: /Living Form Dex/i }));
    await fireEvent.press(screen.getByRole('button', { name: 'Shiny sprite variant' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Scarlet & Violet, Paldea' }));

    expect(screen.getByText('Create Shiny Living Form (SV)')).toBeOnTheScreen();
    await fireEvent.press(submitBtn);

    await waitFor(() => {
      expect(onCreate).toHaveBeenCalledWith(
        'Paldea Shinies',
        findGameById('sv'),
        'living-form',
        true
      );
    });
  });

  it('surfaces error message if onCreate rejects', async () => {
    const onCreate = jest.fn().mockRejectedValue(new Error('Cloud error'));
    await renderWithProviders(<CreateLivingDexModal open onClose={jest.fn()} onCreate={onCreate} />);

    await fireEvent.changeText(screen.getByLabelText('Living Dex list name'), 'My Dex');
    await fireEvent.press(screen.getByRole('button', { name: 'Create Living Dex' }));

    await waitFor(() => {
      expect(screen.getByText('Cloud error')).toBeOnTheScreen();
    });
  });
});
