"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var GlobalExceptionFilter_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlobalExceptionFilter = void 0;
const common_1 = require("@nestjs/common");
const STATUS_MESSAGES = {
    400: 'Invalid request. Check your input and try again.',
    401: 'Please sign in to continue.',
    403: 'You do not have permission to do this.',
    404: 'This resource does not exist.',
    409: 'A conflict occurred. Please try again.',
    422: 'Validation failed.',
    429: 'Too many requests. Please slow down.',
    500: 'Something went wrong on our end. Please try again.',
    503: 'Service temporarily unavailable.',
};
let GlobalExceptionFilter = GlobalExceptionFilter_1 = class GlobalExceptionFilter {
    constructor() {
        this.logger = new common_1.Logger(GlobalExceptionFilter_1.name);
    }
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const request = ctx.getRequest();
        const response = ctx.getResponse();
        const requestId = request.requestId || 'unknown';
        let status = common_1.HttpStatus.INTERNAL_SERVER_ERROR;
        let clientMessage = STATUS_MESSAGES[500];
        let fields;
        if (exception instanceof common_1.HttpException) {
            status = exception.getStatus();
            const exceptionResponse = exception.getResponse();
            if (status === common_1.HttpStatus.BAD_REQUEST && typeof exceptionResponse === 'object') {
                const validationResponse = exceptionResponse;
                if (Array.isArray(validationResponse.message)) {
                    status = common_1.HttpStatus.UNPROCESSABLE_ENTITY;
                    clientMessage = 'Validation failed.';
                    fields = this.parseValidationErrors(validationResponse.message);
                }
                else {
                    clientMessage =
                        STATUS_MESSAGES[status] || validationResponse.message || clientMessage;
                }
            }
            else {
                clientMessage = STATUS_MESSAGES[status] || exception.message || clientMessage;
                if (status === common_1.HttpStatus.UNAUTHORIZED || status === common_1.HttpStatus.CONFLICT) {
                    const msg = typeof exceptionResponse === 'object'
                        ? exceptionResponse.message
                        : exceptionResponse;
                    if (typeof msg === 'string') {
                        clientMessage = msg;
                    }
                }
            }
        }
        const logPayload = {
            requestId,
            path: request.url,
            method: request.method,
            status,
            userId: request.user?.sub || 'anonymous',
        };
        if (status >= 500) {
            this.logger.error(`[${requestId}] ${request.method} ${request.url} → ${status}`, exception instanceof Error ? exception.stack : String(exception), logPayload);
        }
        else {
            this.logger.warn(`[${requestId}] ${request.method} ${request.url} → ${status}`, logPayload);
        }
        const body = {
            error: clientMessage,
            requestId,
        };
        if (fields) {
            body.fields = fields;
        }
        response.status(status).json(body);
    }
    parseValidationErrors(messages) {
        const fields = {};
        for (const msg of messages) {
            const dotIndex = msg.indexOf(' ');
            if (dotIndex > 0) {
                const possibleField = msg.substring(0, dotIndex);
                if (possibleField.length < 50 && !possibleField.includes(' ')) {
                    fields[possibleField] = msg;
                    continue;
                }
            }
            fields[msg] = msg;
        }
        return fields;
    }
};
exports.GlobalExceptionFilter = GlobalExceptionFilter;
exports.GlobalExceptionFilter = GlobalExceptionFilter = GlobalExceptionFilter_1 = __decorate([
    (0, common_1.Catch)()
], GlobalExceptionFilter);
//# sourceMappingURL=global-exception.filter.js.map