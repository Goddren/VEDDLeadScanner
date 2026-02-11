# VEDD Lead Scanner - Social Network Lead Generation Platform

## Overview
VEDD Lead Scanner is a social network lead generation platform that helps users build leads for clients in any niche by scanning the followers of leaders on Facebook, LinkedIn, X (Twitter), and Instagram. It features outreach tracking via DMs and comments, a confidence-based lead scoring system, AI-powered message generation, automation rules for auto-engagement, engagement event tracking, and social post monitoring for lead generation via comments, shares, and reactions.

## Tech Stack
- **Frontend**: React + TypeScript, Vite, TailwindCSS, Shadcn UI components, Wouter routing, TanStack React Query
- **Backend**: Express.js, Node.js
- **Database**: PostgreSQL with Drizzle ORM
- **AI**: OpenAI (via Replit AI Integrations, gpt-4o-mini model)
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
    lead-detail.tsx - Full lead profile with outreach + AI generation + engagement
    outreach.tsx - All outreach messages
    analytics.tsx - Performance metrics & charts
    scoring.tsx - Scoring algorithm explanation
    automation.tsx - Automation rules management
    social-posts.tsx - Social post monitoring for lead gen via engagement
    calendar.tsx - Activity calendar with platform matching recommendations
server/
  index.ts - Express server setup
  routes.ts - API endpoints (includes AI + automation + engagement + social posts)
  storage.ts - Database storage layer
  scoring.ts - 8-factor lead scoring algorithm
  db.ts - Drizzle DB connection
  seed.ts - Initial seed data
shared/
  schema.ts - Drizzle schemas & TypeScript types
```

## Data Models
- **Campaigns**: Niche-based lead gen campaigns with platform selection
- **Leads**: Profiles with contact info, social URLs (Facebook, LinkedIn, X, Instagram), confidence scores, grades (A+ to D)
- **Outreach Messages**: DMs, comments, connection requests tracked per lead
- **Niche Leaders**: Social media influencers whose followers are scanned
- **Social Posts**: Monitored social media posts with keyword tracking for lead discovery via comments/shares/likes
- **Automation Rules**: Trigger-based rules (new_lead, grade_threshold, post_engagement, keyword_comment) with actions (auto_dm, auto_comment, auto_like, auto_share, auto_follow)
- **Engagement Events**: Tracking likes, comments, shares, follows per lead with optional automation rule source

## API Routes
- `GET/POST /api/campaigns` - List/create campaigns
- `GET/PATCH /api/campaigns/:id` - Get/update campaign
- `GET/POST /api/leads` - List/create leads (filter by campaignId)
- `GET/PATCH /api/leads/:id` - Get/update lead
- `GET/POST /api/outreach` - List/create outreach messages (filter by leadId)
- `GET/POST /api/niche-leaders` - List/create niche leaders (filter by campaignId)
- `POST /api/niche-leaders/:id/scan` - Simulate scanning a leader's followers
- `POST /api/ai/generate-outreach` - AI-powered outreach message generation
- `GET/POST /api/automation-rules` - List/create automation rules
- `GET/PATCH/DELETE /api/automation-rules/:id` - Get/update/delete rule
- `POST /api/automation-rules/:id/fire` - Execute automation rule against matching leads
- `GET/POST /api/engagement-events` - List/create engagement events
- `GET /api/leads/:id/engagement-summary` - Get lead engagement metrics
- `GET/POST /api/social-posts` - List/create monitored social posts
- `GET/PATCH/DELETE /api/social-posts/:id` - Get/update/delete social post
- `POST /api/social-posts/:id/scan` - Scan post engagement for leads
- `GET /api/calendar-activity` - Aggregated activity data by date and per-lead platform stats

## Key Features
1. Campaign management with niche targeting
2. Lead discovery via scanning niche leaders' followers
3. Lead discovery via social post engagement (comments, shares, likes, reposts)
4. Multi-platform social profile aggregation
5. Confidence-based lead scoring (grades A+ through D) with 8-factor algorithm (social presence: LinkedIn 5, Twitter 4, Facebook 3, Instagram 3)
6. Outreach tracking (DMs, comments, connection requests)
7. Analytics dashboard with grade distribution & pipeline view
8. AI-powered outreach message generation (personalized by lead profile & campaign context)
9. Automation rules with trigger/action system and template variables
10. Keyword-based comment automation triggers
11. Engagement event tracking (likes, comments, shares, follows)
12. Social post monitoring with keyword filtering
13. Activity Calendar with platform matching - analyzes past engagement to recommend best platform per lead
14. Dark/light mode support

## Running
The app runs with `npm run dev` on port 5000. Database schema is pushed via `npm run db:push`.

## Recent Changes (Feb 2026)
- Added Instagram as 4th social platform throughout the entire app (schema, scoring, frontend, seed data)
- Updated lead schema with instagramUrl field, scoring algorithm distributes 15 social presence points: LinkedIn 5, Twitter 4, Facebook 3, Instagram 3
- All frontend pages updated with Instagram icon (SiInstagram from react-icons/si), platform selectors, and display
- Calendar activity endpoint and page updated with Instagram platform stats
- Added Activity Calendar page with monthly heatmap, platform breakdown, and per-lead platform recommendations
- Added GET /api/calendar-activity endpoint aggregating engagement events + outreach by date and platform
- Added social post monitoring for lead generation via comments, shares, and reactions
- Added keyword_comment automation trigger type for keyword-based comment detection
- Added Social Posts page with post management, keyword filtering, and engagement scanning
- Added AI outreach message generation using OpenAI gpt-4o-mini via Replit AI Integrations
- Added automation rules system with CRUD + fire/execute functionality
- Added engagement events tracking with per-lead summary
- Updated lead detail page with "Generate with AI" button and engagement activity card
- Created Automation page with rules table, create dialog, and test-fire capability
