# MyMoney Pro Clone

A lightweight web-based clone of the MyMoney Pro application, built using HTML, CSS, and Vanilla JavaScript. This application helps you track your income, expenses, and transfers, providing visual insights and multi-year comparisons.

## Features

- **Dashboard**: Get a quick overview of your total income, total expenses, and current balance, along with a list of recent transactions.
- **Transactions Management**: Add, view, and manage all your financial transactions. Supports Income, Expense, and Transfer transaction types.
- **Multi-Year Reports**: Visualize your financial data over multiple years using interactive charts powered by Chart.js. Filter by income or expense.
- **Settings**: Easily manage your custom accounts and categories.
- **Import / Export**: Export your transaction data to a CSV file, or import an existing MyMoney Pro compatible CSV file to seamlessly migrate your data.

## Technology Stack

- **Frontend Core**: HTML5, CSS3, Vanilla JavaScript
- **Typography**: Google Fonts (Inter)
- **Data Visualization**: Chart.js

## How to Run Locally

Since this is a client-side only web application without any backend dependencies, running it is simple:

1. Clone or download this repository to your local machine.
2. Navigate to the project directory.
3. Open `index.html` directly in any modern web browser (Chrome, Firefox, Safari, Edge).
   - *Optional:* For the best experience, you can serve it via a local development server (e.g., VS Code Live Server, or `npx serve`, or `python -m http.server`).

## Quick Start Guide

1. **Setup**: Go to the **Settings** tab to add your accounts (e.g., "Wallet", "Bank Account") and categories (e.g., "Salary", "Groceries").
2. **Add Transactions**: Click on "+ Add Transaction" in the Transactions tab to start recording your finances.
3. **Analyze**: Head over to the **Reports** tab to see how your income and expenses compare across different years and months.
4. **Data Portability**: Use the **Import/Export** button at the bottom of the sidebar to back up your data or load existing CSV records.
