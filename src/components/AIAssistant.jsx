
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
    RotateCcw,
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

const initialMessage = {
    role: "assistant",
    text:
        "Hi! I'm your GreenBasket Grocery Assistant. I can help you with products, prices, grocery lists, budgets, meal ideas, quantities, and shopping suggestions.",
};

function AIAssistant() {
    const [isOpen, setIsOpen] = useState(false);
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState([initialMessage]);
    const [isLoading, setIsLoading] = useState(false);

    const handleSendMessage = async (event) => {
        event.preventDefault();

        const trimmedMessage = message.trim();

        if (!trimmedMessage || isLoading) {
            return;
        }

        /*
         * Keep a copy of the current conversation before adding
         * the new user message.
         *
         * This history will be sent to the backend so the AI
         * can understand follow-up questions such as:
         *
         * "300 takar modde bazar dao"
         * "baki taka dia ki kinte parbo?"
         * "ager list theke tomato bad dao"
         */
        const conversationHistory = messages
            .slice(-12)
            .map((item) => ({
                role: item.role,
                content: item.text,
            }));

        const userMessage = {
            role: "user",
            text: trimmedMessage,
        };

        setMessages((currentMessages) => [
            ...currentMessages,
            userMessage,
        ]);

        setMessage("");
        setIsLoading(true);

        try {
            const data = await sendAIMessage(
                trimmedMessage,
                conversationHistory
            );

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
        if (isLoading) {
            return;
        }

        setMessage(prompt);
    };

    const handleClearConversation = () => {
        if (isLoading) {
            return;
        }

        setMessages([initialMessage]);
        setMessage("");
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

                        <div className="ai-assistant-header-actions">
                            <button
                                type="button"
                                className="ai-assistant-action ai-assistant-reset"
                                onClick={handleClearConversation}
                                disabled={isLoading}
                                aria-label="Start a new conversation"
                                title="New conversation"
                            >
                                <RotateCcw size={17} />
                            </button>

                            <button
                                type="button"
                                className="ai-assistant-action ai-assistant-close"
                                onClick={() => setIsOpen(false)}
                                aria-label="Close GreenBasket AI Assistant"
                                title="Close assistant"
                            >
                                <X size={19} />
                            </button>
                        </div>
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
                                    disabled={isLoading}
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
                                        <ReactMarkdown>
                                            {item.text}
                                        </ReactMarkdown>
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
                            onKeyDown={(event) => {
                                if (
                                    event.key === "Enter" &&
                                    !event.shiftKey
                                ) {
                                    event.preventDefault();

                                    if (
                                        message.trim() &&
                                        !isLoading
                                    ) {
                                        event.currentTarget.form?.requestSubmit();
                                    }
                                }
                            }}
                            placeholder="Ask about products, prices, groceries..."
                            disabled={isLoading}
                            rows={2}
                            maxLength={1000}
                        />

                        <button
                            type="submit"
                            disabled={!message.trim() || isLoading}
                            aria-label="Send message"
                            title="Send message"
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
