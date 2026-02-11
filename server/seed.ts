import { storage } from "./storage";
import { db } from "./db";
import { campaigns } from "@shared/schema";
import { calculateLeadScore } from "./scoring";

export async function seedDatabase() {
  const existing = await db.select().from(campaigns).limit(1);
  if (existing.length > 0) return;

  const campaign1 = await storage.createCampaign({
    name: "SaaS Founders Network",
    niche: "B2B SaaS & Software",
    description: "Targeting founders and decision-makers in the SaaS space who are actively building and scaling their products.",
    status: "active",
    platforms: ["facebook", "linkedin", "twitter", "instagram"],
    targetLeadCount: 200,
  });

  const campaign2 = await storage.createCampaign({
    name: "Real Estate Investors",
    niche: "Real Estate & Property",
    description: "Finding high-net-worth individuals and professional investors in residential and commercial real estate.",
    status: "active",
    platforms: ["facebook", "linkedin", "instagram"],
    targetLeadCount: 150,
  });

  const campaign3 = await storage.createCampaign({
    name: "Fitness Industry Leaders",
    niche: "Health & Fitness",
    description: "Connecting with gym owners, personal trainers, and fitness influencers for partnership opportunities.",
    status: "paused",
    platforms: ["facebook", "twitter", "instagram"],
    targetLeadCount: 100,
  });

  await storage.createNicheLeader({
    campaignId: campaign1.id,
    name: "Jason Lemkin",
    platform: "linkedin",
    profileUrl: "https://linkedin.com/in/jasonlk",
    followerCount: 325000,
    leadsFound: 12,
    scannedAt: new Date(),
  });

  await storage.createNicheLeader({
    campaignId: campaign1.id,
    name: "Hiten Shah",
    platform: "twitter",
    profileUrl: "https://x.com/hnshah",
    followerCount: 185000,
    leadsFound: 8,
    scannedAt: new Date(),
  });

  await storage.createNicheLeader({
    campaignId: campaign2.id,
    name: "Grant Cardone",
    platform: "facebook",
    profileUrl: "https://facebook.com/grantcardone",
    followerCount: 4200000,
    leadsFound: 15,
    scannedAt: new Date(),
  });

  const seedLeadProfiles = [
    {
      campaignId: campaign1.id,
      fullName: "Alex Rivera",
      email: "alex.rivera@techflow.io",
      phone: "+1 (415) 555-0142",
      company: "TechFlow Inc",
      jobTitle: "CEO & Co-founder",
      location: "San Francisco, CA",
      bio: "Building the future of workflow automation. Previously at Stripe. YC W21 alum.",
      facebookUrl: "https://facebook.com/alexrivera",
      linkedinUrl: "https://linkedin.com/in/alexrivera",
      twitterUrl: "https://x.com/alexrivera",
      instagramUrl: "https://instagram.com/alexrivera",
      status: "qualified",
      tags: ["saas", "founder", "yc-alum", "high-priority"],
      notes: "Very active on LinkedIn. Posts about SaaS metrics weekly. Responded positively to initial outreach.",
      _niche: "B2B SaaS & Software",
      _platforms: ["facebook", "linkedin", "twitter", "instagram"],
    },
    {
      campaignId: campaign1.id,
      fullName: "Priya Sharma",
      email: "priya@growthlabs.com",
      phone: "+1 (212) 555-0198",
      company: "Growth Labs",
      jobTitle: "VP of Marketing",
      location: "New York, NY",
      bio: "Growth marketing expert helping SaaS companies scale from $1M to $10M ARR. Speaker at SaaStr.",
      linkedinUrl: "https://linkedin.com/in/priyasharma",
      twitterUrl: "https://x.com/priyagrowth",
      instagramUrl: "https://instagram.com/priyagrowth",
      status: "contacted",
      tags: ["marketing", "saas", "speaker"],
      _niche: "B2B SaaS & Software",
      _platforms: ["facebook", "linkedin", "twitter", "instagram"],
    },
    {
      campaignId: campaign1.id,
      fullName: "Marcus Chen",
      email: "marcus.chen@nexusdigital.co",
      company: "Nexus Digital",
      jobTitle: "Head of Product",
      location: "Austin, TX",
      bio: "Product leader passionate about user experience and data-driven decisions.",
      linkedinUrl: "https://linkedin.com/in/marcuschen",
      status: "new",
      tags: ["product", "saas"],
      _niche: "B2B SaaS & Software",
      _platforms: ["facebook", "linkedin", "twitter"],
    },
    {
      campaignId: campaign1.id,
      fullName: "Jordan Blake",
      email: "jordan@sparkventures.io",
      company: "Spark Innovation",
      jobTitle: "CTO",
      location: "Seattle, WA",
      bio: "Engineering leader with 15+ years building scalable SaaS platforms.",
      linkedinUrl: "https://linkedin.com/in/jordanblake",
      twitterUrl: "https://x.com/jordanblakedev",
      status: "new",
      tags: ["engineering", "cto", "saas"],
      _niche: "B2B SaaS & Software",
      _platforms: ["facebook", "linkedin", "twitter"],
    },
    {
      campaignId: campaign2.id,
      fullName: "Victoria Reeves",
      email: "victoria@luxproperties.com",
      phone: "+1 (305) 555-0167",
      company: "Lux Properties",
      jobTitle: "Managing Partner",
      location: "Miami, FL",
      bio: "Luxury real estate investor with a portfolio spanning South Florida. 20+ years experience.",
      facebookUrl: "https://facebook.com/victoriareeves",
      linkedinUrl: "https://linkedin.com/in/victoriareeves",
      instagramUrl: "https://instagram.com/victoriareeveslux",
      status: "contacted",
      tags: ["real-estate", "luxury", "investor"],
      notes: "Interested in commercial properties. Follow up next week.",
      _niche: "Real Estate & Property",
      _platforms: ["facebook", "linkedin", "instagram"],
    },
    {
      campaignId: campaign2.id,
      fullName: "Robert Kim",
      email: "robert.kim@peakinvest.com",
      company: "Peak Ventures",
      jobTitle: "Senior Partner",
      location: "Los Angeles, CA",
      bio: "Real estate and venture capital. Building wealth through strategic property investments.",
      facebookUrl: "https://facebook.com/robertkiminvest",
      linkedinUrl: "https://linkedin.com/in/robertkim",
      status: "new",
      tags: ["real-estate", "venture-capital"],
      _niche: "Real Estate & Property",
      _platforms: ["facebook", "linkedin"],
    },
    {
      campaignId: campaign2.id,
      fullName: "Dana Wright",
      email: "dana@elevateco.com",
      company: "Elevate Co",
      jobTitle: "Director of Acquisitions",
      location: "Chicago, IL",
      bio: "Finding and closing the best commercial real estate deals in the midwest.",
      linkedinUrl: "https://linkedin.com/in/danawright",
      status: "new",
      tags: ["real-estate", "commercial"],
      _niche: "Real Estate & Property",
      _platforms: ["facebook", "linkedin"],
    },
    {
      campaignId: campaign3.id,
      fullName: "Tyler Brooks",
      email: "tyler@fitempire.com",
      company: "Fit Empire",
      jobTitle: "Founder & Head Coach",
      location: "Austin, TX",
      bio: "Helping people transform their lives through fitness. Owner of 3 gyms.",
      facebookUrl: "https://facebook.com/tylerbrooksfit",
      twitterUrl: "https://x.com/tylerfit",
      instagramUrl: "https://instagram.com/tylerbrooksfit",
      status: "new",
      tags: ["fitness", "gym-owner"],
      _niche: "Health & Fitness",
      _platforms: ["facebook", "twitter", "instagram"],
    },
  ];

  for (const { _niche, _platforms, ...leadData } of seedLeadProfiles) {
    const scoring = calculateLeadScore(leadData, {
      campaignNiche: _niche,
      campaignPlatforms: _platforms,
      leaderPlatform: _platforms[0],
      leaderFollowerCount: 200000,
    });
    await storage.createLead({
      ...leadData,
      confidenceScore: scoring.confidenceScore,
      grade: scoring.grade,
      scoreBreakdown: scoring.scoreBreakdown,
    });
  }

  const lead1 = (await storage.getLeads(campaign1.id))[0];
  const lead2 = (await storage.getLeads(campaign1.id))[1];
  const lead3 = (await storage.getLeads(campaign2.id))[0];

  if (lead1) {
    await storage.createOutreach({
      leadId: lead1.id,
      campaignId: campaign1.id,
      platform: "linkedin",
      messageType: "connection",
      content: "Hi Alex, I noticed your impressive work at TechFlow. I'd love to connect and discuss potential synergies in the SaaS space. Looking forward to hearing from you!",
      status: "sent",
      sentAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    });

    await storage.createOutreach({
      leadId: lead1.id,
      campaignId: campaign1.id,
      platform: "linkedin",
      messageType: "dm",
      content: "Thanks for connecting, Alex! I saw your recent post about scaling SaaS metrics. We're working on something similar and I think there could be a great partnership opportunity. Would you be open to a quick 15-min call this week?",
      status: "sent",
      sentAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    });
  }

  if (lead2) {
    await storage.createOutreach({
      leadId: lead2.id,
      campaignId: campaign1.id,
      platform: "twitter",
      messageType: "comment",
      content: "Great insights on growth marketing, Priya! Your SaaStr talk on ARR scaling was spot-on. Would love to discuss this further.",
      status: "sent",
      sentAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    });
  }

  if (lead3) {
    await storage.createOutreach({
      leadId: lead3.id,
      campaignId: campaign2.id,
      platform: "facebook",
      messageType: "dm",
      content: "Hi Victoria, I came across your portfolio work in South Florida luxury properties. Impressive track record! I have a commercial opportunity in Miami that might interest you. Would you be open to discussing?",
      status: "sent",
      sentAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    });
  }

  console.log("Database seeded successfully");
}
