import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  UserCheck,
  Globe,
  Briefcase,
  Target,
  Layers,
  TrendingUp,
  Network,
  ShieldCheck,
  Info,
} from "lucide-react";

const scoringFactors = [
  {
    key: "role_seniority",
    name: "Role Seniority",
    maxScore: 20,
    icon: Briefcase,
    color: "text-violet-600 dark:text-violet-400",
    bgColor: "bg-violet-500/10",
    description: "Evaluates the decision-making power of the lead based on their job title. C-suite executives, founders, and VPs score highest because they can directly approve deals.",
    details: [
      { label: "CEO / Founder / President", value: "20 pts" },
      { label: "CTO / CFO / CMO / COO", value: "18 pts" },
      { label: "VP / Vice President", value: "16 pts" },
      { label: "Director / Head of Department", value: "14 pts" },
      { label: "Senior Manager / Team Lead", value: "10-12 pts" },
      { label: "Specialist / Analyst", value: "5-7 pts" },
      { label: "No title available", value: "0 pts" },
    ],
  },
  {
    key: "profile_completeness",
    name: "Profile Completeness",
    maxScore: 18,
    icon: UserCheck,
    color: "text-emerald-600 dark:text-emerald-400",
    bgColor: "bg-emerald-500/10",
    description: "Measures how much information we have about the lead. More complete profiles mean higher quality outreach and better personalization.",
    details: [
      { label: "Email address", value: "4 pts" },
      { label: "Company name", value: "3 pts" },
      { label: "Job title", value: "3 pts" },
      { label: "Phone number", value: "3 pts" },
      { label: "Bio / About section", value: "3 pts" },
      { label: "Location", value: "2 pts" },
    ],
  },
  {
    key: "niche_relevance",
    name: "Niche Relevance",
    maxScore: 15,
    icon: Target,
    color: "text-rose-600 dark:text-rose-400",
    bgColor: "bg-rose-500/10",
    description: "Analyzes how closely the lead's profile matches your campaign's target niche. We scan their job title, bio, company, and tags for industry-specific keywords.",
    details: [
      { label: "5+ keyword matches", value: "15 pts" },
      { label: "3-4 keyword matches", value: "12 pts" },
      { label: "2 keyword matches", value: "9 pts" },
      { label: "1 keyword match", value: "6 pts" },
      { label: "No matches found", value: "2 pts" },
    ],
  },
  {
    key: "social_presence",
    name: "Social Presence",
    maxScore: 15,
    icon: Globe,
    color: "text-blue-600 dark:text-blue-400",
    bgColor: "bg-blue-500/10",
    description: "Checks how many social platforms the lead is active on. LinkedIn carries the most weight for B2B leads, followed by X (Twitter), Facebook, and Instagram.",
    details: [
      { label: "LinkedIn profile found", value: "5 pts" },
      { label: "X (Twitter) profile found", value: "4 pts" },
      { label: "Facebook profile found", value: "3 pts" },
      { label: "Instagram profile found", value: "3 pts" },
    ],
  },
  {
    key: "platform_alignment",
    name: "Platform Alignment",
    maxScore: 10,
    icon: Layers,
    color: "text-cyan-600 dark:text-cyan-400",
    bgColor: "bg-cyan-500/10",
    description: "Measures whether the lead is present on the same platforms your campaign targets. Higher alignment means you can reach them through your preferred channels.",
    details: [
      { label: "Present on all target platforms", value: "10 pts" },
      { label: "Present on 2+ target platforms", value: "7-8 pts" },
      { label: "Present on 1 target platform", value: "3-5 pts" },
      { label: "Not on any target platform", value: "0 pts" },
    ],
  },
  {
    key: "engagement_potential",
    name: "Engagement Potential",
    maxScore: 10,
    icon: TrendingUp,
    color: "text-amber-600 dark:text-amber-400",
    bgColor: "bg-amber-500/10",
    description: "Estimates how likely the lead is to engage with your outreach. Based on the richness of their profile, number of interest tags, and whether they have multiple contact methods.",
    details: [
      { label: "Detailed bio (50+ chars)", value: "3 pts" },
      { label: "3+ interest tags", value: "3 pts" },
      { label: "Multiple contact methods", value: "2 pts" },
      { label: "Active on multiple platforms", value: "2 pts" },
    ],
  },
  {
    key: "network_proximity",
    name: "Network Proximity",
    maxScore: 8,
    icon: Network,
    color: "text-indigo-600 dark:text-indigo-400",
    bgColor: "bg-indigo-500/10",
    description: "Evaluates how closely connected the lead is to the niche leaders in your campaign. Leads discovered from high-influence leaders with large followings score higher.",
    details: [
      { label: "Shares platform with niche leader", value: "4 pts" },
      { label: "From high-influence leader (500K+)", value: "3 pts" },
      { label: "From established leader (100K+)", value: "2 pts" },
      { label: "Multiple niche-related tags", value: "1 pt" },
    ],
  },
  {
    key: "contact_quality",
    name: "Contact Quality",
    maxScore: 7,
    icon: ShieldCheck,
    color: "text-teal-600 dark:text-teal-400",
    bgColor: "bg-teal-500/10",
    description: "Assesses the quality and reliability of the lead's contact information. Business emails score higher than personal ones, and having a verified company role adds confidence.",
    details: [
      { label: "Business email (custom domain)", value: "3 pts" },
      { label: "Personal email (Gmail, etc.)", value: "1 pt" },
      { label: "Phone number available", value: "2 pts" },
      { label: "Verified company + job title", value: "2 pts" },
    ],
  },
];

const gradeScale = [
  { grade: "A+", range: "90-100%", color: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20", label: "Excellent Match" },
  { grade: "A", range: "80-89%", color: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20", label: "Strong Match" },
  { grade: "B", range: "65-79%", color: "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/20", label: "Good Match" },
  { grade: "C", range: "50-64%", color: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/20", label: "Average Match" },
  { grade: "D", range: "Below 50%", color: "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/20", label: "Weak Match" },
];

export default function Scoring() {
  return (
    <div className="flex flex-col gap-6 p-6 max-w-4xl mx-auto w-full">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-scoring-title">
          How Lead Scoring Works
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Every lead receives a confidence score based on 8 key factors. Here's exactly how each factor is calculated and weighted.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Info className="h-4 w-4 text-muted-foreground" />
            Grade Scale
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            The total score across all 8 factors is converted to a percentage (0-100%) and assigned a letter grade. Leads with higher grades are more likely to convert and should be prioritized for outreach.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
            {gradeScale.map((g) => (
              <div
                key={g.grade}
                className={`flex flex-col items-center gap-1 px-3 py-3 rounded-md border ${g.color}`}
                data-testid={`text-grade-${g.grade.replace("+", "plus")}`}
              >
                <span className="text-xl font-bold">{g.grade}</span>
                <span className="text-xs font-medium">{g.label}</span>
                <span className="text-xs opacity-70">{g.range}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-lg font-semibold mb-1">Scoring Factors</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Each factor contributes a specific number of points to the overall score. The maximum possible score is 103 points.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {scoringFactors.map((factor) => {
          const Icon = factor.icon;
          return (
            <Card key={factor.key} data-testid={`card-factor-${factor.key}`}>
              <CardContent className="pt-5">
                <div className="flex items-start gap-4">
                  <div className={`flex items-center justify-center w-10 h-10 rounded-md shrink-0 ${factor.bgColor}`}>
                    <Icon className={`h-5 w-5 ${factor.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-semibold text-sm">{factor.name}</h3>
                      <Badge variant="secondary" className="text-xs">
                        Up to {factor.maxScore} pts
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      {factor.description}
                    </p>
                    <div className="space-y-1">
                      {factor.details.map((detail, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-4 text-xs py-1 px-2 rounded-md bg-muted/50"
                        >
                          <span>{detail.label}</span>
                          <span className="font-medium shrink-0">{detail.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardContent className="pt-5">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-sm mb-1">How to Improve Lead Scores</h3>
              <ul className="text-sm text-muted-foreground space-y-1.5">
                <li>Target niche leaders with large, engaged followings for better Network Proximity scores.</li>
                <li>Focus campaigns on specific niches to improve Niche Relevance matching.</li>
                <li>Set your campaign to target the platforms where your ideal leads are most active.</li>
                <li>Prioritize leads with business emails and complete profiles for higher Contact Quality.</li>
                <li>Look for leads with C-suite or VP titles for maximum Role Seniority scores.</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
