
import UseAskAnything from "./useAskAnything";
import ReactMarkdown from 'react-markdown';
// import "./ask-anything.css";
import { useEffect } from "react";

export default function AskAnythingModal({ isOpen }: AskAnythingModalProps) {
    const { sendMessage, loading, messages, input, setInput, resetChatHistory } = UseAskAnything();
    useEffect(() => {
        if (!isOpen) {
            resetChatHistory()
        }
    }, [isOpen])

    return (
        <>
            <div>
                <div className="chat-box-wrapper">
                    <div
                        style={{
                            height: "300px",
                            overflowY: "scroll",
                            padding: "15px",
                            borderRadius: "12px"
                        }}
                    >
                        {messages
                            .filter((m) => m.role !== "system")
                            .map((msg, index) => (
                                <div key={index} className={msg.role === "user" ? "user--role--msg" : "assistant--role--msg"}>
                                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                                </div>
                            ))}
                    </div>
                </div>
                <div className="chat-box-input-wrapper">
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                        placeholder="Type a message..."
                    />
                    <button onClick={sendMessage} disabled={loading}>
                        {loading ? "Sending..." : "Send"}
                    </button>
                </div>
            </div>
        </>
    )
}

interface AskAnythingModalProps {
    isOpen: boolean
}