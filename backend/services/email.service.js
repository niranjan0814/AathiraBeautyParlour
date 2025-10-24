// backend/services/email.service.js
const nodemailer = require('nodemailer');
const handlebars = require('handlebars');
const fs = require('fs').promises;
const path = require('path');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: true,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD
      }
    });
  }
  
  // Load and compile email template
  async loadTemplate(templateName, data) {
    try {
      const templatePath = path.join(__dirname, '../templates/emails', `${templateName}.hbs`);
      const templateContent = await fs.readFile(templatePath, 'utf-8');
      const template = handlebars.compile(templateContent);
      return template(data);
    } catch (error) {
      console.error('Template loading error:', error);
      throw error;
    }
  }
  
  // Send email
  async sendEmail(to, subject, html) {
    try {
      const mailOptions = {
        from: `"Aathira Beauty Parlour" <${process.env.SMTP_FROM}>`,
        to,
        subject,
        html
      };
      
      const info = await this.transporter.sendMail(mailOptions);
      console.log('Email sent:', info.messageId);
      return info;
    } catch (error) {
      console.error('Email sending error:', error);
      throw error;
    }
  }
  
  // Send verification email
  async sendVerificationEmail(email, verificationUrl) {
    const html = await this.loadTemplate('verification', {
      verificationUrl,
      siteName: 'Aathira Beauty Parlour',
      year: new Date().getFullYear()
    });
    
    await this.sendEmail(email, 'Verify Your Email Address', html);
  }
  
  // Send booking confirmation
  async sendBookingConfirmation(booking) {
    const html = await this.loadTemplate('booking-confirmation', {
      bookingNumber: booking.bookingNumber,
      customerName: `${booking.customer.firstName} ${booking.customer.lastName}`,
      appointmentDate: new Date(booking.appointmentDate).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      startTime: booking.startTime,
      services: booking.services,
      total: booking.total,
      siteUrl: process.env.FRONTEND_URL
    });
    
    await this.sendEmail(
      booking.customer.email,
      `Booking Confirmation - ${booking.bookingNumber}`,
      html
    );
  }
  
  // Send booking reminder
  async sendBookingReminder(booking) {
    const html = await this.loadTemplate('booking-reminder', {
      customerName: `${booking.customer.firstName} ${booking.customer.lastName}`,
      appointmentDate: new Date(booking.appointmentDate).toLocaleDateString(),
      startTime: booking.startTime,
      services: booking.services,
      address: process.env.BUSINESS_ADDRESS
    });
    
    await this.sendEmail(
      booking.customer.email,
      'Reminder: Your Appointment Tomorrow',
      html
    );
  }
  
  // Send booking cancellation
  async sendBookingCancellation(booking) {
    const html = await this.loadTemplate('booking-cancellation', {
      bookingNumber: booking.bookingNumber,
      customerName: `${booking.customer.firstName} ${booking.customer.lastName}`,
      appointmentDate: new Date(booking.appointmentDate).toLocaleDateString(),
      refundAmount: booking.cancellation?.refundAmount || 0
    });
    
    await this.sendEmail(
      booking.customer.email,
      `Booking Cancelled - ${booking.bookingNumber}`,
      html
    );
  }
  
  // Send password reset
  async sendPasswordResetEmail(email, resetUrl) {
    const html = await this.loadTemplate('password-reset', {
      resetUrl,
      expiryTime: '10 minutes'
    });
    
    await this.sendEmail(email, 'Reset Your Password', html);
  }
  
  // Send payment confirmation
  async sendPaymentConfirmation(booking, payment) {
    const html = await this.loadTemplate('payment-confirmation', {
      bookingNumber: booking.bookingNumber,
      customerName: `${booking.customer.firstName} ${booking.customer.lastName}`,
      amount: payment.amount,
      paymentMethod: payment.paymentMethod,
      transactionId: payment.transactionId,
      receiptUrl: `${process.env.FRONTEND_URL}/receipt/${payment._id}`
    });
    
    await this.sendEmail(
      booking.customer.email,
      `Payment Received - ${booking.bookingNumber}`,
      html
    );
  }
  
  // Send review request
  async sendReviewRequest(booking) {
    const html = await this.loadTemplate('review-request', {
      customerName: `${booking.customer.firstName} ${booking.customer.lastName}`,
      reviewUrl: `${process.env.FRONTEND_URL}/review/${booking._id}`,
      services: booking.services
    });
    
    await this.sendEmail(
      booking.customer.email,
      'How Was Your Experience?',
      html
    );
  }
  
  // Send loyalty points update
  async sendLoyaltyPointsUpdate(customer, points, action) {
    const html = await this.loadTemplate('loyalty-points', {
      customerName: `${customer.firstName} ${customer.lastName}`,
      points,
      action, // 'earned' or 'redeemed'
      totalPoints: customer.loyaltyPoints,
      tier: customer.loyaltyTier
    });
    
    await this.sendEmail(
      customer.email,
      `Loyalty Points ${action === 'earned' ? 'Earned' : 'Redeemed'}`,
      html
    );
  }
  
  // Send promotional email
  async sendPromotionalEmail(customers, promotion) {
    const promises = customers.map(customer => {
      return this.loadTemplate('promotion', {
        customerName: `${customer.firstName} ${customer.lastName}`,
        promotionTitle: promotion.title,
        promotionDescription: promotion.description,
        discountPercentage: promotion.discount,
        validUntil: new Date(promotion.validUntil).toLocaleDateString(),
        bookingUrl: `${process.env.FRONTEND_URL}/booking?promo=${promotion.code}`
      }).then(html => {
        return this.sendEmail(
          customer.email,
          promotion.title,
          html
        );
      });
    });
    
    await Promise.all(promises);
  }
}

module.exports = new EmailService();