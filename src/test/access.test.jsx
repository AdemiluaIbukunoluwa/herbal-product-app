import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import RequireAuth from '../components/RequireAuth';
import { getCurrentUser } from '../api/user';

vi.mock('../api/user', () => ({ getCurrentUser: vi.fn() }));

const renderAdminRoute = () =>
    render(
        <MemoryRouter initialEntries={['/admin']}>
            <Routes>
                <Route element={<RequireAuth adminOnly />}>
                    <Route path="/admin" element={<p>Admin content</p>} />
                </Route>
                <Route path="/login" element={<p>Login page</p>} />
            </Routes>
        </MemoryRouter>
    );

describe('admin access control', () => {
    beforeEach(() => {
        localStorage.clear();
        getCurrentUser.mockReset();
    });

    it('redirects signed-out visitors away from admin pages', async () => {
        renderAdminRoute();

        expect(await screen.findByText('Login page')).toBeInTheDocument();
        expect(getCurrentUser).not.toHaveBeenCalled();
    });

    it('denies regular users but allows an authenticated admin', async () => {
        localStorage.setItem('token', 'regular-user-token');
        getCurrentUser.mockResolvedValueOnce({ id: 'user-1', role: 'user' });

        const { unmount } = renderAdminRoute();
        expect(await screen.findByText('Login page')).toBeInTheDocument();
        unmount();

        localStorage.setItem('token', 'admin-token');
        getCurrentUser.mockResolvedValueOnce({ id: 'admin-1', role: 'admin' });
        renderAdminRoute();

        expect(await screen.findByText('Admin content')).toBeInTheDocument();
    });
});
