import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { getCurrentUser } from '../api/user';

const RequireAuth = ({ adminOnly = false }) => {
    const location = useLocation();
    const hasToken = Boolean(localStorage.getItem('token'));
    const [status, setStatus] = useState(hasToken ? 'checking' : 'denied');

    console.log('RequireAuth status:', status);

    useEffect(() => {
        if (!hasToken) return;

        let active = true;
        getCurrentUser()
            .then((user) => {
                if (!active) return;
                localStorage.setItem('user', JSON.stringify(user));
                setStatus(adminOnly && user.role !== 'admin' ? 'denied' : 'allowed');
            })
            .catch((error) => {
                if (!active) return;
                console.error('Could not verify the session:', error);
                if (error.response?.status === 401) {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                }
                setStatus('denied');
            });

        return () => { active = false; };
    }, [hasToken, adminOnly]);

    if (status === 'checking') {
        return <p className="product-page-status" role="status">Checking your session...</p>;
    }

    if (status === 'denied') {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    return <Outlet />;
};

export default RequireAuth;
