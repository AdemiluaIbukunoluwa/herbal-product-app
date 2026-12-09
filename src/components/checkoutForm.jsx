import { useCallback, useEffect, useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from '@stripe/react-stripe-js';
import { Navigate } from 'react-router-dom';
import axiosInstance from '../utils/axios';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const CheckoutForm = () => {
  const fetchClientSecret = useCallback(async () => {
    const { data } = await axiosInstance.post('/checkout/create-session');
    return data.clientSecret;
  }, []);

  return (
    <div id="checkout">
      <EmbeddedCheckoutProvider stripe={stripePromise} options={{ fetchClientSecret }}>
        <EmbeddedCheckout />
      </EmbeddedCheckoutProvider>
    </div>
  );
};

export const CheckoutReturn = () => {
  const [status, setStatus] = useState(null);
  const [customerEmail, setCustomerEmail] = useState('');
  const sessionId = new URLSearchParams(window.location.search).get('session_id');

  useEffect(() => {
    if (!sessionId) return;
    axiosInstance
      .get('/checkout/session-status', { params: { session_id: sessionId } })
      .then(({ data }) => {
        setStatus(data.status);
        setCustomerEmail(data.customer_email);
      })
      .catch(() => setStatus('error'));
  }, [sessionId]);

  if (status === 'open') return <Navigate to="/checkout" />;

  if (status === 'complete') {
    return (
      <section id="success">
        <p>We appreciate your business! A confirmation email will be sent to {customerEmail}.</p>
      </section>
    );
  }

  if (status === 'error') return <p>Could not load your order status.</p>;

  return null;
};

export default CheckoutForm;