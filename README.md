# 💰 Expense Management System

A full-stack MERN (MongoDB, Express.js, React, Node.js) application for managing personal expenses, wallets, bank accounts, and credit cards. This project demonstrates CRUD operations and how they map to SQL operations.

## 🎯 Features

- **Dashboard**: View current balances of wallets, banks, and credit accounts
- **Add Money**: Add money to wallets, bank accounts, or reduce credit card debt
- **Make Payment**: Pay someone by deducting from selected accounts
- **Transaction History**: View, edit, and delete all transactions
- **SQL-equivalent Logging**: Backend logs show equivalent SQL operations for educational purposes

## 🏗️ Project Structure

```
backend-show/
├── server/              # Backend (Node.js + Express + MongoDB)
│   ├── models/          # Mongoose schemas
│   ├── controllers/     # Business logic
│   ├── routes/          # API routes
│   ├── server.js        # Entry point
│   └── package.json
│
├── client/              # Frontend (React)
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── services/    # API service layer
│   │   └── App.js
│   └── package.json
│
└── README.md
```

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v14 or higher)
- **MongoDB** (v4.4 or higher) - Make sure MongoDB is running locally
- **npm** or **yarn**

## 🚀 Installation & Setup

### 1. Install MongoDB

If you haven't installed MongoDB:
- Download from [mongodb.com](https://www.mongodb.com/try/download/community)
- Install and start MongoDB service
- Default connection: `mongodb://localhost:27017`

### 2. Clone/Download the Project

```bash
cd backend-show
```

### 3. Install Dependencies

**Option A: Install all at once (recommended)**

```bash
# From root directory
npm install
npm run install-all
```

**Option B: Install separately**

```bash
cd server
npm install
cd ../client
npm install
```

### 5. Configure Environment Variables

Create a `.env` file in the `server/` directory (or use the default):

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/expense-management
```

## 🏃 Running the Application

### Start MongoDB

Make sure MongoDB is running:

**Windows:**
```bash
# MongoDB usually runs as a service. If not, start it:
mongod
```

**Mac/Linux:**
```bash
sudo systemctl start mongod
# or
brew services start mongodb-community
```

### Start Both Servers

**Option A: Run both together (recommended)**

From the root directory:

```bash
npm run dev
```

This will start both backend and frontend simultaneously.

**Option B: Run separately**

**Backend (Terminal 1):**
```bash
cd server
npm run dev
```

**Frontend (Terminal 2):**
```bash
cd client
npm start
```

The backend will start on `http://localhost:5000`
The frontend will start on `http://localhost:3000` (or next available port)

You should see in the backend terminal:
```
✅ MongoDB Connected Successfully
📊 Database: expense-management
🚀 Server running on port 5000
```

## 📚 API Endpoints

### Account Management
- `GET /api/accounts` - Get all wallets, banks, and credits

### Transactions
- `POST /api/add-money` - Add money to an account
- `POST /api/pay` - Make a payment
- `GET /api/transactions` - Get all transactions
- `PUT /api/update-transaction/:id` - Update a transaction
- `DELETE /api/delete-transaction/:id` - Delete a transaction

## 🗄️ Database Schema

### Wallets
```javascript
{
  name: String,
  balance: Number
}
```

### Banks
```javascript
{
  name: String,
  accountNumber: String (unique),
  balance: Number
}
```

### Credits
```javascript
{
  cardName: String,
  creditLimit: Number,
  usedAmount: Number
}
```

### Transactions
```javascript
{
  from: String,
  to: String,
  amount: Number,
  type: 'add' | 'payment',
  accountType: 'wallet' | 'bank' | 'credit',
  accountId: ObjectId,
  date: Date
}
```

## 🔍 SQL-to-MongoDB Mapping

The backend logs SQL-equivalent operations for educational purposes:

| SQL Operation | MongoDB/Mongoose | Example Log |
|-------------|------------------|-------------|
| `CREATE TABLE` | Schema Definition | Model creation |
| `INSERT INTO` | `Model.create()` or `new Model().save()` | `INSERT INTO transactions VALUES (...)` |
| `SELECT * FROM` | `Model.find({})` | `SELECT * FROM wallets` |
| `SELECT * FROM ... WHERE` | `Model.find({ field: value })` | `SELECT * FROM wallets WHERE _id = '...'` |
| `UPDATE ... SET` | `Model.findByIdAndUpdate()` or `save()` | `UPDATE wallets SET balance = 100` |
| `DELETE FROM` | `Model.findByIdAndDelete()` | `DELETE FROM transactions WHERE _id = '...'` |

Check the backend terminal to see these logs when you perform operations!

## 🧪 How to Use

1. **View Dashboard**: Check your current balances across all accounts
2. **Add Money**: 
   - Select account type (Wallet/Bank/Credit)
   - **Option 1**: Select existing account from dropdown
   - **Option 2**: Check "Create new account" and enter account details
   - Enter amount and submit
   - Watch the backend console for SQL-equivalent logs!
3. **Make Payment**:
   - Choose source account (Wallet/Bank/Credit)
   - Enter recipient name
   - Enter amount
   - Submit (balance will be deducted or credit used will increase)
4. **View Transactions**:
   - See all transaction history sorted by date
   - Click "Edit" to modify transaction details (updates balance if amount changed)
   - Click "Delete" to remove transaction (reverses balance changes)

### Optional: Seed Sample Data

To create some initial sample data, run:

```bash
npm run seed
```

This will create:
- A sample wallet ($1000)
- A sample bank account ($5000)
- A sample credit card ($10,000 limit, $2000 used)

## 🛠️ Tech Stack

- **Frontend**: React 18, Axios, Bootstrap 5, React Bootstrap
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Development**: Nodemon (auto-restart)

## 📝 Notes

- The application creates accounts automatically when you add money to a new account
- Deleting a payment transaction reverses the balance change
- Credit cards work differently: adding money reduces `usedAmount`, paying increases `usedAmount`
- All MongoDB operations are logged to the console with SQL-equivalent syntax for learning

## 🐛 Troubleshooting

### MongoDB Connection Error
- Make sure MongoDB is running: `mongod` or check service status
- Verify connection string in `server/.env`

### Port Already in Use
- Backend: Change `PORT` in `.env` file
- Frontend: React will prompt to use a different port

### CORS Issues
- Backend has CORS enabled for `localhost:3000`
- If using different port, update CORS settings in `server/server.js`

## 📄 License

This project is created for educational purposes to demonstrate MERN stack and CRUD operations.

## 👨‍💻 Development

To contribute or modify:

1. Backend controllers are in `server/controllers/`
2. Frontend components are in `client/src/components/`
3. API service layer is in `client/src/services/api.js`

Enjoy building and learning! 🚀
