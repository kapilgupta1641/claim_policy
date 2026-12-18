
import { test, expect } from '@playwright/test';

test.describe('Claims Management System', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('TC01 - Home page should load', async ({ page }) => {
    await expect(
      page.getByText('Protection Today.')
    ).toBeVisible();
  });

  test('TC02 - User login page should open', async ({ page }) => {
    await page.getByRole('button', {
      name: 'User Login'
    }).click();

    await expect(
      page.getByRole('heading', {
        name: 'User Login'
      })
    ).toBeVisible();
  });

  test('TC03 - Admin login page should open', async ({ page }) => {
    await page.getByRole('button', {
      name: 'Admin Login'
    }).click();

    await expect(
      page.getByRole('heading', {
        name: 'Admin Login'
      })
    ).toBeVisible();
  });

  test('TC04 - Registration page should open', async ({ page }) => {
    await page.getByRole('button', {
      name: 'Register'
    }).click();

    // Verify after correcting the registration page condition
    // in App.jsx if necessary.
    await expect(
      page.getByRole('heading', {
        name: 'User Registration'
      })
    ).toBeVisible();
  });

  test('TC05 - User login form should contain required fields', async ({ page }) => {
    await page.getByRole('button', {
      name: 'User Login'
    }).click();

    await expect(
      page.getByPlaceholder('Email')
    ).toBeVisible();

    await expect(
      page.getByPlaceholder('Password')
    ).toBeVisible();
  });

});
