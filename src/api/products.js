import axiosInstance from '../utils/axios';

const productAxiosBase = async (route, resource) => {
    try {
        const response = await axiosInstance.get(`/products/${route}`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching ${resource}:`, error);
        throw error;
    }
}

export const getProducts = async () => {
    return await productAxiosBase('', 'products');
};

export const getProductStock = async () => {
    try {
        const response = await axiosInstance.get('/products/admin/stock');
        return response.data;
    } catch (error) {
        console.error("Error fetching product stock:", error);
        throw error;
    }
};

export const updateProductStock = async (productId, stock) => {
    try {
        const response = await axiosInstance.put(`/products/admin/${productId}/stock`, { stock });
        return response.data;
    } catch (error) {
        console.error("Error updating product stock:", error);
        throw error;
    }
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