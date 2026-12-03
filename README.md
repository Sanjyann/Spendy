# Spendy – Personal Expense Tracker

Spendy is a personal expense tracking application that helps users manage their daily expenses and keep track of their spending. The main goal of this project is to make it easier to record expenses, organise transactions, and understand where money is being spent.

I built this project to improve my practical skills in frontend development, backend development, database management, and authentication.

## Features

- **User Registration and Login** – Create an account and log in securely.
- **Dashboard** – View an overview of income, expenses, and balance.
- **Add Expenses** – Record daily expenses with details.
- **Manage Transactions** – View, update, and delete transactions.
- **Categories** – Organise expenses into different categories.
- **Expense History** – Keep track of previous transactions.
- **Data Storage** – Store user and transaction information in a MySQL database.
- **JWT Authentication** – Protect user accounts and authenticated routes.

## Technologies Used

| Technology         | Purpose              |
| ------------------ | -------------------- |
| React.js           | Frontend development |
| JavaScript         | Application logic    |
| Python             | Backend development  |
| Flask              | Backend API          |
| MySQL              | Database management  |
| JWT                | User authentication  |
| CSS / Tailwind CSS | Styling              |
| Git & GitHub       | Version control      |

## Project Structure

```text
Spendy/
│
├── frontend/          # React application
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── assets/
│   │   └── ...
│   └── package.json
│
├── backend/           # Python Flask application
│   ├── routes/
│   ├── models/
│   ├── ...
│   └── app.py
│
├── .gitignore
└── README.md
```

_Note: This is an example structure. Update it to match your actual project folders._

## What I Learned

While working on Spendy, I got practical experience with:

- Building user interfaces using React.
- Connecting a React frontend with a Python Flask backend.
- Creating and working with REST APIs.
- Storing and retrieving data using MySQL.
- Understanding database relationships and queries.
- Implementing JWT-based authentication.
- Managing project files and dependencies.
- Using Git and GitHub to track and manage code changes.
- Understanding how frontend, backend, and database work together.

## How to Run the Project

### 1. Clone the repository

```bash
git clone https://github.com/Sanjyann/Spendy.git
cd Spendy
```

### 2. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

### 3. Start the backend

Open another terminal:

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start Flask using the project's configured entry point.

### 4. Database Setup

- Install and start MySQL.
- Create the Spendy database.
- Configure your database credentials in the backend environment file.
- Run any required database setup or migration commands.

## Future Improvements

- Monthly and yearly expense reports.
- Better charts and spending analysis.
- Budget setting and tracking.
- Export transactions to CSV or PDF.
- Improved dashboard and user experience.

---

**This is an ongoing learning project.** I plan to keep improving it as I learn more about web development and backend technologies.
