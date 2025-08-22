# Social Profit Meter

## Overview

The Social Profit Meter is a React-based web application that calculates and visualizes how much money social media platforms earn from user engagement. The app allows users to input their daily usage across various social media platforms (Instagram, Facebook, TikTok, YouTube, Snapchat, X) and displays real-time calculations of the revenue generated from their attention. It features an interactive calendar view showing daily earnings and provides insights into the monetary value of user data and engagement.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript in a Vite-powered single-page application
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management with custom query client configuration
- **UI Framework**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **Build Tool**: Vite with custom configuration for development and production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js server framework using ES modules
- **Database ORM**: Drizzle ORM configured for PostgreSQL with Neon Database serverless driver
- **Session Management**: PostgreSQL-based sessions using connect-pg-simple
- **API Structure**: RESTful API with `/api` prefix for all backend routes
- **Development Setup**: TSX for TypeScript execution in development with hot reload capabilities

### Data Storage Solutions
- **Primary Database**: PostgreSQL via Neon Database serverless connection
- **Schema Management**: Drizzle Kit for database migrations and schema evolution
- **Session Storage**: PostgreSQL-backed session store for user authentication state
- **Local Storage**: Browser localStorage for persisting user input data and app state

### Authentication and Authorization
- **Session-based Authentication**: Express sessions stored in PostgreSQL with configurable session lifetime
- **User Management**: Basic user model with username/password authentication in shared schema
- **Authorization Pattern**: Session-based route protection with middleware validation

### External Dependencies
- **Database Provider**: Neon Database for managed PostgreSQL hosting
- **UI Components**: Radix UI ecosystem for accessible, unstyled components
- **Styling**: Tailwind CSS with custom design system and CSS variables
- **Form Handling**: React Hook Form with Zod schema validation
- **Date Utilities**: date-fns for date manipulation and formatting
- **Icons**: Lucide React for consistent iconography
- **Development Tools**: ESBuild for production bundling, TypeScript for type safety

The application follows a clean separation between client and server code, with shared TypeScript schemas for type safety across the full stack. The architecture supports both development and production environments with appropriate tooling and optimizations for each.