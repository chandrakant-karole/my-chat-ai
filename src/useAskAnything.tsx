// import { AI } from "@/constant/global.const";
import axios from "axios";
import { useState } from "react";

const chatInitialVal = [
    { role: "system", content: "You are a helpful assistant." },
];

export default function UseAskAnything() {
    const [messages, setMessages] = useState(chatInitialVal);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);

    const API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

    const sendMessage = async () => {
        const newMessages = [...messages, { role: "user", content: input }];
        setMessages(newMessages);
        setInput("");
        setLoading(true);

        try {
            const res = await axios.post("https://api.openai.com/v1/chat/completions",
                {
                    model: "gpt-4.1-nano-2025-04-14",
                    // model: "gpt-5-nano-2025-08-07",
                    messages: newMessages,
                },
                {
                    headers: {
                        Authorization: `Bearer ${API_KEY}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            const reply = res.data.choices[0].message;
            setMessages([...newMessages, reply]);
        } catch (err) {
            console.error("Error calling OpenAI:", err);
        } finally {
            setLoading(false);
        }
    };

    function resetChatHistory() {
        setMessages(chatInitialVal)
    }

    return {
        sendMessage,
        loading,
        messages,
        input,
        setInput,
        resetChatHistory
    }
}
