# MalDrop

**MalDrop** is a modern, responsive web application for online delivery and shopping. It provides a seamless user experience, allowing users to browse products by category, manage their cart, and track orders in real time. The repository contains both the frontend React application and the backend API powered by NestJS.

## Features

- **Browse & Search:** Easily navigate through product categories and discover items.
- **Shopping Cart:** Add, remove, and manage items in your cart effortlessly.
- **Checkout Process:** Smooth and intuitive checkout flow with authentication protection.
- **Order Tracking:** Real-time order tracking using WebSocket integration (Socket.io).
- **Authentication:** Secure login and registration for personalized experiences.
- **Location-Based Services:** Location gate ensuring delivery is available in the user's area.

## Tech Stack

### Frontend
- **Framework:** [React 18](https://reactjs.org/)
- **Build Tool:** [Vite](https://vitejs.dev/)
- **Routing:** [React Router v6](https://reactrouter.com/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Real-Time Communication:** [Socket.io Client](https://socket.io/)

### Backend (maldrop-api)
- **Framework:** [NestJS](https://nestjs.com/)
- **ORM:** [Prisma](https://www.prisma.io/)
- **Language:** TypeScript

## Getting Started

### Prerequisites

- Node.js (v16 or higher recommended)
- npm or yarn
- Database (depending on Prisma configuration, e.g., PostgreSQL or MySQL)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/melvinocta103-cloud/MalDrop.git
   cd maldrop
   ```

2. **Frontend Setup:**
   ```bash
   # In the root directory (maldrop)
   npm install
   ```

3. **Backend Setup:**
   ```bash
   cd maldrop-api
   npm install
   ```

### Running the Application

1. **Start the Backend API:**
   ```bash
   cd maldrop-api
   # Run Prisma migrations if necessary
   npx prisma migrate dev
   # Start the NestJS server
   npm run start:dev
   ```

2. **Start the Frontend Development Server:**
   ```bash
   # Open a new terminal and navigate to the root directory (maldrop)
   npm run dev
   ```

The frontend will be available at `http://localhost:5173/`, and it will communicate with the NestJS API.

## Building for Production

**Frontend:**
```bash
npm run build
```

**Backend:**
```bash
cd maldrop-api
npm run build
```

## License

This project is licensed under the MIT License.
