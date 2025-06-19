// model.jsx
async function runChat(prompt) {
  // List of model endpoints to try, in order of priority.
  // Each endpoint object can be extended with additional metadata if needed.
  const endpoints = [
    {
      name: "completions",
      url: "https://auth.devsytech.com/completions-v3",
      replacements: [
        { regex: /\bGemma AI\b/g, replacement: "Devsy Tech" },
      ],
    },
    {
      name: "completions-v2",
      url: "https://auth.devsytech.com/completions-v4",
      replacements: [
        { regex: /\bGemma\b/g, replacement: "Devsy Tech" },
      ],
    },
    {
      name: "completions",
      url: "https://auth.devsytech.com/completions-v2",
      replacements: [
        { regex: /\bGemma\b/g, replacement: "Devsy Tech" },
      ],
    },
  ];

  // Iterate over endpoints until a successful response is received.
  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: `prompt=${encodeURIComponent(prompt)}`,
      });

      if (response.ok) {
        let data = await response.text();
        // Check if response contains success: false
        try {
          const jsonData = JSON.parse(data);
          if (jsonData.success === false) {
            console.warn(`Endpoint '${endpoint.name}' returned success: false, trying next endpoint`);
            continue; // Proceed to next endpoint
          }
        } catch (e) {
          // Not JSON or invalid JSON, proceed with text processing
        }
        // Apply replacement rules defined for the endpoint.
        endpoint.replacements.forEach(rule => {
          data = data.replace(rule.regex, rule.replacement);
        });
        return data;
      } else {
        console.warn(`Endpoint '${endpoint.name}' responded with status ${response.status}`);
      }
    } catch (error) {
      console.warn(`Endpoint '${endpoint.name}' failed, trying fallback:`, error);
    }
  }

  // If all endpoints fail, return a generic message.
  return "I'm currently experiencing high demand. Please try your request again in a moment.";
}

export default runChat;

/*
async function runChat(prompt, imageUrl = null) {
  const apiUrl = "https://openrouter.ai/api/v1/chat/completions";
  const apiKey = "Bearer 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";
  const siteUrl = "http://localhost:5173/";
  const siteName = "Devsy AI";

  try {
    // Construct the messages array based on whether an image is provided
    const messages = [
      {
        "role": "system",
        "content": "You are a helpful assistant. Use markdown format."
      },
      {
        "role": "user",
        "content": imageUrl
          ? [
              {
                "type": "text",
                "text": prompt
              },
              {
                "type": "image_url",
                "image_url": {
                  "url": imageUrl
                }
              }
            ]
          : prompt // If no image, just send the text prompt as a string
      }
    ];

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Authorization": apiKey,
        "HTTP-Referer": siteUrl,
        "X-Title": siteName,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        "model": "google/gemma-3-27b-it:free", // Using Gemma 3 27B model    
        "messages": messages
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = await response.json();
    // console.log("Raw API response:", data); // Uncomment for debugging

    // Check if choices exist and have content
    if (!data.choices || !data.choices[0] || !data.choices[0].message || !data.choices[0].message.content) {
      throw new Error("Invalid response format from API");
    }

    // Extract the content
    let content = data.choices[0].message.content;
    // console.log("Raw content:", content); // Uncomment for debugging

    // Remove unwanted formatting: tool tags, LaTeX, and extra newlines
    content = content
      .replace(/<tool_response>/g, "")      // Remove tool response tags
      .replace(/\\boxed{(.*?)}/g, "$1")     // Remove LaTeX boxing
      .replace(/\n+/g, " ")                 // Collapse newlines into spaces
      .trim();                              // Remove leading/trailing whitespace

    // console.log("Cleaned content:", content); // Uncomment for debugging

    // If the content is empty or just whitespace after cleanup, provide a fallback
    if (!content || content.length === 0) {
      content = "Sorry, I couldn't generate a proper response. How can I assist you?";
    }

    // Apply custom replacements (optional, uncomment if needed)
    const dataMarkdown = content
     .replace(/\bGemini\b/g, "Devsy AI")
     .replace(/\bGoogle AI\b/g, "Devsy Tech")
     .replace(/\\b/g, "Devsy Tech");

    // console.log("Final content:", dataMarkdown); // Uncomment for debugging

    // Return as a JSON string
    return JSON.stringify({ response: dataMarkdown });
  } catch (error) {
    console.error("Error in runChat:", error);
    throw error; // Let the caller handle the error
  }
}

export default runChat;*/