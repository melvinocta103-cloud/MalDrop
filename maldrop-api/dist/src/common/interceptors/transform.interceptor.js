"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResponseHeaderInterceptor = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
let ResponseHeaderInterceptor = class ResponseHeaderInterceptor {
    intercept(context, next) {
        const httpCtx = context.switchToHttp();
        const request = httpCtx.getRequest();
        const response = httpCtx.getResponse();
        const requestId = request.requestId || 'unknown';
        response.setHeader('X-Request-Id', requestId);
        return next.handle().pipe((0, operators_1.tap)(() => {
            response.setHeader('X-Response-Time', new Date().toISOString());
        }));
    }
};
exports.ResponseHeaderInterceptor = ResponseHeaderInterceptor;
exports.ResponseHeaderInterceptor = ResponseHeaderInterceptor = __decorate([
    (0, common_1.Injectable)()
], ResponseHeaderInterceptor);
//# sourceMappingURL=transform.interceptor.js.map