// backend/services/notification.service.js
const Notification = require('../models/Notification');
const { emitToUser } = require('../socket');
const emailService = require('./email.service');
const smsService = require('./sms.service');

class NotificationService {
  // Create notification
  async createNotification(data) {
    try {
      const notification = await Notification.create(data);
      
      // Send real-time notification via Socket.io
      if (data.channels.includes('in-app')) {
        emitToUser(data.user.toString(), 'notification:new', notification);
      }
      
      // Send email notification
      if (data.channels.includes('email')) {
        await this.sendEmailNotification(notification);
      }
      
      // Send SMS notification
      if (data.channels.includes('sms')) {
        await this.sendSMSNotification(notification);
      }
      
      // Send push notification
      if (data.channels.includes('push')) {
        await this.sendPushNotification(notification);
      }
      
      return notification;
    } catch (error) {
      console.error('Create notification error:', error);
      throw error;
    }
  }
  
  // Send email notification
  async sendEmailNotification(notification) {
    const user = await require('../models/User').findById(notification.user);
    
    if (!user || !user.preferences.notifications.email) {
      return;
    }
    
    // Send appropriate email based on notification type
    switch (notification.type) {
      case 'booking-confirmation':
        // Already handled in booking controller
        break;
      case 'booking-reminder':
        await emailService.sendBookingReminder(notification.relatedId);
        break;
      case 'loyalty-points':
        await emailService.sendLoyaltyPointsUpdate(user, notification.message);
        break;
      default:
        // Send generic notification email
        await emailService.sendEmail(
          user.email,
          notification.title,
          `<p>${notification.message}</p>`
        );
    }
  }
  
  // Send SMS notification
  async sendSMSNotification(notification) {
    const user = await require('../models/User').findById(notification.user);
    
    if (!user || !user.preferences.notifications.sms) {
      return;
    }
    
    // Truncate message for SMS (160 chars)
    const message = notification.message.substring(0, 160);
    await smsService.sendSMS(user.phone, message);
  }
  
  // Send push notification
  async sendPushNotification(notification) {
    const user = await require('../models/User').findById(notification.user);
    
    if (!user || !user.preferences.notifications.push) {
      return;
    }
    
    // Implement push notification using Firebase Cloud Messaging
    // or OneSignal or similar service
    // This is a placeholder for push notification implementation
    console.log('Push notification sent:', notification);
  }
  
  // Send bulk notifications
  async sendBulkNotifications(users, notificationData) {
    const promises = users.map(user => {
      return this.createNotification({
        ...notificationData,
        user: user._id
      });
    });
    
    await Promise.all(promises);
  }
  
  // Mark notification as read
  async markAsRead(notificationId, userId) {
    const notification = await Notification.findOne({
      _id: notificationId,
      user: userId
    });
    
    if (!notification) {
      throw new Error('Notification not found');
    }
    
    notification.isRead = true;
    notification.readAt = new Date();
    await notification.save();
    
    return notification;
  }
  
  // Mark all notifications as read
  async markAllAsRead(userId) {
    await Notification.updateMany(
      { user: userId, isRead: false },
      { isRead: true, readAt: new Date() }
    );
  }
  
  // Get user notifications
  async getUserNotifications(userId, options = {}) {
    const { page = 1, limit = 20, unreadOnly = false } = options;
    
    const query = { user: userId };
    if (unreadOnly) {
      query.isRead = false;
    }
    
    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    
    const total = await Notification.countDocuments(query);
    const unreadCount = await Notification.countDocuments({
      user: userId,
      isRead: false
    });
    
    return {
      notifications,
      total,
      unreadCount,
      page,
      pages: Math.ceil(total / limit)
    };
  }
  
  // Delete old notifications
  async cleanupOldNotifications(daysOld = 90) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);
    
    const result = await Notification.deleteMany({
      createdAt: { $lt: cutoffDate },
      isRead: true
    });
    
    console.log(`Deleted ${result.deletedCount} old notifications`);
    return result;
  }
}

module.exports = new NotificationService();