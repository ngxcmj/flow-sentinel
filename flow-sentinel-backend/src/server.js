"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const morgan_1 = __importDefault(require("morgan"));
const dotenv_1 = __importDefault(require("dotenv"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const swagger_1 = require("./config/swagger");
const swagger_jsdoc_1 = __importDefault(require("swagger-jsdoc"));
// 路由导入
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const user_routes_1 = __importDefault(require("./routes/user.routes"));
const anomaly_routes_1 = __importDefault(require("./routes/anomaly.routes"));
const model_routes_1 = __importDefault(require("./routes/model.routes"));
const analytics_routes_1 = __importDefault(require("./routes/analytics.routes"));
const system_routes_1 = __importDefault(require("./routes/system.routes"));
// 加载环境变量
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
// 中间件
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
app.use((0, morgan_1.default)('dev'));
// Swagger文档
const specs = (0, swagger_jsdoc_1.default)(swagger_1.swaggerOptions);
app.use('/api-docs', swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(specs));
// API路由
app.use('/api/auth', auth_routes_1.default);
app.use('/api/users', user_routes_1.default);
app.use('/api/anomaly', anomaly_routes_1.default);
app.use('/api/models', model_routes_1.default);
app.use('/api/analytics', analytics_routes_1.default);
app.use('/api/system', system_routes_1.default);
// 根路由
app.get('/', (req, res) => {
    res.json({
        message: 'Web流量异常监测系统API服务',
        version: '1.0.0',
        status: 'running'
    });
});
// 404处理
app.use((req, res) => {
    res.status(404).json({ message: '请求的资源不存在' });
});
// 启动服务器
app.listen(PORT, () => {
    console.log(`服务器运行在 http://localhost:${PORT}`);
    console.log(`API文档地址: http://localhost:${PORT}/api-docs`);
});
