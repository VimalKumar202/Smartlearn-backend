import QuizAttempt from "../models/QuizAttempt.js";
import Performance from "../models/performance.js";
import Note from "../models/Note.js";
import Doubt from "../models/doubt.js";

/** YYYY-MM-DD key */
const dayKey = (dt) => {
  const d = new Date(dt);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const da = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${da}`;
};

/** Streak: consecutive days with any activity */
const computeStreak = (daysSet) => {
  const today = new Date();
  let streak = 0;

  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    if (daysSet.has(dayKey(d))) streak++;
    else break;
  }
  return streak;
};

export const getMyLearningReport = async (req, res) => {
  try {
    const studentId = req.user._id;

    // =========================
    // 1) Quiz KPIs
    // =========================
    const quizKpi = await QuizAttempt.aggregate([
      { $match: { studentId } },
      {
        $group: {
          _id: null,
          totalQuizzes: { $sum: 1 },
          avgScore: { $avg: "$score" },
        },
      },
    ]);

    const totalQuizzes = quizKpi[0]?.totalQuizzes || 0;
    const avgScore = Math.round(quizKpi[0]?.avgScore || 0);

    // =========================
    // 2) Trend (last 10 attempts)
    // =========================
    // NOTE: quiz title not stored in QuizAttempt; we’ll show date-only labels.
    const lastAttempts = await QuizAttempt.find({ studentId })
      .sort({ createdAt: -1 })
      .limit(10)
      .select("score createdAt aiFeedback");

    const trend = lastAttempts.reverse().map((a) => ({
      label: new Date(a.createdAt).toLocaleDateString(),
      score: a.score ?? 0,
    }));

    // =========================
    // 3) Performance doc (topic-wise + weak topics)
    // =========================
    const perf = await Performance.findOne({ studentId }).select(
      "subjects weakTopics",
    );

    const topics =
      perf?.subjects?.map((s) => ({
        subject: s.name || "General",
        avg: Math.round(s.score || 0),
      })) || [];

    const weaknesses = perf?.weakTopics || [];

    // Strengths = top 2 subjects by score
    const strengths = [...topics]
      .sort((a, b) => b.avg - a.avg)
      .slice(0, 2)
      .map((t) => t.subject);
    // =========================
    // 4) Learning time (WEEKLY - last 7 days)
    // =========================
    const now = new Date();
    const last7 = new Date();
    last7.setDate(now.getDate() - 7);

    // attempts in last 7 days
    const weeklyAttempts = await QuizAttempt.countDocuments({
      studentId,
      createdAt: { $gte: last7, $lte: now },
    });

    // estimate weekly learning time (12 min per attempt)
    const weeklyMinutes = weeklyAttempts * 12;
    const hours = Math.floor(weeklyMinutes / 60);
    const mins = weeklyMinutes % 60;

    const learningTimeText = hours ? `${hours}h ${mins}m` : `${mins}m`;

    // =========================
    // 5) Streak (from quiz + notes + doubts)
    // =========================
    const [quizDays, noteDays, doubtDays] = await Promise.all([
      QuizAttempt.aggregate([
        { $match: { studentId } },
        {
          $project: {
            day: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          },
        },
        { $group: { _id: "$day" } },
      ]),
      Note.aggregate([
        { $match: { user: studentId } },
        {
          $project: {
            day: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          },
        },
        { $group: { _id: "$day" } },
      ]),
      Doubt.aggregate([
        { $match: { student: studentId } },
        {
          $project: {
            day: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          },
        },
        { $group: { _id: "$day" } },
      ]),
    ]);

    const daysSet = new Set([
      ...quizDays.map((x) => x._id),
      ...noteDays.map((x) => x._id),
      ...doubtDays.map((x) => x._id),
    ]);

    const streak = computeStreak(daysSet);

    // =========================
    // 6) Recent Activity (mixed)
    // =========================
    const [recentQuiz, recentNotes, recentDoubts] = await Promise.all([
      QuizAttempt.find({ studentId })
        .sort({ createdAt: -1 })
        .limit(3)
        .select("score createdAt"),
      Note.find({ user: studentId })
        .sort({ createdAt: -1 })
        .limit(3)
        .select("title subject createdAt"),
      Doubt.find({ student: studentId })
        .sort({ createdAt: -1 })
        .limit(3)
        .select("question isAnswered createdAt"),
    ]);

    const activity = [
      ...recentQuiz.map((q) => ({
        createdAt: q.createdAt,
        text: `✔ Attempted Quiz — ${q.score ?? 0}%`,
      })),
      ...recentNotes.map((n) => ({
        createdAt: n.createdAt,
        text: `📝 Uploaded Note: "${n.title}" (${n.subject})`,
      })),
      ...recentDoubts.map((d) => ({
        createdAt: d.createdAt,
        text: d.isAnswered
          ? `✅ Doubt answered: "${d.question.slice(0, 40)}..."`
          : `❓ Asked Doubt: "${d.question.slice(0, 40)}..."`,
      })),
    ]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 6)
      .map((a) => a.text);

    return res.json({
      success: true,
      kpis: {
        totalQuizzes,
        avgScore,
        learningTimeText,
        streak,
      },
      trend,
      topics,
      insights: {
        strengths,
        weaknesses,
      },
      activity,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
