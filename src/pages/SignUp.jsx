import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {createUser} from '../api/user'

const SignUp = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        contact: '',
        delivery_address: '',
        password: '',
        confirmPassword: ''
    });
    const [message, setMessage] = useState(''); 
    const [error, setError] = useState(''); 

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [name]: value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // validate and confirm password
        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }
        setError('');
        setMessage('Account created successfully');
        const payload = {
            name: formData.name,
            email: formData.email,
            phone: formData.contact,
            delivery_address: formData.delivery_address,
            password: formData.password
        }; 
        createUser(payload)
            .then((response) => {
                console.log('User created successfully:', response);
                setError('');
                setMessage('Account created successfully');
                navigate('/login');
            })
            .catch((error) => {
                setError('Error creating account. Please try again later');
                setMessage('');
                console.error('Error creating user:', error);
            });

    };
    return (
        <main className="login-page">
            <section className="login-card" aria-labelledby="signup-title">
                <p className="login-eyebrow">Join dewbloom</p>
                <p className="login-intro text-center">Sign up to start your herbal skincare journey.</p>
                {/* mnake it green if its not an error */}
                {message && <p className="login-error text-center text-2xl text-green-500">{message}</p>}
                {error && <p className="login-error text-center text-2xl text-red-500">{error}</p>}

                <form className="login-form" onSubmit={handleSubmit}>
                    <div className="login-field">
                        <label htmlFor="name">Name</label>
                        <input type="text" id="name" name="name" autoComplete="name" required value={formData.name} onChange={handleChange} />
                    </div>
                    <div className="login-field">
                        <label htmlFor="email">Email</label>
                        <input type="email" id="email" name="email" autoComplete="email" required value={formData.email} onChange={handleChange} />
                    </div>
                    <div className="login-field">
                        <label htmlFor="contact-field">Phone number</label>
                        <input type="tel" id="contact-field" name="contact" autoComplete="tel" pattern="[0-9]{10}" required value={formData.contact} onChange={handleChange} />
                    </div>
                    <div className="login-field">
                        <label htmlFor="delivery_address">Delivery address</label>
                        <textarea
                            id="delivery_address"
                            name="delivery_address"
                            autoComplete="street-address"
                            required
                            value={formData.delivery_address}
                            onChange={handleChange}
                        />
                    </div>
                    <div className="login-field">
                        <label htmlFor="password">Password</label>
                        <input type="password" id="password" name="password" autoComplete="new-password" required value={formData.password} onChange={handleChange} />
                    </div>
                    <div className="login-field">
                        <label htmlFor="confirm-password">Confirm password</label>
                        <input type="password" id="confirm-password" name="confirmPassword" autoComplete="new-password" required value={formData.confirmPassword} onChange={handleChange} />
                    </div>
                    <button className="login-submit" type="submit">Create account</button>
                </form>

                <p className="login-register">
                    Already have an account? <a href="/login">Sign in</a>
                </p>
            </section>
        </main>
    );
};

export default SignUp;