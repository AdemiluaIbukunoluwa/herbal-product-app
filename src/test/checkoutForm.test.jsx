import { act, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import CheckoutReturn from '../components/checkoutForm';
import axiosInstance from '../utils/axios';

vi.mock('../utils/axios', () => ({
    default: {
        get: vi.fn(),
    },
}));

const renderCheckoutReturn = (initialEntry = '/return?session_id=session-1') =>
    render(
        <MemoryRouter initialEntries={[initialEntry]}>
            <Routes>
                <Route path="/return" element={<CheckoutReturn />} />
                <Route path="/profile" element={<p>Profile page</p>} />
            </Routes>
        </MemoryRouter>
    );

describe('checkout return', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('confirms payment and redirects to the profile', async () => {
        vi.useFakeTimers();
        axiosInstance.get.mockResolvedValue({
            data: { status: 'complete', paymentStatus: 'paid' },
        });

        renderCheckoutReturn();

        await act(async () => {
            await Promise.resolve();
        });
        expect(screen.getByRole('heading', { name: 'Payment successful' })).toBeInTheDocument();

        await act(async () => {
            vi.advanceTimersByTime(4000);
        });
        expect(screen.getByText('Profile page')).toBeInTheDocument();
    });

    it('shows a recovery message when the return URL has no session ID', async () => {
        renderCheckoutReturn('/return');

        expect(await screen.findByRole('heading', { name: 'We couldn’t verify your payment' })).toBeInTheDocument();
        expect(axiosInstance.get).not.toHaveBeenCalled();
    });
});
