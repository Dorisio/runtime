/**
 * SDK Client Functionality Test
 *
 * Tests core Runtime SDK operations: initialization, configuration,
 * and basic lifecycle of the client. This covers essential Runtime
 * operations that all integrations depend on.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { getConfig, resetConfig } from '../src/config';

describe('Client Configuration', () => {
  beforeEach(() => {
    // Reset to clean state before each test
    resetConfig();
  });

  afterEach(() => {
    // Clean up environment variables
    delete process.env.DORISIO_API_URL;
    delete process.env.DORISIO_DEBUG;
    delete process.env.DORISIO_TIMEOUT;
  });

  describe('getConfig', () => {
    it('should return default config when no environment is set', () => {
      const config = getConfig();

      expect(config).toBeDefined();
      expect(config.apiUrl).toBeDefined();
      expect(config.timeout).toBeGreaterThan(0);
      expect(config.retryAttempts).toBeGreaterThanOrEqual(0);
    });

    it('should have valid configuration structure', () => {
      const config = getConfig();

      // Core required fields
      expect(typeof config.apiUrl).toBe('string');
      expect(typeof config.timeout).toBe('number');
      expect(typeof config.retryAttempts).toBe('number');
      expect(typeof config.retryDelay).toBe('number');
      expect(typeof config.debug).toBe('boolean');
      expect(typeof config.deduplication).toBe('boolean');

      // Numeric constraints
      expect(config.timeout).toBeGreaterThan(0);
      expect(config.retryAttempts).toBeGreaterThanOrEqual(0);
    });

    it('should be consistent across multiple calls', () => {
      const config1 = getConfig();
      const config2 = getConfig();

      expect(config1.apiUrl).toBe(config2.apiUrl);
      expect(config1.timeout).toBe(config2.timeout);
      expect(config1.retryAttempts).toBe(config2.retryAttempts);
    });
  });
});
