import axiosInstance from '../utils/axios';

const BASE = "/cart"

export const getCart = () => axiosInstance.get(`${BASE}/getusercart`);
export const addToCart = (item) => axiosInstance.post(`${BASE}/add`, item);
export const removeFromCart = (itemId) => axiosInstance.delete(`${BASE}/${itemId}`);