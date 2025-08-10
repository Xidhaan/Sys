# 3S Lounge Digital Menu System

## Overview

This is a full-stack web application for a restaurant digital menu system where customers can scan QR codes to browse the menu and place orders. The system includes both a customer-facing menu interface and an admin panel for restaurant staff to manage menu items, orders, and track business metrics. Built with React, TypeScript, Express.js, and PostgreSQL.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens for brand colors (brown theme)
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **API Design**: RESTful API with JSON responses
- **Authentication**: Express sessions with connect-pg-simple for PostgreSQL session storage
- **Password Security**: bcryptjs for password hashing
- **Validation**: Zod schemas for request/response validation
- **Development**: Hot module replacement via Vite integration

### Database Architecture
- **Database**: PostgreSQL with Neon serverless
- **ORM**: Drizzle ORM with TypeScript-first schema definitions
- **Schema Design**:
  - Categories table for menu organization
  - Menu items with pricing, descriptions, and stock status
  - Orders with JSON-stored line items and status tracking
  - Admin users with credential storage
- **Migrations**: Drizzle Kit for schema migrations

### Key Design Patterns
- **Shared Schema**: Common TypeScript types between client and server in `/shared` directory
- **Repository Pattern**: Database storage abstraction layer with interface definitions
- **Component Composition**: Reusable UI components with consistent design system
- **Query Invalidation**: Automatic cache updates for real-time order management

### Order Management System
- **Order Flow**: Cart → Order submission → Status tracking (received → in-progress → completed)
- **Order Types**: Dine-in (with table numbers) and takeout options
- **Real-time Updates**: Admin panel shows live order status with mutation-based updates

### Security Architecture
- **Session Management**: Secure HTTP-only cookies with PostgreSQL session store
- **CSRF Protection**: Built-in with session middleware
- **Input Validation**: Comprehensive Zod schemas for all API endpoints
- **Authentication Middleware**: Route-level protection for admin endpoints

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL serverless database connection
- **drizzle-orm**: TypeScript ORM for database operations
- **@tanstack/react-query**: Server state management and caching
- **express-session**: Session management with PostgreSQL storage
- **bcryptjs**: Password hashing and verification

### UI and Styling
- **@radix-ui/***: Headless UI components for accessibility
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe component variants
- **lucide-react**: Icon library

### Development Tools
- **vite**: Fast build tool and development server
- **typescript**: Type safety across the entire stack
- **tsx**: TypeScript execution for development
- **esbuild**: Fast bundling for production builds

### Third-party Integrations
- **Replit**: Platform-specific plugins for development environment
- **WebSocket Support**: Via ws package for Neon database connections
- **Font Loading**: Google Fonts (Inter) for typography

### Session Storage
- **connect-pg-simple**: PostgreSQL session store for persistent authentication
- **Database Sessions**: Automatic session table creation and management