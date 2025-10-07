import api from './api';

export const departmentService = {
    // Get all departments
    getAllDepartments: async () => {
        const response = await api.get('/departments');
        return response.data;
    },

    // Get department by ID
    getDepartmentById: async (id) => {
        const response = await api.get(`/departments/${id}`);
        return response.data;
    },

    // Search departments by name
    searchDepartmentsByName: async (name) => {
        const response = await api.get('/departments', {
            params: { name }
        });
        return response.data;
    },

    // Create new department
    createDepartment: async (departmentData) => {
        const response = await api.post('/departments', departmentData);
        return response.data;
    },

    // Update department
    updateDepartment: async (id, departmentData) => {
        const response = await api.put(`/departments/${id}`, departmentData);
        return response.data;
    },

    // Delete department
    deleteDepartment: async (id) => {
        await api.delete(`/departments/${id}`);
    },
};