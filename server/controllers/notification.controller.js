const prisma = require('../utils/prisma');

const getNotifications = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [notifications, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where: { receiverId: req.user.id },
        include: {
          sender: { select: { id: true, username: true, avatarUrl: true } },
          post: { select: { id: true, title: true } },
          comment: { select: { id: true, content: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit),
      }),
      prisma.notification.count({ where: { receiverId: req.user.id, isRead: false } }),
    ]);

    res.json({ notifications, unreadCount });
  } catch (error) {
    next(error);
  }
};

const markAsRead = async (req, res, next) => {
  try {
    const { ids } = req.body;

    if (ids && ids.length) {
      await prisma.notification.updateMany({
        where: { id: { in: ids }, receiverId: req.user.id },
        data: { isRead: true },
      });
    } else {
      await prisma.notification.updateMany({
        where: { receiverId: req.user.id, isRead: false },
        data: { isRead: true },
      });
    }

    res.json({ message: 'Notifications marked as read' });
  } catch (error) {
    next(error);
  }
};

const getUnreadCount = async (req, res, next) => {
  try {
    const count = await prisma.notification.count({
      where: { receiverId: req.user.id, isRead: false },
    });
    res.json({ count });
  } catch (error) {
    next(error);
  }
};

module.exports = { getNotifications, markAsRead, getUnreadCount };
