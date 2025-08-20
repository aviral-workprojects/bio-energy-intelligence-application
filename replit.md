# BIA - Bio-energy Intelligence Application

## Overview

BIA (Bio-energy Intelligence Application) is a premium AI-powered web platform that helps organizations track waste contributions, calculate bio-energy feasibility, and maximize ROI while creating a sustainable future. The application serves entities like societies, industrial organizations, and municipalities by providing comprehensive waste-to-energy tracking and analysis capabilities.

The platform features real-time waste logging, feasibility calculations, energy generation analytics, impact visualization, and AI-powered insights to optimize waste-to-energy conversion processes.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Components**: Radix UI primitives with custom shadcn/ui components
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for client-side routing
- **Forms**: React Hook Form with Zod validation
- **Charts**: Chart.js for data visualization
- **Maps**: Leaflet for interactive mapping features

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL (configured for Neon serverless)
- **Authentication**: Replit's OpenID Connect (OIDC) authentication system
- **Session Management**: Express sessions with PostgreSQL storage
- **API**: RESTful endpoints with JSON responses

### Data Storage Solutions
- **Primary Database**: PostgreSQL with Drizzle ORM schema
- **Session Storage**: PostgreSQL table for Express sessions
- **Key Entities**:
  - Users (Replit auth integration)
  - Entities (organizations using the platform)
  - Waste logs (tracking waste contributions)
  - Feasibility calculations (ROI and energy analysis)
  - Indian cities reference data
  - Waste facilities mapping

### Authentication and Authorization
- **Identity Provider**: Replit OIDC for user authentication
- **Session Management**: Secure HTTP-only cookies with PostgreSQL storage
- **Authorization**: User-based access control with entity ownership validation
- **Security**: CSRF protection via session-based authentication

## External Dependencies

### Third-party Services
- **Replit Authentication**: OpenID Connect integration for user identity
- **Neon Database**: Serverless PostgreSQL hosting
- **WebSocket Support**: For real-time database connections via Neon

### External APIs and Libraries
- **Mapping**: Leaflet.js for interactive maps
- **Charts**: Chart.js for data visualization
- **UI Components**: Radix UI for accessible component primitives
- **Validation**: Zod for runtime type validation
- **Database**: Drizzle ORM with PostgreSQL driver
- **Styling**: Tailwind CSS with class variance authority for component variants

### Development Tools
- **Build System**: Vite with React plugin
- **TypeScript**: Full type safety across frontend and backend
- **Replit Integration**: Cartographer for development environment integration
- **Error Handling**: Runtime error overlay for development