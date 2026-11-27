import { Schema, Types, model, models, Model } from "mongoose";

export interface IMessage {
  content?: string;
  attachments?: string[];
  senderId?: Types.ObjectId;
  receiverId: Types.ObjectId;
}

const messageSchema = new Schema<IMessage>(
  {
    content: {
      type: String,
      required: function (this: IMessage): boolean {
        return !this.attachments?.length;
      },
    },

    attachments: [String],

    senderId: {
      type: Schema.Types.ObjectId,
      ref: "Users",
    },

    receiverId: {
      type: Schema.Types.ObjectId,
      ref: "Users",
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  },
);

const messageModel =
  (models.Messages as Model<IMessage>) ||
  model<IMessage>("Messages", messageSchema);

export default messageModel;
