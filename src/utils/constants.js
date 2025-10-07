export const API_CONFIG = {
    BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:8080/api',
    TIMEOUT: 10000,
};

export const ROUTES = {
    EMPLOYEES: '/employees',
    DEPARTMENTS: '/departments',
    HOME: '/',
};

export const MESSAGES = {
    SUCCESS: {
        EMPLOYEE_CREATED: 'Employee created successfully',
        EMPLOYEE_UPDATED: 'Employee updated successfully',
        EMPLOYEE_DELETED: 'Employee deleted successfully',
        DEPARTMENT_CREATED: 'Department created successfully',
        DEPARTMENT_UPDATED: 'Department updated successfully',
        DEPARTMENT_DELETED: 'Department deleted successfully',
    },
    ERROR: {
        FETCH_FAILED: 'Failed to fetch data',
        CREATE_FAILED: 'Failed to create',
        UPDATE_FAILED: 'Failed to update',
        DELETE_FAILED: 'Failed to delete',
        NETWORK_ERROR: 'Network error occurred',
    },
};