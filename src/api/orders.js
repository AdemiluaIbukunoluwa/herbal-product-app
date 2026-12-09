import axiosInstance from "../utils/axios";

export const getOrders = () => {
    const userId = JSON.parse(localStorage.getItem('user'))['id'];
    return axiosInstance.get(`/orders/${userId}`);
};