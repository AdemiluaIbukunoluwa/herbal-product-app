import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import StockMgmt from '../pages/Admin/StockMgmt';
import { getProductStock, getProducts, updateProductStock } from '../api/products';

vi.mock('../api/products', () => ({
    getProductStock: vi.fn(),
    getProducts: vi.fn(),
    updateProductStock: vi.fn(),
}));

describe('admin stock controls', () => {
    beforeEach(() => {
        getProductStock.mockResolvedValue([
            { _id: 'product-1', name: 'Herbal Cream', stock: 4 },
        ]);
        getProducts.mockResolvedValue([
            { _id: 'product-1', name: 'Herbal Cream', type: 'cream', stock: 4 },
        ]);
        updateProductStock.mockResolvedValue({ stock: 12 });
    });

    it('loads products and saves a changed stock value', async () => {
        const user = userEvent.setup();
        render(<StockMgmt />);

        const stockInput = await screen.findByRole('spinbutton', { name: 'Stock for Herbal Cream' });
        expect(screen.getByText('cream')).toBeInTheDocument();
        await user.clear(stockInput);
        await user.type(stockInput, '12');
        await user.click(screen.getByRole('button', { name: 'Save stock' }));

        await waitFor(() => {
            expect(updateProductStock).toHaveBeenCalledWith('product-1', 12);
        });
        expect(await screen.findByText('Stock updated.')).toBeInTheDocument();
    });
});
