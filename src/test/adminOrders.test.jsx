import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import UserOrders from '../pages/Admin/UserOrders';
import { getUserOrders, updateOrderStatus } from '../api/adminOnly';
import { getUserById } from '../api/user';

vi.mock('../api/adminOnly', () => ({
    getUserOrders: vi.fn(),
    updateOrderStatus: vi.fn(),
}));
vi.mock('../api/user', () => ({
    getUserById: vi.fn(),
}));

describe('admin order details', () => {
    beforeEach(() => {
        getUserOrders.mockResolvedValue({
            data: [{
                _id: 'order-1',
                user: 'user-1',
                items: [],
                total: 15,
                status: 'processing',
                createdAt: '2026-12-01T10:00:00.000Z',
            }],
        });
        getUserById.mockResolvedValue({
            _id: 'user-1',
            name: 'Avery Customer',
            delivery_address: '123 Green Street, Dublin',
            phone: '0871234567',
        });
        updateOrderStatus.mockResolvedValue({ data: { status: 'shipped' } });
    });

    it('shows customer name, address, and phone from the order list', async () => {
        const user = userEvent.setup();
        render(<UserOrders />);

        expect(await screen.findByText('Avery Customer')).toBeInTheDocument();
        expect(getUserById).toHaveBeenCalledWith('user-1');
        await user.click(screen.getByRole('button', { name: 'View customer info for Avery Customer' }));

        const dialog = await screen.findByRole('dialog');
        expect(dialog).toHaveTextContent('Name: Avery Customer');
        expect(dialog).toHaveTextContent('Address: 123 Green Street, Dublin');
        expect(dialog).toHaveTextContent('Phone: 0871234567');
    });

    it('filters orders by status and defaults to processing', async () => {
        const user = userEvent.setup();
        getUserOrders.mockResolvedValueOnce({
            data: [
                { _id: 'processing-1', user: { name: 'Processing Customer' }, items: [], total: 10, status: 'processing' },
                { _id: 'shipped-1', user: { name: 'Shipped Customer' }, items: [], total: 20, status: 'shipped' },
            ],
        });
        render(<UserOrders />);

        expect(await screen.findByText('Processing Customer')).toBeInTheDocument();
        expect(screen.queryByText('Shipped Customer')).not.toBeInTheDocument();

        await user.selectOptions(screen.getByLabelText('Filter by status'), 'shipped');
        expect(await screen.findByText('Shipped Customer')).toBeInTheDocument();
        expect(screen.queryByText('Processing Customer')).not.toBeInTheDocument();

        await user.selectOptions(screen.getByLabelText('Filter by status'), 'all');
        expect(await screen.findByText('Processing Customer')).toBeInTheDocument();
        expect(await screen.findByText('Shipped Customer')).toBeInTheDocument();
    });
});
