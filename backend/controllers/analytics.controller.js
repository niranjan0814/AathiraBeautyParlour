// backend/controllers/analytics.controller.js
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const User = require('../models/User');
const Service = require('../models/Service');
const Review = require('../models/Review');
const moment = require('moment');

// @desc    Get dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const start = startDate ? new Date(startDate) : moment().subtract(30, 'days').toDate();
    const end = endDate ? new Date(endDate) : new Date();
    
    // Total bookings
    const totalBookings = await Booking.countDocuments({
      createdAt: { $gte: start, $lte: end }
    });
    
    // Total revenue
    const revenueData = await Payment.aggregate([
      {
        $match: {
          status: 'success',
          createdAt: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' }
        }
      }
    ]);
    const totalRevenue = revenueData[0]?.total || 0;
    
    // New customers
    const newCustomers = await User.countDocuments({
      role: 'customer',
      createdAt: { $gte: start, $lte: end }
    });
    
    // Average rating
    const ratingData = await Review.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$overallRating' },
          totalReviews: { $sum: 1 }
        }
      }
    ]);
    const averageRating = ratingData[0]?.avgRating || 0;
    const totalReviews = ratingData[0]?.totalReviews || 0;
    
    // Booking status breakdown
    const bookingsByStatus = await Booking.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);
    
    // Revenue by day (for chart)
    const revenueByDay = await Payment.aggregate([
      {
        $match: {
          status: 'success',
          createdAt: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          revenue: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);
    
    // Popular services
    const popularServices = await Booking.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end }
        }
      },
      { $unwind: '$services' },
      {
        $group: {
          _id: '$services.service',
          count: { $sum: 1 },
          revenue: { $sum: '$services.price' }
        }
      },
      {
        $lookup: {
          from: 'services',
          localField: '_id',
          foreignField: '_id',
          as: 'service'
        }
      },
      { $unwind: '$service' },
      {
        $project: {
          name: '$service.name',
          count: 1,
          revenue: 1
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    
    // Customer retention rate
    const repeatCustomers = await Booking.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: '$customer',
          bookingCount: { $sum: 1 }
        }
      },
      {
        $match: {
          bookingCount: { $gt: 1 }
        }
      },
      {
        $count: 'count'
      }
    ]);
    const retentionRate = totalBookings > 0 
      ? ((repeatCustomers[0]?.count || 0) / totalBookings * 100).toFixed(2)
      : 0;
    
    res.json({
      success: true,
      data: {
        summary: {
          totalBookings,
          totalRevenue,
          newCustomers,
          averageRating: averageRating.toFixed(1),
          totalReviews,
          retentionRate: parseFloat(retentionRate)
        },
        bookingsByStatus,
        revenueByDay,
        popularServices
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard statistics'
    });
  }
};

// @desc    Get revenue report
exports.getRevenueReport = async (req, res) => {
  try {
    const { period = 'month', year = new Date().getFullYear() } = req.query;
    
    let groupBy;
    let dateFormat;
    
    switch (period) {
      case 'day':
        groupBy = {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
          day: { $dayOfMonth: '$createdAt' }
        };
        dateFormat = '%Y-%m-%d';
        break;
      case 'month':
        groupBy = {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        };
        dateFormat = '%Y-%m';
        break;
      case 'year':
        groupBy = {
          year: { $year: '$createdAt' }
        };
        dateFormat = '%Y';
        break;
      default:
        groupBy = { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } };
        dateFormat = '%Y-%m';
    }
    
    const revenueReport = await Payment.aggregate([
      {
        $match: {
          status: 'success',
          createdAt: {
            $gte: new Date(`${year}-01-01`),
            $lte: new Date(`${year}-12-31`)
          }
        }
      },
      {
        $group: {
          _id: groupBy,
          totalRevenue: { $sum: '$amount' },
          transactionCount: { $sum: 1 },
          averageTransaction: { $avg: '$amount' }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      }
    ]);
    
    res.json({
      success: true,
      data: { revenueReport }
    });
  } catch (error) {
    console.error('Revenue report error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating revenue report'
    });
  }
};

// @desc    Get customer insights
exports.getCustomerInsights = async (req, res) => {
  try {
    // Customer lifetime value
    const customerLTV = await Booking.aggregate([
      {
        $match: {
          status: { $in: ['completed', 'confirmed'] }
        }
      },
      {
        $group: {
          _id: '$customer',
          totalSpent: { $sum: '$total' },
          bookingCount: { $sum: 1 },
          averageBookingValue: { $avg: '$total' }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'customer'
        }
      },
      { $unwind: '$customer' },
      {
        $project: {
          name: {
            $concat: ['$customer.firstName', ' ', '$customer.lastName']
          },
          email: '$customer.email',
          totalSpent: 1,
          bookingCount: 1,
          averageBookingValue: 1
        }
      },
      { $sort: { totalSpent: -1 } },
      { $limit: 50 }
    ]);
    
    // Customer demographics
    const demographics = await User.aggregate([
      {
        $match: {
          role: 'customer'
        }
      },
      {
        $group: {
          _id: '$gender',
          count: { $sum: 1 }
        }
      }
    ]);
    
    // Customer acquisition by month
    const acquisitionByMonth = await User.aggregate([
      {
        $match: {
          role: 'customer'
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 }
    ]);
    
    res.json({
      success: true,
      data: {
        customerLTV,
        demographics,
        acquisitionByMonth
      }
    });
  } catch (error) {
    console.error('Customer insights error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching customer insights'
    });
  }
};

// @desc    Get staff performance
exports.getStaffPerformance = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const start = startDate ? new Date(startDate) : moment().subtract(30, 'days').toDate();
    const end = endDate ? new Date(endDate) : new Date();
    
    const staffPerformance = await Booking.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
          status: { $in: ['completed', 'confirmed'] }
        }
      },
      { $unwind: '$services' },
      {
        $group: {
          _id: '$services.staff',
          totalBookings: { $sum: 1 },
          totalRevenue: { $sum: '$services.price' }
        }
      },
      {
        $lookup: {
          from: 'staff',
          localField: '_id',
          foreignField: '_id',
          as: 'staff'
        }
      },
      { $unwind: '$staff' },
      {
        $lookup: {
          from: 'users',
          localField: 'staff.user',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $lookup: {
          from: 'reviews',
          localField: '_id',
          foreignField: 'staff',
          as: 'reviews'
        }
      },
      {
        $project: {
          name: {
            $concat: ['$user.firstName', ' ', '$user.lastName']
          },
          totalBookings: 1,
          totalRevenue: 1,
          averageRating: {
            $ifNull: [{ $avg: '$reviews.overallRating' }, 0]
          },
          reviewCount: { $size: '$reviews' }
        }
      },
      { $sort: { totalRevenue: -1 } }
    ]);
    
    res.json({
      success: true,
      data: { staffPerformance }
    });
  } catch (error) {
    console.error('Staff performance error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching staff performance'
    });
  }
};