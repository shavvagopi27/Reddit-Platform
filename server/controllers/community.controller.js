const prisma = require('../utils/prisma');
const { AppError } = require('../middleware/errorHandler');

const getCommunity = async (req, res, next) => {
  try {
    const { name } = req.params;
    const userId = req.user?.id;

    const community = await prisma.community.findUnique({
      where: { name },
      include: {
        moderators: { include: { user: { select: { id: true, username: true, avatarUrl: true } } } },
        _count: { select: { memberships: true, posts: true } },
      },
    });

    if (!community) throw new AppError('Community not found', 404);

    let isMember = false, isModerator = false;
    if (userId) {
      const [membership, modship] = await Promise.all([
        prisma.communityMembership.findUnique({
          where: { userId_communityId: { userId, communityId: community.id } },
        }),
        prisma.communityModerator.findUnique({
          where: { userId_communityId: { userId, communityId: community.id } },
        }),
      ]);
      isMember = !!membership;
      isModerator = !!modship;
    }

    res.json({ community: { ...community, isMember, isModerator } });
  } catch (error) {
    next(error);
  }
};

const getCommunities = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, sort = 'members' } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const communities = await prisma.community.findMany({
      include: { _count: { select: { memberships: true } } },
      orderBy: sort === 'members' ? { memberCount: 'desc' } : { createdAt: 'desc' },
      skip,
      take: parseInt(limit),
    });

    res.json({ communities });
  } catch (error) {
    next(error);
  }
};

const createCommunity = async (req, res, next) => {
  try {
    const { name, description, isPrivate } = req.body;
    const userId = req.user.id;

    const community = await prisma.community.create({
      data: { name, description, isPrivate: !!isPrivate, memberCount: 1 },
    });

    // Auto-join and auto-mod creator
    await Promise.all([
      prisma.communityMembership.create({ data: { userId, communityId: community.id } }),
      prisma.communityModerator.create({ data: { userId, communityId: community.id } }),
    ]);

    res.status(201).json({ community });
  } catch (error) {
    if (error.code === 'P2002') {
      return next(new AppError('Community name already taken', 409));
    }
    next(error);
  }
};

const updateCommunity = async (req, res, next) => {
  try {
    const { name } = req.params;
    const { description, bannerUrl, iconUrl } = req.body;

    const community = await prisma.community.findUnique({ where: { name } });
    if (!community) throw new AppError('Community not found', 404);

    const isMod = await prisma.communityModerator.findUnique({
      where: { userId_communityId: { userId: req.user.id, communityId: community.id } },
    });
    if (!isMod && !req.user.isAdmin) throw new AppError('Not authorized', 403);

    const updated = await prisma.community.update({
      where: { name },
      data: { description, bannerUrl, iconUrl },
    });

    res.json({ community: updated });
  } catch (error) {
    next(error);
  }
};

const joinCommunity = async (req, res, next) => {
  try {
    const { name } = req.params;
    const userId = req.user.id;

    const community = await prisma.community.findUnique({ where: { name } });
    if (!community) throw new AppError('Community not found', 404);

    const existing = await prisma.communityMembership.findUnique({
      where: { userId_communityId: { userId, communityId: community.id } },
    });

    if (existing) {
      await Promise.all([
        prisma.communityMembership.delete({
          where: { userId_communityId: { userId, communityId: community.id } },
        }),
        prisma.community.update({ where: { id: community.id }, data: { memberCount: { decrement: 1 } } }),
      ]);
      return res.json({ joined: false });
    }

    await Promise.all([
      prisma.communityMembership.create({ data: { userId, communityId: community.id } }),
      prisma.community.update({ where: { id: community.id }, data: { memberCount: { increment: 1 } } }),
    ]);

    res.json({ joined: true });
  } catch (error) {
    next(error);
  }
};

const getUserCommunities = async (req, res, next) => {
  try {
    const memberships = await prisma.communityMembership.findMany({
      where: { userId: req.user.id },
      include: { community: { select: { id: true, name: true, iconUrl: true, memberCount: true } } },
    });
    res.json({ communities: memberships.map(m => m.community) });
  } catch (error) {
    next(error);
  }
};

const banUser = async (req, res, next) => {
  try {
    const { name } = req.params;
    const { username, reason } = req.body;

    const community = await prisma.community.findUnique({ where: { name } });
    if (!community) throw new AppError('Community not found', 404);

    const isMod = await prisma.communityModerator.findUnique({
      where: { userId_communityId: { userId: req.user.id, communityId: community.id } },
    });
    if (!isMod && !req.user.isAdmin) throw new AppError('Not authorized', 403);

    const targetUser = await prisma.user.findUnique({ where: { username } });
    if (!targetUser) throw new AppError('User not found', 404);

    await prisma.communityBan.upsert({
      where: { userId_communityId: { userId: targetUser.id, communityId: community.id } },
      create: { userId: targetUser.id, communityId: community.id, reason },
      update: { reason },
    });

    res.json({ message: 'User banned from community' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCommunity, getCommunities, createCommunity, updateCommunity, joinCommunity, getUserCommunities, banUser };
