import { render, screen } from '@testing-library/react';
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
        });
        updateOrderStatus.mockResolvedValue({ data: { status: 'shipped' } });
    });

    it('loads and displays the customer delivery address for an order', async () => {
        render(<UserOrders />);

        expect(await screen.findByText('Avery Customer')).toBeInTheDocument();
        expect(screen.getByText('123 Green Street, Dublin')).toBeInTheDocument();
        expect(getUserById).toHaveBeenCalledWith('user-1');
    });
});
