import mongoose from "mongoose";

const ChatbotConversationSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "tenants",
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      index: true,
    },
    sessionId: {
      type: String,
      index: true,
    },
    messages: [
      {
        role: {
          type: String,
          enum: ["user", "assistant", "system"],
          required: true,
        },
        content: {
          type: String,
          required: true,
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    escalations: [
      {
        ticketId: { type: String, required: true },
        subject: { type: String, required: true },
        description: { type: String, required: true },
        userEmail: { type: String, default: "" },
        userName: { type: String, default: "" },
        currentPath: { type: String, default: "" },
        status: { type: String, enum: ["open", "resolved"], default: "open" },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

const ChatbotConversationModel = mongoose.model(
  "chatbot_conversations",
  ChatbotConversationSchema
);

export default ChatbotConversationModel;
