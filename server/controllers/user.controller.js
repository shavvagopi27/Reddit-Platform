const bcrypt = require('bcryptjs');
const prisma = require('../utils/prisma');
const { AppError } = require('../middleware/errorHandler');

const getUserProfile = async (req, res, next) => {
  try {
    const { username } = req.params;
    const viewerId = req.user?.id;

    const user = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true, username: true, bio: true, avatarUrl: true,
        karma: true, createdAt: true,
        _count: { select: { posts: true, comments: true, followers: true, following: true } },
      },
    });

    if (!user) throw new AppError('User not found', 404);

    let isFollowing = false;
    if (viewerId) {
      const follow = await prisma.follow.findUnique({
        where: { followerId_followingId: { followerId: viewerId, followingId: user.id } },
      });
      isFollowing = !!follow;
    }

    res.json({ user: { ...user, isFollowing } });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { bio, avatarUrl } = req.body;
    const userId = req.user.id;

    const user = await prisma.user.update({
      where: { id: userId },
      data: { bio, avatarUrl },
      select: { id: true, username: true, email: true, bio: true, avatarUrl: true, karma: true },
    });

    res.json({ user });
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });

    const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isValid) throw new AppError('Current password is incorrect', 400);

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({ where: { id: req.user.id }, data: { passwordHash } });

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    next(error);
  }
};

const getUserPosts = async (req, res, next) => {
  try {
    const { username } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) throw new AppError('User not found', 404);

    const posts = await prisma.post.findMany({
      where: { authorId: user.id, isDeleted: false },
      include: {
        author: { select: { id: true, username: true, avatarUrl: true } },
        community: { select: { id: true, name: true, iconUrl: true } },
        _count: { select: { comments: true } },
        votes: req.user ? { where: { userId: req.user.id } } : false,
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: parseInt(limit),
    });

    const total = await prisma.post.count({ where: { authorId: user.id, isDeleted: false } });

    res.json({ posts, total, page: parseInt(page), hasMore: skip + posts.length < total });
  } catch (error) {
    next(error);
  }
};

const getUserComments = async (req, res, next) => {
  try {
    const { username } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) throw new AppError('User not found', 404);

    const comments = await prisma.comment.findMany({
      where: { authorId: user.id, isDeleted: false },
      include: {
        author: { select: { id: true, username: true, avatarUrl: true } },
        post: { select: { id: true, title: true, community: { select: { name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: parseInt(limit),
    });

    res.json({ comments });
  } catch (error) {
    next(error);
  }
};

const getSavedPosts = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const saved = await prisma.savedPost.findMany({
      where: { userId: req.user.id },
      include: {
        post: {
          include: {
            author: { select: { id: true, username: true, avatarUrl: true } },
            community: { select: { id: true, name: true, iconUrl: true } },
            _count: { select: { comments: true } },
            votes: { where: { userId: req.user.id } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: parseInt(limit),
    });

    res.json({ posts: saved.map(s => s.post) });
  } catch (error) {
    next(error);
  }
};

const followUser = async (req, res, next) => {
  try {
    const { username } = req.params;
    const followerId = req.user.id;

    const targetUser = await prisma.user.findUnique({ where: { username } });
    if (!targetUser) throw new AppError('User not found', 404);
    if (targetUser.id === followerId) throw new AppError('Cannot follow yourself', 400);

    const existing = await prisma.follow.findUnique({
      where: { followerId_followingId: { followerId, followingId: targetUser.id } },
    });

    if (existing) {
      await prisma.follow.delete({
        where: { followerId_followingId: { followerId, followingId: targetUser.id } },
      });
      return res.json({ following: false });
    }

    await prisma.follow.create({ data: { followerId, followingId: targetUser.id } });
    res.json({ following: true });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUserProfile, updateProfile, changePassword, getUserPosts, getUserComments, getSavedPosts, followUser };
