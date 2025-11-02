const express = require('express');
const router = express.Router();
const accountController = require('../controllers/accountController');
const transactionController = require('../controllers/transactionController');

// Account routes
router.get('/accounts', accountController.getAccounts);

// Transaction routes
router.post('/add-money', transactionController.addMoney);
router.post('/pay', transactionController.pay);
router.get('/transactions', transactionController.getTransactions);
router.put('/update-transaction/:id', transactionController.updateTransaction);
router.delete('/delete-transaction/:id', transactionController.deleteTransaction);

module.exports = router;

