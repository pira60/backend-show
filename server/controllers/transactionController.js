const Transaction = require('../models/Transaction');
const Wallet = require('../models/Wallet');
const Bank = require('../models/Bank');
const Credit = require('../models/Credit');

// Helper function to log SQL equivalent
const logSQL = (operation, table, details = '') => {
  console.log(`\n📝 SQL Equivalent: ${operation}`);
  console.log(`   Table: ${table}`);
  if (details) console.log(`   ${details}`);
  console.log('');
};

// POST /api/add-money - Add money to wallet/bank/credit
exports.addMoney = async (req, res) => {
  try {
    const { accountType, accountId, name, amount, accountNumber } = req.body;

    if (!accountType || !amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid request data' });
    }

    let account;
    let Model;

    switch (accountType) {
      case 'wallet':
        Model = Wallet;
        if (accountId) {
          logSQL(`SELECT * FROM wallets WHERE _id = '${accountId}'`, 'wallets', `WHERE _id = '${accountId}'`);
          account = await Model.findById(accountId);
        }
        // Create if doesn't exist
        if (!account) {
          if (!name) {
            return res.status(400).json({ error: 'Account name is required to create a new wallet' });
          }
          logSQL(`INSERT INTO wallets (name, balance) VALUES ('${name}', ${amount})`, 'wallets', `INSERT VALUES ('${name}', ${amount})`);
          account = await Model.create({ name, balance: amount });
        } else {
          logSQL(`UPDATE wallets SET balance = ${account.balance + amount} WHERE _id = '${account._id}'`, 'wallets', `SET balance = ${account.balance + amount}`);
          account.balance += amount;
          await account.save();
        }
        break;
      case 'bank':
        Model = Bank;
        if (accountId) {
          logSQL(`SELECT * FROM banks WHERE _id = '${accountId}'`, 'banks', `WHERE _id = '${accountId}'`);
          account = await Model.findById(accountId);
        }
        // Create if doesn't exist
        if (!account) {
          if (!name || !accountNumber) {
            return res.status(400).json({ error: 'Account name and account number are required to create a new bank account' });
          }
          logSQL(`INSERT INTO banks (name, accountNumber, balance) VALUES ('${name}', '${accountNumber}', ${amount})`, 'banks', `INSERT VALUES ('${name}', '${accountNumber}', ${amount})`);
          account = await Model.create({ name, accountNumber, balance: amount });
        } else {
          logSQL(`UPDATE banks SET balance = ${account.balance + amount} WHERE _id = '${account._id}'`, 'banks', `SET balance = ${account.balance + amount}`);
          account.balance += amount;
          await account.save();
        }
        break;
      case 'credit':
        Model = Credit;
        if (accountId) {
          logSQL(`SELECT * FROM credits WHERE _id = '${accountId}'`, 'credits', `WHERE _id = '${accountId}'`);
          account = await Model.findById(accountId);
        }
        // Create if doesn't exist
        if (!account) {
          if (!name) {
            return res.status(400).json({ error: 'Card name is required to create a new credit card' });
          }
          const creditLimit = req.body.creditLimit || 10000;
          logSQL(`INSERT INTO credits (cardName, creditLimit, usedAmount) VALUES ('${name}', ${creditLimit}, ${creditLimit - amount})`, 'credits', `INSERT VALUES ('${name}', ${creditLimit}, ${creditLimit - amount})`);
          account = await Model.create({ 
            cardName: name, 
            creditLimit, 
            usedAmount: Math.max(0, creditLimit - amount) 
          });
        } else {
          const newUsed = Math.max(0, account.usedAmount - amount);
          logSQL(`UPDATE credits SET usedAmount = ${newUsed} WHERE _id = '${account._id}'`, 'credits', `SET usedAmount = ${newUsed}`);
          account.usedAmount = newUsed;
          await account.save();
        }
        break;
      default:
        return res.status(400).json({ error: 'Invalid account type' });
    }

    // Create transaction record
    const transaction = new Transaction({
      from: 'System',
      to: account.name || account.cardName,
      amount,
      type: 'add',
      accountType,
      accountId: account._id,
      date: new Date()
    });

    logSQL(`INSERT INTO transactions (from, to, amount, type, accountType, accountId, date) VALUES ('System', '${transaction.to}', ${amount}, 'add', '${accountType}', '${accountId}', NOW())`, 'transactions', `INSERT VALUES (...)`);
    await transaction.save();

    res.json({
      message: 'Money added successfully',
      account,
      transaction
    });
  } catch (error) {
    console.error('Error adding money:', error);
    res.status(500).json({ error: 'Failed to add money' });
  }
};

// POST /api/pay - Pay someone (deduct from selected account, create transaction)
exports.pay = async (req, res) => {
  try {
    const { accountType, accountId, to, amount } = req.body;

    if (!accountType || !accountId || !to || !amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid request data' });
    }

    let account;
    let Model;
    let fromName;

    switch (accountType) {
      case 'wallet':
        Model = Wallet;
        logSQL(`SELECT * FROM wallets WHERE _id = '${accountId}'`, 'wallets', `WHERE _id = '${accountId}'`);
        account = await Model.findById(accountId);
        if (account && account.balance < amount) {
          return res.status(400).json({ error: 'Insufficient balance' });
        }
        fromName = account ? account.name : 'Unknown Wallet';
        break;
      case 'bank':
        Model = Bank;
        logSQL(`SELECT * FROM banks WHERE _id = '${accountId}'`, 'banks', `WHERE _id = '${accountId}'`);
        account = await Model.findById(accountId);
        if (account && account.balance < amount) {
          return res.status(400).json({ error: 'Insufficient balance' });
        }
        fromName = account ? account.name : 'Unknown Bank';
        break;
      case 'credit':
        Model = Credit;
        logSQL(`SELECT * FROM credits WHERE _id = '${accountId}'`, 'credits', `WHERE _id = '${accountId}'`);
        account = await Model.findById(accountId);
        if (account && (account.usedAmount + amount) > account.creditLimit) {
          return res.status(400).json({ error: 'Credit limit exceeded' });
        }
        fromName = account ? account.cardName : 'Unknown Credit';
        break;
      default:
        return res.status(400).json({ error: 'Invalid account type' });
    }

    if (!account) {
      return res.status(404).json({ error: 'Account not found' });
    }

    // Deduct from account
    if (accountType === 'credit') {
      logSQL(`UPDATE credits SET usedAmount = ${account.usedAmount + amount} WHERE _id = '${accountId}'`, 'credits', `SET usedAmount = ${account.usedAmount + amount}`);
      account.usedAmount += amount;
    } else {
      logSQL(`UPDATE ${accountType}s SET balance = ${account.balance - amount} WHERE _id = '${accountId}'`, `${accountType}s`, `SET balance = ${account.balance - amount}`);
      account.balance -= amount;
    }
    await account.save();

    // Create transaction record
    const transaction = new Transaction({
      from: fromName,
      to,
      amount,
      type: 'payment',
      accountType,
      accountId: account._id,
      date: new Date()
    });

    logSQL(`INSERT INTO transactions (from, to, amount, type, accountType, accountId, date) VALUES ('${fromName}', '${to}', ${amount}, 'payment', '${accountType}', '${accountId}', NOW())`, 'transactions', `INSERT VALUES (...)`);
    await transaction.save();

    res.json({
      message: 'Payment successful',
      account,
      transaction
    });
  } catch (error) {
    console.error('Error processing payment:', error);
    res.status(500).json({ error: 'Failed to process payment' });
  }
};

// GET /api/transactions - Show all transactions
exports.getTransactions = async (req, res) => {
  try {
    logSQL('SELECT * FROM transactions ORDER BY date DESC', 'transactions', 'ORDER BY date DESC');
    const transactions = await Transaction.find({}).sort({ date: -1 });
    res.json(transactions);
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
};

// PUT /api/update-transaction/:id - Update transaction details
exports.updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const { to, amount } = req.body;

    logSQL(`SELECT * FROM transactions WHERE _id = '${id}'`, 'transactions', `WHERE _id = '${id}'`);
    const transaction = await Transaction.findById(id);

    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    // Store old values for rollback calculation
    const oldAmount = transaction.amount;
    const oldAccountId = transaction.accountId;
    const oldAccountType = transaction.accountType;

    // Update transaction
    if (to) transaction.to = to;
    if (amount) transaction.amount = amount;

    logSQL(`UPDATE transactions SET to = '${transaction.to}', amount = ${transaction.amount} WHERE _id = '${id}'`, 'transactions', `SET to = '${transaction.to}', amount = ${transaction.amount}`);
    await transaction.save();

    // If amount changed, update the account balance
    if (amount && amount !== oldAmount && transaction.type === 'payment') {
      let Model;
      if (oldAccountType === 'wallet') Model = Wallet;
      else if (oldAccountType === 'bank') Model = Bank;
      else if (oldAccountType === 'credit') Model = Credit;

      if (Model) {
        const account = await Model.findById(oldAccountId);
        if (account) {
          if (oldAccountType === 'credit') {
            account.usedAmount = account.usedAmount - oldAmount + amount;
          } else {
            account.balance = account.balance + oldAmount - amount;
          }
          await account.save();
        }
      }
    }

    res.json({
      message: 'Transaction updated successfully',
      transaction
    });
  } catch (error) {
    console.error('Error updating transaction:', error);
    res.status(500).json({ error: 'Failed to update transaction' });
  }
};

// DELETE /api/delete-transaction/:id - Delete transaction
exports.deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    logSQL(`SELECT * FROM transactions WHERE _id = '${id}'`, 'transactions', `WHERE _id = '${id}'`);
    const transaction = await Transaction.findById(id);

    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    // If it's a payment transaction, reverse the balance change
    if (transaction.type === 'payment') {
      let Model;
      if (transaction.accountType === 'wallet') Model = Wallet;
      else if (transaction.accountType === 'bank') Model = Bank;
      else if (transaction.accountType === 'credit') Model = Credit;

      if (Model) {
        const account = await Model.findById(transaction.accountId);
        if (account) {
          if (transaction.accountType === 'credit') {
            account.usedAmount = Math.max(0, account.usedAmount - transaction.amount);
          } else {
            account.balance += transaction.amount;
          }
          await account.save();
        }
      }
    }

    logSQL(`DELETE FROM transactions WHERE _id = '${id}'`, 'transactions', `WHERE _id = '${id}'`);
    await Transaction.findByIdAndDelete(id);

    res.json({
      message: 'Transaction deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting transaction:', error);
    res.status(500).json({ error: 'Failed to delete transaction' });
  }
};
