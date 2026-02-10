import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCampaignSchema, insertLeadSchema, insertOutreachSchema, insertNicheLeaderSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get("/api/campaigns", async (_req, res) => {
    const campaigns = await storage.getCampaigns();
    res.json(campaigns);
  });

  app.get("/api/campaigns/:id", async (req, res) => {
    const campaign = await storage.getCampaign(req.params.id);
    if (!campaign) return res.status(404).json({ message: "Campaign not found" });
    res.json(campaign);
  });

  app.post("/api/campaigns", async (req, res) => {
    const parsed = insertCampaignSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const campaign = await storage.createCampaign(parsed.data);
    res.status(201).json(campaign);
  });

  app.patch("/api/campaigns/:id", async (req, res) => {
    const campaign = await storage.updateCampaign(req.params.id, req.body);
    if (!campaign) return res.status(404).json({ message: "Campaign not found" });
    res.json(campaign);
  });

  app.get("/api/leads", async (req, res) => {
    const campaignId = req.query.campaignId as string | undefined;
    const leads = await storage.getLeads(campaignId);
    res.json(leads);
  });

  app.get("/api/leads/:id", async (req, res) => {
    const lead = await storage.getLead(req.params.id);
    if (!lead) return res.status(404).json({ message: "Lead not found" });
    res.json(lead);
  });

  app.post("/api/leads", async (req, res) => {
    const parsed = insertLeadSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const lead = await storage.createLead(parsed.data);
    res.status(201).json(lead);
  });

  app.patch("/api/leads/:id", async (req, res) => {
    const lead = await storage.updateLead(req.params.id, req.body);
    if (!lead) return res.status(404).json({ message: "Lead not found" });
    res.json(lead);
  });

  app.get("/api/outreach", async (req, res) => {
    const leadId = req.query.leadId as string | undefined;
    const messages = await storage.getOutreachMessages(leadId);
    res.json(messages);
  });

  app.post("/api/outreach", async (req, res) => {
    const parsed = insertOutreachSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const message = await storage.createOutreach(parsed.data);
    res.status(201).json(message);
  });

  app.get("/api/niche-leaders", async (req, res) => {
    const campaignId = req.query.campaignId as string | undefined;
    const leaders = await storage.getNicheLeaders(campaignId);
    res.json(leaders);
  });

  app.post("/api/niche-leaders", async (req, res) => {
    const parsed = insertNicheLeaderSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const leader = await storage.createNicheLeader(parsed.data);
    res.status(201).json(leader);
  });

  app.post("/api/niche-leaders/:id/scan", async (req, res) => {
    const leader = await storage.getNicheLeaders();
    const found = leader.find(l => l.id === req.params.id);
    if (!found) return res.status(404).json({ message: "Leader not found" });

    const firstNames = ["Sarah", "Michael", "Emma", "David", "Olivia", "James", "Sophia", "Daniel", "Isabella", "Alexander"];
    const lastNames = ["Johnson", "Williams", "Brown", "Davis", "Miller", "Wilson", "Moore", "Taylor", "Anderson", "Thomas"];
    const companies = ["TechFlow Inc", "Growth Labs", "Nexus Digital", "Peak Ventures", "Spark Innovation", "Elevate Co"];
    const titles = ["CEO", "VP Marketing", "Director of Sales", "Head of Growth", "CMO", "Founder", "COO", "CTO"];
    const locations = ["San Francisco, CA", "New York, NY", "Austin, TX", "Miami, FL", "Seattle, WA", "Chicago, IL", "Los Angeles, CA"];

    const numLeads = Math.floor(Math.random() * 4) + 2;
    const newLeads = [];

    for (let i = 0; i < numLeads; i++) {
      const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
      const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
      const company = companies[Math.floor(Math.random() * companies.length)];
      const title = titles[Math.floor(Math.random() * titles.length)];
      const location = locations[Math.floor(Math.random() * locations.length)];
      const confidenceScore = Math.floor(Math.random() * 60) + 30;

      let grade = "C";
      if (confidenceScore >= 85) grade = "A+";
      else if (confidenceScore >= 75) grade = "A";
      else if (confidenceScore >= 60) grade = "B";
      else if (confidenceScore >= 40) grade = "C";
      else grade = "D";

      const lead = await storage.createLead({
        campaignId: found.campaignId,
        fullName: `${firstName} ${lastName}`,
        email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${company.toLowerCase().replace(/\s/g, "")}.com`,
        company,
        jobTitle: title,
        location,
        confidenceScore,
        grade,
        status: "new",
        facebookUrl: found.platform === "facebook" ? `https://facebook.com/${firstName.toLowerCase()}${lastName.toLowerCase()}` : null,
        linkedinUrl: Math.random() > 0.3 ? `https://linkedin.com/in/${firstName.toLowerCase()}-${lastName.toLowerCase()}` : null,
        twitterUrl: Math.random() > 0.5 ? `https://x.com/${firstName.toLowerCase()}${lastName.toLowerCase()}` : null,
        tags: [found.platform, "scanned"],
        bio: `${title} at ${company}. Passionate about ${found.campaignId ? "innovation" : "growth"} and building great products.`,
      });
      newLeads.push(lead);
    }

    await storage.updateNicheLeader(req.params.id, {
      scannedAt: new Date(),
      leadsFound: (found.leadsFound || 0) + numLeads,
    });

    res.json({ leadsFound: numLeads, leads: newLeads });
  });

  return httpServer;
}
