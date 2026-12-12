import axiosInstance from '../utils/axios';

const AXIOS_BASE = "/auth";

export const loginUser = async (credentials) => {
    try {
        const response = await axiosInstance.post(`${AXIOS_BASE}/login`, { ...credentials });
        return response.data;
    } catch (error) {
        console.error("Error logging in:", error);
        throw error;
    }
};

export const getCurrentUser = async () => {
    try {
        const response = await axiosInstance.get(`${AXIOS_BASE}/me`);
        return response.data.user ?? response.data;
    } catch (error) {
        console.error("Error fetching current user:", error);
        throw error;
    }
};

export const getUserById = async (id) => {
    try {
        const response = await axiosInstance.get(`${AXIOS_BASE}/getuser`, { params: { id } });
        return response.data.user ?? response.data;
    } catch (error) {
        console.error("Error fetching user:", error);
        throw error;
    }
};

export const createUser = async (userData) => {
    try {
        const response = await axiosInstance.post(`${AXIOS_BASE}/signup`, userData);
        return response.data;
    } catch (error) {
        console.error("Error registering user:", error);
        throw error;
    }
};

export const deleteUser = async () => {
    try {
        const id = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).id : null;
        if (!id) {
            throw new Error("User ID not found in local storage");
        }
        const response = await axiosInstance.delete(`${AXIOS_BASE}/${id}`);
        console.log("Deleted user with ID:", id);
        return response.data;
    } catch (error) {
        console.error("Error deleting user:", error);
        throw error;
    }
};