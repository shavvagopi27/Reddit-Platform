const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create users
  const passwordHash = await bcrypt.hash('password123', 12);

  const alice = await prisma.user.upsert({
    where: { email: 'alice@example.com' },
    update: {},
    create: {
      username: 'alice',
      email: 'alice@example.com',
      passwordHash,
      bio: 'Full-stack developer and open source enthusiast',
      karma: 1500,
    },
  });

  const bob = await prisma.user.upsert({
    where: { email: 'bob@example.com' },
    update: {},
    create: {
      username: 'bob',
      email: 'bob@example.com',
      passwordHash,
      bio: 'Software engineer, coffee lover',
      karma: 800,
    },
  });

  const carol = await prisma.user.upsert({
    where: { email: 'carol@example.com' },
    update: {},
    create: {
      username: 'carol',
      email: 'carol@example.com',
      passwordHash,
      bio: 'Designer and creative thinker',
      karma: 300,
    },
  });

  // Create communities
  const techCommunity = await prisma.community.upsert({
    where: { name: 'technology' },
    update: {},
    create: {
      name: 'technology',
      description: 'The latest and greatest in tech news, gadgets, software and more.',
      memberCount: 3,
    },
  });

  const programmingCommunity = await prisma.community.upsert({
    where: { name: 'programming' },
    update: {},
    create: {
      name: 'programming',
      description: 'Computer programming discussion for all skill levels.',
      memberCount: 2,
    },
  });

  const designCommunity = await prisma.community.upsert({
    where: { name: 'design' },
    update: {},
    create: {
      name: 'design',
      description: 'UI/UX design, graphic design, and everything visual.',
      memberCount: 2,
    },
  });

  // Create memberships
  const memberships = [
    { userId: alice.id, communityId: techCommunity.id },
    { userId: alice.id, communityId: programmingCommunity.id },
    { userId: bob.id, communityId: techCommunity.id },
    { userId: bob.id, communityId: programmingCommunity.id },
    { userId: carol.id, communityId: techCommunity.id },
    { userId: carol.id, communityId: designCommunity.id },
  ];

  for (const m of memberships) {
    await prisma.communityMembership.upsert({
      where: { userId_communityId: m },
      update: {},
      create: m,
    });
  }

  // Create moderators
  await prisma.communityModerator.upsert({
    where: { userId_communityId: { userId: alice.id, communityId: techCommunity.id } },
    update: {},
    create: { userId: alice.id, communityId: techCommunity.id },
  });

  await prisma.communityModerator.upsert({
    where: { userId_communityId: { userId: bob.id, communityId: programmingCommunity.id } },
    update: {},
    create: { userId: bob.id, communityId: programmingCommunity.id },
  });

  // Create posts
  const post1 = await prisma.post.create({
    data: {
      title: 'Welcome to the technology community!',
      content: 'This is a place to discuss all things tech. Feel free to share news, ask questions, and engage with the community.',
      type: 'TEXT',
      authorId: alice.id,
      communityId: techCommunity.id,
      score: 42,
      upvotes: 45,
      downvotes: 3,
    },
  });

  const post2 = await prisma.post.create({
    data: {
      title: 'What programming language should I learn in 2024?',
      content: 'I\'m a beginner looking to get into software development. What language would you recommend starting with and why?',
      type: 'TEXT',
      authorId: bob.id,
      communityId: programmingCommunity.id,
      score: 28,
      upvotes: 31,
      downvotes: 3,
    },
  });

  const post3 = await prisma.post.create({
    data: {
      title: 'The future of AI and machine learning',
      content: 'Let\'s discuss where AI is heading in the next 5 years. With GPT-4, Gemini, and Claude making huge strides, what do you think comes next?',
      type: 'TEXT',
      authorId: carol.id,
      communityId: techCommunity.id,
      score: 15,
      upvotes: 18,
      downvotes: 3,
    },
  });

  // Create comments
  const comment1 = await prisma.comment.create({
    data: {
      content: 'Great community! Happy to be here.',
      authorId: bob.id,
      postId: post1.id,
      score: 5,
      upvotes: 5,
    },
  });

  const comment2 = await prisma.comment.create({
    data: {
      content: 'I\'d recommend Python for beginners. It has a clean syntax and huge community support.',
      authorId: alice.id,
      postId: post2.id,
      score: 12,
      upvotes: 13,
      downvotes: 1,
    },
  });

  await prisma.comment.create({
    data: {
      content: 'JavaScript is great too, especially if you want to do web development!',
      authorId: carol.id,
      postId: post2.id,
      parentId: null,
      score: 8,
      upvotes: 9,
      downvotes: 1,
    },
  });

  await prisma.comment.create({
    data: {
      content: 'Agreed on Python! Also check out Rust if you want to go deeper into systems programming.',
      authorId: bob.id,
      postId: post2.id,
      parentId: comment2.id,
      score: 3,
      upvotes: 3,
    },
  });

  // Update comment counts
  await prisma.post.update({ where: { id: post1.id }, data: { commentCount: 1 } });
  await prisma.post.update({ where: { id: post2.id }, data: { commentCount: 3 } });

  console.log('✅ Seed complete!');
  console.log('👤 Test accounts: alice@example.com, bob@example.com, carol@example.com');
  console.log('🔑 Password for all accounts: password123');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
