import { useState } from "react";
import { Bot, Send, X, Sparkles } from "lucide-react";
import { sendAIMessage } from "../services/aiService";

function AIAssistant() {
    const [isOpen, setIsOpen] = useState(false);
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState([
        {
            role: "assistant",
            text: "Hi! I'm your GreenBasket Grocery Assistant. How can I help you today?",
        },
    ]);
    const [isLoading, setIsLoading] = useState(false);

    const handleSendMessage = async (event) => {
        event.preventDefault();

        const trimmedMessage = message.trim();

        if (!trimmedMessage || isLoading) {
            return;
        }

        setMessages((currentMessages) => [
            ...currentMessages,
            {
                role: "user",
                text: trimmedMessage,
            },
        ]);

        setMessage("");
        setIsLoading(true);

        try {
            const data = await sendAIMessage(trimmedMessage);

            setMessages((currentMessages) => [
                ...currentMessages,
                {
                    role: "assistant",
                    text:
                        data.reply ||
                        "Sorry, I could not generate a response.",
                },
            ]);
        } catch (error) {
            console.error("AI assistant error:", error);

            setMessages((currentMessages) => [
                ...currentMessages,
                {
                    role: "assistant",
                    text:
                        error.response?.data?.message ||
                        "Sorry, something went wrong. Please try again.",
                },
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            {!isOpen && (
                <button
                    type="button"
                    className="ai-assistant-trigger"
                    onClick={() => setIsOpen(true)}
                    aria-label="Open GreenBasket AI Assistant"
                >
                    <Sparkles size={20} />
                    <span>AI Assistant</span>
                </button>
            )}

            {isOpen && (
                <div className="ai-assistant">
                    <div className="ai-assistant-header">
                        <div className="ai-assistant-title">
                            <div className="ai-assistant-icon">
                                <Bot size={20} />
                            </div>

                            <div>
                                <h3>GreenBasket AI</h3>
                                <p>Grocery Assistant</p>
                            </div>
                        </div>

                        <button
                            type="button"
                            className="ai-assistant-close"
                            onClick={() => setIsOpen(false)}
                            aria-label="Close AI Assistant"
                        >
                            <X size={20} />
                        </button>
                    </div>
                    <div className="ai-quick-prompts">
                        <button
                            type="button"
                            onClick={() =>
                                setMessage(
                                    "Create a simple weekly grocery list for a family of 2."
                                )
                            }
                        >
                            🛒 Weekly Grocery List
                        </button>

                        <button
                            type="button"
                            onClick={() =>
                                setMessage(
                                    "Suggest 3 healthy and affordable meals with grocery ingredients."
                                )
                            }
                        >
                            🥗 Healthy Meal Ideas
                        </button>

                        <button
                            type="button"
                            onClick={() =>
                                setMessage(
                                    "Suggest affordable alternatives for common grocery products."
                                )
                            }
                        >
                            🔄 Product Alternatives
                        </button>

                        <button
                            type="button"
                            onClick={() =>
                                setMessage(
                                    "Help me calculate grocery quantities and units for a family of 2."
                                )
                            }
                        >
                            📦 Quantity Guide
                        </button>
                    </div>

                    <div className="ai-assistant-messages">
                        {messages.map((item, index) => (
                            <div
                                key={`${item.role}-${index}`}
                                className={`ai-message ${item.role}`}
                            >
                                <div className="ai-message-bubble">
                                    {item.text}
                                </div>
                            </div>
                        ))}

                        {isLoading && (
                            <div className="ai-message assistant">
                                <div className="ai-message-bubble ai-loading">
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                </div>
                            </div>
                        )}
                    </div>

                    <form
                        className="ai-assistant-input-area"
                        onSubmit={handleSendMessage}
                    >
                        <input
                            type="text"
                            value={message}
                            onChange={(event) =>
                                setMessage(event.target.value)
                            }
                            placeholder="Ask about groceries..."
                            disabled={isLoading}
                        />

                        <button
                            type="submit"
                            disabled={!message.trim() || isLoading}
                            aria-label="Send message"
                        >
                            <Send size={18} />
                        </button>
                    </form>
                </div>
            )}
        </>
    );
}

export default AIAssistant;