"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Alert = void 0;
const domain_errors_1 = require("../errors/domain.errors");
class Alert {
    constructor(props) {
        this.props = props;
    }
    static create(input) {
        if (!input.title || input.title.trim().length < 3) {
            throw new domain_errors_1.InvalidValueError('title', 'must be at least 3 characters');
        }
        if (!input.message || input.message.trim().length < 5) {
            throw new domain_errors_1.InvalidValueError('message', 'must be at least 5 characters');
        }
        return new Alert({
            id: input.id,
            userId: input.userId,
            type: input.type,
            title: input.title.trim(),
            message: input.message.trim(),
            isRead: false,
            metadata: input.metadata ?? {},
            createdAt: new Date(),
        });
    }
    static reconstitute(props) {
        return new Alert(props);
    }
    get id() { return this.props.id; }
    get userId() { return this.props.userId; }
    get type() { return this.props.type; }
    get title() { return this.props.title; }
    get message() { return this.props.message; }
    get isRead() { return this.props.isRead; }
    get metadata() { return this.props.metadata; }
    get createdAt() { return this.props.createdAt; }
    markAsRead() {
        this.props.isRead = true;
    }
    belongsTo(userId) { return this.props.userId === userId; }
    toJSON() {
        return {
            id: this.props.id,
            userId: this.props.userId,
            type: this.props.type,
            title: this.props.title,
            message: this.props.message,
            isRead: this.props.isRead,
            metadata: this.props.metadata,
            createdAt: this.props.createdAt,
        };
    }
}
exports.Alert = Alert;
//# sourceMappingURL=alert.entity.js.map