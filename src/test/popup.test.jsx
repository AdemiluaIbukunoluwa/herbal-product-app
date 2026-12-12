import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import PopUp from '../components/PopUp';

describe('confirmation dialog', () => {
    it('uses the cancel handler to close the dialog', async () => {
        const user = userEvent.setup();
        const onCancel = vi.fn();
        render(<PopUp message="Remove this item?" onCancel={onCancel} onConfirm={vi.fn()} />);

        expect(await screen.findByRole('dialog')).toHaveTextContent('Remove this item?');
        await user.click(screen.getByRole('button', { name: 'Cancel' }));

        expect(onCancel).toHaveBeenCalledOnce();
    });

    it('calls the confirmation handler', async () => {
        const user = userEvent.setup();
        const onConfirm = vi.fn();
        render(<PopUp message="Delete this account?" onClose={vi.fn()} onConfirm={onConfirm} confirmText="Confirm" />);

        await user.click(await screen.findByRole('button', { name: 'Confirm' }));

        expect(onConfirm).toHaveBeenCalledOnce();
    });
});
