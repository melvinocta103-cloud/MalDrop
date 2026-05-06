"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var LoggingInterceptor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoggingInterceptor = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
const config_1 = require("@nestjs/config");
let LoggingInterceptor = LoggingInterceptor_1 = class LoggingInterceptor {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(LoggingInterceptor_1.name);
        this.isProduction = this.configService.get('nodeEnv') === 'production';
    }
    intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        const { method, url, requestId } = request;
        const userId = request.user?.sub || 'anonymous';
        const startTime = Date.now();
        return next.handle().pipe((0, operators_1.tap)({
            next: () => {
                const duration = Date.now() - startTime;
                const statusCode = context.switchToHttp().getResponse().statusCode;
                if (this.isProduction) {
                    if (statusCode >= 400 || duration > 3000) {
                        this.logger.log(`[${requestId}] ${method} ${url} → ${statusCode} (${duration}ms) user=${userId}`);
                    }
                }
                else {
                    this.logger.log(`[${requestId}] ${method} ${url} → ${statusCode} (${duration}ms) user=${userId}`);
                }
            },
            error: () => {
                const duration = Date.now() - startTime;
                this.logger.warn(`[${requestId}] ${method} ${url} → ERROR (${duration}ms) user=${userId}`);
            },
        }));
    }
};
exports.LoggingInterceptor = LoggingInterceptor;
exports.LoggingInterceptor = LoggingInterceptor = LoggingInterceptor_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], LoggingInterceptor);
//# sourceMappingURL=logging.interceptor.js.map