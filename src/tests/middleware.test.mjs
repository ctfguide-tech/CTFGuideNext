import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { isPublicRoute } from '../middleware.js';

describe('CTFGuideNext middleware public/protected route matching', () => {
  it('allows public paths without auth', () => {
    assert.equal(isPublicRoute('/'), true);
    assert.equal(isPublicRoute('/login'), true);
    assert.equal(isPublicRoute('/register'), true);
    assert.equal(isPublicRoute('/forgot-password'), true);
    assert.equal(isPublicRoute('/learn'), true);
    assert.equal(isPublicRoute('/learn/123'), true);
    assert.equal(isPublicRoute('/challenges/550e8400-e29b-41d4-a716-446655440000'), true);
  });

  it('requires authentication for protected routes (does not bypass via / prefix)', () => {
    assert.equal(isPublicRoute('/dashboard'), false);
    assert.equal(isPublicRoute('/dashboard/profile'), false);
    assert.equal(isPublicRoute('/settings'), false);
    assert.equal(isPublicRoute('/settings/billing'), false);
    assert.equal(isPublicRoute('/moderation'), false);
    assert.equal(isPublicRoute('/create/compute'), false);
    assert.equal(isPublicRoute('/terminal'), false);
  });
});
