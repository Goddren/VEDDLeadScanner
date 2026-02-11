import type { ScoreBreakdown, ScoreFactor } from "@shared/schema";

interface LeadProfile {
  fullName: string;
  email?: string | null;
  phone?: string | null;
  company?: string | null;
  jobTitle?: string | null;
  location?: string | null;
  bio?: string | null;
  facebookUrl?: string | null;
  linkedinUrl?: string | null;
  twitterUrl?: string | null;
  instagramUrl?: string | null;
  tags?: string[] | null;
}

interface ScoringContext {
  campaignNiche?: string;
  campaignPlatforms?: string[];
  leaderPlatform?: string;
  leaderFollowerCount?: number;
}

const SENIORITY_KEYWORDS: Record<string, number> = {
  "ceo": 20, "founder": 20, "co-founder": 20, "president": 20, "owner": 20,
  "cto": 18, "cfo": 18, "coo": 18, "cmo": 18, "cro": 18, "chief": 18,
  "managing partner": 18, "general partner": 18,
  "vp": 16, "vice president": 16, "partner": 16,
  "director": 14, "head of": 14, "principal": 14,
  "senior manager": 12, "senior broker": 12, "senior": 11,
  "manager": 10, "lead": 10,
  "specialist": 7, "coordinator": 6, "associate": 5, "analyst": 5,
  "assistant": 3, "intern": 2,
};

const NICHE_KEYWORDS: Record<string, string[]> = {
  "saas": ["saas", "software", "b2b", "startup", "tech", "platform", "cloud", "api", "product", "arr", "mrr", "churn", "subscription"],
  "real estate": ["real estate", "property", "investor", "commercial", "residential", "portfolio", "mortgage", "broker", "development", "construction"],
  "fitness": ["fitness", "gym", "health", "trainer", "coach", "wellness", "nutrition", "exercise", "sports", "athletic"],
  "marketing": ["marketing", "growth", "seo", "content", "brand", "social media", "advertising", "ppc", "acquisition", "funnel"],
  "finance": ["finance", "investment", "banking", "wealth", "trading", "capital", "fund", "portfolio", "fintech", "accounting"],
  "ecommerce": ["ecommerce", "e-commerce", "retail", "shop", "store", "product", "merchandise", "dropshipping", "amazon", "shopify"],
  "education": ["education", "learning", "teaching", "course", "training", "academy", "school", "university", "student", "edtech"],
  "healthcare": ["healthcare", "medical", "health", "clinical", "patient", "pharma", "biotech", "hospital", "therapy", "diagnostic"],
};

function scoreFactor(key: string, name: string, score: number, maxScore: number, description: string): ScoreFactor {
  return { key, name, score: Math.min(score, maxScore), maxScore, description };
}

function scoreProfileCompleteness(lead: LeadProfile): ScoreFactor {
  let score = 0;
  const fields = [
    { val: lead.email, pts: 4 },
    { val: lead.phone, pts: 3 },
    { val: lead.company, pts: 3 },
    { val: lead.jobTitle, pts: 3 },
    { val: lead.location, pts: 2 },
    { val: lead.bio, pts: 3 },
  ];
  const present = fields.filter(f => f.val).map(f => f.pts);
  score = present.reduce((a, b) => a + b, 0);
  const total = fields.filter(f => f.val).length;

  let desc = `${total} of 6 profile fields filled`;
  if (total >= 5) desc += " - Highly complete profile";
  else if (total >= 3) desc += " - Moderately complete";
  else desc += " - Sparse profile data";

  return scoreFactor("profile_completeness", "Profile Completeness", score, 18, desc);
}

function scoreSocialPresence(lead: LeadProfile): ScoreFactor {
  let score = 0;
  const platforms: string[] = [];
  if (lead.linkedinUrl) { score += 5; platforms.push("LinkedIn"); }
  if (lead.twitterUrl) { score += 4; platforms.push("X"); }
  if (lead.facebookUrl) { score += 3; platforms.push("Facebook"); }
  if (lead.instagramUrl) { score += 3; platforms.push("Instagram"); }

  const desc = platforms.length > 0
    ? `Found on ${platforms.join(", ")} (${platforms.length} platform${platforms.length > 1 ? "s" : ""})`
    : "No social profiles detected";

  return scoreFactor("social_presence", "Social Presence", score, 15, desc);
}

function scoreRoleSeniority(lead: LeadProfile): ScoreFactor {
  if (!lead.jobTitle) {
    return scoreFactor("role_seniority", "Role Seniority", 0, 20, "No job title available");
  }

  const title = lead.jobTitle.toLowerCase();
  let bestScore = 0;
  let matchedRole = "";

  for (const [keyword, pts] of Object.entries(SENIORITY_KEYWORDS)) {
    const regex = new RegExp(`(?:^|\\W)${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:\\W|$)`, "i");
    if (regex.test(title) && pts > bestScore) {
      bestScore = pts;
      matchedRole = keyword;
    }
  }

  if (bestScore === 0) {
    bestScore = 4;
    matchedRole = "unranked role";
  }

  let level = "Entry Level";
  if (bestScore >= 18) level = "C-Suite / Founder";
  else if (bestScore >= 16) level = "VP Level";
  else if (bestScore >= 14) level = "Director Level";
  else if (bestScore >= 10) level = "Manager Level";
  else if (bestScore >= 7) level = "Individual Contributor";

  return scoreFactor("role_seniority", "Role Seniority", bestScore, 20,
    `${level} - "${lead.jobTitle}" identified as ${matchedRole}`);
}

function scoreNicheRelevance(lead: LeadProfile, context: ScoringContext): ScoreFactor {
  if (!context.campaignNiche) {
    return scoreFactor("niche_relevance", "Niche Relevance", 5, 15, "No campaign niche specified");
  }

  const niche = context.campaignNiche.toLowerCase();
  const searchText = [lead.jobTitle, lead.bio, lead.company, ...(lead.tags || [])].filter(Boolean).join(" ").toLowerCase();

  let matchedKeywords: string[] = [];
  let bestCategory = "";

  for (const [category, keywords] of Object.entries(NICHE_KEYWORDS)) {
    if (niche.includes(category) || category.split(" ").some(w => niche.includes(w))) {
      bestCategory = category;
      matchedKeywords = keywords.filter(kw => searchText.includes(kw));
      break;
    }
  }

  if (!bestCategory) {
    const nicheWords = niche.split(/[\s&,]+/).filter(w => w.length > 2);
    matchedKeywords = nicheWords.filter(w => searchText.includes(w));
  }

  let score = 0;
  if (matchedKeywords.length >= 5) score = 15;
  else if (matchedKeywords.length >= 3) score = 12;
  else if (matchedKeywords.length >= 2) score = 9;
  else if (matchedKeywords.length >= 1) score = 6;
  else score = 2;

  const desc = matchedKeywords.length > 0
    ? `${matchedKeywords.length} niche keyword${matchedKeywords.length > 1 ? "s" : ""} matched: ${matchedKeywords.slice(0, 4).join(", ")}${matchedKeywords.length > 4 ? "..." : ""}`
    : "No direct niche keyword matches found";

  return scoreFactor("niche_relevance", "Niche Relevance", score, 15, desc);
}

function scorePlatformAlignment(lead: LeadProfile, context: ScoringContext): ScoreFactor {
  const targetPlatforms = context.campaignPlatforms || [];
  if (targetPlatforms.length === 0) {
    return scoreFactor("platform_alignment", "Platform Alignment", 3, 10, "No target platforms specified");
  }

  const leadPlatforms: Record<string, boolean> = {
    facebook: !!lead.facebookUrl,
    linkedin: !!lead.linkedinUrl,
    twitter: !!lead.twitterUrl,
    instagram: !!lead.instagramUrl,
  };

  let matches = 0;
  const matched: string[] = [];
  const platformLabels: Record<string, string> = { twitter: "X", facebook: "Facebook", linkedin: "LinkedIn", instagram: "Instagram" };
  for (const p of targetPlatforms) {
    if (leadPlatforms[p]) {
      matches++;
      matched.push(platformLabels[p] || p.charAt(0).toUpperCase() + p.slice(1));
    }
  }

  const ratio = matches / targetPlatforms.length;
  let score = Math.round(ratio * 10);
  if (matches >= 2) score = Math.min(score + 2, 10);

  const desc = matched.length > 0
    ? `Present on ${matched.join(", ")} (${matches}/${targetPlatforms.length} target platforms)`
    : `Not found on any of the ${targetPlatforms.length} target platforms`;

  return scoreFactor("platform_alignment", "Platform Alignment", score, 10, desc);
}

function scoreEngagementPotential(lead: LeadProfile, context: ScoringContext): ScoreFactor {
  let score = 0;
  const signals: string[] = [];

  if (lead.bio && lead.bio.length > 50) {
    score += 3;
    signals.push("detailed bio");
  } else if (lead.bio) {
    score += 1;
    signals.push("brief bio");
  }

  const tagCount = lead.tags?.length || 0;
  if (tagCount >= 3) {
    score += 3;
    signals.push(`${tagCount} interest tags`);
  } else if (tagCount >= 1) {
    score += 1;
    signals.push(`${tagCount} interest tag${tagCount > 1 ? "s" : ""}`);
  }

  if (lead.email && lead.phone) {
    score += 2;
    signals.push("multiple contact methods");
  }

  if (lead.linkedinUrl && lead.twitterUrl) {
    score += 2;
    signals.push("active on multiple platforms");
  }

  const desc = signals.length > 0
    ? `Signals: ${signals.join(", ")}`
    : "Limited engagement signals detected";

  return scoreFactor("engagement_potential", "Engagement Potential", score, 10, desc);
}

function scoreNetworkProximity(lead: LeadProfile, context: ScoringContext): ScoreFactor {
  let score = 0;
  const reasons: string[] = [];

  if (context.leaderPlatform) {
    const platformMap: Record<string, string | null | undefined> = {
      facebook: lead.facebookUrl,
      linkedin: lead.linkedinUrl,
      twitter: lead.twitterUrl,
      instagram: lead.instagramUrl,
    };
    if (platformMap[context.leaderPlatform]) {
      score += 4;
      reasons.push("shares platform with niche leader");
    }
  }

  if (context.leaderFollowerCount) {
    if (context.leaderFollowerCount >= 500000) {
      score += 3;
      reasons.push("discovered from high-influence leader");
    } else if (context.leaderFollowerCount >= 100000) {
      score += 2;
      reasons.push("discovered from established leader");
    } else {
      score += 1;
      reasons.push("discovered from niche leader");
    }
  }

  const tagOverlap = (lead.tags || []).filter(t => t !== "scanned");
  if (tagOverlap.length >= 2) {
    score += 1;
    reasons.push("multiple niche-related tags");
  }

  const desc = reasons.length > 0
    ? reasons.join(", ")
    : "No network proximity data available";

  return scoreFactor("network_proximity", "Network Proximity", score, 8, desc.charAt(0).toUpperCase() + desc.slice(1));
}

function scoreContactQuality(lead: LeadProfile): ScoreFactor {
  let score = 0;
  const signals: string[] = [];

  if (lead.email) {
    const domain = lead.email.split("@")[1]?.toLowerCase() || "";
    const freeProviders = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "aol.com"];
    if (!freeProviders.includes(domain) && domain.length > 0) {
      score += 3;
      signals.push("business email");
    } else {
      score += 1;
      signals.push("personal email");
    }
  }

  if (lead.phone) {
    score += 2;
    signals.push("phone number available");
  }

  if (lead.company && lead.jobTitle) {
    score += 2;
    signals.push("verified company role");
  }

  const desc = signals.length > 0
    ? signals.join(", ")
    : "No verified contact information";

  return scoreFactor("contact_quality", "Contact Quality", score, 7, desc.charAt(0).toUpperCase() + desc.slice(1));
}

export function calculateLeadScore(lead: LeadProfile, context: ScoringContext = {}): { confidenceScore: number; grade: string; scoreBreakdown: ScoreBreakdown } {
  const factors: ScoreFactor[] = [
    scoreRoleSeniority(lead),
    scoreProfileCompleteness(lead),
    scoreNicheRelevance(lead, context),
    scoreSocialPresence(lead),
    scorePlatformAlignment(lead, context),
    scoreEngagementPotential(lead, context),
    scoreNetworkProximity(lead, context),
    scoreContactQuality(lead),
  ];

  const totalScore = factors.reduce((sum, f) => sum + f.score, 0);
  const maxPossibleScore = factors.reduce((sum, f) => sum + f.maxScore, 0);
  const confidenceScore = Math.round((totalScore / maxPossibleScore) * 100);

  let grade = "D";
  if (confidenceScore >= 90) grade = "A+";
  else if (confidenceScore >= 80) grade = "A";
  else if (confidenceScore >= 65) grade = "B";
  else if (confidenceScore >= 50) grade = "C";

  return {
    confidenceScore,
    grade,
    scoreBreakdown: { factors, totalScore, maxPossibleScore },
  };
}
