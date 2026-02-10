import {
  type Campaign, type InsertCampaign,
  type Lead, type InsertLead,
  type OutreachMessage, type InsertOutreach,
  type NicheLeader, type InsertNicheLeader,
  type AutomationRule, type InsertAutomationRule,
  type EngagementEvent, type InsertEngagementEvent,
  type SocialPost, type InsertSocialPost,
  campaigns, leads, outreachMessages, nicheLeaders,
  automationRules, engagementEvents, socialPosts,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";

export interface IStorage {
  getCampaigns(): Promise<Campaign[]>;
  getCampaign(id: string): Promise<Campaign | undefined>;
  createCampaign(campaign: InsertCampaign): Promise<Campaign>;
  updateCampaign(id: string, data: Partial<InsertCampaign>): Promise<Campaign | undefined>;

  getLeads(campaignId?: string): Promise<Lead[]>;
  getLead(id: string): Promise<Lead | undefined>;
  createLead(lead: InsertLead): Promise<Lead>;
  updateLead(id: string, data: Partial<InsertLead>): Promise<Lead | undefined>;

  getOutreachMessages(leadId?: string): Promise<OutreachMessage[]>;
  createOutreach(outreach: InsertOutreach): Promise<OutreachMessage>;

  getNicheLeaders(campaignId?: string): Promise<NicheLeader[]>;
  createNicheLeader(leader: InsertNicheLeader): Promise<NicheLeader>;
  updateNicheLeader(id: string, data: Partial<InsertNicheLeader>): Promise<NicheLeader | undefined>;

  getAutomationRules(campaignId?: string): Promise<AutomationRule[]>;
  getAutomationRule(id: string): Promise<AutomationRule | undefined>;
  createAutomationRule(rule: InsertAutomationRule): Promise<AutomationRule>;
  updateAutomationRule(id: string, data: Partial<InsertAutomationRule>): Promise<AutomationRule | undefined>;
  deleteAutomationRule(id: string): Promise<void>;

  getEngagementEvents(leadId?: string): Promise<EngagementEvent[]>;
  createEngagementEvent(event: InsertEngagementEvent): Promise<EngagementEvent>;
  getEngagementSummary(leadId: string): Promise<{ likes: number; comments: number; shares: number; follows: number }>;

  getSocialPosts(campaignId?: string): Promise<SocialPost[]>;
  getSocialPost(id: string): Promise<SocialPost | undefined>;
  createSocialPost(post: InsertSocialPost): Promise<SocialPost>;
  updateSocialPost(id: string, data: Partial<InsertSocialPost>): Promise<SocialPost | undefined>;
  deleteSocialPost(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getCampaigns(): Promise<Campaign[]> {
    return db.select().from(campaigns).orderBy(desc(campaigns.createdAt));
  }

  async getCampaign(id: string): Promise<Campaign | undefined> {
    const [campaign] = await db.select().from(campaigns).where(eq(campaigns.id, id));
    return campaign;
  }

  async createCampaign(campaign: InsertCampaign): Promise<Campaign> {
    const [created] = await db.insert(campaigns).values(campaign).returning();
    return created;
  }

  async updateCampaign(id: string, data: Partial<InsertCampaign>): Promise<Campaign | undefined> {
    const [updated] = await db.update(campaigns).set(data).where(eq(campaigns.id, id)).returning();
    return updated;
  }

  async getLeads(campaignId?: string): Promise<Lead[]> {
    if (campaignId) {
      return db.select().from(leads).where(eq(leads.campaignId, campaignId)).orderBy(desc(leads.createdAt));
    }
    return db.select().from(leads).orderBy(desc(leads.createdAt));
  }

  async getLead(id: string): Promise<Lead | undefined> {
    const [lead] = await db.select().from(leads).where(eq(leads.id, id));
    return lead;
  }

  async createLead(lead: InsertLead): Promise<Lead> {
    const [created] = await db.insert(leads).values(lead).returning();
    return created;
  }

  async updateLead(id: string, data: Partial<InsertLead>): Promise<Lead | undefined> {
    const [updated] = await db.update(leads).set(data).where(eq(leads.id, id)).returning();
    return updated;
  }

  async getOutreachMessages(leadId?: string): Promise<OutreachMessage[]> {
    if (leadId) {
      return db.select().from(outreachMessages).where(eq(outreachMessages.leadId, leadId)).orderBy(desc(outreachMessages.createdAt));
    }
    return db.select().from(outreachMessages).orderBy(desc(outreachMessages.createdAt));
  }

  async createOutreach(outreach: InsertOutreach): Promise<OutreachMessage> {
    const [created] = await db.insert(outreachMessages).values(outreach).returning();
    return created;
  }

  async getNicheLeaders(campaignId?: string): Promise<NicheLeader[]> {
    if (campaignId) {
      return db.select().from(nicheLeaders).where(eq(nicheLeaders.campaignId, campaignId));
    }
    return db.select().from(nicheLeaders);
  }

  async createNicheLeader(leader: InsertNicheLeader): Promise<NicheLeader> {
    const [created] = await db.insert(nicheLeaders).values(leader).returning();
    return created;
  }

  async updateNicheLeader(id: string, data: Partial<InsertNicheLeader>): Promise<NicheLeader | undefined> {
    const [updated] = await db.update(nicheLeaders).set(data).where(eq(nicheLeaders.id, id)).returning();
    return updated;
  }

  async getAutomationRules(campaignId?: string): Promise<AutomationRule[]> {
    if (campaignId) {
      return db.select().from(automationRules).where(eq(automationRules.campaignId, campaignId)).orderBy(desc(automationRules.createdAt));
    }
    return db.select().from(automationRules).orderBy(desc(automationRules.createdAt));
  }

  async getAutomationRule(id: string): Promise<AutomationRule | undefined> {
    const [rule] = await db.select().from(automationRules).where(eq(automationRules.id, id));
    return rule;
  }

  async createAutomationRule(rule: InsertAutomationRule): Promise<AutomationRule> {
    const [created] = await db.insert(automationRules).values(rule).returning();
    return created;
  }

  async updateAutomationRule(id: string, data: Partial<InsertAutomationRule>): Promise<AutomationRule | undefined> {
    const [updated] = await db.update(automationRules).set(data).where(eq(automationRules.id, id)).returning();
    return updated;
  }

  async deleteAutomationRule(id: string): Promise<void> {
    await db.delete(automationRules).where(eq(automationRules.id, id));
  }

  async getEngagementEvents(leadId?: string): Promise<EngagementEvent[]> {
    if (leadId) {
      return db.select().from(engagementEvents).where(eq(engagementEvents.leadId, leadId)).orderBy(desc(engagementEvents.createdAt));
    }
    return db.select().from(engagementEvents).orderBy(desc(engagementEvents.createdAt));
  }

  async createEngagementEvent(event: InsertEngagementEvent): Promise<EngagementEvent> {
    const [created] = await db.insert(engagementEvents).values(event).returning();
    return created;
  }

  async getEngagementSummary(leadId: string): Promise<{ likes: number; comments: number; shares: number; follows: number }> {
    const events = await db.select().from(engagementEvents).where(eq(engagementEvents.leadId, leadId));
    return {
      likes: events.filter(e => e.eventType === "like").length,
      comments: events.filter(e => e.eventType === "comment").length,
      shares: events.filter(e => e.eventType === "share").length,
      follows: events.filter(e => e.eventType === "follow").length,
    };
  }

  async getSocialPosts(campaignId?: string): Promise<SocialPost[]> {
    if (campaignId) {
      return db.select().from(socialPosts).where(eq(socialPosts.campaignId, campaignId)).orderBy(desc(socialPosts.createdAt));
    }
    return db.select().from(socialPosts).orderBy(desc(socialPosts.createdAt));
  }

  async getSocialPost(id: string): Promise<SocialPost | undefined> {
    const [post] = await db.select().from(socialPosts).where(eq(socialPosts.id, id));
    return post;
  }

  async createSocialPost(post: InsertSocialPost): Promise<SocialPost> {
    const [created] = await db.insert(socialPosts).values(post).returning();
    return created;
  }

  async updateSocialPost(id: string, data: Partial<InsertSocialPost>): Promise<SocialPost | undefined> {
    const [updated] = await db.update(socialPosts).set(data).where(eq(socialPosts.id, id)).returning();
    return updated;
  }

  async deleteSocialPost(id: string): Promise<void> {
    await db.delete(socialPosts).where(eq(socialPosts.id, id));
  }
}

export const storage = new DatabaseStorage();
