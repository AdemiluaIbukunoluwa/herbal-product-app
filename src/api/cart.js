import axiosInstance from '../utils/axios';

const BASE = "/cart"

export const getCart = () => axiosInstance.get(`${BASE}/getusercart`);

export const addToCart = (item) => axiosInstance.post(`${BASE}/add`,item );

export const updateCartItem = (itemId, quantity) => {
    console.log('Updating cart item:', itemId, 'to quantity:', quantity);
    return axiosInstance.put(`${BASE}/updatecartitem`, {
        cartItemId: itemId,
        quantity
    });
};

export const addToCartItem = (itemId, quantity) => axiosInstance.post(`${BASE}/add`, {
    itemType: 'Product',
    itemId,
    quantity
});

export const removeFromCart = (itemId) => axiosInstance.post(`${BASE}/removefromcart`, {
    cartItemId: itemId
});