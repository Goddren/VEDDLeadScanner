# LeadPulse - Social Network Lead Generation Platform

## Overview
LeadPulse is a social network lead generation platform that helps users build leads for clients in any niche by scanning the followers of leaders on Facebook, LinkedIn, and X (Twitter). It features outreach tracking via DMs and comments, and a confidence-based lead scoring system.

## Tech Stack
- **Frontend**: React + TypeScript, Vite, TailwindCSS, Shadcn UI components, Wouter routing, TanStack React Query
- **Backend**: Express.js, Node.js
- **Database**: PostgreSQL with Drizzle ORM
- **Styling**: Tailwind CSS with custom design tokens in index.css

## Project Structure
```
client/src/
  App.tsx - Main layout with sidebar + routing
  components/
    app-sidebar.tsx - Navigation sidebar
    theme-provider.tsx - Light/dark mode
    theme-toggle.tsx - Theme switch button
    ui/ - Shadcn components
  pages/
    dashboard.tsx - Overview with stats & quick actions
    campaigns.tsx - Campaign list + create dialog
    campaign-detail.tsx - Single campaign with leaders & leads
    leads.tsx - Lead table with filtering
    lead-detail.tsx - Full lead profile with outreach
    outreach.tsx - All outreach messages
    analytics.tsx - Performance metrics & charts
server/
  index.ts - Express server setup
  routes.ts - API endpoints
  storage.ts - Database storage layer
  db.ts - Drizzle DB connection
  seed.ts - Initial seed data
shared/
  schema.ts - Drizzle schemas & TypeScript types
```

## Data Models
- **Campaigns**: Niche-based lead gen campaigns with platform selection
- **Leads**: Profiles with contact info, social URLs, confidence scores, grades (A+ to D)
- **Outreach Messages**: DMs, comments, connection requests tracked per lead
- **Niche Leaders**: Social media influencers whose followers are scanned

## API Routes
- `GET/POST /api/campaigns` - List/create campaigns
- `GET/PATCH /api/campaigns/:id` - Get/update campaign
- `GET/POST /api/leads` - List/create leads (filter by campaignId)
- `GET/PATCH /api/leads/:id` - Get/update lead
- `GET/POST /api/outreach` - List/create outreach messages (filter by leadId)
- `GET/POST /api/niche-leaders` - List/create niche leaders (filter by campaignId)
- `POST /api/niche-leaders/:id/scan` - Simulate scanning a leader's followers

## Key Features
1. Campaign management with niche targeting
2. Lead discovery via scanning niche leaders' followers
3. Multi-platform social profile aggregation
4. Confidence-based lead scoring (grades A+ through D)
5. Outreach tracking (DMs, comments, connection requests)
6. Analytics dashboard with grade distribution & pipeline view
7. Dark/light mode support

## Running
The app runs with `npm run dev` on port 5000. Database schema is pushed via `npm run db:push`.
