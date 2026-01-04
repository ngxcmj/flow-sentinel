"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPagination = exports.formatDateTime = exports.formatDate = exports.generateRandomPassword = void 0;
/**
 * 生成指定长度的随机密码
 * @param length 密码长度
 * @returns 随机密码
 */
const generateRandomPassword = (length = 10) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()';
    let password = '';
    for (let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * chars.length);
        password += chars[randomIndex];
    }
    return password;
};
exports.generateRandomPassword = generateRandomPassword;
/**
 * 格式化日期为YYYY-MM-DD格式
 * @param date 日期对象
 * @returns 格式化后的日期字符串
 */
const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};
exports.formatDate = formatDate;
/**
 * 格式化日期时间为YYYY-MM-DD HH:MM:SS格式
 * @param date 日期对象
 * @returns 格式化后的日期时间字符串
 */
const formatDateTime = (date) => {
    const formattedDate = (0, exports.formatDate)(date);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${formattedDate} ${hours}:${minutes}:${seconds}`;
};
exports.formatDateTime = formatDateTime;
/**
 * 计算分页参数
 * @param page 页码（从0开始）
 * @param size 每页大小
 * @param total 总记录数
 * @returns 分页信息
 */
const getPagination = (page, size, total) => {
    const currentPage = Math.max(0, page);
    const totalPages = Math.ceil(total / size);
    return {
        currentPage,
        totalPages,
        pageSize: size,
        totalItems: total,
        hasNext: currentPage < totalPages - 1,
        hasPrevious: currentPage > 0
    };
};
exports.getPagination = getPagination;
