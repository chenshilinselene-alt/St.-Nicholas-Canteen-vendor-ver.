# St. Nicholas Canteen - Vendor Dashboard

## Overview

St. Nicholas Canteen is a React-based vendor dashboard application for managing school canteen orders. The system allows vendors to track orders, view earnings, and manage their menu items through a modern web interface. It features real-time order tracking, vendor-specific analytics, and a comprehensive order management system designed for school canteen operations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

The application uses a modern React stack with TypeScript:

- **Framework**: React 18 with TypeScript for type safety
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Build Tool**: Vite for development and production builds

The frontend follows a component-based architecture with pages organized under `/pages` and reusable components in `/components`. The application supports both desktop and mobile layouts with responsive design.

### Backend Architecture

The backend is built with Express.js and follows a REST API pattern:

- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints for vendors, menu items, and orders
- **Storage Layer**: Abstracted storage interface with in-memory implementation
- **Development**: Hot reload with custom Vite integration for full-stack development

The server implements middleware for request logging, error handling, and JSON parsing. Routes are organized in a dedicated routes module that handles all API endpoints.

### Data Storage Solutions

The application uses a flexible storage architecture:

- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema**: Shared schema definitions between frontend and backend
- **Migrations**: Drizzle Kit for database migrations and schema management
- **Validation**: Zod schemas for runtime type validation and API contracts

The storage layer includes an abstracted interface (`IStorage`) with current in-memory implementation, allowing for easy migration to database persistence. The schema includes vendors, menu items, and orders with proper relationships.

### Authentication and Authorization

Currently, the application does not implement authentication or authorization mechanisms. All endpoints are publicly accessible, making it suitable for internal canteen management systems or development environments.

### External Service Integrations

- **Database Provider**: Neon Database (PostgreSQL) for production data persistence
- **Fonts**: Google Fonts integration for typography
- **Development Tools**: Replit-specific plugins for development environment integration

The application is configured to work within the Replit development environment with specialized build and deployment configurations.

## External Dependencies

### Database and ORM
- **@neondatabase/serverless**: Serverless PostgreSQL driver for Neon Database
- **drizzle-orm**: Type-safe ORM for database operations
- **drizzle-kit**: Database migration and schema management tools

### UI and Styling
- **@radix-ui/react-***: Comprehensive set of accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **lucide-react**: Modern icon library

### State Management and HTTP
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight React router
- **zod**: Runtime type validation

### Development and Build Tools
- **vite**: Fast build tool and development server
- **typescript**: Static type checking
- **tsx**: TypeScript execution for Node.js
- **esbuild**: Fast JavaScript bundler for production builds