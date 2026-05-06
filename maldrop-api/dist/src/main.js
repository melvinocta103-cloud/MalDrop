"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const swagger_1 = require("@nestjs/swagger");
const helmet_1 = require("helmet");
const cookieParser = require("cookie-parser");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, {
        logger: ['error', 'warn', 'log', 'debug', 'verbose'],
    });
    const configService = app.get(config_1.ConfigService);
    const config = {
        port: configService.get('port', 3000),
        frontendUrl: configService.get('frontendUrl', ''),
        nodeEnv: configService.get('nodeEnv', 'development'),
    };
    app.setGlobalPrefix('api/v1');
    app.use((0, helmet_1.default)());
    app.use(cookieParser());
    const corsOrigins = [];
    if (config.frontendUrl) {
        corsOrigins.push(config.frontendUrl);
    }
    if (config.nodeEnv !== 'production') {
        corsOrigins.push('http://localhost:5173', 'http://localhost:4173');
    }
    app.enableCors({
        origin: corsOrigins,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
        credentials: true,
        maxAge: 86400,
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
    }));
    if (config.nodeEnv !== 'production') {
        const swaggerConfig = new swagger_1.DocumentBuilder()
            .setTitle('MalDrop API')
            .setDescription('MalDrop Delivery REST API — South Sudan')
            .setVersion('1.0')
            .addBearerAuth()
            .build();
        const document = swagger_1.SwaggerModule.createDocument(app, swaggerConfig);
        swagger_1.SwaggerModule.setup('api/docs', app, document);
    }
    await app.listen(config.port);
    const logger = new common_1.Logger('Bootstrap');
    logger.log(`MalDrop API running on port ${config.port} [${config.nodeEnv}]`);
    if (config.nodeEnv !== 'production') {
        logger.log(`Swagger docs: http://localhost:${config.port}/api/docs`);
    }
}
bootstrap();
//# sourceMappingURL=main.js.map