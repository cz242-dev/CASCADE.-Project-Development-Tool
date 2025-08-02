# Cascade Methodology Tracker

## Overview

This is a full-stack web application implementing the Cascade Development Methodology - a systematic 15-level approach that transforms user problems into concrete solutions through progressive refinement. The application provides an interactive project management dashboard where teams can create projects, track cascade items across all 15 levels, and visualize their progress through the methodology.

The Cascade Methodology flows from strategic foundation (User → Problem, Project → Goal) through planning and architecture phases, down to implementation and resolution levels (Bug → Fix). Each level represents a transformation of the previous level's output into a more concrete, actionable form.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Framework**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation resolvers

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints for projects and cascade items CRUD operations
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Session Management**: Express sessions with PostgreSQL store (connect-pg-simple)

### Data Storage Solutions
- **Primary Database**: PostgreSQL via Neon serverless
- **Schema Design**: Three main entities:
  - Users: Authentication and user management
  - Projects: Top-level containers for cascade workflows
  - Cascade Items: Individual items within the 15-level hierarchy with parent-child relationships
- **Migrations**: Drizzle Kit for schema management and migrations

### Core Features
- **15-Level Cascade Structure**: Each level has specific fields, validation, and progression logic
- **Hierarchical Item Management**: Parent-child relationships between cascade levels
- **Project Dashboard**: Visual progress tracking with completion percentages
- **Interactive UI**: Modal-based item creation/editing with level-specific forms
- **Progress Visualization**: Color-coded levels with gradient indicators

### Advanced Features (Added August 2025)
- **Real-time Collaboration**: WebSocket-based live updates, cursor tracking, and team presence indicators
- **Advanced Analytics Dashboard**: Project health scores, velocity tracking, completion metrics, and bottleneck analysis
- **AI-Powered Insights**: Automated risk assessments, productivity recommendations, and predictive analytics
- **External Integrations**: GitHub, Jira, and Slack synchronization with automated workflow triggers
- **Team Management**: Multi-user collaboration with role-based access and activity feeds
- **Smart Recommendations**: ML-driven project optimization suggestions and resource allocation insights

### Authentication and Authorization
- **Session-based Authentication**: Using Express sessions stored in PostgreSQL
- **Password Security**: Planned implementation for user authentication
- **Project Isolation**: Items are scoped to specific projects with proper access control

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **@neondatabase/serverless**: Neon's serverless database driver with WebSocket support

### UI and Styling
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **Radix UI**: Accessible component primitives for complex UI interactions
- **Lucide React**: Icon library for consistent iconography
- **Class Variance Authority**: Type-safe component variants
- **Embla Carousel**: Carousel component for enhanced UX

### Development Tools
- **Vite**: Fast build tool with HMR and TypeScript support
- **ESBuild**: Fast bundler for production builds
- **TSX**: TypeScript execution for development server
- **Drizzle Kit**: Database schema management and migration tool

### Validation and Forms
- **Zod**: Schema validation library for type-safe data validation
- **React Hook Form**: Performant form handling with minimal re-renders
- **Drizzle Zod**: Integration between Drizzle schemas and Zod validation

### Utility Libraries
- **Date-fns**: Date manipulation and formatting
- **clsx & tailwind-merge**: Conditional CSS class composition
- **nanoid**: Unique ID generation for entities

The application follows a modern full-stack architecture with clear separation between client and server concerns, type safety throughout the stack, and scalable patterns for managing complex hierarchical data structures.