"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.swaggerOptions = void 0;
exports.swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'AI Traffic Detection API',
            version: '1.0.0',
            description: 'Web流量异常监测系统API文档',
            contact: {
                name: 'AI Traffic Detection Team'
            }
        },
        servers: [
            {
                url: 'http://localhost:3000',
                description: '开发服务器'
            }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT'
                }
            }
        },
        security: [
            {
                bearerAuth: []
            }
        ]
    },
    apis: ['./src/routes/*.ts', './dist/routes/*.js']
};
