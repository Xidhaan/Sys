export const BRAND_COLORS = {
  brown: '#654321', // Darker brown as primary
  brownDark: '#4A2C17', // Even darker for accents
  brownLight: '#8B4513', // Original brown as lighter option
} as const;

export const ORDER_STATUSES = {
  RECEIVED: 'received',
  IN_PROGRESS: 'in-progress', 
  COMPLETED: 'completed',
} as const;

export const ORDER_TYPES = {
  DINE_IN: 'dine-in',
  TAKEOUT: 'takeout',
} as const;

export const CATEGORIES = {
  STARTERS: 'starters',
  MAINS: 'mains', 
  DESSERTS: 'desserts',
  DRINKS: 'drinks',
} as const;
