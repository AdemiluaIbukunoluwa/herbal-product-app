import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import CartLogo from '../assets/cartLogo';

const Navigation = () => {

    useLocation();
    const user = JSON.parse(localStorage.getItem('user'));
    const isAdmin = user?.role === 'admin';
    const [menuOpen, setMenuOpen] = useState(false);
    const closeMenu = () => setMenuOpen(false);

    return (
        <header className="site-header">
            <a className="brand logo" href="/" aria-label="dewbloom home">
                    <img src="/logo.png" alt="dewbloom logo" className="w-8 h-8" />
                <span>dewbloom</span>
            </a>
            <button
                type="button"
                className="nav-toggle"
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={menuOpen}
                aria-controls="main-navigation"
                onClick={() => setMenuOpen((open) => !open)}
            >
                <span className="nav-toggle-bar" aria-hidden="true"></span>
            </button>
            <nav id="main-navigation" className={menuOpen ? 'is-open' : ''} aria-label="Main navigation" onClick={(e) => e.target.closest('a') && closeMenu()}>
                <ul className="site-nav">
                    {isAdmin ? (
                        <>
                            <li><a className="nav-btn" href="/admin/portal">Admin Portal</a></li>
                            <li><a className="nav-btn" href="/profile">Profile</a></li>
                        </>
                    ) : (
                        <>
                            <li>
                                <a href="/product-builder" className="nav-btn">Build Your Own Product</a>
                            </li>
                            <li><a href="/">Home</a></li>
                            <li><a href="/#products">Shop</a></li>
                            <li><a href="/#about">About</a></li>
                            <li><a href="/#contact">Contact</a></li>
                            <li><a href="/cart"><CartLogo /></a></li>
                            <li><a className="nav-btn" href={user ? "/profile" : "/login"}>{user ? "Profile" : "Sign In"}</a></li>
                        </>
                    )}
                </ul>
  
            </nav>
        </header>
    );
};

export default Navigation;