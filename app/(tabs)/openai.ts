console.log("API KEY:", process.env.EXPO_PUBLIC_OPENAI_API_KEY);

export async function getAIResponse(
  messages: { role: string; content: string }[],
  isProUser: boolean
) {
  const apiKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY;

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      input: messages.map(m => `${m.role}: ${m.content}`).join("\n"),
    }),
  } as any);

  const data = await response.json();

  console.log("OPENAI RAW:", data);

  if (!data.output_text) {
    return "AI Error: " + JSON.stringify(data);
  }

  return data.output_text;
}
