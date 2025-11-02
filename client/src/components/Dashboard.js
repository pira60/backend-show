import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Spinner, Alert } from 'react-bootstrap';
import { getAccounts } from '../services/api';

const Dashboard = () => {
  const [accounts, setAccounts] = useState({ wallets: [], banks: [], credits: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      setLoading(true);
      const response = await getAccounts();
      setAccounts(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load accounts. Make sure the backend is running.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const totalWalletsBalance = accounts.wallets.reduce((sum, w) => sum + (w.balance || 0), 0);
  const totalBanksBalance = accounts.banks.reduce((sum, b) => sum + (b.balance || 0), 0);
  const totalCreditAvailable = accounts.credits.reduce((sum, c) => {
    const available = (c.creditLimit || 0) - (c.usedAmount || 0);
    return sum + available;
  }, 0);
  const totalCreditUsed = accounts.credits.reduce((sum, c) => sum + (c.usedAmount || 0), 0);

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
      <h2 className="mb-4">📊 Dashboard</h2>
      
      {error && <Alert variant="danger">{error}</Alert>}

      <Row>
        <Col md={4}>
          <Card className="balance-card">
            <Card.Body>
              <Card.Title>💰 Wallets</Card.Title>
              <Card.Text>
                <h3>${totalWalletsBalance.toFixed(2)}</h3>
                <small>{accounts.wallets.length} wallet(s)</small>
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="balance-card bank">
            <Card.Body>
              <Card.Title>🏦 Banks</Card.Title>
              <Card.Text>
                <h3>${totalBanksBalance.toFixed(2)}</h3>
                <small>{accounts.banks.length} account(s)</small>
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="balance-card credit">
            <Card.Body>
              <Card.Title>💳 Credits</Card.Title>
              <Card.Text>
                <h3>${totalCreditAvailable.toFixed(2)}</h3>
                <small>Available (${totalCreditUsed.toFixed(2)} used)</small>
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mt-4">
        <Col md={4}>
          <Card>
            <Card.Header>Wallet Details</Card.Header>
            <Card.Body>
              {accounts.wallets.length === 0 ? (
                <p className="text-muted">No wallets yet. Add money to create a wallet.</p>
              ) : (
                <ul className="list-unstyled">
                  {accounts.wallets.map((wallet) => (
                    <li key={wallet._id} className="mb-2">
                      <strong>{wallet.name}:</strong> ${wallet.balance.toFixed(2)}
                    </li>
                  ))}
                </ul>
              )}
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card>
            <Card.Header>Bank Accounts</Card.Header>
            <Card.Body>
              {accounts.banks.length === 0 ? (
                <p className="text-muted">No bank accounts yet.</p>
              ) : (
                <ul className="list-unstyled">
                  {accounts.banks.map((bank) => (
                    <li key={bank._id} className="mb-2">
                      <strong>{bank.name}:</strong> ${bank.balance.toFixed(2)}
                      <br />
                      <small className="text-muted">Acc: {bank.accountNumber}</small>
                    </li>
                  ))}
                </ul>
              )}
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card>
            <Card.Header>Credit Cards</Card.Header>
            <Card.Body>
              {accounts.credits.length === 0 ? (
                <p className="text-muted">No credit cards yet.</p>
              ) : (
                <ul className="list-unstyled">
                  {accounts.credits.map((credit) => (
                    <li key={credit._id} className="mb-2">
                      <strong>{credit.cardName}:</strong> 
                      <br />
                      <small>Limit: ${credit.creditLimit.toFixed(2)}</small>
                      <br />
                      <small>Used: ${credit.usedAmount.toFixed(2)}</small>
                      <br />
                      <small className="text-success">
                        Available: ${(credit.creditLimit - credit.usedAmount).toFixed(2)}
                      </small>
                    </li>
                  ))}
                </ul>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;

