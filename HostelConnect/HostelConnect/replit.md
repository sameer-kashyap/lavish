# Overview

This is a hostel management system for "bedd.in" - a comprehensive web application designed to streamline hostel operations and provide students with a user-friendly dashboard to access all hostel services. The system features a React frontend with shadcn/ui components for the user interface, an Express.js backend API, and PostgreSQL database with Drizzle ORM for data management.

The application provides students with essential hostel services including profile management, room details, payment processing, food menu viewing, complaint submission, and laundry request management. The system is built with modern web technologies and follows a clean, mobile-friendly design approach.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The client-side application is built using **React 18** with TypeScript and follows a modern component-based architecture:

- **Component Library**: shadcn/ui components built on top of Radix UI primitives for accessibility and customization
- **Styling**: Tailwind CSS with CSS custom properties for theming and responsive design
- **State Management**: React Query (@tanstack/react-query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe forms
- **Authentication**: JWT-based authentication with token storage in localStorage
- **File Uploads**: Custom FileUpload component with drag-and-drop support

The frontend follows a feature-based folder structure with reusable UI components, custom hooks, and page-specific components.

## Backend Architecture

The server-side application uses **Express.js** with TypeScript and implements a RESTful API design:

- **Framework**: Express.js with middleware for JSON parsing, CORS, and request logging
- **Authentication**: JWT tokens with bcrypt for password hashing
- **File Handling**: Multer middleware for handling file uploads with validation
- **Database Layer**: Drizzle ORM with connection pooling for PostgreSQL operations
- **API Structure**: Route-based organization with middleware for authentication and error handling

## Data Storage Solutions

**Database**: PostgreSQL as the primary database with the following key design decisions:

- **ORM**: Drizzle ORM chosen for type-safe database operations and schema management
- **Connection**: Neon serverless PostgreSQL with connection pooling for scalability
- **Schema Design**: Relational model with proper foreign key relationships between users, rooms, complaints, payments, etc.
- **File Storage**: Local file system storage for uploaded documents (profile pictures, payment proofs, etc.)

Key database tables include:
- Users (student profiles and authentication)
- Rooms (hostel room management)
- Complaints (student complaint tracking)
- Payments (payment history and verification)
- Laundry Requests (laundry service management)
- Food Menu (daily meal information)

## Authentication and Authorization

**JWT-based Authentication System**:
- Stateless authentication using JSON Web Tokens
- Password hashing with bcrypt for secure storage
- Token-based API protection with middleware
- Client-side token management with automatic logout on expiration
- Role-based access control for different user types

## External Dependencies

### Third-party Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Font Services**: Google Fonts integration for typography (Inter, DM Sans, Fira Code, Geist Mono)

### Key NPM Packages
- **UI Framework**: React 18 with TypeScript support
- **Component Library**: Radix UI primitives for accessible components
- **Styling**: Tailwind CSS with class-variance-authority for component variants
- **Database**: Drizzle ORM with Neon serverless PostgreSQL driver
- **Authentication**: bcrypt for password hashing, jsonwebtoken for JWT handling
- **File Upload**: multer for handling multipart/form-data
- **HTTP Client**: Fetch API with custom wrapper for API requests
- **State Management**: TanStack Query for server state caching and synchronization

### Development Tools
- **Build Tool**: Vite for fast development and optimized production builds
- **TypeScript**: Full TypeScript support across frontend and backend
- **ESBuild**: For server-side bundling in production
- **PostCSS**: For CSS processing with Tailwind CSS

### Deployment Configuration
The application is configured for Replit deployment with:
- Development server setup with hot module replacement
- Production build process with static file serving
- Environment variable management for database connections
- File upload directory management for user-generated content