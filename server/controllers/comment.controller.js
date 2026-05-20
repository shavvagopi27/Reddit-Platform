const prisma = require('../utils/prisma');
const { AppError } = require('../middleware/errorHandler');

const createComment = async (req, res, next) => {
  try {
    const { content, postId, parentId } = req.body;
    const authorId = req.user.id;

    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post || post.isDeleted) throw new AppError('Post not found', 404);
    if (post.isLocked) throw new AppError('Post is locked', 403);

    if (parentId) {
      const parent = await prisma.comment.findUnique({ where: { id: parentId } });
      if (!parent) throw new AppError('Parent comment not found', 404);
    }

    const comment = await prisma.comment.create({
      data: { content, authorId, postId, parentId },
      include: {
        author: { select: { id: true, username: true, avatarUrl: true } },
        replies: { include: { author: { select: { id: true, username: true, avatarUrl: true } } } },
      },
    });

    await prisma.post.update({ where: { id: postId }, data: { commentCount: { increment: 1 } } });

    // Notify post author if different user
    if (post.authorId !== authorId) {
      await prisma.notification.create({
        data: {
          type: 'COMMENT_REPLY',
          receiverId: post.authorId,
          senderId: authorId,
          postId,
          commentId: comment.id,
        },
      });

      const io = req.app.get('io');
      if (io) {
        io.to(`user:${post.authorId}`).emit('notification', { type: 'COMMENT_REPLY' });
      }
    }

    // Notify parent comment author if it's a reply
    if (parentId) {
      const parentComment = await prisma.comment.findUnique({ where: { id: parentId } });
      if (parentComment && parentComment.authorId !== authorId && parentComment.authorId !== post.authorId) {
        await prisma.notification.create({
          data: {
            type: 'COMMENT_REPLY',
            receiverId: parentComment.authorId,
            senderId: authorId,
            postId,
            commentId: comment.id,
          },
        });
        const io = req.app.get('io');
        if (io) io.to(`user:${parentComment.authorId}`).emit('notification', { type: 'COMMENT_REPLY' });
      }
    }

    res.status(201).json({ comment: { ...comment, userVote: 0 } });
  } catch (error) {
    next(error);
  }
};

const updateComment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    const comment = await prisma.comment.findUnique({ where: { id } });
    if (!comment || comment.isDeleted) throw new AppError('Comment not found', 404);
    if (comment.authorId !== req.user.id) throw new AppError('Not authorized', 403);

    const updated = await prisma.comment.update({
      where: { id },
      data: { content },
      include: { author: { select: { id: true, username: true, avatarUrl: true } } },
    });

    res.json({ comment: updated });
  } catch (error) {
    next(error);
  }
};

const deleteComment = async (req, res, next) => {
  try {
    const { id } = req.params;

    const comment = await prisma.comment.findUnique({
      where: { id },
      include: { post: { select: { communityId: true } } },
    });

    if (!comment || comment.isDeleted) throw new AppError('Comment not found', 404);

    const isMod = await prisma.communityModerator.findUnique({
      where: { userId_communityId: { userId: req.user.id, communityId: comment.post.communityId } },
    });

    if (comment.authorId !== req.user.id && !isMod && !req.user.isAdmin) {
      throw new AppError('Not authorized', 403);
    }

    await prisma.comment.update({ where: { id }, data: { isDeleted: true, content: '[deleted]' } });
    await prisma.post.update({ where: { id: comment.postId }, data: { commentCount: { decrement: 1 } } });

    res.json({ message: 'Comment deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createComment, updateComment, deleteComment };
