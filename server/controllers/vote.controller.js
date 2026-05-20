const prisma = require('../utils/prisma');
const { AppError } = require('../middleware/errorHandler');

const vote = async (req, res, next) => {
  try {
    const { targetId, targetType, value } = req.body;
    const userId = req.user.id;

    if (![1, -1, 0].includes(value)) throw new AppError('Vote value must be 1, -1, or 0', 400);
    if (!['post', 'comment'].includes(targetType)) throw new AppError('Invalid target type', 400);

    const isPost = targetType === 'post';
    const uniqueKey = isPost
      ? { userId_postId: { userId, postId: targetId } }
      : { userId_commentId: { userId, commentId: targetId } };

    // Verify target exists
    const target = isPost
      ? await prisma.post.findUnique({ where: { id: targetId } })
      : await prisma.comment.findUnique({ where: { id: targetId } });

    if (!target || target.isDeleted) throw new AppError('Target not found', 404);

    const existing = await prisma.vote.findUnique({ where: uniqueKey });

    let scoreDelta = 0;

    if (value === 0) {
      // Remove vote
      if (!existing) return res.json({ userVote: 0, scoreDelta: 0 });
      scoreDelta = -existing.value;
      await prisma.vote.delete({ where: uniqueKey });
    } else if (existing) {
      if (existing.value === value) {
        // Same vote — remove it (toggle off)
        scoreDelta = -value;
        await prisma.vote.delete({ where: uniqueKey });
        value = 0;
      } else {
        // Changed vote (e.g. upvote -> downvote)
        scoreDelta = value - existing.value;
        await prisma.vote.update({ where: uniqueKey, data: { value } });
      }
    } else {
      // New vote
      scoreDelta = value;
      await prisma.vote.create({
        data: {
          value,
          userId,
          ...(isPost ? { postId: targetId } : { commentId: targetId }),
        },
      });
    }

    // Update score on target
    const updateData = {
      score: { increment: scoreDelta },
      ...(scoreDelta > 0 ? { upvotes: { increment: scoreDelta } } : { downvotes: { increment: -scoreDelta } }),
    };

    if (isPost) {
      const updated = await prisma.post.update({ where: { id: targetId }, data: updateData });

      // Karma: update author karma
      await prisma.user.update({
        where: { id: target.authorId },
        data: { karma: { increment: scoreDelta } },
      });

      // Notification on upvote
      if (value === 1 && target.authorId !== userId) {
        await prisma.notification.create({
          data: { type: 'POST_UPVOTE', receiverId: target.authorId, senderId: userId, postId: targetId },
        });
        const io = req.app.get('io');
        if (io) io.to(`user:${target.authorId}`).emit('notification', { type: 'POST_UPVOTE' });
      }
    } else {
      await prisma.comment.update({ where: { id: targetId }, data: updateData });

      await prisma.user.update({
        where: { id: target.authorId },
        data: { karma: { increment: scoreDelta } },
      });

      if (value === 1 && target.authorId !== userId) {
        await prisma.notification.create({
          data: { type: 'COMMENT_UPVOTE', receiverId: target.authorId, senderId: userId, commentId: targetId },
        });
        const io = req.app.get('io');
        if (io) io.to(`user:${target.authorId}`).emit('notification', { type: 'COMMENT_UPVOTE' });
      }
    }

    res.json({ userVote: typeof value === 'number' ? value : 0, scoreDelta });
  } catch (error) {
    next(error);
  }
};

module.exports = { vote };
