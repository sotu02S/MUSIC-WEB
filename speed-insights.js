/**
 * Vercel Speed Insights Initialization
 * This script initializes Vercel Speed Insights for performance monitoring
 */
import { injectSpeedInsights } from 'https://cdn.jsdelivr.net/npm/@vercel/speed-insights@2.0.0/dist/index.mjs';

// Initialize Speed Insights
injectSpeedInsights({
    debug: false, // Set to true in development if you want to see debug logs
});
