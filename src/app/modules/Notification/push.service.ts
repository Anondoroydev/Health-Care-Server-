import webpush from 'web-push';
import prisma from '../../../shared/prisma';

export const PushService = {
  async sendToUser(userEmail: string, payload: { title: string; body: string; url?: string }) {
    const publicKey = process.env.VAPID_PUBLIC_KEY;
    const privateKey = process.env.VAPID_PRIVATE_KEY;
    const subject = process.env.VAPID_SUBJECT || 'mailto:admin@localhost';
    if (!publicKey || !privateKey) return { skipped: true };

    webpush.setVapidDetails(subject, publicKey, privateKey);
    const subscriptions = await prisma.pushSubscription.findMany({ where: { userEmail } });

    const results = await Promise.allSettled(subscriptions.map(subscription => webpush.sendNotification(
      { endpoint: subscription.endpoint, keys: { p256dh: subscription.p256dh, auth: subscription.auth } },
      JSON.stringify(payload)
    )));

    return { sent: results.filter(result => result.status === 'fulfilled').length };
  },
};
