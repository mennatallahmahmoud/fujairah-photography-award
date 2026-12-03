
"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
} from "react";

import { useLanguage } from "@/components/providers/LanguageProvider";

import arMessages from "@/messages/ar.json";
import enMessages from "@/messages/en.json";

import {
  askFaqQuestion,
  getFaqInitialData,
  type FaqLocale,
  type FaqSuggestion,
} from "@/services/chatbot.service";

import styles from "./Chatbot.module.css";

type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  content: string;
  locale: FaqLocale;
  feedback?: "pending" | "yes" | "no";
  suggestions?: FaqSuggestion[];
};

/* =========================
   Bot Icon
========================= */

function BotIcon({ size = 26 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ display: "block", flexShrink: 0 }}
    >
      <path
        d="M24 7V12"
        stroke="#ee6c4d"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="24" cy="5" r="3" fill="#ee6c4d" />

      <rect
        x="7"
        y="13"
        width="34"
        height="27"
        rx="10"
        fill="#ee6c4d"
      />

      <rect
        x="12"
        y="18"
        width="24"
        height="17"
        rx="6"
        fill="#8ecae6"
      />

      <circle cx="19" cy="25" r="2.2" fill="#ee6c4d" />
      <circle cx="29" cy="25" r="2.2" fill="#ee6c4d" />

      <path
        d="M20 30H28"
        stroke="#ee6c4d"
        strokeWidth="1.7"
        strokeLinecap="round"
      />

      <path
        d="M4 23V30M44 23V30"
        stroke="#ee6c4d"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      <path
        d="M17 43H31"
        stroke="#ee6c4d"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* =========================
   Close Icon
========================= */

function CloseIcon() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ display: "block", flexShrink: 0 }}
    >
      <path
        d="M18 6L6 18M6 6L18 18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* =========================
   Chatbot Component
========================= */

export default function Chatbot() {
  const { locale, isArabic } = useLanguage();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const chatWindowRef = useRef<HTMLElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const messageId = useId();
  const messageCounter = useRef(0);

  const currentLocale: FaqLocale = locale;

  function getCopy(messageLocale: FaqLocale) {
    return messageLocale === "ar"
      ? arMessages.chatbot
      : enMessages.chatbot;
  }

  const translations = getCopy(currentLocale);

  /* =========================
     Scroll To Latest Message
  ========================= */

  useEffect(() => {
    if (!isOpen) return;

    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, isLoading, isOpen]);

  /* =========================
     Prevent Page Scroll While Chat Is Open
  ========================= */

  useEffect(() => {
    if (!isOpen) return;

    const windowElement = chatWindowRef.current;
    const messagesElement = messagesContainerRef.current;

    if (!windowElement || !messagesElement) return;

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();

      if (!messagesElement.contains(event.target as Node)) {
        return;
      }

      const maxScroll =
        messagesElement.scrollHeight - messagesElement.clientHeight;

      if (maxScroll <= 0) return;

      const nextScrollTop = Math.max(
        0,
        Math.min(
          maxScroll,
          messagesElement.scrollTop + event.deltaY,
        ),
      );

      messagesElement.scrollTop = nextScrollTop;
    };

    windowElement.addEventListener("wheel", handleWheel, {
      passive: false,
    });

    return () => {
      windowElement.removeEventListener("wheel", handleWheel);
    };
  }, [isOpen]);

  /* =========================
     Create Message
  ========================= */

  function createMessage(
    message: Omit<ChatMessage, "id">,
  ): ChatMessage {
    messageCounter.current += 1;

    return {
      ...message,
      id: `${messageId}-${messageCounter.current}`,
    };
  }

  /* =========================
     Open Chat
  ========================= */

  async function openChat() {
    setIsOpen(true);

    if (messages.length > 0) return;

    setIsLoading(true);

    try {
      const initialData = await getFaqInitialData(currentLocale);
      const copy = getCopy(currentLocale);

      const welcomeMessage = createMessage({
        role: "assistant",
        content: copy.welcomeMessage,
        locale: currentLocale,
      });

      const suggestionsMessage = createMessage({
        role: "assistant",
        content: copy.introMessage,
        locale: currentLocale,
        suggestions: initialData.suggestions,
      });

      setMessages([welcomeMessage, suggestionsMessage]);
    } catch {
      const copy = getCopy(currentLocale);

      setMessages([
        createMessage({
          role: "assistant",
          content: copy.loadingError,
          locale: currentLocale,
        }),
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  /* =========================
     Send Question
  ========================= */

  async function sendQuestion(
    questionText: string,
    questionLocale: FaqLocale,
  ) {
    const trimmedQuestion = questionText.trim();

    if (isLoading || !trimmedQuestion) return;

    const userMessage = createMessage({
      role: "user",
      content: trimmedQuestion,
      locale: questionLocale,
    });

    // Check question length before calling the API
    if (trimmedQuestion.length < 2) {
      const copy = getCopy(questionLocale);

      const shortQuestionMessage = createMessage({
        role: "assistant",
        content: copy.shortQuestion,
        locale: questionLocale,
      });

      setInput("");

      setMessages((previous) => [
        ...previous,
        userMessage,
        shortQuestionMessage,
      ]);

      return;
    }

    setInput("");
    setIsLoading(true);

    setMessages((previous) => [
      ...previous,
      userMessage,
    ]);

    try {
      const result = await askFaqQuestion(
        questionLocale,
        trimmedQuestion,
      );

      if (result.matched && result.question) {
        const assistantMessage = createMessage({
          role: "assistant",
          content: result.question.answer,
          locale: questionLocale,
          feedback: "pending",
          suggestions: result.suggestions,
        });

        setMessages((previous) => [
          ...previous,
          assistantMessage,
        ]);
      } else {
        const copy = getCopy(questionLocale);

        const noMatchMessage = createMessage({
          role: "assistant",
          content: copy.noMatch,
          locale: questionLocale,
          suggestions: result.suggestions,
        });

        setMessages((previous) => [
          ...previous,
          noMatchMessage,
        ]);
      }
    } catch (error) {
      const copy = getCopy(questionLocale);

      const status = (error as Error & { status?: number }).status;

      const errorMessage = createMessage({
        role: "assistant",
        content: status === 422
          ? copy.shortQuestion
          : copy.error,
        locale: questionLocale,
      });

      setMessages((previous) => [
        ...previous,
        errorMessage,
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  /* =========================
     Submit Input
  ========================= */

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const question = input.trim();

    if (!question || isLoading) return;

    sendQuestion(question, currentLocale);
  }

  /* =========================
     Submit Feedback
  ========================= */

  function handleFeedback(
    messageId: string,
    isHelpful: boolean,
    messageLocale: FaqLocale,
  ) {
    if (isLoading) return;

    setMessages((previous) =>
      previous.map((message) =>
        message.id === messageId
          ? {
              ...message,
              feedback: isHelpful ? "yes" : "no",
            }
          : message,
      ),
    );

    if (isHelpful) return;

    const answeredMessage = messages.find(
      (message) => message.id === messageId,
    );

    const suggestions = answeredMessage?.suggestions || [];
    const copy = getCopy(messageLocale);

    const suggestionsMessage = createMessage({
      role: "assistant",
      content: copy.notHelpful,
      locale: messageLocale,
      suggestions,
    });

    setMessages((previous) => [
      ...previous,
      suggestionsMessage,
    ]);
  }

  /* =========================
     Render
  ========================= */

  return (
    <div data-chatbot-root
      className={`${styles.chatbot} ${isArabic ? styles.rtl : styles.ltr}`}
    >
      {isOpen && (
        <section
          ref={chatWindowRef}
          className={styles.window}
          aria-label={translations.title}
          dir={isArabic ? "rtl" : "ltr"}
        >
          {/* Header */}

          <header className={styles.header}>
            <div className={styles.headerInfo}>
              <div className={styles.avatar}>
                <BotIcon size={30} />
              </div>

              <div>
                <h2>{translations.title}</h2>
                <p>{translations.subtitle}</p>
              </div>
            </div>

            <button
              type="button"
              className={styles.closeButton}
              onClick={() => setIsOpen(false)}
              aria-label={translations.closeChat}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 0,
                lineHeight: 0,
              }}
            >
              <CloseIcon />
            </button>
          </header>

          {/* Messages */}

          <div
            ref={messagesContainerRef}
            className={styles.messages}
          >
            {messages.map((message) => {
              const messageCopy = getCopy(message.locale);

              return (
                <div
                  key={message.id}
                  className={`${styles.messageRow} ${
                    message.role === "user"
                      ? styles.userRow
                      : styles.assistantRow
                  }`}
                  dir={message.locale === "ar" ? "rtl" : "ltr"}
                >
                  {message.role === "assistant" && (
                    <div className={styles.messageAvatar}>
                      <BotIcon size={23} />
                    </div>
                  )}

                  <div
                    className={`${styles.messageContent} ${
                      message.role === "user"
                        ? styles.userMessage
                        : styles.assistantMessage
                    }`}
                  >
                    <p className={styles.messageText}>
                      {message.content}
                    </p>

                    {/* Suggested Questions */}

                    {message.suggestions &&
                      message.suggestions.length > 0 && (
                        <div className={styles.suggestions}>
                          {message.suggestions.map((question) => (
                            <button
                              type="button"
                              key={question.id}
                              className={styles.suggestionButton}
                              disabled={isLoading}
                              onClick={() =>
                                sendQuestion(
                                  question.question,
                                  message.locale,
                                )
                              }
                            >
                              <span>{question.question}</span>

                              <span className={styles.suggestionArrow}>
                                {message.locale === "ar" ? "←" : "→"}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                    {/* Feedback */}

                    {message.feedback === "pending" && (
                      <div className={styles.feedback}>
                        <p>{messageCopy.feedbackQuestion}</p>

                        <div className={styles.feedbackActions}>
                          <button
                            type="button"
                            onClick={() =>
                              handleFeedback(
                                message.id,
                                true,
                                message.locale,
                              )
                            }
                          >
                            {messageCopy.yes}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleFeedback(
                                message.id,
                                false,
                                message.locale,
                              )
                            }
                          >
                            {messageCopy.no}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Positive Feedback */}

                    {message.feedback === "yes" && (
                      <p className={styles.feedbackThanks}>
                        {messageCopy.thankYou}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Typing Indicator */}

            {isLoading && (
              <div className={styles.typingRow}>
                <div className={styles.messageAvatar}>
                  <BotIcon size={23} />
                </div>

                <div className={styles.typingBubble}>
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}

          <form className={styles.inputArea} onSubmit={handleSubmit}>
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={translations.inputPlaceholder}
              disabled={isLoading}
              maxLength={500}
              aria-label={translations.inputPlaceholder}
            />

            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label={translations.send}
            >
              {translations.send}
            </button>
          </form>
        </section>
      )}

      {/* Chat Launcher */}

      <button
        type="button"
        className={`${styles.launcher} ${
          isOpen ? styles.launcherActive : ""
        }`}
        onClick={() => {
          if (isOpen) {
            setIsOpen(false);
          } else {
            openChat();
          }
        }}
        aria-label={
          isOpen
            ? translations.closeChat
            : translations.openChat
        }
        aria-expanded={isOpen}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          lineHeight: 0,
        }}
      >

        {isOpen ? (
          <CloseIcon />
        ) : (
          <span className={styles.launcherIcon}>
            <BotIcon size={30} />
          </span>
        )}
      </button>
    </div>
  );
}
