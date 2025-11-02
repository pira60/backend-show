import React, { useState, useEffect } from 'react';
import { Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { getAccounts, pay } from '../services/api';

const Pay = () => {
  const [accounts, setAccounts] = useState({ wallets: [], banks: [], credits: [] });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [formData, setFormData] = useState({
    accountType: 'wallet',
    accountId: '',
    to: '',
    amount: ''
  });

  useEffect(() => {
    fetchAccounts();
  }, []);

  useEffect(() => {
    // Reset accountId when accountType changes
    setFormData(prev => ({ ...prev, accountId: '' }));
  }, [formData.accountType]);

  const fetchAccounts = async () => {
    try {
      setLoading(true);
      const response = await getAccounts();
      setAccounts(response.data);
    } catch (err) {
      setError('Failed to load accounts. Make sure the backend is running.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    
    if (!formData.accountId || !formData.to || !formData.amount || parseFloat(formData.amount) <= 0) {
      setError('Please fill in all fields with valid values.');
      return;
    }

    try {
      setSubmitting(true);
      const response = await pay({
        accountType: formData.accountType,
        accountId: formData.accountId,
        to: formData.to,
        amount: parseFloat(formData.amount)
      });
      
      setSuccess(`Successfully paid $${formData.amount} to ${formData.to}!`);
      setFormData({ accountType: 'wallet', accountId: '', to: '', amount: '' });
      
      // Refresh accounts
      await fetchAccounts();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to process payment. Check console for details.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const getAccountsForType = () => {
    switch (formData.accountType) {
      case 'wallet':
        return accounts.wallets;
      case 'bank':
        return accounts.banks;
      case 'credit':
        return accounts.credits;
      default:
        return [];
    }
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
      <h2 className="mb-4">💸 Make Payment</h2>
      
      <Card>
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Pay From</Form.Label>
              <Form.Select
                value={formData.accountType}
                onChange={(e) => setFormData({ ...formData, accountType: e.target.value })}
                required
              >
                <option value="wallet">Wallet</option>
                <option value="bank">Bank Account</option>
                <option value="credit">Credit Card</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>
                {formData.accountType === 'wallet' && 'Select Wallet'}
                {formData.accountType === 'bank' && 'Select Bank Account'}
                {formData.accountType === 'credit' && 'Select Credit Card'}
              </Form.Label>
              <Form.Select
                value={formData.accountId}
                onChange={(e) => setFormData({ ...formData, accountId: e.target.value })}
                required
              >
                <option value="">-- Select --</option>
                {getAccountsForType().map((account) => (
                  <option key={account._id} value={account._id}>
                    {account.name || account.cardName}
                    {formData.accountType === 'bank' && ` (${account.accountNumber})`}
                    {formData.accountType === 'wallet' && ` - Balance: $${account.balance.toFixed(2)}`}
                    {formData.accountType === 'bank' && ` - Balance: $${account.balance.toFixed(2)}`}
                    {formData.accountType === 'credit' && ` - Available: $${(account.creditLimit - account.usedAmount).toFixed(2)}`}
                  </option>
                ))}
              </Form.Select>
              {getAccountsForType().length === 0 && (
                <Form.Text className="text-muted">
                  No {formData.accountType}s available.
                </Form.Text>
              )}
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Pay To</Form.Label>
              <Form.Control
                type="text"
                value={formData.to}
                onChange={(e) => setFormData({ ...formData, to: e.target.value })}
                placeholder="Enter recipient name"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Amount ($)</Form.Label>
              <Form.Control
                type="number"
                step="0.01"
                min="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                placeholder="Enter amount"
                required
              />
            </Form.Group>

            <Button variant="primary" type="submit" disabled={submitting}>
              {submitting ? 'Processing...' : 'Make Payment'}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
};

export default Pay;

