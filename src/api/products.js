import axiosInstance from '../utils/axios';

const productAxiosBase = async(Route, error) => {
    try {
        const response = await axiosInstance.get(`/products/${Route}`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching ${error}:`, error);
        throw error;
    }
}

export const getProducts = async () => {
    return await productAxiosBase('', 'products');
};

export const getProductTypes = async () => {
    return await productAxiosBase('types', 'product types');
};

export const getBuilderSteps = async () => {
    return await productAxiosBase('builder-steps', 'builder steps');
};


export const calculatePrice = async (productType, selectedIngredients, productSize) => {
    try {
        const response = await axiosInstance.post(`/products/calculate-price`, {
            productType,
            selectedIngredients,
            productSize
        });
        return response.data;
    } catch (error) {
        console.error("Error calculating price:", error);
        throw error;
    }
};