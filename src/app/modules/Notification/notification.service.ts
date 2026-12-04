import prisma from '../../../shared/prisma';

export const NotificationService = {
  async create(userEmail: string, title: string, message: string, type = 'GENERAL', data?: unknown) {
    return prisma.notification.create({
      data: { userEmail, title, message, type, data: data as object | undefined },
    });
  },

  async list(userEmail: string) {
    return prisma.notification.findMany({
      where: { userEmail },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  },

  async markRead(userEmail: string, id: string) {
    return prisma.notification.updateMany({
      where: { id, userEmail },
      data: { isRead: true },
    });
  },

  async subscribe(userEmail: string, subscription: { endpoint: string; keys: { p256dh: string; auth: string } }) {
    return prisma.pushSubscription.upsert({
      where: { endpoint: subscription.endpoint },
      update: { userEmail, p256dh: subscription.keys.p256dh, auth: subscription.keys.auth },
      create: {
        userEmail,
        endpoint: subscription.endpoint,
        p256dh: subscription.keys.p256dh,
        auth: subscription.keys.auth,
      },
    });
  },
};
