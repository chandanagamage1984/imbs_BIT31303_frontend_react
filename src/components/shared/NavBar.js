import React from 'react';
import { Navbar, Nav, Container } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';

const AppNavbar = () => {
    const location = useLocation();

    return (
        <Navbar bg="primary" variant="dark" expand="lg" className="mb-4">
            <Container>
                <Navbar.Brand as={Link} to="/">
                    <i className="bi bi-people-fill me-2"></i>
                    {process.env.REACT_APP_APP_NAME}
                </Navbar.Brand>
                <Navbar.Toggle aria-controls="basic-navbar-nav" />
                <Navbar.Collapse id="basic-navbar-nav">
                    <Nav className="me-auto">
                        <Nav.Link
                            as={Link}
                            to="/employees"
                            className={location.pathname === '/employees' ? 'active' : ''}
                        >
                            <i className="bi bi-person-badge me-1"></i>
                            Employees
                        </Nav.Link>
                        <Nav.Link
                            as={Link}
                            to="/departments"
                            className={location.pathname === '/departments' ? 'active' : ''}
                        >
                            <i className="bi bi-building me-1"></i>
                            Departments
                        </Nav.Link>
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
};

export default AppNavbar;