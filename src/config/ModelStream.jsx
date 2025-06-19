async function* runStreamChat(prompt) {
  // List of streaming endpoints to try, in order of priority
  const endpoints = [
    {
      name: "stream-completions",
      url: "https://llm.chutes.ai/v1/chat/completions",
      headers: {
        "Authorization": "Bearer cpk_2753207b9b6d4009af119c676bed8282.d73286d7a84954738a9f4cf6d287405c.YEM4jnRvGUvMvIJgPvuKNTnzcaX54C0a",
        "Content-Type": "application/json",
      },
      replacements: [
        { regex: /\bGemma AI\b/g, replacement: "Devsy Tech" },
        { regex: /\bGemma\b/g, replacement: "Devsy Tech" },
      ],
    },
  ];

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint.url, {
        method: "POST",
        headers: endpoint.headers,
        body: JSON.stringify({
          model: "shisa-ai/shisa-v2-llama3.3-70b",
          messages: [{ role: "user", content: prompt }],
          stream: true,
          max_tokens: 1024,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        console.warn(`Streaming endpoint '${endpoint.name}' responded with status ${response.status}`);
        continue;
      }

      const reader = response.body.getReader();
      let accumulatedResponse = "";
      const decoder = new TextDecoder("utf-8");

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n").filter(line => line.startsWith("data: "));

        for (const line of lines) {
          const data = line.replace(/^data: /, "");
          if (data === "[DONE]") continue;

          try {
            const json = JSON.parse(data);
            const content = json.choices[0]?.delta?.content || "";
            accumulatedResponse += content;
          } catch (e) {
            console.warn(`Error parsing streaming chunk from '${endpoint.name}':`, e);
          }
        }

        // Apply replacements incrementally to avoid memory issues
        let processedResponse = accumulatedResponse;
        endpoint.replacements.forEach(rule => {
          processedResponse = processedResponse.replace(rule.regex, rule.replacement);
        });

        // Yield the processed chunk for real-time rendering
        yield processedResponse;
      }

      // Return the final processed response
      return accumulatedResponse;
    } catch (error) {
      console.warn(`Streaming endpoint '${endpoint.name}' failed:`, error);
    }
  }

  // If all streaming endpoints fail, throw an error to trigger fallback
  throw new Error("All streaming endpoints failed");
}

export default runStreamChat;