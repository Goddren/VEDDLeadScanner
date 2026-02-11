import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export interface ScoreFactor {
  name: string;
  key: string;
  score: number;
  maxScore: number;
  description: string;
}

export interface ScoreBreakdown {
  factors: ScoreFactor[];
  totalScore: number;
  maxPossibleScore: number;
}

export const campaigns = pgTable("campaigns", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  niche: text("niche").notNull(),
  description: text("description"),
  status: text("status").notNull().default("active"),
  platforms: text("platforms").array().notNull().default(sql`ARRAY['facebook','linkedin','twitter','instagram']`),
  targetLeadCount: integer("target_lead_count").default(100),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const leads = pgTable("leads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  campaignId: varchar("campaign_id").notNull(),
  fullName: text("full_name").notNull(),
  email: text("email"),
  phone: text("phone"),
  company: text("company"),
  jobTitle: text("job_title"),
  location: text("location"),
  bio: text("bio"),
  avatarUrl: text("avatar_url"),
  facebookUrl: text("facebook_url"),
  linkedinUrl: text("linkedin_url"),
  twitterUrl: text("twitter_url"),
  instagramUrl: text("instagram_url"),
  confidenceScore: integer("confidence_score").notNull().default(0),
  grade: text("grade").notNull().default("C"),
  status: text("status").notNull().default("new"),
  tags: text("tags").array().default(sql`'{}'::text[]`),
  notes: text("notes"),
  scoreBreakdown: jsonb("score_breakdown").$type<ScoreBreakdown>(),
  lastContactedAt: timestamp("last_contacted_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const outreachMessages = pgTable("outreach_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  leadId: varchar("lead_id").notNull(),
  campaignId: varchar("campaign_id").notNull(),
  platform: text("platform").notNull(),
  messageType: text("message_type").notNull(),
  content: text("content").notNull(),
  status: text("status").notNull().default("draft"),
  sentAt: timestamp("sent_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const nicheLeaders = pgTable("niche_leaders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  campaignId: varchar("campaign_id").notNull(),
  name: text("name").notNull(),
  platform: text("platform").notNull(),
  profileUrl: text("profile_url").notNull(),
  followerCount: integer("follower_count").default(0),
  scannedAt: timestamp("scanned_at"),
  leadsFound: integer("leads_found").default(0),
});

export const insertCampaignSchema = createInsertSchema(campaigns).omit({
  id: true,
  createdAt: true,
});

export const insertLeadSchema = createInsertSchema(leads).omit({
  id: true,
  createdAt: true,
});

export const insertOutreachSchema = createInsertSchema(outreachMessages).omit({
  id: true,
  createdAt: true,
});

export const automationRules = pgTable("automation_rules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  campaignId: varchar("campaign_id").notNull(),
  name: text("name").notNull(),
  triggerType: text("trigger_type").notNull(),
  triggerThreshold: text("trigger_threshold"),
  actionType: text("action_type").notNull(),
  platform: text("platform").notNull(),
  messageTemplate: text("message_template"),
  status: text("status").notNull().default("active"),
  executionCount: integer("execution_count").default(0),
  lastExecutedAt: timestamp("last_executed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const engagementEvents = pgTable("engagement_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  leadId: varchar("lead_id").notNull(),
  campaignId: varchar("campaign_id").notNull(),
  platform: text("platform").notNull(),
  eventType: text("event_type").notNull(),
  sourceRuleId: varchar("source_rule_id"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const socialPosts = pgTable("social_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  campaignId: varchar("campaign_id").notNull(),
  platform: text("platform").notNull(),
  postUrl: text("post_url").notNull(),
  authorName: text("author_name"),
  postContent: text("post_content"),
  keywords: text("keywords").array().default(sql`'{}'::text[]`),
  status: text("status").notNull().default("active"),
  leadsFound: integer("leads_found").default(0),
  lastScannedAt: timestamp("last_scanned_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertNicheLeaderSchema = createInsertSchema(nicheLeaders).omit({
  id: true,
});

export const insertSocialPostSchema = createInsertSchema(socialPosts).omit({
  id: true,
  createdAt: true,
  leadsFound: true,
  lastScannedAt: true,
});

export const insertAutomationRuleSchema = createInsertSchema(automationRules).omit({
  id: true,
  createdAt: true,
  executionCount: true,
  lastExecutedAt: true,
});

export const insertEngagementEventSchema = createInsertSchema(engagementEvents).omit({
  id: true,
  createdAt: true,
});

export type Campaign = typeof campaigns.$inferSelect;
export type InsertCampaign = z.infer<typeof insertCampaignSchema>;
export type Lead = typeof leads.$inferSelect;
export type InsertLead = z.infer<typeof insertLeadSchema>;
export type OutreachMessage = typeof outreachMessages.$inferSelect;
export type InsertOutreach = z.infer<typeof insertOutreachSchema>;
export type NicheLeader = typeof nicheLeaders.$inferSelect;
export type InsertNicheLeader = z.infer<typeof insertNicheLeaderSchema>;
export type AutomationRule = typeof automationRules.$inferSelect;
export type InsertAutomationRule = z.infer<typeof insertAutomationRuleSchema>;
export type EngagementEvent = typeof engagementEvents.$inferSelect;
export type InsertEngagementEvent = z.infer<typeof insertEngagementEventSchema>;
export type SocialPost = typeof socialPosts.$inferSelect;
export type InsertSocialPost = z.infer<typeof insertSocialPostSchema>;
