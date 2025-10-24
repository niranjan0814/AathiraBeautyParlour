// backend/controllers/payment.controller.js
const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const payHereService = require('../services/payment.service');
const { emitToUser } = require('../socket');

// @desc    Initialize payment
exports.initializePayment = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId)
      .populate('customer', 'firstName lastName email phone address')
      .populate('services.service', 'name');
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }
    
    // Create payment record
    const payment = await Payment.create({
      booking: booking._id,
      customer: booking.customer._id,
      amount: booking.total,
      currency: 'LKR',
      paymentMethod: 'payhere',
      status: 'pending',
      paymentType: req.body.paymentType || 'full'
    });
    
    // Generate PayHere payment request
    const paymentRequest = payHereService.createPaymentRequest(booking);
    
    res.json({
      success: true,
      data: {
        payment,
        paymentRequest
      }
    });
  } catch (error) {
    console.error('Initialize payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error initializing payment'
    });
  }
};

// @desc    Payment notification webhook
exports.paymentNotify = async (req, res) => {
  try {
    const notification = req.body;
    
    // Verify notification authenticity
    if (!payHereService.verifyNotification(notification)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid notification signature'
      });
    }
    
    const orderId = notification.order_id;
    const status = notification.status_code;
    
    // Find booking by order ID
    const booking = await Booking.findOne({ bookingNumber: orderId });
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }
    
    // Find payment record
    const payment = await Payment.findOne({
      booking: booking._id,
      status: 'pending'
    });
    
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment record not found'
      });
    }
    
    // Update payment status
    if (status === '2') {
      // Payment successful
      payment.status = 'success';
      payment.gatewayResponse = {
        paymentId: notification.payment_id,
        orderId: notification.order_id,
        rawResponse: notification
      };
      payment.paidAt = new Date();
      
      // Update booking
      booking.paymentStatus = 'paid';
      booking.paidAt = new Date();
      booking.status = 'confirmed';
      
      await payment.save();
      await booking.save();
      
      // Send real-time notification
      emitToUser(booking.customer.toString(), 'payment:success', {
        bookingId: booking._id,
        amount: payment.amount
      });
      
      // Send confirmation email
      // await emailService.sendPaymentConfirmation(booking, payment);
      
    } else if (status === '-1') {
      // Payment cancelled
      payment.status = 'cancelled';
      booking.paymentStatus = 'pending';
      
      await payment.save();
      await booking.save();
      
    } else if (status === '0') {
      // Payment pending
      payment.status = 'processing';
      
      await payment.save();
      
    } else {
      // Payment failed
      payment.status = 'failed';
      payment.gatewayResponse = {
        rawResponse: notification
      };
      
      await payment.save();
      
      emitToUser(booking.customer.toString(), 'payment:failed', {
        bookingId: booking._id,
        reason: notification.status_message
      });
    }
    
    res.json({
      success: true,
      message: 'Notification processed'
    });
  } catch (error) {
    console.error('Payment notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing notification'
    });
  }
};

// @desc    Get payment status
exports.getPaymentStatus = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('booking')
      .populate('customer', 'firstName lastName email');
    
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }
    
    res.json({
      success: true,
      data: { payment }
    });
  } catch (error) {
    console.error('Get payment status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching payment status'
    });
  }
};