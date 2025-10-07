import React, { useState, useCallback } from 'react';

export const useForm = (initialValues, validate) => {
    const [values, setValues] = useState(initialValues);
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});

    /**
     * Handles input change events.
     * Uses useCallback for function stability and, crucially,
     * uses the functional form of setValues to prevent stale state issues (dropped keystrokes).
     */
    const handleChange = useCallback((e) => {
        const { name, value, type, checked } = e.target;

        // CRITICAL FIX: Use functional update to ensure we always use the latest state (prevValues).
        setValues(prevValues => {
            return {
                ...prevValues,
                [name]: type === 'checkbox' ? checked : value,
            };
        });
    }, []); // Empty dependency array makes this function stable across all renders

    /**
     * Handles input blur events, setting 'touched' status and running validation.
     * Uses useCallback for function stability.
     */
    const handleBlur = useCallback((e) => {
        const { name } = e.target;

        setTouched(prevTouched => ({
            ...prevTouched,
            [name]: true,
        }));

        // Run validation on blur using the current 'values' from the closure.
        if (validate) {
            const validationErrors = validate(values);
            setErrors(validationErrors);
        }
    }, [validate, values]); // Dependencies ensure we use the latest values for validation

    /**
     * Resets the form to initial values.
     * Uses useCallback for stability.
     */
    const resetForm = useCallback(() => {
        setValues(initialValues);
        setErrors({});
        setTouched({});
    }, [initialValues]);

    /**
     * Allows external components (like useEffect) to set all form values at once.
     * Uses useCallback for stability.
     */
    const setFormValues = useCallback((newValues) => {
        setValues(newValues);
    }, []);

    return {
        values,
        errors,
        touched,
        handleChange,
        handleBlur,
        resetForm,
        setFormValues,
    };
};