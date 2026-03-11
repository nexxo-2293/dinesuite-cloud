// routes/dashboard.routes.js
const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { authenticateToken } = require('../middleware/auth.middleware');

const prisma = new PrismaClient();

/* =========================================================
   MULTI-HOTEL DASHBOARD SUMMARY (for main dashboard)
========================================================= */

// GET /api/dashboard/summary/all
router.get('/summary/all', authenticateToken, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    // Get all hotels the user has access to
    const hotelAccess = await prisma.hotelAccess.findMany({
      where: {
        userId: req.user.userId,
        hotel: {
          deletedAt: null
        }
      },
      include: {
        hotel: true
      }
    });

    if (hotelAccess.length === 0) {
      return res.json({
        revenue: 0,
        ordersCount: 0,
        expensesAmount: 0,
        netRevenue: 0,
        profitShare: 0,
        topItems: [],
        hotelsCount: 0,
        date: new Date().toISOString()
      });
    }

    // Calculate date range
    let start = startDate ? new Date(startDate) : new Date();
    start.setHours(0, 0, 0, 0);

    let end = endDate ? new Date(endDate) : new Date();
    end.setHours(23, 59, 59, 999);

    const hotelIds = hotelAccess.map(ha => ha.hotelId);
    const hotelOwnershipMap = new Map(hotelAccess.map(ha => [ha.hotelId, ha.ownershipShare]));

    // 1. Get total revenue from completed orders for all hotels
    const ordersResult = await prisma.order.aggregate({
      where: {
        hotelId: { in: hotelIds },
        status: 'COMPLETED',
        createdAt: {
          gte: start,
          lte: end
        }
      },
      _sum: {
        grandTotal: true
      },
      _count: true
    });

    // 2. Get total expenses for all hotels
    const expensesResult = await prisma.expense.aggregate({
      where: {
        hotelId: { in: hotelIds },
        deletedAt: null,
        createdAt: {
          gte: start,
          lte: end
        }
      },
      _sum: {
        amount: true
      },
      _count: true
    });

    // 3. Calculate revenue and profit share per hotel
    const hotelRevenueBreakdown = await prisma.order.groupBy({
      by: ['hotelId'],
      where: {
        hotelId: { in: hotelIds },
        status: 'COMPLETED',
        createdAt: {
          gte: start,
          lte: end
        }
      },
      _sum: {
        grandTotal: true
      }
    });

    // Calculate user's profit share based on ownership percentage
    let totalProfitShare = 0;
    const revenueByHotel = {};

    hotelRevenueBreakdown.forEach(({ hotelId, _sum }) => {
      const hotelRevenue = _sum.grandTotal || 0;
      const ownershipShare = hotelOwnershipMap.get(hotelId) || 0;
      const userShare = (hotelRevenue * ownershipShare) / 100;
      totalProfitShare += userShare;
      revenueByHotel[hotelId] = {
        revenue: hotelRevenue,
        ownershipShare,
        userShare
      };
    });

    const totalRevenue = ordersResult._sum.grandTotal || 0;
    const totalExpenses = expensesResult._sum.amount || 0;
    const totalNetRevenue = totalRevenue - totalExpenses;
    const ordersCount = ordersResult._count;

    // 4. Get top selling items across all hotels
    const topItemsResult = await prisma.orderItem.groupBy({
      by: ['menuItemId'],
      where: {
        order: {
          hotelId: { in: hotelIds },
          status: 'COMPLETED',
          createdAt: {
            gte: start,
            lte: end
          }
        }
      },
      _sum: {
        quantity: true
      },
      orderBy: {
        _sum: {
          quantity: 'desc'
        }
      },
      take: 10
    });

    res.json({
      revenue: totalRevenue,
      ordersCount,
      expensesAmount: totalExpenses,
      netRevenue: totalNetRevenue,
      profitShare: totalProfitShare,
      revenueByHotel,
      topItems: topItemsResult.map(item => ({
        productId: item.menuItemId,
        _sum: {
          quantity: item._sum.quantity || 0
        }
      })),
      hotelsCount: hotelAccess.length,
      date: new Date().toISOString()
    });

  } catch (error) {
    console.error('[ALL HOTELS DASHBOARD SUMMARY ERROR]', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      userId: req.user?.userId
    });
    res.status(500).json({ error: 'Failed to fetch dashboard summary', details: error.message });
  }
});

/* =========================================================
   ORDER TYPE BREAKDOWN (Pie Chart)
========================================================= */

// GET /api/dashboard/order-types/:hotelId
router.get('/order-types/:hotelId', authenticateToken, async (req, res) => {
  try {
    const { hotelId } = req.params;
    const { startDate, endDate } = req.query;

    let start = startDate ? new Date(startDate) : new Date();
    start.setHours(0, 0, 0, 0);

    let end = endDate ? new Date(endDate) : new Date();
    end.setHours(23, 59, 59, 999);

    const orderTypeBreakdown = await prisma.order.groupBy({
      by: ['type'],
      where: {
        hotelId,
        status: 'COMPLETED',
        businessDate: {
          gte: start,
          lte: end
        }
      },
      _count: true,
      _sum: {
        grandTotal: true
      }
    });

    const result = orderTypeBreakdown.map(item => ({
      type: item.type,
      count: item._count,
      revenue: item._sum.grandTotal || 0
    }));

    res.json(result);
  } catch (error) {
    console.error('[ORDER TYPE BREAKDOWN ERROR]', error);
    res.status(500).json({ error: 'Failed to fetch order type breakdown' });
  }
});

/* =========================================================
   7-DAY REVENUE DATA (Bar Graph)
========================================================= */

// GET /api/dashboard/7day-revenue/:hotelId
router.get('/7day-revenue/:hotelId', authenticateToken, async (req, res) => {
  try {
    const { hotelId } = req.params;

    const end = new Date();
    end.setHours(23, 59, 59, 999);
    const start = new Date();
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);

    // Use raw SQL to group by DATE(businessDate) to properly aggregate all orders per business day
    const dailyRevenue = await prisma.$queryRaw`
      SELECT 
        DATE("businessDate") as date,
        SUM("grandTotal") as revenue,
        COUNT(*) as orders
      FROM "Order"
      WHERE "hotelId" = ${hotelId}
        AND status = 'COMPLETED'
        AND "businessDate" >= ${start}
        AND "businessDate" <= ${end}
      GROUP BY DATE("businessDate")
      ORDER BY date ASC
    `;

    // Group by date and fill in missing days
    const revenueByDate = {};
    const dateKeys = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateKey = date.toISOString().split('T')[0];
      dateKeys.unshift(dateKey);
      revenueByDate[dateKey] = {
        date: dateKey,
        revenue: 0,
        orders: 0,
        label: date.toLocaleDateString('en-IN', { weekday: 'short' })
      };
    }

    dailyRevenue.forEach(({ date, revenue, orders }) => {
      const dateKey = new Date(date).toISOString().split('T')[0];
      if (revenueByDate[dateKey]) {
        revenueByDate[dateKey].revenue = Number(revenue) || 0;
        revenueByDate[dateKey].orders = Number(orders) || 0;
      }
    });

    res.json(Object.values(revenueByDate));
  } catch (error) {
    console.error('[7DAY REVENUE ERROR]', error);
    res.status(500).json({ error: 'Failed to fetch 7-day revenue data' });
  }
});

/* =========================================================
   SINGLE HOTEL DASHBOARD SUMMARY
========================================================= */

// GET /api/dashboard/summary/:hotelId
router.get('/summary/:hotelId', authenticateToken, async (req, res) => {
  try {
    const { hotelId } = req.params;
    const { startDate, endDate } = req.query;

    // Calculate date range
    let start = startDate ? new Date(startDate) : new Date();
    start.setHours(0, 0, 0, 0);

    let end = endDate ? new Date(endDate) : new Date();
    end.setHours(23, 59, 59, 999);

    // 1. Get total revenue from completed orders (using businessDate)
    const ordersResult = await prisma.order.aggregate({
      where: {
        hotelId,
        status: 'COMPLETED',
        businessDate: {
          gte: start,
          lte: end
        }
      },
      _sum: {
        grandTotal: true
      },
      _count: true
    });

    // 2. Get total expenses
    const expensesResult = await prisma.expense.aggregate({
      where: {
        hotelId,
        deletedAt: null,
        createdAt: {
          gte: start,
          lte: end
        }
      },
      _sum: {
        amount: true
      },
      _count: true
    });

    // 3. Get top selling items (using businessDate)
    const topItemsResult = await prisma.orderItem.groupBy({
      by: ['menuItemId'],
      where: {
        order: {
          hotelId,
          status: 'COMPLETED',
          businessDate: {
            gte: start,
            lte: end
          }
        }
      },
      _sum: {
        quantity: true
      },
      orderBy: {
        _sum: {
          quantity: 'desc'
        }
      },
      take: 10
    });

    // 4. Get active devices (last 30 mins)
    const thirtyMinsAgo = new Date(Date.now() - 30 * 60 * 1000);
    const activeDevicesCount = await prisma.device.count({
      where: {
        hotelId,
        lastSeenAt: {
          gte: thirtyMinsAgo
        }
      }
    });

    const revenue = ordersResult._sum.grandTotal || 0;
    const expensesAmount = expensesResult._sum.amount || 0;
    const ordersCount = ordersResult._count;

    res.json({
      revenue,
      ordersCount,
      expensesAmount,
      netRevenue: revenue - expensesAmount,
      activeDevicesCount,
      topItems: topItemsResult.map(item => ({
        productId: item.menuItemId,
        _sum: {
          quantity: item._sum.quantity || 0
        }
      })),
      date: new Date().toISOString()
    });

  } catch (error) {
    console.error('[DASHBOARD SUMMARY ERROR]', error);
    res.status(500).json({ error: 'Failed to fetch dashboard summary' });
  }
});

/* =========================================================
   ORDER STATS
========================================================= */

// GET /api/dashboard/orders/:hotelId
router.get('/orders/:hotelId', authenticateToken, async (req, res) => {
  try {
    const { hotelId } = req.params;
    const { startDate, endDate } = req.query;

    // Calculate date range
    let start = startDate ? new Date(startDate) : new Date();
    start.setHours(0, 0, 0, 0);

    let end = endDate ? new Date(endDate) : new Date();
    end.setHours(23, 59, 59, 999);

    // Get order stats
    const ordersResult = await prisma.order.aggregate({
      where: {
        hotelId,
        createdAt: {
          gte: start,
          lte: end
        }
      },
      _sum: {
        grandTotal: true,
        discountTotal: true
      },
      _count: true
    });

    // Get cancelled orders count
    const cancelledCount = await prisma.order.count({
      where: {
        hotelId,
        status: 'CANCELLED',
        createdAt: {
          gte: start,
          lte: end
        }
      }
    });

    // Get total waived off
    const waivedOffResult = await prisma.order.aggregate({
      where: {
        hotelId,
        createdAt: {
          gte: start,
          lte: end
        }
      },
      _sum: {
        waivedOff: true
      }
    });

    const totalRevenue = ordersResult._sum.grandTotal || 0;
    const totalOrders = ordersResult._count;
    const completedOrders = totalOrders - cancelledCount;
    const avgOrderValue = completedOrders > 0 ? totalRevenue / completedOrders : 0;

    res.json({
      totalRevenue,
      totalOrders,
      cancelledOrders: cancelledCount,
      avgOrderValue,
      totalDiscount: ordersResult._sum.discountTotal || 0,
      totalWaivedOff: waivedOffResult._sum.waivedOff || 0
    });

  } catch (error) {
    console.error('[ORDER STATS ERROR]', error);
    res.status(500).json({ error: 'Failed to fetch order stats' });
  }
});

module.exports = router;
