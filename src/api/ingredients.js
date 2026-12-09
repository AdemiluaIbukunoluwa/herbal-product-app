import axiosInstance from "../utils/axios";

const ingredientsAxiosBase = async(Route, error) => {
    try {
        console.log(`Fetching ingredient data for route: ${Route}`);
        const response = await axiosInstance.get(`/ingredients/${Route}`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching ${error}:`, error);
        throw error;
    }
}

export const getIngredientInfo = async (ingredientId) => {  
    const info = await ingredientsAxiosBase(`info/${ingredientId}`, "ingredient info");
    console.log(info);
    return info;
};

export const getIngredients = async (productType, role) => {
    return ingredientsAxiosBase(`fetch/${productType}/${role}`, "ingredients");
};