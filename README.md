# Store Rating Platform

A high-performance, full-stack store rating and management application built with a modern tech stack. The platform features role-based access control (RBAC), a premium OLED-inspired user interface, and secure session management.

## 🚀 Key Features

- **Role-Based Access Control (RBAC)**:
  - **System Admin**: Manage users, stores, and view platform-wide analytics.
  - **Store Owner**: Monitor store performance, track average ratings, and view customer feedback.
  - **User**: Discover stores via a premium Bento Grid layout, search by location/brand, and provide 1-5 star ratings with review history.
- **Premium UI/UX**:
  - Deep OLED luxury aesthetic with glassmorphic components.
  - Interactive "Bento Grid" for store discovery.
  - Aurora background animations and micro-transitions using Framer Motion.
  - Fully responsive design for mobile and desktop traversal.
- **Enterprise-Grade Security**:
  - Stateless JWT authentication via `HttpOnly` secure cookies.
  - Defensive headers for XSS and CSRF protection.
  - Complex password validation and strict data integrity schemes.

## 🛠️ Technology Stack

- **Frontend**: React 19, Vite, Tailwind CSS, Framer Motion, TanStack Query.
- **Backend**: Python, FastAPI, SQLAlchemy, Pydantic.
- **Database**: MySQL with Drizzle ORM (migrations) and SQLAlchemy (runtime).
- **Icons**: Lucide React.
- **Components**: Shadcn UI / Radix UI.

## 📁 Project Structure

```text
├── backend/            # FastAPI application logic and routes
├── client/             # React frontend (Vite project)
│   ├── src/
│   │   ├── _core/      # Authentication hooks and API wrappers
│   │   ├── components/ # Shared UI components
│   │   ├── pages/      # Role-specific dashboard layouts
│   │   └── lib/        # API client configuration
├── shared/             # Shared types and validation schemas
└── drizzle/            # Database schema migrations
```

## ⚙️ Setup & Installation

### Prerequisites
- Node.js (v18+)
- Python (3.9+)
- MySQL Instance

### 1. Database Configuration
1. Create a MySQL database named `store_rating`.
2. Configure your connection string in the `.env` file at the root:
   ```env
   DATABASE_URL="mysql://user:password@localhost:3306/store_rating"
   JWT_SECRET="your_secure_secret_key"
   ```

### 2. Backend Setup
```bash
cd backend
# Create and activate virtual environment
python -m venv venv
source venv/bin/activate # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the API server
python main.py
```

### 3. Frontend Setup
```bash
# From the root directory
pnpm install

# Start the development server
pnpm run dev
```

## 🔐 Security Considerations

The application implements a secure session lifecycle:
- Users log in and receive a signed JWT.
- Tokens are stored in **HttpOnly** cookies, preventing access via client-side JavaScript (mitigating XSS).
- **SameSite: Lax** is utilized to protect against CSRF attacks.
- On Logout, the browser context is forcefully purged to clear the BFCache and prevent unauthorized back-navigation.

-
Jay Zawar
