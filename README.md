# RiyadaX - Modern Educational Web Platform

A comprehensive educational platform for IELTS, SAT, and AP exam preparation with practice questions, progress tracking, leaderboards, and accountability features.

## Features

- ✅ **Exam-Specific Zones**: Separate sections for IELTS, SAT, and AP with isolated data
- ✅ **Practice System**: Multiple question types (Multiple Choice, Short Answer, Essay, Speaking)
- ✅ **Progress Tracking**: Detailed analytics with charts and performance insights
- ✅ **Leaderboards**: Peer comparison separated by exam type
- ✅ **Financial Accountability**: Test scheduling with optional penalty fees
- ✅ **Focus Time Tracking**: Athlio integration for study time tracking
- ✅ **Speaking Sessions**: IELTS speaking practice with recording
- ✅ **Personal Scores**: Track individual exam scores (e.g., IELTS band scores)
- ✅ **Admin Panel**: Manage questions without coding

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: Prisma with SQLite (easily switchable to PostgreSQL)
- **Authentication**: NextAuth.js
- **Charts**: Recharts
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and add:
```
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here
DATABASE_URL="file:./dev.db"
```

3. Set up the database:
```bash
npx prisma generate
npx prisma db push
```

4. Create an admin user (optional):
You can use Prisma Studio to manually create an admin user:
```bash
npx prisma studio
```

Or create one through the signup API and manually update the role to "admin" in the database.

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   ├── dashboard/         # User dashboard
│   ├── exam/              # Exam-specific zones
│   │   └── [examType]/    # Dynamic routes for IELTS/SAT/AP
│   └── admin/             # Admin panel
├── components/            # Reusable components
├── lib/                   # Utilities and configurations
├── prisma/                # Database schema
└── types/                 # TypeScript type definitions
```

## Key Features Explained

### Exam Zones
Each exam type (IELTS, SAT, AP) has its own zone with:
- Separate practice questions
- Isolated progress tracking
- Exam-specific leaderboards
- Focus time tracking per exam

### Practice System
- Multiple question types support
- Instant feedback with explanations
- Timed practice sessions
- Performance analytics

### Admin Panel
Access at `/admin` (admin role required)
- Add/Edit/Delete questions
- Categorize by exam and topic
- Set difficulty levels
- No coding required

### Financial Accountability
- Students can schedule tests
- Optional financial commitment
- Automatic penalty tracking for missed tests
- Transparent policy page

## Database Schema

The platform uses Prisma with the following main models:
- `User`: User accounts with exam preferences and scores
- `Question`: Practice questions with metadata
- `PracticeSession`: Completed practice sessions
- `TestSchedule`: Scheduled tests with accountability
- `FocusTime`: Athlio-integrated focus time tracking
- `SpeakingSession`: IELTS speaking practice sessions

## Production Deployment

1. Update `.env` with production values
2. Switch to PostgreSQL for production:
   - Update `prisma/schema.prisma` datasource
   - Update `DATABASE_URL` in `.env`
3. Run migrations: `npx prisma migrate deploy`
4. Build: `npm run build`
5. Start: `npm start`

## License

Private - All rights reserved
