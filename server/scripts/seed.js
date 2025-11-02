/**
 * Seed script to create initial data
 * Run with: node scripts/seed.js
 */

const mongoose = require('mongoose');
const Wallet = require('../models/Wallet');
const Bank = require('../models/Bank');
const Credit = require('../models/Credit');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/expense-management';

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data (optional - comment out if you want to keep existing data)
    // await Wallet.deleteMany({});
    // await Bank.deleteMany({});
    // await Credit.deleteMany({});

    // Create sample wallets
    const wallet1 = await Wallet.findOne({ name: 'My Wallet' });
    if (!wallet1) {
      await Wallet.create({ name: 'My Wallet', balance: 1000 });
      console.log('✅ Created sample wallet');
    }

    // Create sample bank account
    const bank1 = await Bank.findOne({ accountNumber: '123456789' });
    if (!bank1) {
      await Bank.create({
        name: 'Chase Bank',
        accountNumber: '123456789',
        balance: 5000
      });
      console.log('✅ Created sample bank account');
    }

    // Create sample credit card
    const credit1 = await Credit.findOne({ cardName: 'Visa Card' });
    if (!credit1) {
      await Credit.create({
        cardName: 'Visa Card',
        creditLimit: 10000,
        usedAmount: 2000
      });
      console.log('✅ Created sample credit card');
    }

    console.log('\n🎉 Seed data created successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
}

seed();

