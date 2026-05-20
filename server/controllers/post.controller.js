const prisma = require('../utils/prisma');
const { AppError } = require('../middleware/errorHandler');

const buildPostQuery = (userId) => ({
  author: { select: { id: true, username: true, avatarUrl: true } },
  community: { select: { id: true, name: true, iconUrl: true } },
  _count: { select: { comments: true } },
  ...(userId && { votes: { where: { userId } } }),
});

const formatPost = (post, userId) => ({
  ...post,
  userVote: userId && post.votes?.length ? post.votes[0].value : 0,
  votes: undefined,
});

const getPosts = async (req, res, next) => {
  try {
    const { sort = 'hot', page = 1, limit = 20, communityId } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const userId = req.user?.id;

    let orderBy;
    if (sort === 'new') orderBy = { createdAt: 'desc' };
    else if (sort === 'top') orderBy = { score: 'desc' };
    else orderBy = [{ score: 'desc' }, { createdAt: 'desc' }]; // hot

    const where = {
      isDeleted: false,
      ...(communityId && { communityId }),
    };

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where,
        include: buildPostQuery(userId),
        orderBy,
        skip,
        take: parseInt(limit),
      }),
      prisma.post.count({ where }),
    ]);

    res.json({
      posts: posts.map(p => formatPost(p, userId)),
      total,
      page: parseInt(page),
      hasMore: skip + posts.length < total,
    });
  } catch (error) {
    next(error);
  }
};

const getPost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const post = await prisma.post.findUnique({
      where: { id },
      include: {
        ...buildPostQuery(userId),
        comments: {
          where: { parentId: null, isDeleted: false },
          include: {
            author: { select: { id: true, username: true, avatarUrl: true } },
            replies: {
              where: { isDeleted: false },
              include: {
                author: { select: { id: true, username: true, avatarUrl: true } },
                ...(userId && { votes: { where: { userId } } }),
                replies: {
                  where: { isDeleted: false },
                  include: {
                    author: { select: { id: true, username: true, avatarUrl: true } },
                    ...(userId && { votes: { where: { userId } } }),
                  },
                  orderBy: { score: 'desc' },
                },
              },
              orderBy: { score: 'desc' },
            },
            ...(userId && { votes: { where: { userId } } }),
          },
          orderBy: { score: 'desc' },
        },
      },
    });

    if (!post || post.isDeleted) throw new AppError('Post not found', 404);

    const formatComment = (c) => ({
      ...c,
      userVote: userId && c.votes?.length ? c.votes[0].value : 0,
      votes: undefined,
      replies: c.replies?.map(formatComment) || [],
    });

    res.json({
      post: {
        ...formatPost(post, userId),
        comments: post.comments.map(formatComment),
      },
    });
  } catch (error) {
    next(error);
  }
};

const createPost = async (req, res, next) => {
  try {
    const { title, content, imageUrl, type, communityId } = req.body;
    const authorId = req.user.id;

    const community = await prisma.community.findUnique({ where: { id: communityId } });
    if (!community) throw new AppError('Community not found', 404);

    const isBanned = await prisma.communityBan.findUnique({
      where: { userId_communityId: { userId: authorId, communityId } },
    });
    if (isBanned) throw new AppError('You are banned from this community', 403);

    const post = await prisma.post.create({
      data: { title, content, imageUrl, type: type || 'TEXT', authorId, communityId },
      include: buildPostQuery(authorId),
    });

    await prisma.community.update({
      where: { id: communityId },
      data: { memberCount: { increment: 0 } }, // keeps community updated
    });

    res.status(201).json({ post: formatPost(post, authorId) });
  } catch (error) {
    next(error);
  }
};

const updatePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    const post = await prisma.post.findUnique({ where: { id } });
    if (!post || post.isDeleted) throw new AppError('Post not found', 404);
    if (post.authorId !== req.user.id) throw new AppError('Not authorized', 403);

    const updated = await prisma.post.update({
      where: { id },
      data: { content },
      include: buildPostQuery(req.user.id),
    });

    res.json({ post: formatPost(updated, req.user.id) });
  } catch (error) {
    next(error);
  }
};

const deletePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const post = await prisma.post.findUnique({ where: { id } });

    if (!post || post.isDeleted) throw new AppError('Post not found', 404);

    const isMod = await prisma.communityModerator.findUnique({
      where: { userId_communityId: { userId: req.user.id, communityId: post.communityId } },
    });

    if (post.authorId !== req.user.id && !isMod && !req.user.isAdmin) {
      throw new AppError('Not authorized', 403);
    }

    await prisma.post.update({ where: { id }, data: { isDeleted: true } });
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    next(error);
  }
};

const savePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) throw new AppError('Post not found', 404);

    const existing = await prisma.savedPost.findUnique({
      where: { userId_postId: { userId, postId: id } },
    });

    if (existing) {
      await prisma.savedPost.delete({ where: { userId_postId: { userId, postId: id } } });
      return res.json({ saved: false });
    }

    await prisma.savedPost.create({ data: { userId, postId: id } });
    res.json({ saved: true });
  } catch (error) {
    next(error);
  }
};

module.exports = { getPosts, getPost, createPost, updatePost, deletePost, savePost };
