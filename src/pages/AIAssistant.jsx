
import { useState } from "react";
import { Bot, Send, Sparkles } from "lucide-react";

async function getGeminiModels(apiKey) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || "Could not load available Gemini models.");
  }

  const models = (data.models || [])
    .filter((model) => model.supportedGenerationMethods?.includes("generateContent"))
    .map((model) => ({
      name: model.name.replace(/^models\//, ""),
      stable: !/preview|experimental/i.test(model.name),
      version: model.name.match(/gemini-(\d+)(?:\.(\d+))?/i)
    }))
    .filter((model) => Number(model.version?.[1] || 0) >= 2);

  const flashModels = models
    .filter((model) => /flash/i.test(model.name))
    .sort((a, b) => {
      const majorDifference = Number(b.version?.[1] || 0) - Number(a.version?.[1] || 0);
      const minorDifference = Number(b.version?.[2] || 0) - Number(a.version?.[2] || 0);
      if (majorDifference || minorDifference) return majorDifference || minorDifference;
      return a.stable === b.stable ? 0 : a.stable ? -1 : 1;
    });

  const candidates = flashModels.length ? flashModels : models;
  if (!candidates.length) {
    throw new Error("This API key has no Gemini 2.x-or-newer model supporting generateContent. Check the key and Gemini API access.");
  }
  return candidates.map((model) => model.name);
}

function AIAssistant() {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: "Hello! 👋 I'm your Study Assistant. Ask me anything about your studies."
    }
  ]);

  async function sendMessage(e) {
    e.preventDefault();
    if (!question.trim()) return;

    const userQuestion = question.trim();
    setLoading(true);
    setMessages((prev) => [...prev, { role: "user", text: userQuestion }]);
    setQuestion("");

    const provider = localStorage.getItem("ai-provider") || "demo";
    const apiKey = localStorage.getItem("ai-api-key")?.trim();

    if (provider !== "demo" && !apiKey) {
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: "API key missing. Open Settings, enter a valid key for the selected provider, and press Save Settings." }
      ]);
      setLoading(false);
      return;
    }

    if (provider !== "demo") {
      try {
        let responseText = "";
        if (provider === "gemini") {
          const models = await getGeminiModels(apiKey);
          let lastModelError;
          for (const model of models) {
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [{ role: "user", parts: [{ text: `You are a helpful study assistant. Answer clearly and briefly: ${userQuestion}` }] }]
              })
            });
            const data = await response.json();
            if (response.ok) {
              responseText = data.candidates?.[0]?.content?.parts?.[0]?.text || "I could not generate a response.";
              break;
            }

            const errorMessage = data.error?.message || "";
            const modelUnavailable = response.status === 404 ||
              /model .* not found|not supported for generatecontent/i.test(errorMessage);
            const temporarilyBusy = response.status === 503 ||
              /high demand|overload|temporarily unavailable/i.test(errorMessage);
            if (!modelUnavailable && !temporarilyBusy) {
              throw new Error(data.error?.message || "Gemini request failed.");
            }
            lastModelError = errorMessage || "Gemini is temporarily busy.";
          }
          if (!responseText) {
            throw new Error(lastModelError || "No available Gemini model could answer this request.");
          }
        } else {
          const response = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
            body: JSON.stringify({
              model: "gpt-4o-mini",
              messages: [
                { role: "system", content: "You are a helpful study assistant. Give clear, concise educational answers." },
                { role: "user", content: userQuestion }
              ]
            })
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error?.message || "OpenAI request failed.");
          responseText = data.choices?.[0]?.message?.content || "I could not generate a response.";
        }
        setMessages((prev) => [...prev, { role: "bot", text: responseText }]);
      } catch (error) {
        setMessages((prev) => [...prev, { role: "bot", text: `AI request error: ${error.message}` }]);
      } finally {
        setLoading(false);
      }
      return;
    }

    const lowerQuestion = userQuestion.toLowerCase();
    let response =
      "Let's break this into small parts: 1) understand the idea, 2) review a simple example, and 3) test it with a practice question.";

    if (lowerQuestion.includes("react")) {
      response =
        "React is a component-based UI library. Start with components and JSX, then learn props, state, hooks, and event handling. Try building a small todo app to practice.";
    } else if (lowerQuestion.includes("java")) {
      response =
        "For JavaScript, build a strong base in variables, functions, arrays, objects, DOM events, promises, and async/await. Practice with small console exercises every day.";
    } else if (lowerQuestion.includes("study") || lowerQuestion.includes("plan")) {
      response =
        "Use a focused 45-minute study block, take a 10-minute break, review the topic, and finish with 5 recall questions. Adjust the schedule around your strongest study hours.";
    } else if (lowerQuestion.includes("quiz") || lowerQuestion.includes("test")) {
      response =
        "Before a quiz, close the notes and recall the main concepts first. Check weak areas, answer easy questions first, and review every mistake immediately.";
    }

    setMessages((prev) => [...prev, { role: "bot", text: response }]);
    setLoading(false);
  }

  return (
    <div className="page-content">
      <div className="page-heading">
        <span className="welcome-tag">SMART LEARNING</span>
        <h1>AI Study Assistant <Sparkles size={25}/></h1>
        <p>Your personal study helper.</p>
      </div>

      <div className="chat-box">
        <div className="chat-messages">
          {messages.map((message, index) => (
            <div key={index} className={`chat-message ${message.role}`}>
              {message.role === "bot" && <Bot size={20}/>}
              <p>{message.text}</p>
            </div>
          ))}
          {loading && (
            <div className="chat-message bot">
              <Bot size={20} />
              <p className="chat-loading">Thinking...</p>
            </div>
          )}
        </div>

        <form className="chat-input" onSubmit={sendMessage}>
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask your study question..."
          />
          <button type="submit" aria-label="Send message" disabled={loading}>
            <Send size={19}/>
          </button>
        </form>
      </div>
    </div>
  );
}

export default AIAssistant;
