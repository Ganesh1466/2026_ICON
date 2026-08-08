export const FREE_LIMITS = {
  maxAlerts: 5,
  maxContracts: 10,
  maxListings: 3,
  advancedDSS: false,
  voiceAlerts: false,
  bulkOperations: false,
};

export const SUBSCRIPTION_PLANS = {
  free: {
    name: 'Free',
    price: 0,
    color: '#64748b',
    features: FREE_LIMITS,
  },
  pro: {
    name: 'Pro',
    price: 9.99,
    color: '#3b82f6',
    features: {
      maxAlerts: 50,
      maxContracts: 50,
      maxListings: 20,
      advancedDSS: true,
      voiceAlerts: true,
      bulkOperations: true,
    },
  },
  enterprise: {
    name: 'Enterprise',
    price: 49.99,
    color: '#8b5cf6',
    features: {
      maxAlerts: Infinity,
      maxContracts: Infinity,
      maxListings: Infinity,
      advancedDSS: true,
      voiceAlerts: true,
      bulkOperations: true,
    },
  },
};

const subscriptionListeners = new Set();

const defaultStatus = {
  plan: 'free',
  isActive: true,
  features: FREE_LIMITS,
  expiresAt: null,
  daysRemaining: null,
};

const getSubscriptionStatus = async (userId) => {
  if (!userId) return defaultStatus;
  return {
    ...defaultStatus,
    plan: 'pro',
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    daysRemaining: 30,
  };
};

const refreshStatus = async (userId) => getSubscriptionStatus(userId);

const addListener = (listener) => {
  subscriptionListeners.add(listener);
  return () => subscriptionListeners.delete(listener);
};

const notifyListeners = (status) => {
  subscriptionListeners.forEach((listener) => listener(status));
};

export default {
  FREE_LIMITS,
  SUBSCRIPTION_PLANS,
  getSubscriptionStatus,
  refreshStatus,
  addListener,
  notifyListeners,
  canUseFeature: (subscription, feature) => {
    switch (feature) {
      case 'unlimited_alerts':
        return subscription.features.maxAlerts === Infinity;
      case 'unlimited_contracts':
        return subscription.features.maxContracts === Infinity;
      case 'advanced_dss':
        return subscription.features.advancedDSS;
      case 'voice_alerts':
        return subscription.features.voiceAlerts;
      case 'bulk_operations':
        return subscription.features.bulkOperations;
      default:
        return true;
    }
  },
  checkLimit: (subscription, limitType, currentCount) => {
    switch (limitType) {
      case 'alerts':
        return currentCount < subscription.features.maxAlerts;
      case 'contracts':
        return currentCount < subscription.features.maxContracts;
      case 'listings':
        return currentCount < subscription.features.maxListings;
      default:
        return true;
    }
  },
};
