import twilio from 'twilio';

export const SmsService = {
  async send(to: string, message: string) {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_FROM_NUMBER;
    if (!accountSid || !authToken || !from) return { skipped: true, message: 'Twilio is not configured' };

    const client = twilio(accountSid, authToken);
    return client.messages.create({ to, from, body: message });
  },
};
