export async function sendChatMessage(
  messages: { role: string; content: string }[],
  apiKey: string
): Promise<string> {
  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content:
              "You are a compassionate AI companion helping someone navigate separation or divorce. Provide empathetic, practical guidance while being supportive and non-judgmental. Focus on emotional healing, practical coping strategies, and forward movement. Keep responses warm, concise, and actionable.",
          },
          ...messages,
        ],
        max_tokens: 500,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || "I'm here to help. Could you tell me more?";
  } catch (error) {
    console.error("Error calling OpenAI:", error);
    return "I'm having trouble connecting right now. Please try again in a moment.";
  }
}
