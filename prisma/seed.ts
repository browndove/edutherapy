// Demo data for development and demonstrations. All people here are fictional.
// Run with: npm run db:seed
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const DEMO_PASSWORD = "Password123!";

const RESOURCES = [
  {
    slug: "managing-exam-stress",
    title: "Managing exam stress",
    category: "Stress",
    summary: "Practical ways to keep exam pressure manageable, before and during exams.",
    durationMinutes: 5,
    body: `Some stress before exams is normal. It can even help you focus. It becomes a problem when it stops you sleeping, eating or studying.

Break revision into small, specific tasks ("summarise chapter 3" rather than "study economics"). Short sessions of 25 to 45 minutes with a 5 to 10 minute break are easier to start and easier to keep going.

Plan your week on paper. Seeing your time laid out makes it feel more manageable, and you can spot where you need to ask a lecturer or classmate for help.

Look after the basics: regular meals, water, some movement, and sleep. All-night studying usually costs more than it gains.

If worry about exams is constant, or you feel you can't cope, talk to a counsellor. You can book through EduTherapy.`,
  },
  {
    slug: "sleep-and-studying",
    title: "Sleep and studying",
    category: "Sleep",
    summary: "Why sleep matters for learning, and simple habits that help.",
    durationMinutes: 4,
    body: `Sleep is when your brain stores what you learned during the day. Cutting sleep to study more often means you remember less.

Try to go to bed and get up at roughly the same time every day, including weekends.

Put your phone away 30 minutes before bed. If your mind is busy, write down tomorrow's tasks so you don't have to hold them in your head.

Avoid caffeine (coffee, energy drinks, some soft drinks) in the late afternoon and evening.

If you have trouble sleeping most nights for several weeks, it's worth talking to a counsellor or a doctor at the university clinic.`,
  },
  {
    slug: "understanding-anxiety",
    title: "Understanding anxiety",
    category: "Anxiety",
    summary: "What anxiety feels like, and when it's worth getting support.",
    durationMinutes: 5,
    body: `Anxiety is the body's alarm system. It can show up as a racing heart, tight chest, restlessness, trouble concentrating, or constant worrying.

Everyone feels anxious sometimes. It may be worth getting support if the feeling is strong, lasts for weeks, or stops you doing things you need or want to do.

Things that often help: slowing your breathing, regular physical activity, limiting caffeine, and talking to someone you trust.

You can take the anonymous GAD-7 self-check on EduTherapy to reflect on how you have been feeling. It isn't a diagnosis, but it can help you decide whether to talk to a counsellor.`,
  },
  {
    slug: "box-breathing",
    title: "Exercise: box breathing",
    category: "Exercises",
    summary: "A two-minute breathing exercise you can use anywhere.",
    durationMinutes: 2,
    body: `Box breathing can help calm your body when you feel tense or panicky.

Breathe in slowly through your nose for a count of four.

Hold your breath for a count of four.

Breathe out slowly through your mouth for a count of four.

Hold again for a count of four, then repeat for one to two minutes.

If holding your breath feels uncomfortable, just breathe in and out slowly for a count of four each.`,
  },
  {
    slug: "when-to-talk-to-a-counsellor",
    title: "When to talk to a counsellor",
    category: "Getting help",
    summary: "You don't need to be in crisis to see a counsellor. Here's what to expect.",
    durationMinutes: 3,
    body: `Counsellors help with all kinds of things: study pressure, relationships, family worries, money stress, low mood, anxiety, or just feeling stuck.

You don't need a "big enough" problem. If something is on your mind and affecting your day-to-day life, that's a good reason to talk.

Sessions are confidential. Your counsellor will explain the limits of confidentiality at the start, for example if someone's safety is at risk.

On EduTherapy you can see when counsellors are free, book an in-person, video or phone session, and send them a message beforehand.`,
  },
  {
    slug: "supporting-a-friend",
    title: "Supporting a friend who is struggling",
    category: "Relationships",
    summary: "How to listen well, and when to encourage a friend to get help.",
    durationMinutes: 4,
    body: `Often the most helpful thing is simply to listen. Let your friend talk without rushing to fix things or judge.

Ask open questions like "How have things been for you lately?" and let them know you've noticed and you care.

Encourage them to talk to a counsellor. You could offer to help them book a session.

If your friend talks about wanting to die or hurt themselves, take it seriously. Stay with them if you can, and get help immediately from emergency services or the Counselling Unit.

Look after yourself too. Supporting someone can be heavy, and you can talk to a counsellor about that as well.`,
  },
];

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  await prisma.user.upsert({
    where: { email: "admin@edutherapy.test" },
    update: {},
    create: { email: "admin@edutherapy.test", fullName: "System Administrator", role: "ADMIN", passwordHash },
  });

  const counsellors = [
    { email: "efua.counsellor@edutherapy.test", fullName: "Efua Boateng", specialization: "Academic stress, anxiety", years: 8, office: "Counselling Unit, Room 4" },
    { email: "kofi.counsellor@edutherapy.test", fullName: "Kofi Asare", specialization: "Low mood, relationships", years: 5, office: "Counselling Unit, Room 2" },
  ];
  for (const c of counsellors) {
    const user = await prisma.user.upsert({
      where: { email: c.email },
      update: {},
      create: {
        email: c.email,
        fullName: c.fullName,
        role: "COUNSELLOR",
        passwordHash,
        counsellorProfile: {
          create: {
            specialization: c.specialization,
            yearsExperience: c.years,
            officeLocation: c.office,
            bio: "Demo counsellor account for testing EduTherapy.",
          },
        },
      },
    });
    const hasHours = await prisma.availability.count({ where: { counsellorId: user.id } });
    if (!hasHours) {
      await prisma.availability.createMany({
        data: [1, 2, 3, 4, 5].map((weekday) => ({ counsellorId: user.id, weekday, startTime: "09:00", endTime: "16:00" })),
      });
    }
  }

  const student = await prisma.user.upsert({
    where: { email: "student@edutherapy.test" },
    update: {},
    create: { email: "student@edutherapy.test", fullName: "Yaw Mensah", role: "STUDENT", studentNumber: "DEMO0001", passwordHash },
  });

  for (const r of RESOURCES) {
    await prisma.resource.upsert({ where: { slug: r.slug }, update: {}, create: r });
  }

  if ((await prisma.thread.count()) === 0) {
    await prisma.thread.create({
      data: {
        authorId: student.id,
        topic: "Academic stress",
        title: "How do you keep up when every course has a deadline the same week?",
        body: "Third week of the semester and I already feel behind. How do you all plan your time?",
      },
    });
  }

  console.log("Seed complete. Demo logins (password for all: %s):", DEMO_PASSWORD);
  console.log("  Admin:      admin@edutherapy.test");
  console.log("  Counsellor: efua.counsellor@edutherapy.test, kofi.counsellor@edutherapy.test");
  console.log("  Student:    student@edutherapy.test");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
