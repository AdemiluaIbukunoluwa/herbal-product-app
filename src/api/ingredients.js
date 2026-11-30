import axiosInstance from "../utils/axios";

const ingredientsAxiosBase = async(Route, error) => {
    try {
        const response = await axiosInstance.get(`/ingredients/${Route}`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching ${error}:`, error);
        throw error;
    }
}

export const getIngredients = async (productType, role) => {
    return ingredientsAxiosBase(`${productType}/${role}`, "ingredients");
};