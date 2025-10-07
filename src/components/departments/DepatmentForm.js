import React, { useEffect, useMemo } from 'react';
import { Modal, Form, Button, Row, Col } from 'react-bootstrap';
import { useForm } from '../../hooks/useForm.js'; // Ensure explicit .js extension
import { departmentService } from '../../services/departmentService.js';
import { MESSAGES } from '../../utils/constants.js';
import { toast } from 'react-toastify';

const DepartmentForm = ({ show, onHide, onSuccess, department }) => {
    const isEdit = Boolean(department);

    const validateForm = (values) => {
        const errors = {};

        if (!values.name?.trim()) {
            errors.name = 'Department name is required';
        } else if (values.name.length < 2) {
            errors.name = 'Department name must be at least 2 characters long';
        }

        if (!values.location?.trim()) {
            errors.location = 'Location is required';
        }

        return errors;
    };

    // Memoize initial values to prevent useForm from re-initializing on every render
    const initialValues = useMemo(() => ({
        name: '',
        location: '',
    }), []);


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

    // Check form validity: no errors and all fields are non-empty
    const isFormValid = Object.keys(errors).length === 0 &&
        values.name?.trim() !== '' &&
        values.location?.trim() !== '';


    useEffect(() => {
        // Only run when 'department' changes
        if (department) {
            // Explicitly ensure values are set as strings from the department object
            setFormValues({
                name: String(department.name || ''),
                location: String(department.location || ''),
            });
        } else {
            // Reset form when modal is closed or adding a new department
            resetForm();
        }
    }, [department, setFormValues, resetForm]); // setFormValues and resetForm are stable via useCallback

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Final validation check before submission
        const validationErrors = validateForm(values);
        if (Object.keys(validationErrors).length > 0) {
            Object.keys(validationErrors).forEach(key => {
                // Manually trigger blur to show errors for fields that haven't been touched
                if (validationErrors[key]) {
                    handleBlur({ target: { name: key } });
                }
            });
            toast.error("Please fix the validation errors before submitting.");
            return;
        }

        try {
            const departmentData = {
                name: values.name.trim(),
                location: values.location.trim(),
            };

            if (isEdit) {
                await departmentService.updateDepartment(department.departmentId, departmentData);
                toast.success(MESSAGES.SUCCESS.DEPARTMENT_UPDATED);
            } else {
                await departmentService.createDepartment(departmentData);
                toast.success(MESSAGES.SUCCESS.DEPARTMENT_CREATED);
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
                <Modal.Title>{isEdit ? 'Edit Department' : 'Add New Department'}</Modal.Title>
            </Modal.Header>
            <Form onSubmit={handleSubmit}>
                <Modal.Body>
                    <Row className="g-3">
                        {/* Department Name */}
                        <Col xs={12}>
                            <Form.Group controlId="departmentName">
                                <Form.Label className="fw-semibold">Name</Form.Label>
                                <Form.Control
                                    type="text"
                                    name="name"
                                    value={values.name} // Bound to state
                                    onChange={handleChange} // Calls stable handleChange from useForm
                                    onBlur={handleBlur}
                                    isInvalid={touched.name && errors.name}
                                    placeholder="Enter department name"
                                />
                                <Form.Control.Feedback type="invalid">
                                    {errors.name}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>

                        {/* Location */}
                        <Col xs={12}>
                            <Form.Group controlId="departmentLocation">
                                <Form.Label className="fw-semibold">Location</Form.Label>
                                <Form.Control
                                    type="text"
                                    name="location"
                                    value={values.location} // Bound to state
                                    onChange={handleChange} // Calls stable handleChange from useForm
                                    onBlur={handleBlur}
                                    isInvalid={touched.location && errors.location}
                                    placeholder="Enter location"
                                />
                                <Form.Control.Feedback type="invalid">
                                    {errors.location}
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
                        {isEdit ? 'Update' : 'Create'} Department
                    </Button>
                </Modal.Footer>
            </Form>
        </Modal>
    );
};

export default DepartmentForm;