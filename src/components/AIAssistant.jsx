import { useState } from "react";
import ReactMarkdown from "react-markdown";
import {
    Bot,
    Send,
    X,
    Sparkles,
    ShoppingCart,
    Salad,
    RefreshCw,
    Package,
} from "lucide-react";
import { sendAIMessage } from "../services/aiService";

const quickPrompts = [
    {
        label: "Weekly Grocery List",
        icon: ShoppingCart,
        message:
            "Create a simple weekly grocery list for a family of 2.",
    },
    {
        label: "Healthy Meal Ideas",
        icon: Salad,
        message:
            "Suggest 3 healthy and affordable meals with grocery ingredients.",
    },
    {
        label: "Product Alternatives",
        icon: RefreshCw,
        message:
            "Suggest affordable alternatives for common grocery products.",
    },
    {
        label: "Quantity Guide",
        icon: Package,
        message:
            "Help me calculate grocery quantities and units for a family of 2.",
    },
];

function AIAssistant() {
    const [isOpen, setIsOpen] = useState(false);
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState([
        {
            role: "assistant",
            text:
                "Hi! I'm your GreenBasket Grocery Assistant. How can I help you today?",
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

    const handleQuickPrompt = (prompt) => {
        setMessage(prompt);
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
                    {/* Header */}
                    <div className="ai-assistant-header">
                        <div className="ai-assistant-title">
                            <div className="ai-assistant-icon">
                                <Bot size={20} />
                            </div>

                            <div>
                                <h3>GreenBasket AI</h3>
                                <p>Smart Grocery Assistant</p>
                            </div>
                        </div>

                        <button
                            type="button"
                            className="ai-assistant-close"
                            onClick={() => setIsOpen(false)}
                            aria-label="Close GreenBasket AI Assistant"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Quick Prompts */}
                    <div className="ai-quick-prompts">
                        {quickPrompts.map((prompt) => {
                            const Icon = prompt.icon;

                            return (
                                <button
                                    key={prompt.label}
                                    type="button"
                                    onClick={() =>
                                        handleQuickPrompt(prompt.message)
                                    }
                                >
                                    <Icon size={14} />
                                    <span>{prompt.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Messages */}
                    <div className="ai-assistant-messages">
                        {messages.map((item, index) => (
                            <div
                                key={`${item.role}-${index}`}
                                className={`ai-message ${item.role}`}
                            >
                                {item.role === "assistant" && (
                                    <div className="ai-message-avatar">
                                        <Bot size={14} />
                                    </div>
                                )}

                                <div className="ai-message-bubble">
                                    {item.role === "assistant" ? (
                                        <ReactMarkdown>{item.text}</ReactMarkdown>
                                    ) : (
                                        item.text
                                    )}
                                </div>
                            </div>
                        ))}

                        {isLoading && (
                            <div className="ai-message assistant">
                                <div className="ai-message-avatar">
                                    <Bot size={14} />
                                </div>

                                <div className="ai-message-bubble ai-loading">
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Input */}
                    <form
                        className="ai-assistant-input-area"
                        onSubmit={handleSendMessage}
                    >
                        <textarea
                            value={message}
                            onChange={(event) =>
                                setMessage(event.target.value)
                            }
                            placeholder="Ask about products, prices, groceries..."
                            disabled={isLoading}
                            rows={2}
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