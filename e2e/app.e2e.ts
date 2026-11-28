import {by, device, element, expect, waitFor} from 'detox';

describe('Urban Sip core journeys', () => {
  beforeAll(async () => {
    await device.launchApp({newInstance: true, delete: true});
  });

  it('shows the splash screen then the welcome screen', async () => {
    await expect(element(by.id('splash-screen'))).toBeVisible();
    await waitFor(element(by.id('welcome-screen')))
      .toBeVisible()
      .withTimeout(10000);
    await expect(element(by.text('Urban Sip'))).toBeVisible();
  });

  it('opens the mobile login from the primary CTA', async () => {
    await element(by.id('welcome-continue-mobile')).tap();
    await expect(element(by.id('screen-MobileOtpLoginScreen'))).toBeVisible();
    await element(by.id('back-button')).tap();
  });

  it('lets a guest browse and move between tabs', async () => {
    await device.launchApp({newInstance: true, delete: true});
    await waitFor(element(by.id('welcome-browse-guest')))
      .toBeVisible()
      .withTimeout(10000);
    await element(by.id('welcome-browse-guest')).tap();
    await expect(element(by.id('screen-HomeMenuScreen'))).toBeVisible();
    await element(by.id('tab-DiningBooking')).tap();
    await expect(element(by.id('screen-DiningBookingScreen'))).toBeVisible();
    await element(by.id('tab-ActiveOrders')).tap();
    await expect(element(by.id('screen-ActiveOrdersScreen'))).toBeVisible();
    await element(by.id('tab-AccountProfile')).tap();
    await expect(element(by.id('screen-AccountProfileScreen'))).toBeVisible();
  });
});
