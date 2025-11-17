const BACKEND_API_URL =
  process.env.BACKEND_API_URL || "https://your-backend.com/api";

export async function sendChatMessage(
  messages: { role: string; content: string }[],
): Promise<string> {
  try {
    const response = await fetch(`${BACKEND_API_URL}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages,
      }),
    });

    if (!response.ok) {
      throw new Error(`Backend API error: ${response.status}`);
    }

    const data = await response.json();
    return data.response || "I'm here to help. Could you tell me more?";
  } catch (error) {
    console.error("Error calling backend API:", error);
    return "Unable to reach AI service. Please check your connection and try again.";
  }
}
