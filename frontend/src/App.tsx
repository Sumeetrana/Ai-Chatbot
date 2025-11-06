import React from "react";

import "./App.css";

function App() {
  const [messages, setMessages] = React.useState<any[]>([]);
  const [input, setInput] = React.useState("");
  const [response, setResponse] = React.useState("");

  const sendMessage = async () => {
    const newMessages = [...messages, { role: "user", content: input }];
    setMessages(newMessages);

    setInput("");
    setResponse("");

    const res = await fetch("http://localhost:8080/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ messages: newMessages }),
    });

    if (!res.body) return;
    const reader = res.body.getReader();
    const decoder = new TextDecoder("utf-8");

    while (true) {
      const { done, value } = await reader.read();

      console.log("Done: ", done);
      console.log("Value: ", value);

      if (done) break;

      const chunk = decoder.decode(value);
      console.log("Chunk: ", chunk);

      const lines = chunk.split("\n").filter((line) => line.trim() !== "");
      console.log("Lines: ", lines);

      for (const line of lines) {
        if (line === "data: [DONE]") return;
        if (line.startsWith("data: ")) {
          const text = line.replace("data: ", "");
          console.log("Final Text: ", text);

          setResponse((prev) => prev + text);
        }
      }
    }
  };

  return (
    <div>
      <div style={{ whiteSpace: "pre-wrap" }}>{response}</div>
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Ask claude something..."
      />
      <button onClick={sendMessage}>Send</button>
    </div>
  );
}

export default App;
