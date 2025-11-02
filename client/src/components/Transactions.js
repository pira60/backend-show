import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Alert, Spinner, Modal, Form } from 'react-bootstrap';
import { getTransactions, updateTransaction, deleteTransaction } from '../services/api';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [editFormData, setEditFormData] = useState({ to: '', amount: '' });
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const response = await getTransactions();
      setTransactions(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load transactions. Make sure the backend is running.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (transaction) => {
    setEditingTransaction(transaction);
    setEditFormData({
      to: transaction.to,
      amount: transaction.amount.toString()
    });
    setShowEditModal(true);
  };

  const handleUpdate = async () => {
    if (!editFormData.to || !editFormData.amount || parseFloat(editFormData.amount) <= 0) {
      setError('Please fill in all fields with valid values.');
      return;
    }

    try {
      setError(null);
      await updateTransaction(editingTransaction._id, {
        to: editFormData.to,
        amount: parseFloat(editFormData.amount)
      });
      
      setSuccess('Transaction updated successfully!');
      setShowEditModal(false);
      setEditingTransaction(null);
      await fetchTransactions();
      
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update transaction.');
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this transaction? This will reverse the balance change.')) {
      return;
    }

    try {
      setDeleting(id);
      setError(null);
      await deleteTransaction(id);
      
      setSuccess('Transaction deleted successfully!');
      await fetchTransactions();
      setDeleting(null);
      
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete transaction.');
      setDeleting(null);
      console.error(err);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-4">📋 Transaction History</h2>
      
      {error && <Alert variant="danger" dismissible onClose={() => setError(null)}>{error}</Alert>}
      {success && <Alert variant="success" dismissible onClose={() => setSuccess(null)}>{success}</Alert>}

      <Card>
        <Card.Body>
          {transactions.length === 0 ? (
            <p className="text-center text-muted">No transactions yet.</p>
          ) : (
            <div className="table-responsive">
              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>From</th>
                    <th>To</th>
                    <th>Amount</th>
                    <th>Account Type</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((transaction) => (
                    <tr key={transaction._id}>
                      <td>{formatDate(transaction.date)}</td>
                      <td>
                        <span className={`badge ${transaction.type === 'add' ? 'bg-success' : 'bg-danger'}`}>
                          {transaction.type.toUpperCase()}
                        </span>
                      </td>
                      <td>{transaction.from}</td>
                      <td>{transaction.to}</td>
                      <td>${transaction.amount.toFixed(2)}</td>
                      <td>{transaction.accountType.toUpperCase()}</td>
                      <td>
                        <Button
                          variant="primary"
                          size="sm"
                          className="me-2"
                          onClick={() => handleEdit(transaction)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleDelete(transaction._id)}
                          disabled={deleting === transaction._id}
                        >
                          {deleting === transaction._id ? 'Deleting...' : 'Delete'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Edit Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Transaction</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Pay To</Form.Label>
              <Form.Control
                type="text"
                value={editFormData.to}
                onChange={(e) => setEditFormData({ ...editFormData, to: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Amount ($)</Form.Label>
              <Form.Control
                type="number"
                step="0.01"
                min="0.01"
                value={editFormData.amount}
                onChange={(e) => setEditFormData({ ...editFormData, amount: e.target.value })}
                required
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleUpdate}>
            Update Transaction
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Transactions;

