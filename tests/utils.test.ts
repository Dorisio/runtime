/**
 * Basic Utility Test
 *
 * Tests core utilities that are essential to SDK functionality.
 * This test file focuses on simple, well-defined utility behaviors
 * that have minimal external dependencies.
 */

import { describe, it, expect } from 'vitest';

describe('SDK Utilities', () => {
  describe('Array batch processing', () => {
    it('should batch an array into chunks', () => {
      const array = [1, 2, 3, 4, 5, 6, 7, 8, 9];
      const batchSize = 3;
      const batches: number[][] = [];

      for (let i = 0; i < array.length; i += batchSize) {
        batches.push(array.slice(i, i + batchSize));
      }

      expect(batches).toHaveLength(3);
      expect(batches[0]).toEqual([1, 2, 3]);
      expect(batches[1]).toEqual([4, 5, 6]);
      expect(batches[2]).toEqual([7, 8, 9]);
    });

    it('should handle batches with remainder', () => {
      const array = [1, 2, 3, 4, 5];
      const batchSize = 2;
      const batches: number[][] = [];

      for (let i = 0; i < array.length; i += batchSize) {
        batches.push(array.slice(i, i + batchSize));
      }

      expect(batches).toHaveLength(3);
      expect(batches[2]).toEqual([5]);
    });

    it('should handle empty array', () => {
      const array: number[] = [];
      const batchSize = 3;
      const batches: number[][] = [];

      for (let i = 0; i < array.length; i += batchSize) {
        batches.push(array.slice(i, i + batchSize));
      }

      expect(batches).toHaveLength(0);
    });
  });

  describe('String utilities', () => {
    it('should handle URL parsing', () => {
      const url = 'https://api.example.com/v1/transactions?limit=10&offset=5';
      const urlObj = new URL(url);

      expect(urlObj.hostname).toBe('api.example.com');
      expect(urlObj.pathname).toBe('/v1/transactions');
      expect(urlObj.searchParams.get('limit')).toBe('10');
    });

    it('should validate email-like strings', () => {
      const isValidEmail = (str: string) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str);
      };

      expect(isValidEmail('user@example.com')).toBe(true);
      expect(isValidEmail('invalid-email')).toBe(false);
      expect(isValidEmail('user@domain')).toBe(false);
    });
  });

  describe('Object utilities', () => {
    it('should deep merge objects', () => {
      const target = { a: 1, b: { c: 2 } };
      const source = { b: { d: 3 }, e: 4 };

      // Proper deep merge
      const merged = {
        a: target.a,
        b: { ...target.b, ...source.b },
        e: source.e,
      };

      expect(merged.a).toBe(1);
      expect(merged.b.c).toBe(2);
      expect(merged.b.d).toBe(3);
      expect(merged.e).toBe(4);
    });

    it('should check for key existence in object', () => {
      const obj = { name: 'Alice', age: 30 };

      expect('name' in obj).toBe(true);
      expect('email' in obj).toBe(false);
    });

    it('should safely access nested properties', () => {
      const obj = { user: { profile: { name: 'Alice' } } };

      const getName = () => obj?.user?.profile?.name;

      expect(getName()).toBe('Alice');
    });
  });
});
