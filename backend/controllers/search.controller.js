// backend/controllers/search.controller.js
const Service = require('../models/Service');
const Booking = require('../models/Booking');
const User = require('../models/User');
const Blog = require('../models/Blog');

// @desc    Global search
exports.globalSearch = async (req, res) => {
  try {
    const { query, type } = req.query;
    
    if (!query || query.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Search query must be at least 2 characters'
      });
    }
    
    const searchRegex = new RegExp(query, 'i');
    let results = {};
    
    // Search services
    if (!type || type === 'services') {
      results.services = await Service.find({
        $or: [
          { name: searchRegex },
          { description: searchRegex },
          { category: searchRegex },
          { tags: searchRegex }
        ],
        isActive: true
      })
      .select('name description price category images')
      .limit(10);
    }
    
    // Search blog posts
    if (!type || type === 'blog') {
      results.blog = await Blog.find({
        $or: [
          { title: searchRegex },
          { excerpt: searchRegex },
          { content: searchRegex },
          { tags: searchRegex }
        ],
        status: 'published'
      })
      .select('title excerpt featuredImage category slug')
      .limit(10);
    }
    
    // Search customers (admin only)
    if (req.user.role === 'admin' && (!type || type === 'customers')) {
      results.customers = await User.find({
        role: 'customer',
        $or: [
          { firstName: searchRegex },
          { lastName: searchRegex },
          { email: searchRegex },
          { phone: searchRegex }
        ]
      })
      .select('firstName lastName email phone')
      .limit(10);
    }
    
    res.json({
      success: true,
      data: results
    });
  } catch (error) {
    console.error('Global search error:', error);
    res.status(500).json({
      success: false,
      message: 'Error performing search'
    });
  }
};

// @desc    Advanced service filter
exports.filterServices = async (req, res) => {
  try {
    const {
      category,
      minPrice,
      maxPrice,
      minDuration,
      maxDuration,
      minRating,
      sortBy,
      page = 1,
      limit = 12
    } = req.query;
    
    // Build query
    let query = { isActive: true };
    
    if (category) {
      query.category = category;
    }
    
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }
    
    if (minDuration || maxDuration) {
      query.duration = {};
      if (minDuration) query.duration.$gte = parseInt(minDuration);
      if (maxDuration) query.duration.$lte = parseInt(maxDuration);
    }
    
    if (minRating) {
      query.rating = { $gte: parseFloat(minRating) };
    }
    
    // Sorting
    let sort = {};
    switch (sortBy) {
      case 'price-asc':
        sort.price = 1;
        break;
      case 'price-desc':
        sort.price = -1;
        break;
      case 'rating':
        sort.rating = -1;
        break;
      case 'popular':
        sort.bookingCount = -1;
        break;
      default:
        sort.createdAt = -1;
    }
    
    // Execute query with pagination
    const services = await Service.find(query)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    
    const total = await Service.countDocuments(query);
    
    res.json({
      success: true,
      data: {
        services,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Filter services error:', error);
    res.status(500).json({
      success: false,
      message: 'Error filtering services'
    });
  }
};