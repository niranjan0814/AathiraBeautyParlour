// backend/services/sms.service.js
const axios = require('axios');

class SMSService {
  constructor() {
    this.provider = process.env.SMS_PROVIDER; // 'dialog', 'mobitel', 'twilio'
    this.apiKey = process.env.SMS_API_KEY;
    this.senderId = process.env.SMS_SENDER_ID || 'AATHIRA';
    
    // Different API URLs based on provider
    this.apiUrls = {
      dialog: 'https://sms.dialog.lk/api/sms/send',
      mobitel: 'https://sms.mobitel.lk/api/send',
      twilio: 'https://api.twilio.com/2010-04-01/Accounts'
    };
  }
  
  // Send SMS
  async sendSMS(to, message) {
    try {
      // Format phone number (remove +94, add 0)
      const formattedNumber = to.startsWith('+94') ? '0' + to.slice(3) : to;
      
      let response;
      
      switch (this.provider) {
        case 'dialog':
          response = await this.sendDialogSMS(formattedNumber, message);
          break;
        case 'mobitel':
          response = await this.sendMobitelSMS(formattedNumber, message);
          break;
        case 'twilio':
          response = await this.sendTwilioSMS(to, message);
          break;
        default:
          throw new Error('Invalid SMS provider');
      }
      
      console.log('SMS sent successfully:', response);
      return response;
    } catch (error) {
      console.error('SMS sending error:', error);
      throw error;
    }
  }
  
  // Dialog SMS API
  async sendDialogSMS(to, message) {
    const response = await axios.post(
      this.apiUrls.dialog,
      {
        to: to,
        message: message,
        sender_id: this.senderId
      },
      {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    return response.data;
  }
  
  // Mobitel SMS API
  async sendMobitelSMS(to, message) {
    const response = await axios.post(
      this.apiUrls.mobitel,
      {
        username: process.env.MOBITEL_USERNAME,
        password: process.env.MOBITEL_PASSWORD,
        to: to,
        text: message,
        from: this.senderId
      }
    );
    
    return response.data;
  }
  
  // Twilio SMS API
  async sendTwilioSMS(to, message) {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromNumber = process.env.TWILIO_PHONE_NUMBER;
    
    const response = await axios.post(
      `${this.apiUrls.twilio}/${accountSid}/Messages.json`,
      new URLSearchParams({
        To: to,
        From: fromNumber,
        Body: message
      }),
      {
        auth: {
          username: accountSid,
          password: authToken
        }
      }
    );
    
    return response.data;
  }
  
  // Send booking confirmation SMS
  async sendBookingConfirmation(booking) {
    const message = `Hi ${booking.customer.firstName}! Your appointment at Aathira Beauty Parlour is confirmed for ${new Date(booking.appointmentDate).toLocaleDateString()} at ${booking.startTime}. Booking #${booking.bookingNumber}. See you soon! 💄✨`;
    
    await this.sendSMS(booking.customer.phone, message);
  }
  
  // Send booking reminder SMS
  async sendBookingReminder(booking) {
    const message = `Reminder: Your appointment at Aathira Beauty Parlour is tomorrow at ${booking.startTime}. Booking #${booking.bookingNumber}. Call 0777123456 to reschedule.`;
    
    await this.sendSMS(booking.customer.phone, message);
  }
  
  // Send booking cancellation SMS
  async sendBookingCancellation(booking) {
    const message = `Your booking #${booking.bookingNumber} for ${new Date(booking.appointmentDate).toLocaleDateString()} has been cancelled. Contact us at 0777123456 for assistance.`;
    
    await this.sendSMS(booking.customer.phone, message);
  }
  
  // Send OTP
  async sendOTP(phone, otp) {
    const message = `Your Aathira Beauty Parlour verification code is: ${otp}. Valid for 10 minutes. Do not share this code.`;
    
    await this.sendSMS(phone, message);
  }
  
  // Send promotional SMS
  async sendPromotionalSMS(customers, promotion) {
    const promises = customers.map(customer => {
      const message = `${promotion.title}! ${promotion.discount}% OFF at Aathira Beauty Parlour. Use code: ${promotion.code}. Valid until ${new Date(promotion.validUntil).toLocaleDateString()}. Book now: ${process.env.FRONTEND_URL}`;
      
      return this.sendSMS(customer.phone, message);
    });
    
    await Promise.all(promises);
  }
}

module.exports = new SMSService();