import api from './api';

export const employeeService = {
    // Get all employees
    getAllEmployees: async () => {
        const response = await api.get('/employees');
        return response.data;
    },

    // Get employee by ID
    getEmployeeById: async (id) => {
        const response = await api.get(`/employees/${id}`);
        return response.data;
    },

    // Search employees by department
    searchEmployeesByDepartment: async (departmentId) => {
        const response = await api.get('/employees', {
            params: { departmentId }
        });
        return response.data;
    },

    // Create new employee
    createEmployee: async (employeeData) => {
        const response = await api.post('/employees', employeeData);
        return response.data;
    },

    // Update employee
    updateEmployee: async (id, employeeData) => {
        const response = await api.put(`/employees/${id}`, employeeData);
        return response.data;
    },

    // Delete employee
    deleteEmployee: async (id) => {
        await api.delete(`/employees/${id}`);
    },
};