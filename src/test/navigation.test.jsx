import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import Navigation from '../components/nav';

describe('admin navigation', () => {
    beforeEach(() => {
        localStorage.setItem('user', JSON.stringify({ role: 'admin', name: 'Admin' }));
    });

    it('shows admin links without customer shopping links', () => {
        render(<MemoryRouter><Navigation /></MemoryRouter>);

        expect(screen.getByRole('link', { name: 'Admin Portal' })).toHaveAttribute('href', '/admin/portal');
        expect(screen.getByRole('link', { name: 'Profile' })).toHaveAttribute('href', '/profile');
        expect(screen.queryByRole('link', { name: 'Build Your Own Product' })).not.toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'Shop' })).not.toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'About' })).not.toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'Contact' })).not.toBeInTheDocument();
    });
});
