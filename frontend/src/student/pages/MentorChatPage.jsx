import { useCallback, useEffect, useRef, useState } from "react";
import {
  Sparkles,
  Plus,
  Send,
  Trash2,
  MessageSquare,
  RotateCcw,
  BookOpen,
  Bot,
  User as UserIcon,
  Menu,
  X
} from "lucide-react";
import { aiService } from "../../ai/services/aiService";
import { AI_SUGGESTED_PROMPTS, AI_WELCOME_MESSAGE } from "../../utils/constants";
import { formatDateTime } from "../../utils/formatters";
import { useToast } from "../../hooks/useToast";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { AiMessageContent } from "../../ai/components/AiMessageContent";

export function MentorChatPage() {
  const toast = useToast();
  const bottomRef = useRef(null);

  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  const [loadingConvos, setLoadingConvos] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [lastFailedMessage, setLastFailedMessage] = useState(null);
  const [sendError, setSendError] = useState("");
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);

  const loadConversations = useCallback(async () => {
    setLoadingConvos(true);
    try {
      const data = await aiService.getConversations({ limit: 30 });
      setConversations(data?.conversations || []);
    } catch {
      setConversations([]);
    } finally {
      setLoadingConvos(false);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const selectConversation = async (conversationId) => {
    setActiveId(conversationId);
    setMobileHistoryOpen(false);
    setSendError("");
    setLoadingMessages(true);
    try {
      const data = await aiService.getChatDetails(conversationId, 50);
      setMessages(data?.messages || []);
    } catch (err) {
      toast.error(err.message || "Unable to load conversation messages.");
      setMessages([]);
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleNewConversation = () => {
    setActiveId(null);
    setMessages([]);
    setSendError("");
    setLastFailedMessage(null);
    setMobileHistoryOpen(false);
  };

  const handleDeleteConversation = async (e, id) => {
    e.stopPropagation();
    try {
      await aiService.deleteChat(id);
      setConversations((prev) => prev.filter((c) => c._id !== id));
      if (activeId === id) {
        handleNewConversation();
      }
      toast.success("Conversation archived.");
    } catch (err) {
      toast.error(err.message || "Unable to delete conversation.");
    }
  };

  const sendPrompt = async (textToSend) => {
    const cleaned = textToSend.trim();
    if (!cleaned || sending) return;

    setSendError("");
    setLastFailedMessage(null);

    const optimisticUser = {
      _id: `temp-${Date.now()}`,
      role: "user",
      content: cleaned,
      createdAt: new Date().toISOString()
    };
    setMessages((prev) => [...prev, optimisticUser]);
    setInput("");
    setSending(true);

    try {
      const result = await aiService.sendMessage({
        message: cleaned,
        conversationId: activeId
      });

      const returnedConvId = result?.conversationId;
      if (returnedConvId && returnedConvId !== activeId) {
        setActiveId(returnedConvId);
        loadConversations();
      }

      const assistantMsg = result?.message
        ? {
            ...result.message,
            _id: result.message.id || `ai-${Date.now()}`,
            metadata: result.metadata
          }
        : null;

      if (assistantMsg) {
        setMessages((prev) => [...prev, assistantMsg]);
      }
    } catch (err) {
      setSendError(err.message || "AI Mentor failed to respond. Please retry.");
      setLastFailedMessage(cleaned);
    } finally {
      setSending(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    sendPrompt(input);
  };

  const historySidebar = (
    <div className="flex flex-col h-full bg-white border-r border-[#E2E8F0]">
      <div className="p-4 border-b border-[#E2E8F0] flex items-center justify-between gap-2">
        <Button onClick={handleNewConversation} className="w-full" size="sm">
          <Plus className="w-4 h-4" /> New Conversation
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-2.5 space-y-1">
        <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
          Previous Conversations
        </p>

        {loadingConvos ? (
          <p className="px-2 py-3 text-xs text-[#64748B]">Loading conversations...</p>
        ) : conversations.length === 0 ? (
          <p className="px-2 py-4 text-xs text-[#64748B]">
            No conversations yet. Start asking a career question!
          </p>
        ) : (
          conversations.map((conv) => {
            const isSelected = activeId === conv._id;
            return (
              <div
                key={conv._id}
                onClick={() => selectConversation(conv._id)}
                className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl cursor-pointer text-xs transition-colors ${
                  isSelected
                    ? "bg-violet-50 text-[#7C3AED] font-semibold border border-violet-200"
                    : "text-[#334155] hover:bg-slate-100"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{conv.title || "Career Chat"}</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => handleDeleteConversation(e, conv._id)}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-50 text-slate-400 hover:text-red-600 transition-opacity"
                  title="Delete conversation"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-2xl shadow-card overflow-hidden flex h-[calc(100vh-8.5rem)] min-h-[540px]">
      {/* Desktop Conversation Sidebar */}
      <div className="hidden md:block w-72 shrink-0">{historySidebar}</div>

      {/* Mobile Conversation Drawer */}
      {mobileHistoryOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileHistoryOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10 bg-white">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#E2E8F0]">
              <span className="text-sm font-semibold">Conversations</span>
              <button type="button" onClick={() => setMobileHistoryOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            {historySidebar}
          </div>
        </div>
      )}

      {/* Main Chat Panel */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#F8FAFC]">
        {/* Chat Header */}
        <div className="px-4 sm:px-6 py-3.5 bg-white border-b border-[#E2E8F0] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileHistoryOpen(true)}
              className="md:hidden p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="w-9 h-9 rounded-xl ai-gradient flex items-center justify-center text-white shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-bold text-slate-900 truncate">
                AI Career Mentor
              </h1>
              <p className="text-[11px] text-[#64748B] truncate">
                Personalized career, roadmap, skill-gap & portfolio coaching
              </p>
            </div>
          </div>
          <Badge variant="violet">Gemini + RAG</Badge>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {loadingMessages ? (
            <div className="text-center text-xs text-[#64748B] py-10">
              Loading conversation history...
            </div>
          ) : messages.length === 0 ? (
            <div className="max-w-2xl mx-auto py-8 space-y-6">
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-card flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl ai-gradient flex items-center justify-center text-white shrink-0">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-slate-900">AI Career Mentor</p>
                  <p className="text-sm text-[#334155] leading-relaxed">
                    {AI_WELCOME_MESSAGE}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Suggested Prompts
                </p>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {AI_SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendPrompt(prompt)}
                      className="text-left p-3.5 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#7C3AED] hover:bg-violet-50/40 text-xs font-medium text-slate-800 transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg._id || idx}
                  className={`flex items-start gap-3 max-w-3xl ${
                    isUser ? "ml-auto flex-row-reverse" : ""
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      isUser
                        ? "bg-[#2563EB] text-white"
                        : "ai-gradient text-white"
                    }`}
                  >
                    {isUser ? <UserIcon className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>

                  <div
                    className={`rounded-2xl px-4 py-3 shadow-sm ${
                      isUser
                        ? "bg-[#2563EB] text-white"
                        : "bg-white border border-[#E2E8F0]"
                    }`}
                  >
                    {isUser ? (
                      <p className="text-sm whitespace-pre-line leading-relaxed">
                        {msg.content}
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        <AiMessageContent content={msg.content} />
                        {msg.metadata?.ragUsed && (
                          <div className="pt-2 border-t border-[#E2E8F0] flex items-center gap-1.5 text-[11px] text-[#7C3AED]">
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>
                              Informed by {msg.metadata.knowledgeCount} retrieved knowledge chunk(s)
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                    {msg.createdAt && (
                      <p
                        className={`text-[10px] mt-1.5 ${
                          isUser ? "text-blue-100" : "text-[#64748B]"
                        }`}
                      >
                        {formatDateTime(msg.createdAt)}
                      </p>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {sending && (
            <div className="flex items-start gap-3 max-w-3xl">
              <div className="w-8 h-8 rounded-xl ai-gradient flex items-center justify-center text-white shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-white border border-[#E2E8F0] rounded-2xl px-4 py-3 text-xs text-[#64748B]">
                Thinking with your profile and knowledge base...
              </div>
            </div>
          )}

          {sendError && (
            <div className="max-w-xl mx-auto p-3 rounded-xl bg-red-50 border border-red-200 flex items-center justify-between gap-3">
              <span className="text-xs text-red-700">{sendError}</span>
              {lastFailedMessage && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => sendPrompt(lastFailedMessage)}
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Retry
                </Button>
              )}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Message Composer */}
        <form
          onSubmit={handleFormSubmit}
          className="p-3 sm:p-4 bg-white border-t border-[#E2E8F0] flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about careers, skill gaps, roadmaps, projects, or GitHub..."
            className="flex-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED]"
          />
          <Button type="submit" variant="ai" loading={sending} disabled={!input.trim()}>
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </Button>
        </form>
      </div>
    </div>
  );
}
