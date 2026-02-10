import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCampaignSchema, insertLeadSchema, insertOutreachSchema, insertNicheLeaderSchema } from "@shared/schema";
import { calculateLeadScore } from "./scoring";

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

    const campaign = await storage.getCampaign(found.campaignId);

    const firstNames = ["Sarah", "Michael", "Emma", "David", "Olivia", "James", "Sophia", "Daniel", "Isabella", "Alexander"];
    const lastNames = ["Johnson", "Williams", "Brown", "Davis", "Miller", "Wilson", "Moore", "Taylor", "Anderson", "Thomas"];
    const companies: Record<string, string[]> = {
      "saas": ["TechFlow Inc", "CloudScale", "DataPipe Labs", "SyncWave", "CodeVault", "APIStack"],
      "real estate": ["Peak Ventures", "Lux Properties", "Urban Capital", "Skyline Group", "Metro Invest"],
      "fitness": ["Fit Empire", "IronBody Co", "Pulse Athletics", "CoreFit", "VitalEdge Gym"],
      default: ["Growth Labs", "Nexus Digital", "Spark Innovation", "Elevate Co", "Apex Group"],
    };
    const titles: Record<string, string[]> = {
      "saas": ["CEO", "CTO", "VP Engineering", "Head of Product", "Director of Sales", "Founder", "CMO", "VP Marketing"],
      "real estate": ["Managing Partner", "Senior Broker", "Director of Acquisitions", "Portfolio Manager", "Investment Analyst", "VP Development"],
      "fitness": ["Founder & Head Coach", "Director of Training", "Gym Owner", "VP Operations", "Personal Training Manager"],
      default: ["CEO", "VP Marketing", "Director of Sales", "Head of Growth", "CMO", "Founder", "COO", "CTO"],
    };
    const locations = ["San Francisco, CA", "New York, NY", "Austin, TX", "Miami, FL", "Seattle, WA", "Chicago, IL", "Los Angeles, CA", "Denver, CO", "Boston, MA", "Portland, OR"];

    const nicheKey = Object.keys(companies).find(k => k !== "default" && (campaign?.niche || "").toLowerCase().includes(k)) || "default";
    const nicheCompanies = companies[nicheKey] || companies.default;
    const nicheTitles = titles[nicheKey] || titles.default;

    const nicheBios: Record<string, string[]> = {
      "saas": [
        "Building scalable SaaS products that drive real business outcomes. Passionate about product-led growth.",
        "Engineering leader focused on cloud infrastructure and developer tools. Previously at AWS.",
        "Growth-stage startup operator. Helping B2B SaaS companies scale from seed to Series B.",
        "Product management veteran with 10+ years shipping enterprise software solutions.",
      ],
      "real estate": [
        "Commercial real estate investor with a portfolio spanning 15 states. Focus on multifamily and mixed-use.",
        "Luxury property specialist with 20+ years closing high-value deals in prime markets.",
        "Real estate development professional. Currently overseeing $200M in active projects.",
        "Investment analyst specializing in emerging real estate markets and REITs.",
      ],
      "fitness": [
        "Helping people transform their lives through fitness. Owner of multiple gym locations.",
        "Certified strength and conditioning specialist. Building the next generation of athlete training.",
        "Fitness industry entrepreneur. Scaling boutique gym concepts across the US.",
        "Health and wellness advocate. Creating accessible fitness programs for all levels.",
      ],
      default: [
        "Business leader passionate about innovation and growth strategies.",
        "Experienced executive driving results in competitive markets.",
        "Building high-performing teams and scalable processes.",
      ],
    };

    const numLeads = Math.floor(Math.random() * 4) + 2;
    const newLeads = [];

    for (let i = 0; i < numLeads; i++) {
      const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
      const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
      const company = nicheCompanies[Math.floor(Math.random() * nicheCompanies.length)];
      const title = nicheTitles[Math.floor(Math.random() * nicheTitles.length)];
      const location = locations[Math.floor(Math.random() * locations.length)];
      const bios = nicheBios[nicheKey] || nicheBios.default;
      const bio = bios[Math.floor(Math.random() * bios.length)];

      const hasEmail = Math.random() > 0.1;
      const hasPhone = Math.random() > 0.6;
      const hasFacebook = found.platform === "facebook" || Math.random() > 0.6;
      const hasLinkedin = found.platform === "linkedin" || Math.random() > 0.3;
      const hasTwitter = found.platform === "twitter" || Math.random() > 0.5;

      const nicheTags: string[] = [found.platform, "scanned"];
      if (nicheKey !== "default") nicheTags.push(nicheKey.replace(" ", "-"));
      if (Math.random() > 0.5) nicheTags.push(title.toLowerCase().includes("ceo") || title.toLowerCase().includes("founder") ? "decision-maker" : "influencer");

      const leadProfile = {
        fullName: `${firstName} ${lastName}`,
        email: hasEmail ? `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${company.toLowerCase().replace(/\s/g, "")}.com` : null,
        phone: hasPhone ? `+1 (${Math.floor(Math.random() * 900) + 100}) 555-${String(Math.floor(Math.random() * 10000)).padStart(4, "0")}` : null,
        company,
        jobTitle: title,
        location,
        bio,
        facebookUrl: hasFacebook ? `https://facebook.com/${firstName.toLowerCase()}${lastName.toLowerCase()}` : null,
        linkedinUrl: hasLinkedin ? `https://linkedin.com/in/${firstName.toLowerCase()}-${lastName.toLowerCase()}` : null,
        twitterUrl: hasTwitter ? `https://x.com/${firstName.toLowerCase()}${lastName.toLowerCase()}` : null,
        tags: nicheTags,
      };

      const scoring = calculateLeadScore(leadProfile, {
        campaignNiche: campaign?.niche,
        campaignPlatforms: campaign?.platforms || [],
        leaderPlatform: found.platform,
        leaderFollowerCount: found.followerCount || 0,
      });

      const lead = await storage.createLead({
        campaignId: found.campaignId,
        ...leadProfile,
        confidenceScore: scoring.confidenceScore,
        grade: scoring.grade,
        scoreBreakdown: scoring.scoreBreakdown,
        status: "new",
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
