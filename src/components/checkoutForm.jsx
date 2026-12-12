import { useCallback, useEffect, useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from '@stripe/react-stripe-js';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import axiosInstance from '../utils/axios';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const CheckoutForm = () => {
  const fetchClientSecret = useCallback(async () => {
    const { data } = await axiosInstance.post('/checkout/create-session');
    if (!data.clientSecret) {
      throw new Error('The checkout session did not include a client secret.');
    }
    return data.clientSecret;
  }, []);

  return (
    <div id="checkout" className="mx-auto my-8 w-full max-w-4xl px-4">
      <header className="mb-6">
        <Link to="/cart" className="text-sm font-medium text-[#53744c] hover:underline">
          &larr; Back to cart
        </Link>
        <h1 className="mt-4 text-3xl font-semibold text-[#354336]">Complete your order</h1>
        <p className="mt-2 text-sm text-gray-600">Your payment is securely processed by Stripe.</p>
      </header>
      <div className="overflow-hidden rounded-2xl border border-[#e6e2d5] bg-white p-4 shadow-sm sm:p-6">
        <EmbeddedCheckoutProvider stripe={stripePromise} options={{ fetchClientSecret }}>
          <EmbeddedCheckout />
        </EmbeddedCheckoutProvider>
      </div>
    </div>
  );
};

export const CheckoutReturn = () => {
  const [status, setStatus] = useState('loading');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const sessionId = searchParams.get('session_id');

  const checkPaymentStatus = useCallback(async () => {
    if (!sessionId) {
      setStatus('missing_session');
      return;
    }

    setStatus('loading');
    try {
      const { data } = await axiosInstance.get('/checkout/session-status', {
        params: { session_id: sessionId },
      });

      if (data.status === 'complete' && data.paymentStatus === 'paid') {
        setStatus('complete');
      } else if (data.status === 'open') {
        setStatus('open');
      } else if (data.status === 'expired') {
        setStatus('expired');
      } else {
        setStatus('pending');
      }
    } catch (error) {
      console.error('Error verifying checkout session:', error);
      setStatus('error');
    }
  }, [sessionId]);

  useEffect(() => {
    checkPaymentStatus();
  }, [checkPaymentStatus]);

  useEffect(() => {
    if (status !== 'complete') return undefined;
    const redirectTimer = window.setTimeout(() => navigate('/profile', { replace: true }), 4000);
    return () => window.clearTimeout(redirectTimer);
  }, [navigate, status]);

  if (status === 'open') return <Navigate to="/checkout" replace />;

  if (status === 'loading') {
    return (
      <section className="mx-auto my-16 max-w-xl px-4 text-center" role="status" aria-live="polite">
        <h1 className="text-2xl font-semibold text-[#354336]">Confirming your payment</h1>
        <p className="mt-3 text-gray-600">Please wait while we verify your order.</p>
      </section>
    );
  }

  if (status === 'complete') {
    return (
      <section
        id="success"
        className="mx-auto my-16 max-w-xl rounded-2xl border border-[#e6e2d5] bg-white px-6 py-10 text-center shadow-sm"
        aria-live="polite"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#e8f0e5] text-2xl font-bold text-[#53744c]" aria-hidden="true">
          ✓
        </div>
        <h1 className="mt-5 text-2xl font-semibold text-[#354336]">Payment successful</h1>
        <p className="mt-3 text-gray-600">
          Your order is confirmed. You can view it from your profile.
        </p>
        <p className="mt-2 text-sm text-gray-500">Taking you to your profile shortly…</p>
        <button
          type="button"
          onClick={() => navigate('/profile', { replace: true })}
          className="mt-6 rounded-lg bg-[#53744c] px-5 py-3 font-medium text-white transition hover:bg-[#405c3a] focus:outline-none focus:ring-2 focus:ring-[#53744c] focus:ring-offset-2"
        >
          View my profile
        </button>
      </section>
    );
  }

  if (status === 'pending') {
    return (
      <section className="mx-auto my-16 max-w-xl rounded-2xl border border-[#e6e2d5] bg-white px-6 py-10 text-center shadow-sm">
        <h1 className="text-2xl font-semibold text-[#354336]">Payment is still processing</h1>
        <p className="mt-3 text-gray-600">We haven’t received final confirmation yet. Check again in a moment.</p>
        <button
          type="button"
          onClick={checkPaymentStatus}
          className="mt-6 rounded-lg bg-[#53744c] px-5 py-3 font-medium text-white transition hover:bg-[#405c3a] focus:outline-none focus:ring-2 focus:ring-[#53744c] focus:ring-offset-2"
        >
          Check payment status
        </button>
      </section>
    );
  }

  if (status === 'expired') {
    return (
      <section className="mx-auto my-16 max-w-xl rounded-2xl border border-[#e6e2d5] bg-white px-6 py-10 text-center shadow-sm">
        <h1 className="text-2xl font-semibold text-[#354336]">Checkout session expired</h1>
        <p className="mt-3 text-gray-600">No payment was confirmed. You can return to your cart and try again.</p>
        <button
          type="button"
          onClick={() => navigate('/cart')}
          className="mt-6 rounded-lg bg-[#53744c] px-5 py-3 font-medium text-white transition hover:bg-[#405c3a] focus:outline-none focus:ring-2 focus:ring-[#53744c] focus:ring-offset-2"
        >
          Return to cart
        </button>
      </section>
    );
  }

  return (
    <section className="mx-auto my-16 max-w-xl rounded-2xl border border-[#e6e2d5] bg-white px-6 py-10 text-center shadow-sm">
      <h1 className="text-2xl font-semibold text-[#354336]">We couldn’t verify your payment</h1>
      <p className="mt-3 text-gray-600">
        If you completed payment, check your profile before trying to pay again.
      </p>
      {status === 'error' && (
        <button
          type="button"
          onClick={checkPaymentStatus}
          className="mt-6 rounded-lg bg-[#53744c] px-5 py-3 font-medium text-white transition hover:bg-[#405c3a] focus:outline-none focus:ring-2 focus:ring-[#53744c] focus:ring-offset-2"
        >
          Try verification again
        </button>
      )}
      <button
        type="button"
        onClick={() => navigate('/profile')}
        className="mt-6 ml-3 rounded-lg border border-[#53744c] px-5 py-3 font-medium text-[#53744c] transition hover:bg-[#f4f7f2] focus:outline-none focus:ring-2 focus:ring-[#53744c] focus:ring-offset-2"
      >
        Go to profile
      </button>
    </section>
  );
};

export default CheckoutForm;