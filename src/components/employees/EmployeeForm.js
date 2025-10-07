import React, { useEffect, useMemo } from 'react';
import { Modal, Form, Button, Row, Col, Alert } from 'react-bootstrap';
import { useForm } from '../../hooks/useForm.js';
import { employeeService } from '../../services/employeeService.js';
import { MESSAGES } from '../../utils/constants.js';
import { toast } from 'react-toastify';

const EmployeeForm = ({ show, onHide, onSuccess, employee, departments }) => {
    const isEdit = Boolean(employee);

    const validateForm = (values) => {
        const errors = {};

        if (!values.name?.trim()) {
            errors.name = 'Name is required';
        } else if (values.name.length < 2) {
            errors.name = 'Name must be at least 2 characters long';
        }

        if (!values.email?.trim()) {
            errors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(values.email)) {
            errors.email = 'Email is invalid';
        }

        if (!values.phone?.trim()) {
            errors.phone = 'Phone is required';
        }

        // --- Salary Validation ---
        const salaryValue = parseFloat(values.salary);

        // Treat salary input as a string for validation
        if (values.salary === '') {
            errors.salary = 'Salary is required';
        } else if (isNaN(salaryValue) || salaryValue <= 0) {
            errors.salary = 'Salary must be a positive number';
        }
        // -------------------------

        // Treat departmentId as a string for validation (to check against '')
        if (!values.departmentId || String(values.departmentId) === '') {
            errors.departmentId = 'Department is required';
        }

        return errors;
    };

    const initialValues = useMemo(() => ({
        name: '',
        email: '',
        phone: '',
        // Set salary to empty string for reliable input binding and user experience
        salary: '',
        departmentId: '',
    }), []);

    // Helper to check if departmentId is in the list of available departments (for edit mode)
    const isValidDepartmentId = (deptId) => {
        return departments.some(dept => String(dept.departmentId) === String(deptId));
    };


    const {
        values,
        errors,
        touched,
        handleChange,
        handleBlur,
        resetForm,
        setFormValues
    } = useForm(
        initialValues,
        validateForm
    );

    // Check form validity: no errors and all fields have non-empty/non-zero values
    const isFormValid = Object.keys(errors).length === 0 &&
        Object.keys(values).every(key =>
            // Ensure all fields have non-falsy values for final submit button state
            (key === 'salary' ? parseFloat(values.salary) > 0 : values[key] !== '' && values[key] !== null)
        );


    useEffect(() => {
        if (employee) {
            // Set values for editing. Ensure safe fallbacks and that all values are strings for form binding.
            let initialDeptId = String(employee.departmentId || '');

            // Fallback logic for when the API only returns joined data (name/location) but not departmentId
            if (!initialDeptId && employee.departmentName && employee.location) {
                const matchedDept = departments.find(dept =>
                    dept.name === employee.departmentName && dept.location === employee.location
                );
                initialDeptId = String(matchedDept?.departmentId || '');
            }

            setFormValues({
                name: employee.name || '',
                email: employee.email || '',
                phone: employee.phone || '',
                // Ensure salary is passed as a string for the input field
                salary: String(employee.salary || ''),
                // Ensure departmentId is a string
                departmentId: isValidDepartmentId(initialDeptId) ? initialDeptId : '',
            });
        } else {
            resetForm();
        }
    }, [employee, setFormValues, resetForm, departments]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Final validation check before submission
        const validationErrors = validateForm(values);
        if (Object.keys(validationErrors).length > 0) {
            Object.keys(validationErrors).forEach(key => {
                if (validationErrors[key]) {
                    handleBlur({ target: { name: key } });
                }
            });
            toast.error("Please fix the validation errors.");
            return;
        }

        try {
            const employeeData = {
                name: values.name.trim(),
                email: values.email.trim(),
                phone: values.phone.trim(),
                // Convert back to number for the API call
                salary: parseFloat(values.salary),
                departmentId: Number(values.departmentId),
            };

            if (isEdit) {
                await employeeService.updateEmployee(employee.employeeId, employeeData);
                toast.success(MESSAGES.SUCCESS.EMPLOYEE_UPDATED);
            } else {
                await employeeService.createEmployee(employeeData);
                toast.success(MESSAGES.SUCCESS.EMPLOYEE_CREATED);
            }

            onSuccess();
            onHide();
        } catch (error) {
            toast.error(error.message || (isEdit ? MESSAGES.ERROR.UPDATE_FAILED : MESSAGES.ERROR.CREATE_FAILED));
        }
    };

    const handleClose = () => {
        resetForm();
        onHide();
    };

    return (
        <Modal show={show} onHide={handleClose} backdrop="static" keyboard={false} centered>
            <Modal.Header closeButton>
                <Modal.Title>{isEdit ? 'Edit Employee' : 'Add New Employee'}</Modal.Title>
            </Modal.Header>
            <Form onSubmit={handleSubmit}>
                <Modal.Body>
                    {isEdit && <Alert variant="info" className="p-2 small">Employee ID: {employee.employeeId}</Alert>}

                    <Row className="g-3">
                        {/* Name (String) */}
                        <Col md={6}>
                            <Form.Group controlId="employeeName">
                                <Form.Label className="fw-semibold">Name</Form.Label>
                                <Form.Control
                                    type="text"
                                    name="name"
                                    value={values.name}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    isInvalid={touched.name && errors.name}
                                    placeholder="Enter name"
                                />
                                <Form.Control.Feedback type="invalid">
                                    {errors.name}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>

                        {/* Email (String) */}
                        <Col md={6}>
                            <Form.Group controlId="employeeEmail">
                                <Form.Label className="fw-semibold">Email</Form.Label>
                                <Form.Control
                                    type="email"
                                    name="email"
                                    value={values.email}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    isInvalid={touched.email && errors.email}
                                    placeholder="Enter email"
                                />
                                <Form.Control.Feedback type="invalid">
                                    {errors.email}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>

                        {/* Phone (String) */}
                        <Col md={6}>
                            <Form.Group controlId="employeePhone">
                                <Form.Label className="fw-semibold">Phone</Form.Label>
                                <Form.Control
                                    type="tel"
                                    name="phone"
                                    value={values.phone}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    isInvalid={touched.phone && errors.phone}
                                    placeholder="Enter phone number"
                                />
                                <Form.Control.Feedback type="invalid">
                                    {errors.phone}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>

                        {/* Salary (Bound to String) */}
                        <Col md={6}>
                            <Form.Group controlId="employeeSalary">
                                <Form.Label className="fw-semibold">Salary</Form.Label>
                                <Form.Control
                                    type="number"
                                    name="salary"
                                    // CRITICAL: values.salary is a string ('') initially, allowing input.
                                    value={values.salary}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    isInvalid={touched.salary && errors.salary}
                                    placeholder="Enter salary"
                                />
                                <Form.Control.Feedback type="invalid">
                                    {errors.salary}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>

                        {/* Department (Bound to String) */}
                        <Col xs={12}>
                            <Form.Group controlId="employeeDepartment">
                                <Form.Label className="fw-semibold">Department</Form.Label>
                                <Form.Select
                                    name="departmentId"
                                    // CRITICAL: Ensure value is a string to match option values
                                    value={String(values.departmentId)}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    isInvalid={touched.departmentId && errors.departmentId}
                                >
                                    <option value="">Select Department</option>
                                    {departments.map(dept => (
                                        // CRITICAL: Option value MUST be a string
                                        <option key={dept.departmentId} value={String(dept.departmentId)}>
                                            {dept.name} - {dept.location}
                                        </option>
                                    ))}
                                </Form.Select>
                                <Form.Control.Feedback type="invalid">
                                    {errors.departmentId}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>
                    </Row>
                </Modal.Body>

                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Cancel
                    </Button>
                    <Button
                        variant="primary"
                        type="submit"
                        disabled={!isFormValid}
                    >
                        <i className={`bi bi-${isEdit ? 'check' : 'plus'}-circle me-1`}></i>
                        {isEdit ? 'Update' : 'Create'} Employee
                    </Button>
                </Modal.Footer>
            </Form>
        </Modal>
    );
};

export default EmployeeForm;