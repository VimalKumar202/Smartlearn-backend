import Quiz from "../models/Quiz.js";
import Audit from "../models/Audit.js";
import QuizAttempt from "../models/QuizAttempt.js";
import { runGroq } from "../config/groq.js"; // ✅ USE THIS

export const generateAiQuiz = async (req, res) => {
  try {

    const { topic, difficulty, numQuestions, type } = req.body;

    let typeRules = "";

    if (type === "MCQ") {
      typeRules = "ALL questions must be MCQ.";
    }

    if (type === "TRUE_FALSE") {
      typeRules = "ALL questions must be TRUE_FALSE.";
    }

    if (type === "SHORT") {
      typeRules =
        "ALL questions must be SHORT answer type. No MCQ or TRUE_FALSE allowed.";
    }

    if (type === "MIXED") {
      typeRules = `
      - 40% MCQ
      - 30% TRUE_FALSE
     
      `;
    }

    const prompt = `
Generate EXACTLY ${numQuestions} questions.

Topic: ${topic}
Difficulty: ${difficulty}

STRICT RULES:
- Generate EXACTLY ${numQuestions} questions.
- DO NOT generate more or fewer.
- Return ONLY JSON.
- No explanation text.
Generate a quiz.

Topic: ${topic}
Difficulty: ${difficulty}
Total Questions: ${numQuestions}

RULES:
${typeRules}

IMPORTANT:
Return ONLY valid JSON.

FORMAT:
{
  "title": "",
  "questions": [
    {
      "type": "MCQ | TRUE_FALSE",
      "q": "",
      "options": [],
      "answerIndex": 0,
      "correctAnswer": ""
    }
  ]
}
`;

    let aiText = await runGroq(prompt);

    // remove markdown formatting
    aiText = aiText.replace(/```json|```/g, "").trim();

    // extract JSON safely
    const start = aiText.indexOf("{");
    const end = aiText.lastIndexOf("}");

    if (start === -1 || end === -1) {
      throw new Error("AI did not return valid JSON");
    }

    const jsonString = aiText.substring(start, end + 1);

    const parsed = JSON.parse(jsonString);
    // ===============================
    // ✅ FORCE QUESTION COUNT LIMIT
    // ===============================

    const requestedCount = Number(numQuestions);

    // remove extra questions if AI generates more
    if (parsed.questions.length > requestedCount) {
      parsed.questions = parsed.questions.slice(0, requestedCount);
    }

    // optional safety if AI generates less
    if (parsed.questions.length < requestedCount) {
      console.warn("AI returned fewer questions than requested");
    }


    // ===============================
    // ✅ NORMALIZE AI QUESTION TYPES
    // ===============================
    parsed.questions = parsed.questions.map((q) => {

      let type = (q.type || "").toString().toUpperCase().trim();

      // auto-fix AI variations
      if (type.includes("SHORT")) type = "SHORT";
      else if (type.includes("MCQ")) type = "MCQ";
      else if (type.includes("TRUE")) type = "TRUE_FALSE";

      return {
        ...q,
        type
      };
    });

    // ===============================
    // ✅ ENUM VALIDATION SAFETY
    // ===============================
    const allowedTypes = ["MCQ", "TRUE_FALSE", "SHORT"];

    parsed.questions.forEach(q => {
      if (!allowedTypes.includes(q.type)) {
        throw new Error(`Invalid AI question type: ${q.type}`);
      }
    });

    // ===============================
    // SAVE QUIZ
    // ===============================
    const quiz = await Quiz.create({
      title: parsed.title || `${topic} Quiz`,
      questions: parsed.questions,
      createdBy: req.user._id,
      isAiGenerated: true,
    });

    res.json({ quiz });

  } catch (err) {
    console.error("AI QUIZ ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};
// ✅ GET ALL QUIZZES (FOR DASHBOARD)
export const getAllQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find({ createdBy: req.user._id }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      quizzes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch quizzes",
    });
  }
};
// ===============================
// GET SINGLE QUIZ (START QUIZ)
// ===============================
export const getQuizById = async (req, res) => {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) return res.status(404).json({ message: "Quiz not found" });

  const safeQuiz = {
  _id: quiz._id,
  title: quiz.title,
  isShortMode: quiz.questions.every(q => q.type === "SHORT"), // ⭐ important
  questions: quiz.questions.map((q) => ({
    type: q.type,
    q: q.q,
    options: q.options || [],
  })),
};


  res.json({ quiz: safeQuiz });
};

// ===============================
// SUBMIT QUIZ + AI ANALYSIS
// ===============================
export const submitQuiz = async (req, res) => {

  const quiz = await Quiz.findById(req.params.id);

  if (!quiz) {
    return res.status(404).json({ message: "Quiz not found" });
  }

  // ⭐ CHECK IF ALL QUESTIONS ARE SHORT TYPE
  const isShortQuiz = quiz.questions.every(q => q.type === "SHORT");

  // ✅ BLOCK SUBMISSION FOR SHORT QUIZ
  if (isShortQuiz) {
    return res.status(400).json({
      message: "This is a Short Answer study quiz. Submission is disabled."
    });
  }

  const { answers } = req.body;

  let score = 0;

  const formattedAnswers = quiz.questions.map((q, index) => {

    const userAnswer = answers[index];
    let isCorrect = false;

    // MCQ / TRUE_FALSE
    isCorrect = userAnswer === q.answerIndex;

    if (isCorrect) score++;

    return {
      questionIndex: index,
      selectedIndex: typeof userAnswer === "number" ? userAnswer : null,
      answerText: typeof userAnswer === "string" ? userAnswer : null,
      isCorrect,
    };

  });

  const aiFeedback = await runGroq(
    `Student scored ${score}/${quiz.questions.length}. Give short feedback.`
  );

  await QuizAttempt.create({
    quizId: quiz._id,
    studentId: req.user._id,
    answers: formattedAnswers,
    score,
    aiFeedback,
  });

  res.json({ score, aiFeedback });
};

// ===============================
// STUDENT PERFORMANCE REPORT
// ===============================
export const getMyAttempts = async (req, res) => {
  const attempts = await QuizAttempt.find({
    studentId: req.user._id,
  }).populate("quizId", "title");

  res.json({ attempts });
};

// ===============================
// DELETE QUIZ (STUDENT ONLY)
// ===============================
export const deleteQuiz = async (req, res) => {
  const quiz = await Quiz.findOne({
    _id: req.params.id,
    createdBy: req.user._id,
  });

  if (!quiz) {
    return res.status(403).json({ message: "Not authorized" });
  }

  await quiz.deleteOne();
  res.json({ message: "Quiz deleted successfully" });
};
