import { loginUser } from '../api/user';
import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const navigate = useNavigate();
    const location = useLocation();


    const storedUser = localStorage.getItem('user');
    if (storedUser) {
        const destination = JSON.parse(storedUser).role === 'admin' ? '/admin/portal' : '/';
        return <Navigate to={destination} replace />;
    }

    const loginHandler = async (e) => {
        e.preventDefault();
        try {
            const data = await loginUser({ email, password });
            localStorage.setItem('user', JSON.stringify(data.user));
            localStorage.setItem('token', data.token);  
            setEmail('');
            setPassword('');    
            const from = location.state?.from;
            const destination = data.user.role === 'admin'
                ? '/admin/portal'
                : from ? `${from.pathname}${from.search}${from.hash}` : '/';
            navigate(destination, { replace: true });
        } catch (error) {
            console.error("Login failed:", error);
            setErrorMessage("Login failed. Please check your credentials.");
        }
    };
    return (
        <main className="login-page">
            <section className="login-card" aria-labelledby="login-title">
                <p className="login-eyebrow">Welcome back</p>
                <p className="login-intro">Sign in to pick up where your self-care ritual left off.</p>

                {errorMessage && <p className="login-error" role="alert">{errorMessage}</p>}

                <form className="login-form" onSubmit={loginHandler}>
                    <div className="login-field">
                        <label htmlFor="email">Email</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            autoComplete="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div className="login-field">
                        <label htmlFor="password">Password</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            autoComplete="current-password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    <button className="login-submit" type="submit">Sign in</button>
                </form>

                <p className="login-register">
                    New to dewbloom? <a href="/signup">Create an account</a>
                </p>
            </section>
        </main>
    )
}

export default Login