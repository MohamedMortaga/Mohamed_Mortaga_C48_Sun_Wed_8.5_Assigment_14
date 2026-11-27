"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const messageSchema = new mongoose_1.Schema({
    content: {
        type: String,
        required: function () {
            return !this.attachments?.length;
        },
    },
    attachments: [String],
    senderId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "Users",
    },
    receiverId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "Users",
        required: true,
    },
}, {
    timestamps: true,
    toJSON: { virtuals: true },
});
const messageModel = mongoose_1.models.Messages ||
    (0, mongoose_1.model)("Messages", messageSchema);
exports.default = messageModel;
