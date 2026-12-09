import axiosInstance from '../utils/axios';


export const calculatePrice = async (payload) => {
    try {
        const response = await axiosInstance.post(`/custom/calculate-price`, payload);
        return response.data?.price;
    } catch (error) {
        console.error("Error calculating price:", error);
        throw error;
    }
};

export const createCustomProduct = async (payload) => {
    const response = await axiosInstance.post(`/custom/create`, payload);
    return response.data;
};