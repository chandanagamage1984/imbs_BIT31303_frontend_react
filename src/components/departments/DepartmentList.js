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
import { departmentService } from '../../services/departmentService.js';
import DepartmentForm from './DepatmentForm.js';
import ConfirmDialog from '../shared/ConfirmDialog.js';
import LoadingSpinner from '../shared/LoadingSpinner.js';

const DepartmentList = () => {
    const [showForm, setShowForm] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [selectedDepartment, setSelectedDepartment] = useState(null);
    const [searchDepartmentId, setSearchDepartmentId] = useState('');
    const [searchText, setSearchText] = useState('');

    // Fetch departments
    const {
        data: departments,
        loading,
        error,
        execute: fetchDepartments
    } = useApi(departmentService.getAllDepartments);

    // Filter departments based on search criteria
    const filteredDepartments = useMemo(() => {
        if (!departments) return [];

        let filtered = departments;

        // Search by department ID
        if (searchDepartmentId) {
            filtered = filtered.filter(dept =>
                dept.departmentId.toString().includes(searchDepartmentId)
            );
        }

        // Search by text (name, location)
        if (searchText) {
            const lowerSearch = searchText.toLowerCase();
            filtered = filtered.filter(dept =>
                dept.name.toLowerCase().includes(lowerSearch) ||
                dept.location.toLowerCase().includes(lowerSearch)
            );
        }

        return filtered;
    }, [departments, searchDepartmentId, searchText]);

    const handleCreateDepartment = () => {
        setSelectedDepartment(null);
        setShowForm(true);
    };

    const handleEditDepartment = (department) => {
        setSelectedDepartment(department);
        setShowForm(true);
    };

    const handleDeleteDepartment = (department) => {
        setSelectedDepartment(department);
        setShowDeleteDialog(true);
    };

    const confirmDelete = async () => {
        try {
            await departmentService.deleteDepartment(selectedDepartment.departmentId);
            await fetchDepartments();
            setShowDeleteDialog(false);
            setSelectedDepartment(null);
        } catch (error) {
            console.error('Error deleting department:', error);
        }
    };

    const handleFormClose = () => {
        setShowForm(false);
        setSelectedDepartment(null);
    };

    const handleFormSuccess = async () => {
        await fetchDepartments();
        setShowForm(false);
        setSelectedDepartment(null);
    };

    const clearSearch = () => {
        setSearchDepartmentId('');
        setSearchText('');
    };

    if (loading) {
        return <LoadingSpinner message="Loading departments..." />;
    }

    if (error) {
        return (
            <Container>
                <Alert variant="danger">
                    <Alert.Heading>Error Loading Departments</Alert.Heading>
                    <p>{error}</p>
                    <Button variant="outline-danger" onClick={fetchDepartments}>
                        Retry
                    </Button>
                </Alert>
            </Container>
        );
    }

    return (
        <Container>
            <Card>
                <Card.Header className="d-flex justify-content-between align-items-center">
                    <h4 className="mb-0">
                        <i className="bi bi-building me-2"></i>
                        Department Management
                    </h4>
                    <Button variant="primary" onClick={handleCreateDepartment}>
                        <i className="bi bi-plus-circle me-1"></i>
                        Add Department
                    </Button>
                </Card.Header>

                <Card.Body>
                    {/* Search Section */}
                    <Card className="mb-4">
                        <Card.Body>
                            <h6 className="mb-3">Search Departments</h6>
                            <Row className="g-3">
                                <Col md={4}>
                                    <Form.Group>
                                        <Form.Label>Search by Name or Location</Form.Label>
                                        <Form.Control
                                            type="text"
                                            placeholder="Enter search term..."
                                            value={searchText}
                                            onChange={(e) => setSearchText(e.target.value)}
                                        />
                                    </Form.Group>
                                </Col>
                                <Col md={4}>
                                    <Form.Group>
                                        <Form.Label>Department ID</Form.Label>
                                        <Form.Control
                                            type="number"
                                            placeholder="Enter department ID"
                                            value={searchDepartmentId}
                                            onChange={(e) => setSearchDepartmentId(e.target.value)}
                                        />
                                    </Form.Group>
                                </Col>
                                <Col md={4} className="d-flex align-items-end">
                                    <Button variant="outline-secondary" onClick={clearSearch}>
                                        <i className="bi bi-x-circle me-1"></i>
                                        Clear
                                    </Button>
                                </Col>
                            </Row>
                        </Card.Body>
                    </Card>

                    {/* Departments Table */}
                    {filteredDepartments.length === 0 ? (
                        <Alert variant="info" className="text-center">
                            <i className="bi bi-info-circle me-2"></i>
                            No departments found
                        </Alert>
                    ) : (
                        <div className="table-responsive">
                            <Table striped bordered hover>
                                <thead className="table-dark">
                                    <tr>
                                        <th>ID</th>
                                        <th>Name</th>
                                        <th>Location</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredDepartments.map(department => (
                                        <tr key={department.departmentId}>
                                            <td>
                                                <Badge bg="secondary">{department.departmentId}</Badge>
                                            </td>
                                            <td className="fw-semibold">{department.name}</td>
                                            <td>{department.location}</td>
                                            <td>
                                                <div className="btn-group btn-group-sm">
                                                    <Button
                                                        variant="outline-primary"
                                                        size="sm"
                                                        onClick={() => handleEditDepartment(department)}
                                                        title="Edit Department"
                                                    >
                                                        <i className="bi bi-pencil"></i>
                                                    </Button>
                                                    <Button
                                                        variant="outline-danger"
                                                        size="sm"
                                                        onClick={() => handleDeleteDepartment(department)}
                                                        title="Delete Department"
                                                    >
                                                        <i className="bi bi-trash"></i>
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        </div>
                    )}

                    {/* Summary */}
                    {filteredDepartments.length > 0 && (
                        <div className="mt-3 text-muted small">
                            Showing {filteredDepartments.length} of {departments?.length} departments
                        </div>
                    )}
                </Card.Body>
            </Card>

            {/* Department Form Modal */}
            <DepartmentForm
                show={showForm}
                onHide={handleFormClose}
                onSuccess={handleFormSuccess}
                department={selectedDepartment}
            />

            {/* Delete Confirmation Dialog */}
            <ConfirmDialog
                show={showDeleteDialog}
                onHide={() => setShowDeleteDialog(false)}
                onConfirm={confirmDelete}
                title="Delete Department"
                message={`Are you sure you want to delete ${selectedDepartment?.name}? This action cannot be undone.`}
                confirmText="Delete"
                variant="danger"
            />
        </Container>
    );
};

export default DepartmentList;