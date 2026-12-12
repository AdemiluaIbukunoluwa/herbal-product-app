import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CartPage from '../pages/CartPage';
import ProductBuilder from '../pages/ProductBuilder';
import ProductPage from '../pages/ProductInfoPage';
import SignUp from '../pages/SignUp';
import ProductList from '../components/productList';
import { addToCart, getCart } from '../api/cart';
import { getIngredientInfo, getIngredients } from '../api/ingredients';
import { calculatePrice, createCustomProduct } from '../api/customProduct';
import { getBuilderSteps, getProducts } from '../api/products';
import { createUser } from '../api/user';

vi.mock('../api/cart', () => ({
    addToCart: vi.fn(),
    addToCartItem: vi.fn(),
    getCart: vi.fn(),
    removeFromCart: vi.fn(),
    updateCartItem: vi.fn(),
}));
vi.mock('../api/customProduct', () => ({
    calculatePrice: vi.fn(),
    createCustomProduct: vi.fn(),
}));
vi.mock('../api/ingredients', () => ({
    getIngredientInfo: vi.fn(),
    getIngredients: vi.fn(),
}));
vi.mock('../api/products', () => ({
    getBuilderSteps: vi.fn(),
    getProducts: vi.fn(),
}));
vi.mock('../api/user', () => ({
    createUser: vi.fn(),
}));

const renderProductPage = (product) =>
    render(
        <MemoryRouter
            initialEntries={[{
                pathname: `/product/${encodeURIComponent(product.name)}`,
                state: { product },
            }]}
        >
            <Routes>
                <Route path="/product/:name" element={<ProductPage />} />
            </Routes>
        </MemoryRouter>
    );

describe('customer flows', () => {
    beforeEach(() => {
        getProducts.mockResolvedValue([]);
        getCart.mockResolvedValue({ data: [] });
        getBuilderSteps.mockResolvedValue({
            cream: [{ label: 'Choose a base', role: 'base', max: 1 }],
        });
        getIngredients.mockResolvedValue([{
            _id: 'ingredient-1',
            name: 'Aloe Vera',
            tags: ['skin care'],
            key_compounds: ['acemannan'],
            benefits: ['soothing'],
            precautions: ['patch test'],
        }]);
        getIngredientInfo.mockResolvedValue({
            name: 'Aloe Vera',
            benefits: ['soothing'],
        });
        calculatePrice.mockResolvedValue(12.5);
        createCustomProduct.mockResolvedValue({ _id: 'custom-1' });
        createUser.mockResolvedValue({});
        addToCart.mockResolvedValue({});
    });

    it('includes the delivery address when creating an account', async () => {
        const user = userEvent.setup();
        render(
            <MemoryRouter>
                <SignUp />
            </MemoryRouter>
        );

        await user.type(screen.getByLabelText('Name'), 'Avery Customer');
        await user.type(screen.getByLabelText('Email'), 'avery@example.com');
        await user.type(screen.getByLabelText('Phone number'), '0871234567');
        await user.type(screen.getByLabelText('Delivery address'), '123 Green Street, Dublin');
        await user.type(screen.getByLabelText('Password'), 'securepass');
        await user.type(screen.getByLabelText('Confirm password'), 'securepass');
        await user.click(screen.getByRole('button', { name: 'Create account' }));

        await waitFor(() => {
            expect(createUser).toHaveBeenCalledWith({
                name: 'Avery Customer',
                email: 'avery@example.com',
                phone: '0871234567',
                delivery_address: '123 Green Street, Dublin',
                password: 'securepass',
            });
        });
    });

    it('loads products in the catalogue', async () => {
        getProducts.mockResolvedValueOnce([{
            id: 'cream-1',
            name: 'Aloe Cream',
            type: 'Cream',
            description: 'Daily care',
            price: 12,
            ingredients: ['Aloe Vera'],
        }]);

        render(<MemoryRouter><ProductList /></MemoryRouter>);

        expect(await screen.findByText('Aloe Cream')).toBeInTheDocument();
        expect(getProducts).toHaveBeenCalledOnce();
    });

    it('shows ingredient information in product details with an accessible read-only control', async () => {
        const user = userEvent.setup();
        const product = {
            _id: 'product-1',
            name: 'Herbal Cream',
            type: 'face-care',
            price: 12,
            description: 'A gentle cream.',
            ingredients: [{ _id: 'ingredient-1', name: 'Aloe Vera' }],
        };
        renderProductPage(product);

        expect(await screen.findByRole('button', { name: 'Information about Aloe Vera' })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Aloe Vera' })).not.toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Information about Aloe Vera' }));

        expect(await screen.findByRole('dialog')).toBeInTheDocument();
        expect(await screen.findByText('soothing')).toBeInTheDocument();
        expect(getIngredientInfo).toHaveBeenCalledWith('ingredient-1');
        await user.keyboard('{Escape}');
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });

    it('resolves name-only product ingredients from the builder catalog', async () => {
        const user = userEvent.setup();
        renderProductPage({
            _id: 'product-3',
            name: 'Aloe Cream',
            type: 'cream',
            ingredients: ['Aloe Vera'],
        });

        await user.click(await screen.findByRole('button', {
            name: 'Information about Aloe Vera',
        }));

        expect(await screen.findByText('skin care')).toBeInTheDocument();
        expect(getIngredients).toHaveBeenCalledWith('cream', 'base');
        expect(getIngredientInfo).not.toHaveBeenCalled();
    });

    it('shows the unavailable message when a product ingredient has no info or ID', async () => {
        const user = userEvent.setup();
        renderProductPage({
            _id: 'product-2',
            name: 'Basic Cream',
            type: 'cream',
            ingredients: ['Ingredient without details'],
        });

        await user.click(await screen.findByRole('button', {
            name: 'Information about Ingredient without details',
        }));

        expect(await screen.findByText('Additional information is not available.')).toBeInTheDocument();
        expect(getIngredientInfo).not.toHaveBeenCalled();
    });

    it('builds a custom product, adds it to the cart, and opens the cart', async () => {
        const user = userEvent.setup();
        render(
            <MemoryRouter initialEntries={['/builder']}>
                <Routes>
                    <Route path="/builder" element={<ProductBuilder />} />
                    <Route path="/cart" element={<p>Cart destination</p>} />
                </Routes>
            </MemoryRouter>
        );

        await screen.findByRole('option', { name: 'Cream' });
        await user.selectOptions(screen.getByLabelText('Select product type'), 'cream');
        await user.click(await screen.findByRole('button', { name: 'Aloe Vera' }));
        await user.selectOptions(screen.getByLabelText('Select product size'), '50');
        await screen.findByText('Price: 12.5');
        await user.click(screen.getByRole('button', { name: 'Add to Cart' }));

        await waitFor(() => {
            expect(createCustomProduct).toHaveBeenCalledWith(expect.objectContaining({
                type: 'cream',
                size: '50',
                ingredients: ['ingredient-1'],
                price: 12.5,
            }));
            expect(addToCart).toHaveBeenCalledWith({
                itemType: 'CustomProduct',
                itemId: 'custom-1',
                quantity: 1,
            });
        });
        expect(await screen.findByText('Cart destination')).toBeInTheDocument();
    });

    it('prevents checkout when the cart is empty', async () => {
        render(
            <MemoryRouter initialEntries={['/cart']}>
                <Routes>
                    <Route path="/cart" element={<CartPage />} />
                </Routes>
            </MemoryRouter>
        );

        expect(await screen.findByText('Your cart is empty')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Checkout' })).toBeDisabled();
    });
});
