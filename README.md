# AstraVeda Medical Tourism Platform

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Setup**
   Create a `.env` file in the root directory with your database connection string:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/astraveda?schema=public"
   ```

3. **Database Setup**
   Generate the Prisma client:
   ```bash
   npx prisma generate
   ```
   Push the schema to your database (requires valid DATABASE_URL):
   ```bash
   npx prisma db push
   ```

4. **Run Development Server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) to view the site.

## Project Structure
- `src/app`: Next.js App Router pages.
- `src/components`: Reusable UI components.
- `prisma`: Database schema and configuration.
- `public`: Static assets.

## Features Implemented
- **Public Website**: Home page, Layouts.
- **Enquiry Form**: Multi-step treatment plan request.
- **Database Schema**: Complete schema for Patients, Cases, and CMS.
