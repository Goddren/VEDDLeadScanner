import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCampaignSchema, insertLeadSchema, insertOutreachSchema, insertNicheLeaderSchema, insertAutomationRuleSchema, insertEngagementEventSchema, insertSocialPostSchema } from "@shared/schema";
import { calculateLeadScore } from "./scoring";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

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
      const hasInstagram = found.platform === "instagram" || Math.random() > 0.5;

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
        instagramUrl: hasInstagram ? `https://instagram.com/${firstName.toLowerCase()}${lastName.toLowerCase()}` : null,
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

  // ===== AI OUTREACH MESSAGE GENERATION =====

  app.post("/api/ai/generate-outreach", async (req, res) => {
    try {
      const { leadId, platform, messageType } = req.body;
      if (!leadId) return res.status(400).json({ message: "leadId is required" });

      const lead = await storage.getLead(leadId);
      if (!lead) return res.status(404).json({ message: "Lead not found" });

      const campaign = await storage.getCampaign(lead.campaignId);

      const typeLabels: Record<string, string> = {
        dm: "direct message",
        comment: "public comment on their post",
        connection: "connection request message",
        follow: "follow-up engagement message",
      };

      const prompt = `You are a professional outreach specialist. Write a short, personalized ${typeLabels[messageType] || "message"} for ${platform || "social media"}.

Target lead:
- Name: ${lead.fullName}
- Title: ${lead.jobTitle || "Unknown"}
- Company: ${lead.company || "Unknown"}
- Location: ${lead.location || "Unknown"}
- Bio: ${lead.bio || "No bio available"}

Campaign context:
- Niche: ${campaign?.niche || "General"}
- Campaign: ${campaign?.name || "Outreach campaign"}
- Goal: ${campaign?.description || "Connect with potential leads"}

Guidelines:
- Keep it concise (2-4 sentences for DMs, 1-2 for comments/connection requests)
- Reference something specific about their profile or work
- Be professional but warm and conversational
- Include a soft call-to-action
- Do NOT use hashtags or excessive exclamation marks
- Do NOT start with "Hey there!" or generic greetings

Return ONLY the message text, no quotes or formatting.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        max_completion_tokens: 300,
      });

      const generatedMessage = response.choices[0]?.message?.content?.trim() || "";
      res.json({ message: generatedMessage });
    } catch (error: any) {
      console.error("AI generation error:", error);
      res.status(500).json({ message: "Failed to generate message. Please try again." });
    }
  });

  // ===== AUTOMATION RULES =====

  app.get("/api/automation-rules", async (req, res) => {
    const campaignId = req.query.campaignId as string | undefined;
    const rules = await storage.getAutomationRules(campaignId);
    res.json(rules);
  });

  app.get("/api/automation-rules/:id", async (req, res) => {
    const rule = await storage.getAutomationRule(req.params.id);
    if (!rule) return res.status(404).json({ message: "Rule not found" });
    res.json(rule);
  });

  app.post("/api/automation-rules", async (req, res) => {
    const parsed = insertAutomationRuleSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const rule = await storage.createAutomationRule(parsed.data);
    res.status(201).json(rule);
  });

  app.patch("/api/automation-rules/:id", async (req, res) => {
    const rule = await storage.updateAutomationRule(req.params.id, req.body);
    if (!rule) return res.status(404).json({ message: "Rule not found" });
    res.json(rule);
  });

  app.delete("/api/automation-rules/:id", async (req, res) => {
    await storage.deleteAutomationRule(req.params.id);
    res.status(204).send();
  });

  app.post("/api/automation-rules/:id/fire", async (req, res) => {
    const rule = await storage.getAutomationRule(req.params.id);
    if (!rule) return res.status(404).json({ message: "Rule not found" });

    const campaign = await storage.getCampaign(rule.campaignId);
    const allLeads = await storage.getLeads(rule.campaignId);

    let matchingLeads = allLeads;
    if (rule.triggerType === "grade_threshold" && rule.triggerThreshold) {
      const gradeOrder = ["D", "C", "B", "A", "A+"];
      const thresholdIdx = gradeOrder.indexOf(rule.triggerThreshold);
      matchingLeads = allLeads.filter(l => gradeOrder.indexOf(l.grade) >= thresholdIdx);
    } else if (rule.triggerType === "new_lead") {
      matchingLeads = allLeads.filter(l => l.status === "new");
    } else if (rule.triggerType === "post_engagement") {
      const engagementEvents = await storage.getEngagementEvents();
      const leadsWithEngagement = new Set(engagementEvents.map(e => e.leadId));
      matchingLeads = allLeads.filter(l => leadsWithEngagement.has(l.id));
      if (matchingLeads.length === 0) {
        matchingLeads = allLeads.filter(l => l.status === "new" || l.status === "contacted");
      }
    } else if (rule.triggerType === "keyword_comment") {
      const keyword = (rule.triggerThreshold || "").toLowerCase();
      if (keyword) {
        const allEvents = await storage.getEngagementEvents();
        const commentEvents = allEvents.filter(e => {
          if (e.eventType !== "comment") return false;
          const meta = e.metadata as Record<string, unknown> | null;
          const content = ((meta?.content as string) || "").toLowerCase();
          return content.includes(keyword);
        });
        const leadsWithKeyword = new Set(commentEvents.map(e => e.leadId));
        matchingLeads = allLeads.filter(l => leadsWithKeyword.has(l.id));
      }
      if (matchingLeads.length === 0) {
        matchingLeads = allLeads.filter(l => l.status === "new");
      }
    }

    const results = [];

    for (const lead of matchingLeads.slice(0, 10)) {
      let messageContent = rule.messageTemplate || "";

      if (rule.actionType === "auto_dm" || rule.actionType === "auto_comment") {
        if (!messageContent) {
          try {
            const typeLabels: Record<string, string> = {
              auto_dm: "direct message",
              auto_comment: "public comment on their post",
            };
            const prompt = `Write a short, personalized ${typeLabels[rule.actionType]} for ${rule.platform}.

Target: ${lead.fullName}, ${lead.jobTitle || "Professional"} at ${lead.company || "their company"}.
Bio: ${lead.bio || "No bio"}
Niche: ${campaign?.niche || "General"}
Campaign: ${campaign?.name || "Outreach"}

Keep it 1-3 sentences, professional, personalized. Return ONLY the message text.`;

            const aiResp = await openai.chat.completions.create({
              model: "gpt-4o-mini",
              messages: [{ role: "user", content: prompt }],
              max_completion_tokens: 200,
            });
            messageContent = aiResp.choices[0]?.message?.content?.trim() || `Hi ${lead.fullName}, I'd love to connect about opportunities in ${campaign?.niche || "your field"}.`;
          } catch {
            messageContent = `Hi ${lead.fullName}, I'd love to connect about opportunities in ${campaign?.niche || "your field"}.`;
          }
        } else {
          messageContent = messageContent
            .replace(/\{\{name\}\}/g, lead.fullName)
            .replace(/\{\{company\}\}/g, lead.company || "your company")
            .replace(/\{\{title\}\}/g, lead.jobTitle || "your role")
            .replace(/\{\{niche\}\}/g, campaign?.niche || "your industry");
        }

        const outreach = await storage.createOutreach({
          leadId: lead.id,
          campaignId: rule.campaignId,
          platform: rule.platform,
          messageType: rule.actionType === "auto_dm" ? "dm" : "comment",
          content: messageContent,
          status: "sent",
          sentAt: new Date(),
        });
        results.push({ leadId: lead.id, leadName: lead.fullName, action: rule.actionType, outreachId: outreach.id });
      }

      if (rule.actionType === "auto_like" || rule.actionType === "auto_share" || rule.actionType === "auto_follow") {
        const eventType = rule.actionType.replace("auto_", "") as string;
        await storage.createEngagementEvent({
          leadId: lead.id,
          campaignId: rule.campaignId,
          platform: rule.platform,
          eventType,
          sourceRuleId: rule.id,
          metadata: { ruleName: rule.name, automated: true },
        });
        results.push({ leadId: lead.id, leadName: lead.fullName, action: rule.actionType, event: eventType });
      }

      if (rule.actionType === "auto_comment") {
        await storage.createEngagementEvent({
          leadId: lead.id,
          campaignId: rule.campaignId,
          platform: rule.platform,
          eventType: "comment",
          sourceRuleId: rule.id,
          metadata: { ruleName: rule.name, automated: true },
        });
      }
    }

    await storage.updateAutomationRule(rule.id, {
      executionCount: (rule.executionCount || 0) + 1,
      lastExecutedAt: new Date(),
    } as any);

    res.json({ rule: rule.name, leadsProcessed: results.length, results });
  });

  // ===== ENGAGEMENT EVENTS =====

  app.get("/api/engagement-events", async (req, res) => {
    const leadId = req.query.leadId as string | undefined;
    const events = await storage.getEngagementEvents(leadId);
    res.json(events);
  });

  app.post("/api/engagement-events", async (req, res) => {
    const parsed = insertEngagementEventSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const event = await storage.createEngagementEvent(parsed.data);
    res.status(201).json(event);
  });

  app.get("/api/leads/:id/engagement-summary", async (req, res) => {
    const summary = await storage.getEngagementSummary(req.params.id);
    res.json(summary);
  });

  // ===== SOCIAL POSTS (Lead Gen via Post Engagement) =====

  app.get("/api/social-posts", async (req, res) => {
    const campaignId = req.query.campaignId as string | undefined;
    const posts = await storage.getSocialPosts(campaignId);
    res.json(posts);
  });

  app.get("/api/social-posts/:id", async (req, res) => {
    const post = await storage.getSocialPost(req.params.id);
    if (!post) return res.status(404).json({ message: "Social post not found" });
    res.json(post);
  });

  app.post("/api/social-posts", async (req, res) => {
    const parsed = insertSocialPostSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const post = await storage.createSocialPost(parsed.data);
    res.status(201).json(post);
  });

  app.patch("/api/social-posts/:id", async (req, res) => {
    const post = await storage.updateSocialPost(req.params.id, req.body);
    if (!post) return res.status(404).json({ message: "Social post not found" });
    res.json(post);
  });

  app.delete("/api/social-posts/:id", async (req, res) => {
    await storage.deleteSocialPost(req.params.id);
    res.status(204).send();
  });

  app.post("/api/social-posts/:id/scan", async (req, res) => {
    const post = await storage.getSocialPost(req.params.id);
    if (!post) return res.status(404).json({ message: "Social post not found" });

    const campaign = await storage.getCampaign(post.campaignId);

    const firstNames = ["Alex", "Jordan", "Taylor", "Morgan", "Riley", "Casey", "Quinn", "Avery", "Blake", "Cameron"];
    const lastNames = ["Chen", "Patel", "Rodriguez", "Kim", "Nguyen", "Singh", "Garcia", "Kowalski", "Okafor", "Yamamoto"];
    const companies: Record<string, string[]> = {
      "saas": ["TechFlow Inc", "CloudScale", "DataPipe Labs", "SyncWave", "CodeVault"],
      "real estate": ["Peak Ventures", "Lux Properties", "Urban Capital", "Skyline Group"],
      "fitness": ["Fit Empire", "IronBody Co", "Pulse Athletics", "CoreFit"],
      default: ["Growth Labs", "Nexus Digital", "Spark Innovation", "Elevate Co"],
    };
    const titles: Record<string, string[]> = {
      "saas": ["CEO", "CTO", "Founder", "VP Product", "Head of Engineering"],
      "real estate": ["Managing Partner", "Senior Broker", "Director", "Portfolio Manager"],
      "fitness": ["Gym Owner", "Head Coach", "Fitness Director", "VP Operations"],
      default: ["CEO", "VP Marketing", "Director of Sales", "Head of Growth", "Founder"],
    };
    const locations = ["San Francisco, CA", "New York, NY", "Austin, TX", "Miami, FL", "Seattle, WA", "Chicago, IL", "Los Angeles, CA", "Denver, CO"];

    const nicheKey = Object.keys(companies).find(k => k !== "default" && (campaign?.niche || "").toLowerCase().includes(k)) || "default";
    const nicheCompanies = companies[nicheKey] || companies.default;
    const nicheTitles = titles[nicheKey] || titles.default;

    const engagementTypes = ["commented", "shared", "liked", "reposted"];
    const keywords = post.keywords || [];

    const numLeads = Math.floor(Math.random() * 4) + 2;
    const newLeads = [];
    const newEvents = [];

    for (let i = 0; i < numLeads; i++) {
      const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
      const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
      const company = nicheCompanies[Math.floor(Math.random() * nicheCompanies.length)];
      const title = nicheTitles[Math.floor(Math.random() * nicheTitles.length)];
      const location = locations[Math.floor(Math.random() * locations.length)];
      const engType = engagementTypes[Math.floor(Math.random() * engagementTypes.length)];

      const hasEmail = Math.random() > 0.2;
      const hasLinkedin = post.platform === "linkedin" || Math.random() > 0.3;
      const hasTwitter = post.platform === "twitter" || Math.random() > 0.5;
      const hasFacebook = post.platform === "facebook" || Math.random() > 0.6;
      const hasInstagram = post.platform === "instagram" || Math.random() > 0.5;

      const commentTexts = [
        `Great insights on ${campaign?.niche || "this topic"}! Would love to connect.`,
        `This resonates with what we're building at ${company}. Thanks for sharing!`,
        `As a ${title}, I find this incredibly relevant. Let's discuss further.`,
        `Totally agree! We've seen similar trends in our space.`,
        `Excellent point about ${keywords[0] || "this"}. Happy to share our experience.`,
        `Love this perspective! We're working on something similar at ${company}.`,
      ];
      const commentText = commentTexts[Math.floor(Math.random() * commentTexts.length)];

      const bio = `${title} at ${company}. Passionate about ${campaign?.niche || "innovation"} and building great teams.`;

      const tags: string[] = [post.platform, "post-engagement", engType];
      if (keywords.length > 0) tags.push(...keywords.slice(0, 2));

      const leadProfile = {
        fullName: `${firstName} ${lastName}`,
        email: hasEmail ? `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${company.toLowerCase().replace(/\s/g, "")}.com` : null,
        phone: null,
        company,
        jobTitle: title,
        location,
        bio,
        facebookUrl: hasFacebook ? `https://facebook.com/${firstName.toLowerCase()}${lastName.toLowerCase()}` : null,
        linkedinUrl: hasLinkedin ? `https://linkedin.com/in/${firstName.toLowerCase()}-${lastName.toLowerCase()}` : null,
        twitterUrl: hasTwitter ? `https://x.com/${firstName.toLowerCase()}${lastName.toLowerCase()}` : null,
        instagramUrl: hasInstagram ? `https://instagram.com/${firstName.toLowerCase()}${lastName.toLowerCase()}` : null,
        tags,
      };

      const scoring = calculateLeadScore(leadProfile, {
        campaignNiche: campaign?.niche,
        campaignPlatforms: campaign?.platforms || [],
        leaderPlatform: post.platform,
        leaderFollowerCount: 0,
      });

      const lead = await storage.createLead({
        campaignId: post.campaignId,
        ...leadProfile,
        confidenceScore: scoring.confidenceScore,
        grade: scoring.grade,
        scoreBreakdown: scoring.scoreBreakdown,
        status: "new",
      });
      newLeads.push(lead);

      const eventTypeMap: Record<string, string> = {
        commented: "comment",
        shared: "share",
        liked: "like",
        reposted: "share",
      };
      const event = await storage.createEngagementEvent({
        leadId: lead.id,
        campaignId: post.campaignId,
        platform: post.platform,
        eventType: eventTypeMap[engType] || "comment",
        metadata: {
          postId: post.id,
          postUrl: post.postUrl,
          engagementType: engType,
          content: engType === "commented" ? commentText : undefined,
          automated: false,
          source: "post_scan",
        },
      });
      newEvents.push({ lead: lead.fullName, engagement: engType, event });
    }

    await storage.updateSocialPost(post.id, {
      lastScannedAt: new Date(),
      leadsFound: (post.leadsFound || 0) + numLeads,
    } as any);

    res.json({ leadsFound: numLeads, leads: newLeads, events: newEvents });
  });

  // ===== CALENDAR ACTIVITY (Lead Platform Analysis) =====

  app.get("/api/calendar-activity", async (req, res) => {
    const campaignId = req.query.campaignId as string | undefined;

    const allEvents = await storage.getEngagementEvents();
    const allOutreach = await storage.getOutreachMessages();
    const allLeads = await storage.getLeads(campaignId);
    const leadMap = new Map(allLeads.map(l => [l.id, l]));

    const filteredEvents = campaignId
      ? allEvents.filter(e => e.campaignId === campaignId)
      : allEvents;
    const filteredOutreach = campaignId
      ? allOutreach.filter(o => o.campaignId === campaignId)
      : allOutreach;

    const dailyActivity: Record<string, { total: number; facebook: number; linkedin: number; twitter: number; instagram: number }> = {};

    for (const ev of filteredEvents) {
      const dateKey = new Date(ev.createdAt).toISOString().split("T")[0];
      if (!dailyActivity[dateKey]) dailyActivity[dateKey] = { total: 0, facebook: 0, linkedin: 0, twitter: 0, instagram: 0 };
      dailyActivity[dateKey].total++;
      const plat = ev.platform as "facebook" | "linkedin" | "twitter" | "instagram";
      if (plat in dailyActivity[dateKey]) dailyActivity[dateKey][plat]++;
    }
    for (const msg of filteredOutreach) {
      const dateKey = new Date(msg.createdAt).toISOString().split("T")[0];
      if (!dailyActivity[dateKey]) dailyActivity[dateKey] = { total: 0, facebook: 0, linkedin: 0, twitter: 0, instagram: 0 };
      dailyActivity[dateKey].total++;
      const plat = msg.platform as "facebook" | "linkedin" | "twitter" | "instagram";
      if (plat in dailyActivity[dateKey]) dailyActivity[dateKey][plat]++;
    }

    const leadPlatformStats: Record<string, { facebook: number; linkedin: number; twitter: number; instagram: number }> = {};
    for (const ev of filteredEvents) {
      if (!leadMap.has(ev.leadId)) continue;
      if (!leadPlatformStats[ev.leadId]) leadPlatformStats[ev.leadId] = { facebook: 0, linkedin: 0, twitter: 0, instagram: 0 };
      const plat = ev.platform as "facebook" | "linkedin" | "twitter" | "instagram";
      if (plat in leadPlatformStats[ev.leadId]) leadPlatformStats[ev.leadId][plat]++;
    }
    for (const msg of filteredOutreach) {
      if (!leadMap.has(msg.leadId)) continue;
      if (!leadPlatformStats[msg.leadId]) leadPlatformStats[msg.leadId] = { facebook: 0, linkedin: 0, twitter: 0, instagram: 0 };
      const plat = msg.platform as "facebook" | "linkedin" | "twitter" | "instagram";
      if (plat in leadPlatformStats[msg.leadId]) leadPlatformStats[msg.leadId][plat]++;
    }

    const leadRecommendations = Object.entries(leadPlatformStats).map(([leadId, stats]) => {
      const lead = leadMap.get(leadId);
      if (!lead) return null;
      const platforms = [
        { name: "facebook" as const, count: stats.facebook },
        { name: "linkedin" as const, count: stats.linkedin },
        { name: "twitter" as const, count: stats.twitter },
        { name: "instagram" as const, count: stats.instagram },
      ].sort((a, b) => b.count - a.count);
      const totalActivity = stats.facebook + stats.linkedin + stats.twitter + stats.instagram;
      const bestPlatform = platforms[0].count > 0 ? platforms[0].name : null;

      const hasSocial = (p: string) => {
        if (p === "facebook") return !!lead.facebookUrl;
        if (p === "linkedin") return !!lead.linkedinUrl;
        if (p === "twitter") return !!lead.twitterUrl;
        if (p === "instagram") return !!lead.instagramUrl;
        return false;
      };

      const recommendedPlatform = bestPlatform || (
        lead.linkedinUrl ? "linkedin" : lead.twitterUrl ? "twitter" : lead.instagramUrl ? "instagram" : lead.facebookUrl ? "facebook" : "linkedin"
      );

      return {
        leadId,
        leadName: lead.fullName,
        company: lead.company,
        grade: lead.grade,
        avatarUrl: lead.avatarUrl,
        platformStats: stats,
        totalActivity,
        bestPlatform,
        recommendedPlatform,
        hasProfile: {
          facebook: !!lead.facebookUrl,
          linkedin: !!lead.linkedinUrl,
          twitter: !!lead.twitterUrl,
          instagram: !!lead.instagramUrl,
        },
      };
    }).filter(Boolean);

    const platformTotals = {
      facebook: filteredEvents.filter(e => e.platform === "facebook").length + filteredOutreach.filter(o => o.platform === "facebook").length,
      linkedin: filteredEvents.filter(e => e.platform === "linkedin").length + filteredOutreach.filter(o => o.platform === "linkedin").length,
      twitter: filteredEvents.filter(e => e.platform === "twitter").length + filteredOutreach.filter(o => o.platform === "twitter").length,
      instagram: filteredEvents.filter(e => e.platform === "instagram").length + filteredOutreach.filter(o => o.platform === "instagram").length,
    };

    res.json({
      dailyActivity,
      leadRecommendations: leadRecommendations.sort((a: any, b: any) => b.totalActivity - a.totalActivity),
      platformTotals,
      totalEvents: filteredEvents.length + filteredOutreach.length,
    });
  });

  return httpServer;
}
