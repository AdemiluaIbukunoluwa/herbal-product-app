export const changeQuantity = (change) => {
        setQuantity((current) => Math.max(1, current + change));
        setMessage('');
        setCartError('');
    };