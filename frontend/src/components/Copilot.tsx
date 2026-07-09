import { useState, useRef, useEffect } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

const API = "http://127.0.0.1:8001";

const suggestions = [
  "How many high severity incidents?",
  "Show P1 incidents",
  "Payment recovery steps",
  "Database outage recovery",
  "Redis cache issue",
  "Incident summary"
];

// Expanded Message Type declaration
type Message = {
  role: "user" | "assistant";
  content: string;
  route?: string;
  sources?: string[];
  confidence?: number;
  latency?: string;
  model?: string;
  timestamp: string;
};

export default function Copilot() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [typing, setTyping] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto scroll on new messages or typing updates
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, typing]);

  // Utility to generate formatted 12-hour timestamp
  const getTimestamp = () => {
    return new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // Optimized Typing Effect Function
  async function typeResponse(text: string) {
    setTyping(true);
    let current = "";

    for (let i = 0; i < text.length; i++) {
      current += text[i];
      
      setMessages(prev => 
        prev.map((msg, index) => 
          index === prev.length - 1 
            ? { ...msg, content: current } 
            : msg
        )
      );
      
      await new Promise(resolve => setTimeout(resolve, 15));
    }
    setTyping(false);
  }

  // Reusable askAI function
  async function askAI(questionText?: string) {
    const userQuestion = questionText ?? question;

    if (!userQuestion.trim()) return;

    // Add User Message with Timestamp
    setMessages(prev => [
      ...prev,
      {
        role: "user",
        content: userQuestion,
        timestamp: getTimestamp()
      }
    ]);

    setQuestion("");
    setLoading(true);

    try {
      const res = await axios.post(`${API}/query`, {
        question: userQuestion
      });

      const fullAnswer = res.data.answer || "";

      // Turn off loading indicator right before streaming starts
      setLoading(false);

      // Step 10.6.4: Append assistant metadata parameters directly during init
      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: "",
          route: res.data.route,
          sources: res.data.sources || [],
          confidence: res.data.confidence,
          latency: res.data.latency,
          model: res.data.model,
          timestamp: getTimestamp()
        }
      ]);
      
      // Start streaming the markdown response smoothly
      await typeResponse(fullAnswer);

    } catch (err) {
      setLoading(false);
      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: "Unable to contact AI.",
          timestamp: getTimestamp()
        }
      ]);
    }
  }

  return (
    <div className="bg-slate-900 rounded-xl p-6 mt-8 text-white max-w-5xl mx-auto shadow-2xl">
      {/* Assistant Identity Header */}
      <h2 className="text-2xl font-bold mb-1 flex items-center gap-2">
        <span>🛡️</span> OpsPilot
      </h2>
      <p className="text-xs font-semibold text-blue-400 tracking-wider uppercase mb-5 opacity-80 pl-8">
        AI Copilot
      </p>

      {/* Suggestions Chips */}
      <div className="flex flex-wrap gap-3 mb-5">
        {suggestions.map((item) => (
          <button
            key={item}
            onClick={() => askAI(item)}
            disabled={loading || typing}
            className="px-4 py-2 rounded-full bg-slate-800 hover:bg-blue-600 disabled:opacity-40 disabled:hover:bg-slate-800 transition text-sm font-medium"
          >
            {item}
          </button>
        ))}
      </div>

      {/* Input Box */}
      <input
        value={question}
        disabled={loading || typing}
        onChange={(e) => setQuestion(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            askAI();
          }
        }}
        placeholder={loading || typing ? "OpsPilot is processing..." : "Ask anything..."}
        className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 focus:outline-none focus:border-blue-500 disabled:opacity-50 transition-all text-white placeholder-slate-400"
      />

      {/* Ask Button */}
      <button
        onClick={() => askAI()}
        disabled={loading || typing}
        className="mt-4 px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-all font-semibold shadow-md"
      >
        {loading ? "🛡️ Thinking..." : "Ask AI"}
      </button>

      {/* Chat Messages History Window */}
      <div className="mt-6 space-y-4 max-h-[500px] overflow-y-auto pr-2 border-t border-slate-800 pt-4 custom-scrollbar">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={msg.role === "user" ? "flex justify-end" : "flex justify-start"}
          >
            <div
              className={
                msg.role === "user"
                  ? "bg-blue-600 text-white rounded-2xl rounded-tr-none px-4 py-3 max-w-xl shadow-md"
                  : "bg-slate-800 text-white rounded-2xl rounded-tl-none px-4 py-3 max-w-xl shadow-md border border-slate-700/50"
              }
            >
              <p className="text-xs font-semibold opacity-60 mb-2 flex items-center gap-1">
                {msg.role === "user" ? "👤 You" : "🛡️ OpsPilot"}
              </p>
              
              {/* Rich Markdown Renderer & Highlighter Integration */}
              <div className="text-sm leading-relaxed prose prose-invert max-w-none break-words">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    code({ inline, className, children, ...props }) {
                      const match = /language-(\w+)/.exec(className || "");
                      return !inline && match ? (
                        <div className="my-2 rounded-lg overflow-hidden border border-slate-700">
                          <SyntaxHighlighter
                            style={vscDarkPlus}
                            language={match[1]}
                            PreTag="div"
                            customStyle={{ margin: 0, padding: '1rem' }}
                            {...props}
                          >
                            {String(children).replace(/\n$/, "")}
                          </SyntaxHighlighter>
                        </div>
                      ) : (
                        <code className="bg-slate-700 rounded px-1.5 py-0.5 text-xs font-mono font-bold text-pink-400" {...props}>
                          {children}
                        </code>
                      );
                    },
                    table({ children }) {
                      return <table className="border-collapse border border-slate-700 my-2 text-xs w-full text-left">{children}</table>
                    },
                    th({ children }) {
                      return <th className="border border-slate-700 bg-slate-900 px-2 py-1 font-bold">{children}</th>
                    },
                    td({ children }) {
                      return <td className="border border-slate-700 px-2 py-1">{children}</td>
                    }
                  }}
                >
                  {msg.content}
                </ReactMarkdown>

                {/* Premium Blinking Typing Cursor */}
                {typing && index === messages.length - 1 && (
                  <span className="inline-block animate-pulse text-blue-400 font-bold ml-0.5 align-middle">▋</span>
                )}
              </div>

              {/* Step 10.6.5: Dynamic Agent Execution Metadata Layout inside Bubble */}
              {msg.role === "assistant" && (msg.route || msg.sources?.length || msg.latency || msg.confidence || msg.model) && (
                <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-slate-700/50">
                  {msg.route && (
                    <span className="px-2.5 py-1 rounded-full bg-green-950 text-green-400 border border-green-800/40 text-[11px] font-medium">
                      🟢 {msg.route}
                    </span>
                  )}
                  {msg.sources?.map((source) => (
                    <span
                      key={source}
                      className="px-2.5 py-1 rounded-full bg-slate-900 text-slate-300 border border-slate-700 text-[11px]"
                    >
                      📘 {source}
                    </span>
                  ))}
                  {msg.latency && (
                    <span className="px-2.5 py-1 rounded-full bg-slate-900 text-slate-300 border border-slate-700 text-[11px]">
                      ⚡ {msg.latency}
                    </span>
                  )}
                  {msg.confidence !== undefined && (
                    <span className="px-2.5 py-1 rounded-full bg-slate-900 text-slate-300 border border-slate-700 text-[11px]">
                      🎯 {msg.confidence}%
                    </span>
                  )}
                  {msg.model && (
                    <span className="px-2.5 py-1 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800/40 text-[11px] font-medium">
                      🤖 {msg.model}
                    </span>
                  )}
                </div>
              )}

              {/* Message Timestamp Display */}
              <p className="text-[10px] opacity-40 mt-2 text-right font-medium tracking-wide selection:bg-transparent">
                {msg.timestamp}
              </p>
            </div>
          </div>
        ))}

        {/* Loading/Thinking Indicator */}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-800 border border-slate-700/50 rounded-2xl rounded-tl-none px-4 py-3 text-sm italic text-slate-400 animate-pulse flex items-center gap-2">
              <span>🛡️</span> OpsPilot is thinking...
            </div>
          </div>
        )}

        {/* Auto Scroll Anchor */}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}