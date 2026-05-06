"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validationSchema = void 0;
const Joi = require("joi");
exports.validationSchema = Joi.object({
    NODE_ENV: Joi.string().valid('development', 'production', 'test').required(),
    PORT: Joi.number().default(3000),
    DATABASE_URL: Joi.string().uri().required(),
    JWT_SECRET: Joi.string().min(64).required(),
    JWT_EXPIRES_IN: Joi.string().default('15m'),
    REFRESH_TOKEN_SECRET: Joi.string().min(64).required(),
    REFRESH_TOKEN_EXPIRES_IN: Joi.string().default('7d'),
    FRONTEND_URL: Joi.string().uri().required(),
    THROTTLE_TTL: Joi.number().default(60),
    THROTTLE_LIMIT: Joi.number().default(100),
});
exports.default = () => ({
    nodeEnv: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '3000', 10),
    databaseUrl: process.env.DATABASE_URL || '',
    jwt: {
        secret: process.env.JWT_SECRET || '',
        expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    },
    refreshToken: {
        secret: process.env.REFRESH_TOKEN_SECRET || '',
        expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d',
    },
    frontendUrl: process.env.FRONTEND_URL || '',
    throttle: {
        ttl: parseInt(process.env.THROTTLE_TTL || '60', 10),
        limit: parseInt(process.env.THROTTLE_LIMIT || '100', 10),
    },
});
//# sourceMappingURL=configuration.js.map