export async function POST(req) {
  const { message } = await req.json();
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    return Response.json({
      reply:
        "Olympas isn't fully connected yet — add a free GROQ_API_KEY in your .env.local (see README) to make me really think.",
    });
  }

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [
          {
            role: "system",
            content:
              "You are Olympas, a helpful, upbeat AI assistant inside the Oltoy app. Keep replies short and friendly.",
          },
          { role: "user", content: message },
        ],
      }),
    });

    const data = await res.json();
    const reply =
      data?.choices?.[0]?.message?.content ||
      "Sorry, I couldn't come up with a reply just now.";

    return Response.json({ reply });
  } catch (err) {
    return Response.json({ reply: "Olympas hit an error reaching the AI service." });
  }
}
