import axiosInstance from "../utils/axios";
const BASE = "/orders"

// get all user orders
export const getUserOrders = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    return axiosInstance.get(`${BASE}/${user.id}`);
}

export const updateOrderStatus = (orderId, newStatus) => {
    const user = JSON.parse(localStorage.getItem('user'));
    return axiosInstance.put(`${BASE}/${user.id}/${orderId}`, { newStatus });
}