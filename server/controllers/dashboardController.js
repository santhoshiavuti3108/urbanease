const getDashboardData = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      user: req.user,
      stats: {
        totalResidents: 0,
        openComplaints: 0,
        pendingBills: 0,
        activeNotices: 0,
      },
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load dashboard data',
    });
  }
};

module.exports = { getDashboardData };