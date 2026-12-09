/**
 * Hook System Test
 *
 * Tests the hook system that provides deep customization of the request/response
 * lifecycle through beforeRequest, afterRequest, beforeResponse, and afterResponse hooks.
 * This ensures hook registration, execution order, and context mutation work correctly.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import {
  HookManager,
  HookContext,
  ResponseContext,
  HookRegistration,
} from '../src/lib/hooks';

describe('HookManager', () => {
  let hookManager: HookManager;

  beforeEach(() => {
    hookManager = new HookManager();
  });

  describe('registration', () => {
    it('should register a hook by name', () => {
      const hook: HookRegistration = {
        name: 'test-hook',
        beforeRequest: async (ctx) => ctx,
      };

      hookManager.register(hook);

      expect(hookManager.has('test-hook')).toBe(true);
    });

    it('should check if hook is registered', () => {
      const hook: HookRegistration = {
        name: 'my-hook',
      };

      hookManager.register(hook);

      expect(hookManager.has('my-hook')).toBe(true);
      expect(hookManager.has('nonexistent-hook')).toBe(false);
    });

    it('should unregister a hook by name', () => {
      const hook: HookRegistration = {
        name: 'removable-hook',
        beforeRequest: async (ctx) => ctx,
      };

      hookManager.register(hook);
      expect(hookManager.has('removable-hook')).toBe(true);

      hookManager.unregister('removable-hook');
      expect(hookManager.has('removable-hook')).toBe(false);
    });

    it('should not unregister hooks with different names', () => {
      hookManager.register({
        name: 'hook-1',
      });
      hookManager.register({
        name: 'hook-2',
      });

      hookManager.unregister('hook-1');

      expect(hookManager.has('hook-1')).toBe(false);
      expect(hookManager.has('hook-2')).toBe(true);
    });

    it('should clear all hooks', () => {
      hookManager.register({ name: 'hook-1' });
      hookManager.register({ name: 'hook-2' });
      hookManager.register({ name: 'hook-3' });

      hookManager.clear();

      expect(hookManager.has('hook-1')).toBe(false);
      expect(hookManager.has('hook-2')).toBe(false);
      expect(hookManager.has('hook-3')).toBe(false);
    });
  });

  describe('beforeRequest execution', () => {
    it('should execute beforeRequest hooks in order', async () => {
      const order: string[] = [];

      hookManager.register({
        name: 'hook-1',
        beforeRequest: async () => {
          order.push('hook-1');
        },
      });

      hookManager.register({
        name: 'hook-2',
        beforeRequest: async () => {
          order.push('hook-2');
        },
      });

      const ctx: HookContext = {
        method: 'GET',
        path: '/test',
        state: {},
      };

      await hookManager.executeBeforeRequest(ctx);

      expect(order).toEqual(['hook-1', 'hook-2']);
    });

    it('should allow hooks to modify context', async () => {
      hookManager.register({
        name: 'add-header',
        beforeRequest: async (ctx) => ({
          ...ctx,
          headers: {
            ...ctx.headers,
            'X-Custom-Header': 'test-value',
          },
        }),
      });

      const ctx: HookContext = {
        method: 'POST',
        path: '/create',
        headers: { 'Content-Type': 'application/json' },
        state: {},
      };

      const result = await hookManager.executeBeforeRequest(ctx);

      expect(result.headers).toBeDefined();
      expect(result.headers?.['X-Custom-Header']).toBe('test-value');
      expect(result.headers?.['Content-Type']).toBe('application/json');
    });

    it('should preserve state across hooks', async () => {
      hookManager.register({
        name: 'hook-1',
        beforeRequest: async (ctx) => ({
          ...ctx,
          state: { ...ctx.state, counter: 1 },
        }),
      });

      hookManager.register({
        name: 'hook-2',
        beforeRequest: async (ctx) => ({
          ...ctx,
          state: { ...ctx.state, counter: (ctx.state.counter as number) + 1 },
        }),
      });

      const ctx: HookContext = {
        method: 'GET',
        path: '/test',
        state: {},
      };

      const result = await hookManager.executeBeforeRequest(ctx);

      expect(result.state.counter).toBe(2);
    });
  });

  describe('beforeResponse execution', () => {
    it('should execute beforeResponse hooks in order', async () => {
      const order: string[] = [];

      hookManager.register({
        name: 'hook-1',
        beforeResponse: async () => {
          order.push('hook-1');
        },
      });

      hookManager.register({
        name: 'hook-2',
        beforeResponse: async () => {
          order.push('hook-2');
        },
      });

      const ctx: ResponseContext = {
        status: 200,
        body: { result: 'success' },
        request: {
          method: 'GET',
          path: '/test',
          state: {},
        },
        state: {},
      };

      await hookManager.executeBeforeResponse(ctx);

      expect(order).toEqual(['hook-1', 'hook-2']);
    });

    it('should allow hooks to modify response body', async () => {
      hookManager.register({
        name: 'enrich-response',
        beforeResponse: async (ctx) => ({
          ...ctx,
          body: {
            ...ctx.body,
            enriched: true,
          },
        }),
      });

      const ctx: ResponseContext = {
        status: 200,
        body: { result: 'success' },
        request: {
          method: 'GET',
          path: '/test',
          state: {},
        },
        state: {},
      };

      const result = await hookManager.executeBeforeResponse(ctx);

      expect(result.body).toBeDefined();
      expect((result.body as Record<string, unknown>).enriched).toBe(true);
      expect((result.body as Record<string, unknown>).result).toBe('success');
    });
  });

  describe('afterRequest execution', () => {
    it('should execute afterRequest hooks', async () => {
      const executed: string[] = [];

      hookManager.register({
        name: 'log-request',
        afterRequest: async () => {
          executed.push('log-request');
        },
      });

      const ctx: HookContext = {
        method: 'POST',
        path: '/test',
        state: {},
      };

      await hookManager.executeAfterRequest(ctx);

      expect(executed).toContain('log-request');
    });
  });

  describe('afterResponse execution', () => {
    it('should execute afterResponse hooks', async () => {
      const executed: string[] = [];

      hookManager.register({
        name: 'log-response',
        afterResponse: async () => {
          executed.push('log-response');
        },
      });

      const ctx: ResponseContext = {
        status: 200,
        body: { result: 'success' },
        request: {
          method: 'GET',
          path: '/test',
          state: {},
        },
        state: {},
      };

      await hookManager.executeAfterResponse(ctx);

      expect(executed).toContain('log-response');
    });
  });
});
