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

// GET /api/accounts - List all wallets, banks, and credits
exports.getAccounts = async (req, res) => {
  try {
    logSQL('SELECT * FROM wallets', 'wallets');
    const wallets = await Wallet.find({});
    
    logSQL('SELECT * FROM banks', 'banks');
    const banks = await Bank.find({});
    
    logSQL('SELECT * FROM credits', 'credits');
    const credits = await Credit.find({});

    res.json({
      wallets,
      banks,
      credits
    });
  } catch (error) {
    console.error('Error fetching accounts:', error);
    res.status(500).json({ error: 'Failed to fetch accounts' });
  }
};

