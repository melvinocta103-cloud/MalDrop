import * as Joi from 'joi';
export declare const validationSchema: Joi.ObjectSchema<any>;
export interface AppConfig {
    nodeEnv: string;
    port: number;
    databaseUrl: string;
    jwt: {
        secret: string;
        expiresIn: string;
    };
    refreshToken: {
        secret: string;
        expiresIn: string;
    };
    frontendUrl: string;
    throttle: {
        ttl: number;
        limit: number;
    };
}
declare const _default: () => AppConfig;
export default _default;
