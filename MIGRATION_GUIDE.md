# Migration Guide

Since the automated environment setup failed (Node.js/npm not found), please follow these steps to complete the migration manually.

## 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) installed on your machine.

## 2. Setup Environment Variables
1.  Copy `.env.example` to `.env`:
    ```bash
    cp .env.example .env
    ```
2.  Open `.env` and fill in your Supabase and MySQL credentials.

## 3. Install Dependencies
Run the following command in the project root:
```bash
npm install mysql2 dotenv @supabase/supabase-js
```

## 4. Run Migration Script
Execute the migration script:
```bash
npx ts-node scripts/migrate_data.ts
```

## 5. Start the Frontend
1.  Navigate to the `web` directory:
    ```bash
    cd web
    ```
2.  Install frontend dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```
