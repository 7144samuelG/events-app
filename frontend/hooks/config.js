
// Internet Identity Configuration
export const INTERNET_IDENTITY_URL = process.env.II_URL || 'https://identity.ic0.app';

// Canister IDs (automatically populated by dfx)
export const BACKEND_CANISTER_ID = process.env.BACKEND_CANISTER_ID || '';

// Network Configuration
export const IC_HOST = process.env.DFX_NETWORK === 'local' 
  ? 'http://localhost:4943' 
  : 'https://ic0.app';

// Authentication Settings
export const AUTH_CONFIG = {
  // Maximum time to wait for authentication (in milliseconds)
  maxTimeToLive: BigInt(7 * 24 * 60 * 60 * 1000 * 1000 * 1000), // 7 days in nanoseconds
  
  // Identity provider URL
  identityProvider: INTERNET_IDENTITY_URL,
  
  // Derivation origin for Internet Identity
  // This ensures each app gets a unique principal for the user
  derivationOrigin: process.env.II_DERIVATION_ORIGIN,
};

// Development mode flag
export const IS_DEVELOPMENT = process.env.DFX_NETWORK === 'local';

// Example: Feature flags for tutorial purposes
export const FEATURES = {
  enableAdvancedAuth: true,
  showDebugInfo: IS_DEVELOPMENT,
  enableBiometrics: true,
};

/**
 * Helper function to create an actor with the current configuration
 * This is used by the useActor hook to create authenticated backend connections
 */
import { createActor } from 'declarations/backend';

export function createActorWithConfig(options) {
  return createActor(BACKEND_CANISTER_ID, {
    agentOptions: {
      host: IC_HOST,
      ...options.agentOptions,
    },
  });
}