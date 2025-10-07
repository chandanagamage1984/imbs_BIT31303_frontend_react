import React, { useState, useMemo } from 'react';
import {
    Container,
    Card,
    Table,
    Button,
    Form,
    Row,
    Col,
    Alert,
    Badge
} from 'react-bootstrap';
import { useApi } from '../../hooks/useApi.js';
import { employeeService } from '../../services/employeeService.js';
import { departmentService } from '../../services/departmentService.js';
import EmployeeForm from './EmployeeForm.js';
import ConfirmDialog from '../shared/ConfirmDialog.js';
import LoadingSpinner from '../shared/LoadingSpinner.js';
import { toast } from 'react-toastify';
import { MESSAGES } from '../../utils/constants.js';

const EmployeeList = () => {
    const [showForm, setShowForm] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [searchEmployeeId, setSearchEmployeeId] = useState('');
    const [searchDepartmentId, setSearchDepartmentId] = useState('');
    const [searchText, setSearchText] = useState('');

    // Fetch employees and departments
    const {
        data: employees,
        loading: employeesLoading,
        error: employeesError,
        execute: fetchEmployees
    } = useApi(employeeService.getAllEmployees);

    const {
        data: departments,
        loading: departmentsLoading
    } = useApi(departmentService.getAllDepartments);

    // Memoize departments into a map for O(1) lookup speed and consistent ID comparison
    const departmentMap = useMemo(() => {
        if (!departments) return {};

        return departments.reduce((map, dept) => {
            // Ensure the key is a cleaned string for reliable lookup
            const deptId = String(dept.departmentId || '').trim();
            if (deptId) {
                map[deptId] = dept;
            }
            return map;
        }, {});
    }, [departments]);

    // Utility to map department ID to name and location using the map
    const getDepartmentInfoById = (id) => {
        // Clean and stringify the employee's ID to match the map keys
        const employeeId = String(id || '').trim();

        if (!employeeId) return { name: 'N/A', location: 'N/A' };

        // Perform O(1) lookup
        const dept = departmentMap[employeeId];

        return dept
            ? { name: dept.name, location: dept.location || 'N/A' }
            : { name: 'N/A', location: 'N/A' };
    };

    // Filter employees based on search criteria
    const filteredEmployees = useMemo(() => {
        if (!employees) return [];

        let filtered = employees;

        // Search by employee ID
        if (searchEmployeeId) {
            filtered = filtered.filter(emp =>
                // Ensure ID exists before calling String
                emp.employeeId !== undefined && emp.employeeId !== null &&
                String(emp.employeeId).includes(searchEmployeeId)
            );
        }

        // Search by Department ID
        if (searchDepartmentId) {
            filtered = filtered.filter(emp => {
                // Check if departmentId exists. This filter will only work if the employee object 
                // actually contains the departmentId field. If the API only returns joined data (name/location), 
                // this filter will not be able to identify employees based on ID.
                if (emp.departmentId === undefined || emp.departmentId === null) {
                    return false;
                }
                // Department ID in the dropdown is a string, so we compare strings
                return String(emp.departmentId).includes(searchDepartmentId);
            });
        }

        // Search by name, email, or phone
        if (searchText) {
            const lowerCaseSearch = searchText.toLowerCase();
            filtered = filtered.filter(emp =>
                emp.name.toLowerCase().includes(lowerCaseSearch) ||
                emp.email.toLowerCase().includes(lowerCaseSearch) ||
                emp.phone.toLowerCase().includes(lowerCaseSearch)
            );
        }

        return filtered;
    }, [employees, searchEmployeeId, searchDepartmentId, searchText]);

    // Handlers for Form Modal
    const handleFormShow = (employee = null) => {
        setSelectedEmployee(employee);
        setShowForm(true);
    };

    const handleFormClose = () => {
        setShowForm(false);
        setSelectedEmployee(null);
    };

    const handleFormSuccess = () => {
        fetchEmployees(); // Refresh list
    };

    // Handlers for Delete Dialog
    const handleDeleteClick = (employee) => {
        setSelectedEmployee(employee);
        setShowDeleteDialog(true);
    };

    const confirmDelete = async () => {
        if (!selectedEmployee) return;

        try {
            await employeeService.deleteEmployee(selectedEmployee.employeeId);
            toast.success(MESSAGES.SUCCESS.EMPLOYEE_DELETED);
            fetchEmployees();
        } catch (error) {
            toast.error(error.message || MESSAGES.ERROR.DELETE_FAILED);
        } finally {
            setShowDeleteDialog(false);
            setSelectedEmployee(null);
        }
    };

    const isLoading = employeesLoading || departmentsLoading;

    return (
        <Container className="my-5">
            <Card className="shadow-sm">
                <Card.Header as="h4" className="d-flex justify-content-between align-items-center">
                    Employee Management
                    <Button variant="primary" onClick={() => handleFormShow()}>
                        <i className="bi bi-plus-circle me-1"></i> Add Employee
                    </Button>
                </Card.Header>
                <Card.Body>
                    <Form className="mb-4">
                        <Row className="g-3">
                            {/* Search by Employee ID */}
                            <Col md={3}>
                                <Form.Group controlId="searchId">
                                    <Form.Label className="fw-bold small mb-1">Search by ID</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="Employee ID"
                                        value={searchEmployeeId}
                                        onChange={(e) => setSearchEmployeeId(e.target.value)}
                                    />
                                </Form.Group>
                            </Col>

                            {/* Search by Department Dropdown */}
                            <Col md={3}>
                                <Form.Group controlId="searchDepartment">
                                    <Form.Label className="fw-bold small mb-1">Filter by Department</Form.Label>
                                    <Form.Select
                                        value={searchDepartmentId}
                                        onChange={(e) => setSearchDepartmentId(e.target.value)}
                                        disabled={departmentsLoading || employeesLoading}
                                    >
                                        <option value="">All Departments</option>
                                        {departments?.map(dept => (
                                            <option key={dept.departmentId} value={String(dept.departmentId)}>
                                                {dept.name}
                                            </option>
                                        ))}
                                    </Form.Select>
                                </Form.Group>
                            </Col>

                            {/* Search by Text (Name/Email/Phone) */}
                            <Col md={4}>
                                <Form.Group controlId="searchText">
                                    <Form.Label className="fw-bold small mb-1">Search by Text</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="Name, Email, or Phone"
                                        value={searchText}
                                        onChange={(e) => setSearchText(e.target.value)}
                                    />
                                </Form.Group>
                            </Col>

                            {/* Clear Button */}
                            <Col md={2} className="d-flex align-items-end">
                                <Button
                                    variant="outline-secondary"
                                    onClick={() => {
                                        setSearchEmployeeId('');
                                        setSearchDepartmentId('');
                                        setSearchText('');
                                    }}
                                    className="w-100"
                                >
                                    <i className="bi bi-x-circle me-1"></i> Clear Search
                                </Button>
                            </Col>
                        </Row>
                    </Form>

                    {/* Content Display */}
                    {employeesError && (
                        <Alert variant="danger" className="text-center">
                            <i className="bi bi-exclamation-triangle-fill me-2"></i>
                            {employeesError}
                        </Alert>
                    )}

                    {isLoading && <LoadingSpinner message="Loading employee data..." />}

                    {!isLoading && !employeesError && filteredEmployees.length === 0 && (
                        <Alert variant="info" className="text-center">
                            No employees found. {employees?.length === 0 ? 'Click "Add Employee" to get started.' : 'Try adjusting your search criteria.'}
                        </Alert>
                    )}

                    {filteredEmployees.length > 0 && (
                        <div className="table-responsive">
                            <Table striped bordered hover responsive className="mt-3">
                                <thead className="table-light">
                                    <tr>
                                        <th>ID</th>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Phone</th>
                                        <th>Salary</th>
                                        <th>Department Name</th>
                                        <th>Location</th>
                                        <th className="text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredEmployees.map(employee => {

                                        // 🎯 FIX: Prioritize joined fields from the employee object
                                        let deptName = employee.departmentName;
                                        let deptLocation = employee.location;

                                        // Fallback logic: If the joined fields are missing, try the ID lookup
                                        if (!deptName || !deptLocation) {
                                            const deptInfo = getDepartmentInfoById(employee.departmentId);
                                            deptName = deptInfo.name;
                                            deptLocation = deptInfo.location;
                                        }

                                        return (
                                            <tr key={employee.employeeId}>
                                                <td className="align-middle">
                                                    <Badge bg="secondary">{employee.employeeId}</Badge>
                                                </td>
                                                <td className="align-middle">{employee.name}</td>
                                                <td className="align-middle">{employee.email}</td>
                                                <td className="align-middle">{employee.phone}</td>
                                                <td className="align-middle">Rs. {employee.salary?.toLocaleString() || 'N/A'}</td>

                                                {/* Display Department Name */}
                                                <td className="align-middle">
                                                    <span className="fw-semibold">{deptName || 'N/A'}</span>
                                                </td>

                                                {/* Display Location */}
                                                <td className="align-middle">
                                                    {deptLocation || 'N/A'}
                                                </td>

                                                <td className="text-center align-middle" style={{ width: '150px' }}>
                                                    <div className="d-flex justify-content-center gap-2">
                                                        <Button
                                                            variant="outline-info"
                                                            size="sm"
                                                            title="Edit"
                                                            onClick={() => handleFormShow(employee)}
                                                        >
                                                            <i className="bi bi-pencil-square"></i>
                                                        </Button>
                                                        <Button
                                                            variant="outline-danger"
                                                            size="sm"
                                                            title="Delete"
                                                            onClick={() => handleDeleteClick(employee)}
                                                        >
                                                            <i className="bi bi-trash"></i>
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </Table>
                        </div>
                    )}

                    {/* Summary */}
                    {filteredEmployees.length > 0 && (
                        <div className="mt-3 text-muted small">
                            Showing {filteredEmployees.length} of {employees?.length} employees
                        </div>
                    )}
                </Card.Body>
            </Card>

            {/* Employee Form Modal */}
            <EmployeeForm
                show={showForm}
                onHide={handleFormClose}
                onSuccess={handleFormSuccess}
                employee={selectedEmployee}
                departments={departments || []}
            />

            {/* Delete Confirmation Dialog */}
            <ConfirmDialog
                show={showDeleteDialog}
                onHide={() => setShowDeleteDialog(false)}
                onConfirm={confirmDelete}
                title="Delete Employee"
                message={`Are you sure you want to delete ${selectedEmployee?.name}? This action cannot be undone.`}
                confirmText="Delete"
                variant="danger"
            />
        </Container>
    );
};

export default EmployeeList;