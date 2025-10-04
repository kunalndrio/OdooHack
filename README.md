# Expense Management System

A full-stack MERN application for managing company expenses with role-based access control, sequential approval workflows, multi-currency support, and OCR receipt scanning.

## Features

### Core Functionality
- **Role-Based Access Control**: Three user roles (Employee, Manager, Admin) with specific permissions
- **Expense Submission**: Employees can submit expense claims with receipts
- **Sequential Approval Workflow**: Configurable multi-level approval process
- **Multi-Currency Support**: Automatic currency conversion to company default currency
- **OCR Receipt Scanning**: Upload receipt images to auto-extract expense details

### User Roles

#### Employee
- Submit expense claims
- View personal expense history
- Track approval status

#### Manager
- Approve/reject expenses from team members
- View team expense history
- See expenses with currency conversion

#### Admin
- Full user management (create, view, edit users)
- Configure approval workflows
- View all company expenses
- Manage approval rules

## Tech Stack

### Backend
- **Node.js** & **Express.js**: Server framework
- **MongoDB** & **Mongoose**: Database and ODM
- **JWT**: Authentication
- **Multer**: File upload handling
- **OCR.space API**: Receipt text extraction
- **ExchangeRate API**: Currency conversion

### Frontend
- **React.js**: UI framework
- **Redux Toolkit**: State management
- **React Router**: Navigation
- **Axios**: HTTP client
- **Tailwind CSS**: Styling
- **date-fns**: Date formatting

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

1. Navigate to server directory:
\`\`\`bash
cd server
\`\`\`

2. Install dependencies:
\`\`\`bash
npm install
\`\`\`

3. Create `.env` file:
\`\`\`env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/expense-management
JWT_SECRET=your_jwt_secret_key_here
OCR_API_KEY=your_ocr_api_key_here
\`\`\`

4. Start the server:
\`\`\`bash
npm run dev
\`\`\`

### Frontend Setup

1. Navigate to client directory:
\`\`\`bash
cd client
\`\`\`

2. Install dependencies:
\`\`\`bash
npm install
\`\`\`

3. Create `.env` file:
\`\`\`env
REACT_APP_API_URL=http://localhost:5000/api
\`\`\`

4. Start the development server:
\`\`\`bash
npm start
\`\`\`

## Usage

### First Time Setup

1. **Create Company**: Visit `/signup` to create the first admin account and company
   - Select your country to set the default currency
   - This creates the admin user and company

2. **Configure Approval Workflow** (Admin):
   - Go to Admin Dashboard → Approval Rules
   - Create a sequential approval rule
   - Select managers in the order they should approve expenses

3. **Add Users** (Admin):
   - Go to Admin Dashboard → User Management
   - Create employees and managers
   - Assign managers to employees

### Submitting Expenses (Employee)

1. Click "Submit New Expense"
2. **Option 1**: Upload receipt image for auto-extraction
   - Click "Choose File" in the scan section
   - Wait for OCR processing
   - Review and adjust extracted data
3. **Option 2**: Manually enter expense details
4. Submit the expense

### Approving Expenses (Manager)

1. View "Pending Approvals" tab
2. Review expense details (with currency conversion if applicable)
3. Click "Approve" or "Reject"
4. Add optional comment
5. Submit decision

### Managing System (Admin)

**User Management**:
- Create new users with roles
- Assign managers to employees
- View all company users

**Approval Rules**:
- Create sequential approval workflows
- Activate/deactivate rules
- View approval sequences

**Expense Overview**:
- View all company expenses
- See converted amounts in default currency
- Track approval status

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create company and admin
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `GET /api/auth/countries` - Get countries with currencies

### Users (Admin Only)
- `POST /api/users` - Create user
- `GET /api/users` - Get all users
- `GET /api/users/:userId` - Get user by ID
- `PUT /api/users/:userId` - Update user
- `DELETE /api/users/:userId` - Delete user
- `GET /api/users/managers/list` - Get all managers

### Expenses
- `POST /api/expenses` - Submit expense
- `GET /api/expenses/my-expenses` - Get personal expenses
- `GET /api/expenses/team-expenses` - Get team expenses (Manager)
- `GET /api/expenses/pending-approval` - Get pending approvals (Manager)
- `GET /api/expenses/all` - Get all expenses (Admin)
- `GET /api/expenses/:expenseId` - Get expense by ID
- `PUT /api/expenses/:expenseId/approve` - Approve expense
- `PUT /api/expenses/:expenseId/reject` - Reject expense
- `POST /api/expenses/scan-receipt` - OCR receipt scanning

### Approval Rules (Admin)
- `POST /api/approval-rules` - Create approval rule
- `GET /api/approval-rules` - Get all rules
- `GET /api/approval-rules/active` - Get active rule
- `GET /api/approval-rules/:ruleId` - Get rule by ID
- `PUT /api/approval-rules/:ruleId` - Update rule
- `DELETE /api/approval-rules/:ruleId` - Delete rule
- `PATCH /api/approval-rules/:ruleId/toggle` - Toggle rule status

## Database Schema

### Company
- name: String
- defaultCurrency: String

### User
- name: String
- email: String (unique)
- password: String (hashed)
- role: Enum ['Employee', 'Manager', 'Admin']
- company: ObjectId (ref: Company)
- manager: ObjectId (ref: User)

### Expense
- submittedBy: ObjectId (ref: User)
- amount: Number
- currency: String
- category: Enum
- description: String
- expenseDate: Date
- status: Enum ['Pending', 'Approved', 'Rejected']
- approvers: Array of approval objects
- receiptImageUrl: String
- currentApproverIndex: Number

### ApprovalRule
- company: ObjectId (ref: Company)
- name: String
- type: Enum ['Sequential', 'Conditional']
- sequence: Array of ObjectId (ref: User)
- conditions: Object
- isActive: Boolean

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Role-based authorization middleware
- Protected API routes
- Input validation
- File upload restrictions (size, type)

## Currency Conversion

The system automatically converts foreign currency expenses to the company's default currency for managers and admins using the ExchangeRate API. The original amount and currency are preserved, with the converted amount shown separately.

## OCR Receipt Scanning

The OCR feature uses OCR.space API to extract:
- Amount
- Date
- Merchant name
- Description

The extracted data auto-fills the expense form, which users can review and adjust before submission.

## Future Enhancements

- Email notifications for approvals
- Expense analytics and reporting
- Budget tracking and alerts
- Mobile app
- Advanced OCR with ML models
- Conditional approval rules
- Expense categories customization
- Receipt image storage (cloud)
- Export to CSV/PDF
- Audit logs

## License

MIT

## Support

For issues or questions, please open an issue on the repository.
