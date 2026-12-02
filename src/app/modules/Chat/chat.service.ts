import prisma from '../../../shared/prisma';

export const ChatService = {
  async conversation(userEmail: string, otherEmail: string) {
    const [userAEmail, userBEmail] = [userEmail, otherEmail].sort();
    return prisma.chatConversation.upsert({
      where: { userAEmail_userBEmail: { userAEmail, userBEmail } },
      update: {},
      create: { userAEmail, userBEmail },
    });
  },

  async send(senderEmail: string, recipientEmail: string, content: string, attachmentUrl?: string) {
    const conversation = await this.conversation(senderEmail, recipientEmail);
    return prisma.chatMessage.create({
      data: { conversationId: conversation.id, senderEmail, content, attachmentUrl },
    });
  },

  async history(userEmail: string, otherEmail: string) {
    const conversation = await this.conversation(userEmail, otherEmail);
    return prisma.chatMessage.findMany({
      where: { conversationId: conversation.id },
      orderBy: { createdAt: 'asc' },
      take: 200,
    });
  },

  async markRead(userEmail: string, otherEmail: string) {
    const conversation = await this.conversation(userEmail, otherEmail);
    return prisma.chatMessage.updateMany({
      where: { conversationId: conversation.id, senderEmail: otherEmail, isRead: false },
      data: { isRead: true },
    });
  },
};
