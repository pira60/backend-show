import React, { useState, useEffect } from 'react';
import { Container, Nav, Navbar, NavbarBrand } from 'react-bootstrap';
import Dashboard from './components/Dashboard';
import AddMoney from './components/AddMoney';
import Pay from './components/Pay';
import Transactions from './components/Transactions';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="App">
      <Navbar bg="dark" variant="dark" expand="lg">
        <Container>
          <NavbarBrand>💰 Expense Management System</NavbarBrand>
          <Nav className="me-auto">
            <Nav.Link 
              active={activeTab === 'dashboard'} 
              onClick={() => setActiveTab('dashboard')}
            >
              Dashboard
            </Nav.Link>
            <Nav.Link 
              active={activeTab === 'add-money'} 
              onClick={() => setActiveTab('add-money')}
            >
              Add Money
            </Nav.Link>
            <Nav.Link 
              active={activeTab === 'pay'} 
              onClick={() => setActiveTab('pay')}
            >
              Make Payment
            </Nav.Link>
            <Nav.Link 
              active={activeTab === 'transactions'} 
              onClick={() => setActiveTab('transactions')}
            >
              Transactions
            </Nav.Link>
          </Nav>
        </Container>
      </Navbar>

      <Container className="mt-4">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'add-money' && <AddMoney />}
        {activeTab === 'pay' && <Pay />}
        {activeTab === 'transactions' && <Transactions />}
      </Container>
    </div>
  );
}

export default App;

