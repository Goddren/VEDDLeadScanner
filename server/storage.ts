import {
  type Campaign, type InsertCampaign,
  type Lead, type InsertLead,
  type OutreachMessage, type InsertOutreach,
  type NicheLeader, type InsertNicheLeader,
  campaigns, leads, outreachMessages, nicheLeaders,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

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
}

export const storage = new DatabaseStorage();
