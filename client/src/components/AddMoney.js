import React, { useState, useEffect } from 'react';
import { Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { getAccounts, addMoney } from '../services/api';

const AddMoney = () => {
  const [accounts, setAccounts] = useState({ wallets: [], banks: [], credits: [] });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [formData, setFormData] = useState({
    accountType: 'wallet',
    accountId: '',
    name: '',
    accountNumber: '',
    amount: ''
  });
  const [createNew, setCreateNew] = useState(false);

  useEffect(() => {
    fetchAccounts();
  }, []);

  useEffect(() => {
    // Reset accountId when accountType changes
    setFormData(prev => ({ ...prev, accountId: '', name: '', accountNumber: '' }));
    setCreateNew(false);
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
    
    if (createNew) {
      if (!formData.name || !formData.amount || parseFloat(formData.amount) <= 0) {
        setError('Please fill in account name and amount.');
        return;
      }
      if (formData.accountType === 'bank' && !formData.accountNumber) {
        setError('Account number is required for bank accounts.');
        return;
      }
    } else {
      if (!formData.accountId || !formData.amount || parseFloat(formData.amount) <= 0) {
        setError('Please select an account or create a new one.');
        return;
      }
    }

    try {
      setSubmitting(true);
      const requestData = {
        accountType: formData.accountType,
        amount: parseFloat(formData.amount)
      };
      
      if (createNew) {
        requestData.name = formData.name;
        if (formData.accountType === 'bank') {
          requestData.accountNumber = formData.accountNumber;
        }
      } else {
        requestData.accountId = formData.accountId;
      }
      
      const response = await addMoney(requestData);
      
      setSuccess(`Successfully added $${formData.amount} to ${formData.accountType}!`);
      setFormData({ accountType: 'wallet', accountId: '', name: '', accountNumber: '', amount: '' });
      setCreateNew(false);
      
      // Refresh accounts
      await fetchAccounts();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add money. Check console for details.');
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
      <h2 className="mb-4">💵 Add Money</h2>
      
      <Card>
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Account Type</Form.Label>
              <Form.Select
                value={formData.accountType}
                onChange={(e) => setFormData({ ...formData, accountType: e.target.value })}
                required
              >
                <option value="wallet">Wallet</option>
                <option value="bank">Bank Account</option>
                <option value="credit">Credit Card (Reduces Used Amount)</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                label="Create new account"
                checked={createNew}
                onChange={(e) => {
                  setCreateNew(e.target.checked);
                  if (e.target.checked) {
                    setFormData({ ...formData, accountId: '' });
                  }
                }}
                className="mb-2"
              />
            </Form.Group>

            {!createNew ? (
              <Form.Group className="mb-3">
                <Form.Label>
                  {formData.accountType === 'wallet' && 'Select Wallet'}
                  {formData.accountType === 'bank' && 'Select Bank Account'}
                  {formData.accountType === 'credit' && 'Select Credit Card'}
                </Form.Label>
                <Form.Select
                  value={formData.accountId}
                  onChange={(e) => setFormData({ ...formData, accountId: e.target.value })}
                  required={!createNew}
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
                    No {formData.accountType}s available. Check "Create new account" to create one.
                  </Form.Text>
                )}
              </Form.Group>
            ) : (
              <>
                <Form.Group className="mb-3">
                  <Form.Label>
                    {formData.accountType === 'wallet' && 'Wallet Name'}
                    {formData.accountType === 'bank' && 'Bank Account Name'}
                    {formData.accountType === 'credit' && 'Credit Card Name'}
                  </Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder={`Enter ${formData.accountType} name`}
                    required={createNew}
                  />
                </Form.Group>
                {formData.accountType === 'bank' && (
                  <Form.Group className="mb-3">
                    <Form.Label>Account Number</Form.Label>
                    <Form.Control
                      type="text"
                      value={formData.accountNumber}
                      onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                      placeholder="Enter account number"
                      required={createNew}
                    />
                  </Form.Group>
                )}
              </>
            )}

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
              {submitting ? 'Adding...' : 'Add Money'}
            </Button>
          </Form>
        </Card.Body>
      </Card>

      <Card className="mt-3">
        <Card.Header>💡 Note</Card.Header>
        <Card.Body>
          <p className="mb-0">
            Check "Create new account" to create a new wallet, bank account, or credit card.
            For credit cards, adding money reduces the used amount.
          </p>
        </Card.Body>
      </Card>
    </div>
  );
};

export default AddMoney;
