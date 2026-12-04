export const MATCHING_WEIGHTS = {
  awareness: {
    audience: 40,
    engagement: 15,
    portfolio: 10,
    location: 10,
    category: 10,
    budget: 15
  },
  leads: {
    audience: 15,
    engagement: 40,
    portfolio: 10,
    location: 10,
    category: 15,
    budget: 10
  },
  content: {
    audience: 10,
    engagement: 15,
    portfolio: 45,
    location: 10,
    category: 10,
    budget: 10
  },
  local: {
    audience: 10,
    engagement: 15,
    portfolio: 10,
    location: 40,
    category: 20,
    budget: 5
  }
} as const;

export type CampaignObjective = keyof typeof MATCHING_WEIGHTS;
