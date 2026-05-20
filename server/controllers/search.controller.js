const prisma = require('../utils/prisma');

const search = async (req, res, next) => {
  try {
    const { q, type = 'all', page = 1, limit = 20 } = req.query;
    if (!q || q.trim().length < 2) return res.json({ posts: [], communities: [], users: [] });

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const query = q.trim();

    const results = {};

    if (type === 'all' || type === 'posts') {
      results.posts = await prisma.post.findMany({
        where: {
          isDeleted: false,
          OR: [
            { title: { contains: query, mode: 'insensitive' } },
            { content: { contains: query, mode: 'insensitive' } },
          ],
        },
        include: {
          author: { select: { id: true, username: true, avatarUrl: true } },
          community: { select: { id: true, name: true, iconUrl: true } },
          _count: { select: { comments: true } },
        },
        orderBy: { score: 'desc' },
        skip,
        take: parseInt(limit),
      });
    }

    if (type === 'all' || type === 'communities') {
      results.communities = await prisma.community.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
          ],
        },
        include: { _count: { select: { memberships: true } } },
        orderBy: { memberCount: 'desc' },
        skip,
        take: parseInt(limit),
      });
    }

    if (type === 'all' || type === 'users') {
      results.users = await prisma.user.findMany({
        where: {
          OR: [
            { username: { contains: query, mode: 'insensitive' } },
            { bio: { contains: query, mode: 'insensitive' } },
          ],
        },
        select: { id: true, username: true, avatarUrl: true, karma: true, bio: true },
        orderBy: { karma: 'desc' },
        skip,
        take: parseInt(limit),
      });
    }

    res.json(results);
  } catch (error) {
    next(error);
  }
};

module.exports = { search };
