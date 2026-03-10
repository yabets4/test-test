import pool from "../../../loaders/db.loader.js";

const ReportModel = {
  async getFullReport(companyId) {
    try {
      // -----------------------------
      // 1) FETCH CUSTOMERS & PROFILES
      // -----------------------------
      const customersRes = await pool.query(
        `SELECT cp.customer_id, cp.name AS customer_name
         FROM customer_profiles cp
         WHERE cp.company_id=$1`,
        [companyId]
      );
      const customers = customersRes.rows;

      // -----------------------------
      // 2) FETCH LEADS WITH STATUS
      // -----------------------------
      const leadsRes = await pool.query(
        `SELECT l.lead_id, l.customer_id, l.name AS lead_name, l.created_at,
                lp.status, lp.assigned_to, lp.service_requested
         FROM leads l
         LEFT JOIN leads_profile lp ON l.company_id = lp.company_id AND l.lead_id = lp.lead_id
         WHERE l.company_id=$1`,
        [companyId]
      );
      const leads = leadsRes.rows;

      // -----------------------------
      // 3) FETCH QUOTES WITH ITEMS
      // -----------------------------
      const quotesRes = await pool.query(
        `SELECT q.quote_id, q.lead_id, q.status, q.created_at,
                COALESCE(SUM(qi.quantity * qi.unit_price), 0) as quote_value
         FROM quotes q
         LEFT JOIN quote_items qi ON q.company_id = qi.company_id AND q.quote_id = qi.quote_id
         WHERE q.company_id=$1
         GROUP BY q.quote_id, q.lead_id, q.status, q.created_at`,
        [companyId]
      );
      const quotes = quotesRes.rows;

      // -----------------------------
      // 4) FETCH ORDERS
      // -----------------------------
      const ordersRes = await pool.query(
        `SELECT order_id, lead_id, total_amount, status, delivery_date, created_at, order_date
         FROM orders
         WHERE company_id=$1`,
        [companyId]
      );
      const orders = ordersRes.rows;

      // -----------------------------
      // 5) CALCULATE CORE METRICS
      // -----------------------------

      // Revenue Metrics
      const totalRevenue = orders.reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0);
      const totalOrders = orders.length;
      const avgDealSize = totalOrders > 0 ? totalRevenue / totalOrders : 0;

      // Lead Metrics
      const totalLeads = leads.length;
      const activeLeadStatuses = ['New', 'Contacted', 'Qualified', 'Proposal Sent'];
      const activeLeads = leads.filter(l => activeLeadStatuses.includes(l.status)).length;

      // Quote Metrics
      const totalQuotes = quotes.length;
      const activeQuotes = quotes.filter(q =>
        q.status && !['Accepted', 'Rejected', 'Expired'].includes(q.status)
      ).length;
      const pipelineValue = quotes
        .filter(q => q.status && !['Rejected', 'Expired'].includes(q.status))
        .reduce((sum, q) => sum + parseFloat(q.quote_value || 0), 0);

      // Conversion Metrics
      const quoteAcceptanceRate = totalQuotes > 0 ? (totalOrders / totalQuotes) * 100 : 0;
      const leadToQuoteRate = totalLeads > 0 ? (totalQuotes / totalLeads) * 100 : 0;
      const winRate = totalQuotes > 0 ? (totalOrders / totalQuotes) * 100 : 0;
      const customerConversionRate = customers.length > 0 ? (totalOrders / customers.length) * 100 : 0;

      // Sales Cycle Length (average days from lead creation to order)
      let salesCycleDays = 0;
      let cycleCount = 0;
      orders.forEach(o => {
        const lead = leads.find(l => l.lead_id === o.lead_id);
        if (lead && lead.created_at && o.created_at) {
          const leadDate = new Date(lead.created_at);
          const orderDate = new Date(o.created_at);
          const daysDiff = Math.floor((orderDate - leadDate) / (1000 * 60 * 60 * 24));
          if (daysDiff >= 0) {
            salesCycleDays += daysDiff;
            cycleCount++;
          }
        }
      });
      const avgSalesCycle = cycleCount > 0 ? Math.round(salesCycleDays / cycleCount) : 0;

      // Delivery Performance
      const onTimeDeliveryRate = totalOrders > 0
        ? (orders.filter(o => !o.delivery_date || new Date(o.delivery_date) >= new Date() || o.status === "Completed").length / totalOrders) * 100
        : 0;
      const delayedOrders = orders.filter(o => o.delivery_date && new Date(o.delivery_date) < new Date() && o.status !== "Completed").length;

      // -----------------------------
      // 6) MONTHLY REVENUE TREND (Last 6 months)
      // -----------------------------
      const monthlyRevenue = [];
      const now = new Date();
      for (let i = 5; i >= 0; i--) {
        const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthStart = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
        const monthEnd = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0);

        const revenue = orders
          .filter(o => {
            const orderDate = new Date(o.order_date || o.created_at);
            return orderDate >= monthStart && orderDate <= monthEnd;
          })
          .reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0);

        monthlyRevenue.push({
          month: monthDate.toLocaleString('default', { month: 'short', year: 'numeric' }),
          revenue: revenue
        });
      }

      // -----------------------------
      // 7) LEAD VELOCITY (This month vs last month)
      // -----------------------------
      const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

      const leadsThisMonth = leads.filter(l => {
        const createdDate = new Date(l.created_at);
        return createdDate >= thisMonthStart;
      }).length;

      const leadsLastMonth = leads.filter(l => {
        const createdDate = new Date(l.created_at);
        return createdDate >= lastMonthStart && createdDate <= lastMonthEnd;
      }).length;

      const leadVelocity = leadsLastMonth > 0
        ? ((leadsThisMonth - leadsLastMonth) / leadsLastMonth) * 100
        : (leadsThisMonth > 0 ? 100 : 0);

      // -----------------------------
      // 8) CUSTOMER LIFETIME VALUE
      // -----------------------------
      const customerLifetimeValue = customers.length > 0 ? totalRevenue / customers.length : 0;

      // -----------------------------
      // 9) TOP LEADS & CUSTOMERS
      // -----------------------------

      // Top Leads by activity (quotes + orders)
      const leadStats = leads.reduce((acc, l) => {
        acc[l.lead_id] = {
          orders: 0,
          quotes: 0,
          lead_name: l.lead_name,
          customer_id: l.customer_id,
          status: l.status,
          service_requested: l.service_requested
        };
        return acc;
      }, {});

      quotes.forEach(q => {
        if (leadStats[q.lead_id]) leadStats[q.lead_id].quotes++;
      });

      orders.forEach(o => {
        if (leadStats[o.lead_id]) leadStats[o.lead_id].orders++;
      });

      const topLeads = Object.entries(leadStats)
        .map(([lead_id, stats]) => {
          const activityScore = stats.quotes * 10 + stats.orders * 50;
          return {
            lead_id,
            lead_name: stats.lead_name,
            status: stats.status,
            service_requested: stats.service_requested,
            quotes: stats.quotes,
            orders: stats.orders,
            activity_score: activityScore
          };
        })
        .sort((a, b) => b.activity_score - a.activity_score)
        .slice(0, 5);

      // Top Customers by revenue
      const customerRevenueMap = {};
      orders.forEach(o => {
        const lead = leads.find(l => l.lead_id === o.lead_id);
        if (lead && lead.customer_id) {
          customerRevenueMap[lead.customer_id] = (customerRevenueMap[lead.customer_id] || 0) + parseFloat(o.total_amount || 0);
        }
      });

      const topCustomers = Object.entries(customerRevenueMap)
        .map(([id, revenue]) => {
          const customer = customers.find(c => c.customer_id === id);
          const customerOrders = orders.filter(o => {
            const lead = leads.find(l => l.lead_id === o.lead_id);
            return lead && lead.customer_id === id;
          }).length;
          return {
            customer_id: id,
            customer_name: customer?.customer_name || "Unknown",
            totalRevenue: revenue,
            orderCount: customerOrders
          };
        })
        .sort((a, b) => b.totalRevenue - a.totalRevenue)
        .slice(0, 5);

      // -----------------------------
      // 10) RETURN ALL METRICS
      // -----------------------------
      return {
        // Revenue Metrics
        totalRevenue,
        avgDealSize,
        monthlyRevenue,

        // Pipeline Metrics
        pipelineValue,
        activeQuotes,
        totalQuotes,

        // Lead Metrics
        totalLeads,
        activeLeads,
        leadVelocity,
        leadsThisMonth,
        leadsLastMonth,

        // Customer Metrics
        totalCustomers: customers.length,
        customerLifetimeValue,

        // Performance Metrics
        totalOrders,
        winRate,
        quoteAcceptanceRate,
        leadToQuoteRate,
        customerConversionRate,
        avgSalesCycle,

        // Delivery Metrics
        onTimeDeliveryRate,
        delayedOrders,

        // Top Lists
        topLeads,
        topCustomers
      };

    } catch (err) {
      console.error("Error computing sales metrics:", err);
      throw new Error("Could not generate sales metrics");
    }
  }
};

export default ReportModel;
