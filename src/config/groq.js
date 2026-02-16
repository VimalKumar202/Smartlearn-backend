import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function runGroq(
  prompt,
  systemPrompt = "You are a helpful educational assistant."
) {
  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant", // ✅ WORKING MODEL
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: prompt },
      ],
      temperature: 0.7,
    });

    return completion.choices[0].message.content;

  } catch (err) {
    console.error("❌ Groq Error:", err.response?.data || err.message);
    throw err;
  }
}
