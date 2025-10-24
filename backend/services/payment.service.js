// backend/services/payment.service.js
const crypto = require('crypto');
const axios = require('axios');

class PayHereService {
  constructor() {
    this.merchantId = process.env.PAYHERE_MERCHANT_ID;
    this.merchantSecret = process.env.PAYHERE_MERCHANT_SECRET;
    this.apiUrl = process.env.PAYHERE_API_URL;
    this.returnUrl = process.env.FRONTEND_URL + '/payment/return';
    this.cancelUrl = process.env.FRONTEND_URL + '/payment/cancel';
    this.notifyUrl = process.env.BACKEND_URL + '/api/payments/notify';
  }
  
  // Generate MD5 hash for payment verification
  generateHash(orderId, amount, currency = 'LKR') {
    const merchantSecret = this.merchantSecret;
    const hashedSecret = crypto
      .createHash('md5')
      .update(merchantSecret)
      .digest('hex')
      .toUpperCase();
    
    const amountFormatted = parseFloat(amount).toFixed(2);
    const hashString = `${this.merchantId}${orderId}${amountFormatted}${currency}${hashedSecret}`;
    
    const hash = crypto
      .createHash('md5')
      .update(hashString)
      .digest('hex')
      .toUpperCase();
    
    return hash;
  }
  
  // Create payment request
  createPaymentRequest(booking) {
    const orderId = booking.bookingNumber;
    const amount = booking.total;
    const hash = this.generateHash(orderId, amount);
    
    return {
      merchant_id: this.merchantId,
      return_url: this.returnUrl,
      cancel_url: this.cancelUrl,
      notify_url: this.notifyUrl,
      order_id: orderId,
      items: booking.services.map(s => s.service.name).join(', '),
      currency: 'LKR',
      amount: amount.toFixed(2),
      first_name: booking.customer.firstName,
      last_name: booking.customer.lastName,
      email: booking.customer.email,
      phone: booking.customer.phone,
      address: booking.customer.address?.street || '',
      city: booking.customer.address?.city || 'Negombo',
      country: 'Sri Lanka',
      hash: hash
    };
  }
  
  // Verify payment notification
  verifyNotification(data) {
    const merchantSecret = this.merchantSecret;
    const hashedSecret = crypto
      .createHash('md5')
      .update(merchantSecret)
      .digest('hex')
      .toUpperCase();
    
    const localHash = crypto
      .createHash('md5')
      .update(
        `${data.merchant_id}${data.order_id}${data.payhere_amount}${data.payhere_currency}${data.status_code}${hashedSecret}`
      )
      .digest('hex')
      .toUpperCase();
    
    return localHash === data.md5sig;
  }
  
  // Process refund
  async processRefund(paymentId, amount, reason) {
    try {
      const response = await axios.post(
        `${this.apiUrl}/refund`,
        {
          merchant_id: this.merchantId,
          payment_id: paymentId,
          amount: amount.toFixed(2),
          reason: reason
        },
        {
          headers: {
            'Authorization': `Bearer ${process.env.PAYHERE_API_KEY}`
          }
        }
      );
      
      return response.data;
    } catch (error) {
      console.error('Refund error:', error);
      throw error;
    }
  }
}

module.exports = new PayHereService();