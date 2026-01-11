import Groq from "groq-sdk";

const apiKey = process.env.GROQ_API_KEY!;

export const groq = new Groq({
  apiKey,
});

export async function generateJSON(prompt: string, systemPrompt: string) {
  const response = await groq.chat.completions.create({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: prompt },
    ],
    model: "llama-3.3-70b-versatile",
    response_format: { type: "json_object" },
  });

  const content = response.choices[0].message.content;
  if (!content) throw new Error("No content received from Groq");
  
  return JSON.parse(content);
}
