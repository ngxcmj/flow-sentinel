/*
 Navicat Premium Dump SQL

 Source Server         : mysql8
 Source Server Type    : MySQL
 Source Server Version : 80042 (8.0.42)
 Source Host           : localhost:3306
 Source Schema         : flow_sentinel

 Target Server Type    : MySQL
 Target Server Version : 80042 (8.0.42)
 File Encoding         : 65001

 Date: 04/01/2026 20:46:54
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for anomalies
-- ----------------------------
DROP TABLE IF EXISTS `anomalies`;
CREATE TABLE `anomalies` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `traffic_id` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `detected_at` timestamp NOT NULL,
  `type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `confidence` double NOT NULL,
  `status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `handled_by` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `handled_at` timestamp NULL DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id`),
  KEY `traffic_id` (`traffic_id`),
  KEY `handled_by` (`handled_by`),
  KEY `idx_detected_at` (`detected_at`),
  KEY `idx_type` (`type`),
  KEY `idx_status` (`status`),
  CONSTRAINT `anomalies_ibfk_1` FOREIGN KEY (`traffic_id`) REFERENCES `traffic_data` (`id`),
  CONSTRAINT `anomalies_ibfk_2` FOREIGN KEY (`handled_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of anomalies
-- ----------------------------
BEGIN;
COMMIT;

-- ----------------------------
-- Table structure for feature_importance
-- ----------------------------
DROP TABLE IF EXISTS `feature_importance`;
CREATE TABLE `feature_importance` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `model_id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `feature_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `importance` double NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `model_id` (`model_id`,`feature_name`),
  CONSTRAINT `feature_importance_ibfk_1` FOREIGN KEY (`model_id`) REFERENCES `models` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of feature_importance
-- ----------------------------
BEGIN;
COMMIT;

-- ----------------------------
-- Table structure for models
-- ----------------------------
DROP TABLE IF EXISTS `models`;
CREATE TABLE `models` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `version` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_active` tinyint(1) DEFAULT '0',
  `accuracy` double DEFAULT NULL,
  `precision_score` double DEFAULT NULL,
  `recall` double DEFAULT NULL,
  `f1_score` double DEFAULT NULL,
  `training_date` timestamp NULL DEFAULT NULL,
  `created_by` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`,`version`),
  KEY `created_by` (`created_by`),
  CONSTRAINT `models_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of models
-- ----------------------------
BEGIN;
COMMIT;

-- ----------------------------
-- Table structure for permissions
-- ----------------------------
DROP TABLE IF EXISTS `permissions`;
CREATE TABLE `permissions` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of permissions
-- ----------------------------
BEGIN;
COMMIT;

-- ----------------------------
-- Table structure for report_computing_node
-- ----------------------------
DROP TABLE IF EXISTS `report_computing_node`;
CREATE TABLE `report_computing_node` (
  `id` bigint NOT NULL,
  `node_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `city` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `project` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `production_date` date NOT NULL,
  `longitude` decimal(10,6) DEFAULT NULL,
  `latitude` decimal(10,6) DEFAULT NULL,
  `cluster` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `center_type` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `planned_racks` int NOT NULL,
  `built_racks` int NOT NULL,
  `rack_power` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `rack_spec` int NOT NULL,
  `powed_rack_spec` int NOT NULL,
  `listed_servers` int NOT NULL,
  `gen_computing` decimal(20,2) DEFAULT NULL,
  `gen_schedulable_computing` decimal(20,2) DEFAULT NULL,
  `gen_last_sales` decimal(20,2) DEFAULT NULL,
  `gen_computing_output` decimal(20,2) DEFAULT NULL,
  `gen_application_field` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `gen_typical_application` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `gen_demand_region` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `gen_resource_utilization` decimal(5,2) DEFAULT NULL,
  `intel_computing` decimal(20,2) DEFAULT NULL,
  `intel_schedulable_computing` decimal(20,2) DEFAULT NULL,
  `intel_available_storage` decimal(20,2) DEFAULT NULL,
  `intel_used_storage` decimal(20,2) DEFAULT NULL,
  `intel_advanced_storage` decimal(20,2) DEFAULT NULL,
  `intel_last_sales` decimal(20,2) DEFAULT NULL,
  `intel_resources_sales` decimal(20,2) DEFAULT NULL,
  `intel_computing_output` decimal(20,2) DEFAULT NULL,
  `intel_application_field` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `intel_typical_application` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `intel_demand_region` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `intel_resource_utilization` decimal(5,2) DEFAULT NULL,
  `super_computing` decimal(20,2) DEFAULT NULL,
  `super_schedulable_computing` decimal(20,2) DEFAULT NULL,
  `super_available_storage` decimal(20,2) DEFAULT NULL,
  `super_used_storage` decimal(20,2) DEFAULT NULL,
  `super_advanced_storage` decimal(20,2) DEFAULT NULL,
  `super_last_sales` decimal(20,2) DEFAULT NULL,
  `super_resources_sales` decimal(20,2) DEFAULT NULL,
  `super_computing_output` decimal(20,2) DEFAULT NULL,
  `super_application_field` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `super_typical_application` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `super_demand_region` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `super_resource_utilization` decimal(5,2) DEFAULT NULL,
  `power_capacity` decimal(10,2) DEFAULT NULL,
  `last_month_power` decimal(15,2) DEFAULT NULL,
  `ai_power_consumption` decimal(15,2) DEFAULT NULL,
  `green_power` decimal(15,2) DEFAULT NULL,
  `electricity_price` decimal(10,4) DEFAULT NULL,
  `water_utilization` decimal(5,2) DEFAULT NULL,
  `pue` decimal(5,2) DEFAULT NULL,
  `computing_efficiency` decimal(5,2) DEFAULT NULL,
  `ai_accelerator_localization` decimal(5,2) DEFAULT NULL,
  `chip_localization` decimal(5,2) DEFAULT NULL,
  `construction_level` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `security_level` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `introduction` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `create_by` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `create_time` datetime DEFAULT NULL,
  `update_by` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  `delFlag` tinyint(1) DEFAULT NULL,
  `status` int DEFAULT NULL,
  `teamCode` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createDeptId` bigint DEFAULT NULL,
  `version` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of report_computing_node
-- ----------------------------
BEGIN;
COMMIT;

-- ----------------------------
-- Table structure for role_permissions
-- ----------------------------
DROP TABLE IF EXISTS `role_permissions`;
CREATE TABLE `role_permissions` (
  `role_id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `permission_id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`role_id`,`permission_id`),
  KEY `permission_id` (`permission_id`),
  CONSTRAINT `role_permissions_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE,
  CONSTRAINT `role_permissions_ibfk_2` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of role_permissions
-- ----------------------------
BEGIN;
COMMIT;

-- ----------------------------
-- Table structure for roles
-- ----------------------------
DROP TABLE IF EXISTS `roles`;
CREATE TABLE `roles` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of roles
-- ----------------------------
BEGIN;
COMMIT;

-- ----------------------------
-- Table structure for sys_config
-- ----------------------------
DROP TABLE IF EXISTS `sys_config`;
CREATE TABLE `sys_config` (
  `config_id` int NOT NULL,
  `config_name` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `config_key` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `config_value` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `config_type` char(1) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `create_by` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `create_time` datetime DEFAULT NULL,
  `update_by` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  `remark` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of sys_config
-- ----------------------------
BEGIN;
COMMIT;

-- ----------------------------
-- Table structure for sys_dept
-- ----------------------------
DROP TABLE IF EXISTS `sys_dept`;
CREATE TABLE `sys_dept` (
  `dept_id` bigint NOT NULL,
  `parent_id` bigint DEFAULT NULL,
  `ancestors` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `dept_name` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `order_num` int DEFAULT NULL,
  `leader` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(11) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` char(1) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `del_flag` char(1) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `create_by` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `create_time` datetime DEFAULT NULL,
  `update_by` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `update_time` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of sys_dept
-- ----------------------------
BEGIN;
COMMIT;

-- ----------------------------
-- Table structure for sys_dict_data
-- ----------------------------
DROP TABLE IF EXISTS `sys_dict_data`;
CREATE TABLE `sys_dict_data` (
  `dict_code` bigint NOT NULL,
  `dict_sort` int DEFAULT NULL,
  `dict_label` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `dict_value` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `dict_type` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `css_class` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `list_class` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_default` char(1) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` char(1) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `create_by` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `create_time` datetime DEFAULT NULL,
  `update_by` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  `remark` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of sys_dict_data
-- ----------------------------
BEGIN;
COMMIT;

-- ----------------------------
-- Table structure for sys_dict_type
-- ----------------------------
DROP TABLE IF EXISTS `sys_dict_type`;
CREATE TABLE `sys_dict_type` (
  `dict_id` bigint NOT NULL,
  `dict_name` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `dict_type` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` char(1) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `create_by` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `create_time` datetime DEFAULT NULL,
  `update_by` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  `remark` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of sys_dict_type
-- ----------------------------
BEGIN;
COMMIT;

-- ----------------------------
-- Table structure for sys_job
-- ----------------------------
DROP TABLE IF EXISTS `sys_job`;
CREATE TABLE `sys_job` (
  `job_id` bigint NOT NULL,
  `job_name` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `job_group` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `invoke_target` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cron_expression` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `misfire_policy` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `concurrent` char(1) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` char(1) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `create_by` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `create_time` datetime DEFAULT NULL,
  `update_by` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  `remark` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of sys_job
-- ----------------------------
BEGIN;
COMMIT;

-- ----------------------------
-- Table structure for sys_job_log
-- ----------------------------
DROP TABLE IF EXISTS `sys_job_log`;
CREATE TABLE `sys_job_log` (
  `job_log_id` bigint NOT NULL,
  `job_name` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `job_group` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `invoke_target` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `job_message` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` char(1) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `exception_info` varchar(2000) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `create_time` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of sys_job_log
-- ----------------------------
BEGIN;
COMMIT;

-- ----------------------------
-- Table structure for sys_logininfor
-- ----------------------------
DROP TABLE IF EXISTS `sys_logininfor`;
CREATE TABLE `sys_logininfor` (
  `info_id` bigint NOT NULL,
  `user_name` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ipaddr` varchar(128) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `login_location` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `browser` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `os` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` char(1) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `msg` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `login_time` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of sys_logininfor
-- ----------------------------
BEGIN;
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (336, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Windows 10', '0', '登录成功', '2025-06-08 15:44:15');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (337, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Windows 10', '0', '登录成功', '2025-06-08 17:06:33');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (338, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '登录成功', '2025-06-10 11:46:09');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (339, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Windows 10', '0', '登录成功', '2025-06-13 13:54:36');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (340, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Windows 10', '0', '登录成功', '2025-06-15 15:43:55');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (341, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Windows 10', '0', '登录成功', '2025-06-15 19:21:57');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (342, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Windows 10', '0', '登录成功', '2025-06-15 19:55:29');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (343, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Windows 10', '0', '登录成功', '2025-06-16 09:10:44');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (344, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Windows 10', '0', '登录成功', '2025-06-16 18:35:56');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (345, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '登录成功', '2025-06-16 19:29:59');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (346, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '1', '验证码错误', '2025-06-17 09:32:59');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (347, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '1', '验证码错误', '2025-06-17 09:33:03');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (348, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '1', '验证码错误', '2025-06-17 09:33:06');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (349, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '1', '验证码错误', '2025-06-17 09:33:12');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (350, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '登录成功', '2025-06-17 09:41:14');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (351, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '登录成功', '2025-06-17 12:30:10');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (352, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '登录成功', '2025-06-17 14:06:07');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (353, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '登录成功', '2025-06-17 14:59:13');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (354, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '1', '验证码已失效', '2025-06-17 15:39:53');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (355, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '登录成功', '2025-06-17 15:39:59');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (356, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '1', '验证码错误', '2025-06-17 17:27:34');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (357, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '登录成功', '2025-06-17 17:27:39');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (358, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '退出成功', '2025-06-17 17:30:11');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (359, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '登录成功', '2025-06-17 17:30:15');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (360, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '退出成功', '2025-06-17 17:30:31');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (361, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '登录成功', '2025-06-17 17:30:39');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (362, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '退出成功', '2025-06-17 17:37:13');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (363, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '登录成功', '2025-06-17 17:37:16');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (364, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '退出成功', '2025-06-17 17:39:05');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (365, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '登录成功', '2025-06-17 17:39:10');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (366, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '退出成功', '2025-06-17 17:39:27');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (367, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '登录成功', '2025-06-17 17:39:34');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (368, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '退出成功', '2025-06-17 17:40:15');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (369, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '登录成功', '2025-06-17 17:40:21');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (370, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '退出成功', '2025-06-17 17:40:58');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (371, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '登录成功', '2025-06-17 17:41:02');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (372, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '退出成功', '2025-06-17 17:42:19');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (373, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '登录成功', '2025-06-17 17:42:24');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (374, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '退出成功', '2025-06-17 17:56:48');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (375, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '登录成功', '2025-06-17 17:57:37');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (376, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '登录成功', '2025-06-18 09:26:01');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (377, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '登录成功', '2025-06-18 10:08:05');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (378, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '登录成功', '2025-06-24 06:04:06');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (379, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '退出成功', '2025-06-24 06:06:40');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (380, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '1', '用户不存在/密码错误', '2025-06-26 10:05:52');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (381, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '1', '用户不存在/密码错误', '2025-06-26 10:06:15');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (382, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '1', '验证码错误', '2025-06-26 10:06:28');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (383, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '登录成功', '2025-06-26 10:06:33');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (384, 'bishan', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '1', '用户不存在/密码错误', '2025-06-30 14:35:13');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (385, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '登录成功', '2025-06-30 14:35:23');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (386, 'admin', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '退出成功', '2025-06-30 14:37:06');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (387, 'ry', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '登录成功', '2025-06-30 14:37:12');
INSERT INTO `sys_logininfor` (`info_id`, `user_name`, `ipaddr`, `login_location`, `browser`, `os`, `status`, `msg`, `login_time`) VALUES (388, 'ry', '127.0.0.1', '内网IP', 'Chrome 13', 'Mac OS X', '0', '退出成功', '2025-06-30 14:37:17');
COMMIT;

-- ----------------------------
-- Table structure for sys_menu
-- ----------------------------
DROP TABLE IF EXISTS `sys_menu`;
CREATE TABLE `sys_menu` (
  `menu_id` bigint NOT NULL,
  `menu_name` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `parent_id` bigint DEFAULT NULL,
  `order_num` int DEFAULT NULL,
  `path` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `component` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `query` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `route_name` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_frame` int DEFAULT NULL,
  `is_cache` int DEFAULT NULL,
  `menu_type` char(1) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `visible` char(1) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` char(1) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `perms` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `icon` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `create_by` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `create_time` datetime DEFAULT NULL,
  `update_by` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  `remark` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of sys_menu
-- ----------------------------
BEGIN;
INSERT INTO `sys_menu` (`menu_id`, `menu_name`, `parent_id`, `order_num`, `path`, `component`, `query`, `route_name`, `is_frame`, `is_cache`, `menu_type`, `visible`, `status`, `perms`, `icon`, `create_by`, `create_time`, `update_by`, `update_time`, `remark`) VALUES (2041, '图片文字提取', 0, 1, 'upload', 'system/ocr/recognizeImage', NULL, 'ImageUpload', 1, 0, 'C', '0', '0', 'ocr:upload:list', 'upload', 'admin', '2025-06-04 16:12:31', '', NULL, '图片上传识别功能');
INSERT INTO `sys_menu` (`menu_id`, `menu_name`, `parent_id`, `order_num`, `path`, `component`, `query`, `route_name`, `is_frame`, `is_cache`, `menu_type`, `visible`, `status`, `perms`, `icon`, `create_by`, `create_time`, `update_by`, `update_time`, `remark`) VALUES (2042, '图片内容审核', 0, 2, 'review', 'system/ocr/verifyImage', NULL, 'ImageReview', 1, 0, 'C', '0', '0', 'ocr:review:list', 'eye-open', 'admin', '2025-06-04 16:12:31', '', NULL, '图像校对功能');
INSERT INTO `sys_menu` (`menu_id`, `menu_name`, `parent_id`, `order_num`, `path`, `component`, `query`, `route_name`, `is_frame`, `is_cache`, `menu_type`, `visible`, `status`, `perms`, `icon`, `create_by`, `create_time`, `update_by`, `update_time`, `remark`) VALUES (2043, '图片文字稿校对', 0, 3, 'compare', 'system/ocr/compare', NULL, 'TextCompare', 1, 0, 'C', '0', '0', 'ocr:compare:list', 'switch', 'admin', '2025-06-04 16:12:31', '', NULL, '图片文字稿校对功能');
INSERT INTO `sys_menu` (`menu_id`, `menu_name`, `parent_id`, `order_num`, `path`, `component`, `query`, `route_name`, `is_frame`, `is_cache`, `menu_type`, `visible`, `status`, `perms`, `icon`, `create_by`, `create_time`, `update_by`, `update_time`, `remark`) VALUES (2044, '图片上传识别按钮', 2041, 1, '#', '', NULL, '', 1, 0, 'F', '0', '0', 'ocr:upload:operate', '#', 'admin', '2025-06-04 16:12:32', '', NULL, '');
INSERT INTO `sys_menu` (`menu_id`, `menu_name`, `parent_id`, `order_num`, `path`, `component`, `query`, `route_name`, `is_frame`, `is_cache`, `menu_type`, `visible`, `status`, `perms`, `icon`, `create_by`, `create_time`, `update_by`, `update_time`, `remark`) VALUES (2045, '图像校对按钮', 2042, 1, '#', '', NULL, '', 1, 0, 'F', '0', '0', 'ocr:review:operate', '#', 'admin', '2025-06-04 16:12:32', '', NULL, '');
INSERT INTO `sys_menu` (`menu_id`, `menu_name`, `parent_id`, `order_num`, `path`, `component`, `query`, `route_name`, `is_frame`, `is_cache`, `menu_type`, `visible`, `status`, `perms`, `icon`, `create_by`, `create_time`, `update_by`, `update_time`, `remark`) VALUES (2046, '图片文字稿校对按钮', 2043, 1, '#', '', NULL, '', 1, 0, 'F', '0', '0', 'ocr:compare:operate', '#', 'admin', '2025-06-04 16:12:32', '', NULL, '');
COMMIT;

-- ----------------------------
-- Table structure for sys_notice
-- ----------------------------
DROP TABLE IF EXISTS `sys_notice`;
CREATE TABLE `sys_notice` (
  `notice_id` int NOT NULL,
  `notice_title` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `notice_type` char(1) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `notice_content` longblob,
  `status` char(1) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `create_by` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `create_time` datetime DEFAULT NULL,
  `update_by` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  `remark` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of sys_notice
-- ----------------------------
BEGIN;
COMMIT;

-- ----------------------------
-- Table structure for sys_oper_log
-- ----------------------------
DROP TABLE IF EXISTS `sys_oper_log`;
CREATE TABLE `sys_oper_log` (
  `oper_id` bigint NOT NULL,
  `title` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `business_type` int DEFAULT NULL,
  `method` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `request_method` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `operator_type` int DEFAULT NULL,
  `oper_name` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `dept_name` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `oper_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `oper_ip` varchar(128) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `oper_location` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `oper_param` varchar(2000) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `json_result` varchar(2000) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` int DEFAULT NULL,
  `error_msg` varchar(2000) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `oper_time` datetime DEFAULT NULL,
  `cost_time` bigint DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of sys_oper_log
-- ----------------------------
BEGIN;
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (239, '审核任务', 1, 'com.ruoyi.web.controller.check.CheckTaskController.add()', 'POST', 1, 'admin', NULL, '/check/task', '127.0.0.1', '内网IP', '{\"createTime\":\"2025-06-08 15:45:22\",\"params\":{},\"remark\":\"1\",\"taskCode\":\"11\",\"taskName\":\"纸巾盒包装检测\"}', NULL, 1, '\r\n### Error updating database.  Cause: java.sql.SQLException: Field \'task_status\' doesn\'t have a default value\r\n### The error may exist in file [D:\\develop\\idea_projects\\work\\package_system\\ruoyi-system\\target\\classes\\mapper\\data\\CheckTaskMapper.xml]\r\n### The error may involve com.ruoyi.check.mapper.CheckTaskMapper.insertCheckTask-Inline\r\n### The error occurred while setting parameters\r\n### SQL: insert into check_task          ( task_name,             task_code,                                       create_time )           values ( ?,             ?,                                       ? )\r\n### Cause: java.sql.SQLException: Field \'task_status\' doesn\'t have a default value\n; Field \'task_status\' doesn\'t have a default value; nested exception is java.sql.SQLException: Field \'task_status\' doesn\'t have a default value', '2025-06-08 15:45:23', 248);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (240, '审核任务', 1, 'com.ruoyi.web.controller.check.CheckTaskController.add()', 'POST', 1, 'admin', NULL, '/check/task', '127.0.0.1', '内网IP', '{\"createTime\":\"2025-06-08 15:45:49\",\"id\":1,\"params\":{},\"remark\":\"1\",\"taskCode\":\"11\",\"taskName\":\"纸巾盒包装检测\"}', '{\"msg\":\"操作成功\",\"code\":200}', 0, NULL, '2025-06-08 15:45:49', 89);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (241, '审核任务', 1, 'com.ruoyi.web.controller.check.CheckTaskController.add()', 'POST', 1, 'admin', NULL, '/check/task', '127.0.0.1', '内网IP', '{\"createTime\":\"2025-06-08 15:46:42\",\"id\":2,\"params\":{},\"remark\":\"1\",\"taskCode\":\"11\",\"taskName\":\"纸巾盒包装检测2\"}', '{\"msg\":\"操作成功\",\"code\":200}', 0, NULL, '2025-06-08 15:46:42', 115);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (242, '审核任务', 3, 'com.ruoyi.web.controller.check.CheckTaskController.remove()', 'DELETE', 1, 'admin', NULL, '/check/task/2', '127.0.0.1', '内网IP', '[2]', '{\"msg\":\"操作成功\",\"code\":200}', 0, NULL, '2025-06-08 15:47:20', 263);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (243, '审核任务', 2, 'com.ruoyi.web.controller.check.CheckTaskController.edit()', 'PUT', 1, 'admin', NULL, '/check/task', '127.0.0.1', '内网IP', '{\"id\":1,\"params\":{},\"remark\":\"1\",\"taskCode\":\"11\",\"taskName\":\"纸巾盒包装检测2\",\"updateTime\":\"2025-06-08 15:47:30\"}', '{\"msg\":\"操作成功\",\"code\":200}', 0, NULL, '2025-06-08 15:47:30', 187);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (244, '审核任务', 1, 'com.ruoyi.web.controller.check.CheckTaskController.add()', 'POST', 1, 'admin', NULL, '/check/task', '127.0.0.1', '内网IP', '{\"createTime\":\"2025-06-08 15:48:54\",\"id\":3,\"params\":{},\"remark\":\"1\",\"taskCode\":\"11\",\"taskName\":\"纸巾盒包装检测\"}', '{\"msg\":\"操作成功\",\"code\":200}', 0, NULL, '2025-06-08 15:48:54', 236);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (245, '审核任务', 1, 'com.ruoyi.web.controller.check.CheckTaskController.add()', 'POST', 1, 'admin', NULL, '/check/task', '127.0.0.1', '内网IP', '{\"createTime\":\"2025-06-08 15:48:56\",\"id\":4,\"params\":{},\"remark\":\"1\",\"taskCode\":\"11\",\"taskName\":\"纸巾盒包装检测\"}', '{\"msg\":\"操作成功\",\"code\":200}', 0, NULL, '2025-06-08 15:48:56', 73);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (246, '审核任务', 1, 'com.ruoyi.web.controller.check.CheckTaskController.add()', 'POST', 1, 'admin', NULL, '/check/task', '127.0.0.1', '内网IP', '{\"createTime\":\"2025-06-08 15:48:57\",\"id\":5,\"params\":{},\"remark\":\"1\",\"taskCode\":\"11\",\"taskName\":\"纸巾盒包装检测\"}', '{\"msg\":\"操作成功\",\"code\":200}', 0, NULL, '2025-06-08 15:48:57', 69);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (247, '审核任务', 1, 'com.ruoyi.web.controller.check.CheckTaskController.add()', 'POST', 1, 'admin', NULL, '/check/task', '127.0.0.1', '内网IP', '{\"createTime\":\"2025-06-08 15:48:57\",\"id\":6,\"params\":{},\"remark\":\"1\",\"taskCode\":\"11\",\"taskName\":\"纸巾盒包装检测\"}', '{\"msg\":\"操作成功\",\"code\":200}', 0, NULL, '2025-06-08 15:48:57', 97);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (248, '审核任务', 1, 'com.ruoyi.web.controller.check.CheckTaskController.add()', 'POST', 1, 'admin', NULL, '/check/task', '127.0.0.1', '内网IP', '{\"createTime\":\"2025-06-08 15:48:57\",\"id\":7,\"params\":{},\"remark\":\"1\",\"taskCode\":\"11\",\"taskName\":\"纸巾盒包装检测\"}', '{\"msg\":\"操作成功\",\"code\":200}', 0, NULL, '2025-06-08 15:48:57', 72);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (249, '文字提取记录', 1, 'com.ruoyi.web.controller.check.CheckTextExtractRecordController.add()', 'POST', 1, 'admin', NULL, '/check/extract', '127.0.0.1', '内网IP', '{\"createTime\":\"2025-06-08 15:54:42\",\"id\":1,\"params\":{},\"pictureId\":1,\"taskId\":1}', '{\"msg\":\"操作成功\",\"code\":200}', 0, NULL, '2025-06-08 15:54:42', 215);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (250, '审核任务', 1, 'com.ruoyi.web.controller.check.CheckTaskController.add()', 'POST', 1, 'admin', NULL, '/check/task', '127.0.0.1', '内网IP', '{\"taskCode\":\"1\",\"taskName\":\"1\"}', '{\"msg\":\"操作成功\",\"code\":200}', 0, NULL, '2025-06-08 16:14:30', 5088);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (251, '审核任务', 1, 'com.ruoyi.web.controller.check.CheckTaskController.add()', 'POST', 1, 'admin', NULL, '/check/task', '127.0.0.1', '内网IP', '{\"taskCode\":\"1\",\"taskName\":\"1\"}', NULL, 1, 'nested exception is org.apache.ibatis.exceptions.PersistenceException: \r\n### Error updating database.  Cause: org.springframework.jdbc.CannotGetJdbcConnectionException: Failed to obtain JDBC Connection; nested exception is java.sql.SQLException: interrupt\r\n### The error may exist in file [D:\\develop\\idea_projects\\work\\package_system\\ruoyi-system\\target\\classes\\mapper\\data\\CheckTaskMapper.xml]\r\n### The error may involve com.ruoyi.check.mapper.CheckTaskMapper.insertCheckTask\r\n### The error occurred while executing an update\r\n### Cause: org.springframework.jdbc.CannotGetJdbcConnectionException: Failed to obtain JDBC Connection; nested exception is java.sql.SQLException: interrupt', '2025-06-08 16:15:59', 413);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (252, '审核任务', 1, 'com.ruoyi.web.controller.check.CheckTaskController.add()', 'POST', 1, 'admin', NULL, '/check/task', '127.0.0.1', '内网IP', '{\"taskCode\":\"1\",\"taskName\":\"1\"}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":1}', 0, NULL, '2025-06-08 16:16:08', 257);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (253, '审核任务', 1, 'com.ruoyi.web.controller.check.CheckTaskController.add()', 'POST', 1, 'admin', NULL, '/check/task', '127.0.0.1', '内网IP', '{\"taskCode\":\"1\",\"taskName\":\"1\"}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":1}', 0, NULL, '2025-06-08 16:16:12', 118);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (254, '审核任务', 1, 'com.ruoyi.web.controller.check.CheckTaskController.add()', 'POST', 1, 'admin', NULL, '/check/task', '127.0.0.1', '内网IP', '{\"taskCode\":\"1\",\"taskName\":\"1\"}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":1}', 0, NULL, '2025-06-08 16:16:13', 429);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (255, '文字提取', 1, 'com.ruoyi.web.controller.check.CheckTextExtractRecordController.extract()', 'POST', 1, 'admin', NULL, '/check/extract/extract', '127.0.0.1', '内网IP', '{\"pictureId\":2,\"taskId\":2}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":\"图片文字提取结果\"}', 0, NULL, '2025-06-08 16:33:32', 670);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (256, '审核记录', 1, 'com.ruoyi.web.controller.check.CheckVerifyRecordController.verify()', 'POST', 1, 'admin', NULL, '/check/verify/verfiy', '127.0.0.1', '内网IP', '{\"extractRecordId\":1,\"pictureId\":1,\"taskId\":1}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":\"图片内容审核结果\"}', 0, NULL, '2025-06-08 16:33:51', 111);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (257, '图片文字稿校对', 1, 'com.ruoyi.web.controller.check.CheckProofRecordController.proof()', 'POST', 1, 'admin', NULL, '/check/proof/proof', '127.0.0.1', '内网IP', '{\"extractRecordId\":1,\"pictureId\":1,\"taskId\":1}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":\"操作成功\"}', 0, NULL, '2025-06-08 16:34:10', 105);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (258, '审核任务', 1, 'com.ruoyi.web.controller.check.CheckTaskController.add()', 'POST', 1, 'admin', NULL, '/check/task', '127.0.0.1', '内网IP', '{\"taskCode\":\"box\",\"taskName\":\"纸巾盒外包装检测\"}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":1}', 0, NULL, '2025-06-08 17:06:47', 613);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (259, '文字提取', 1, 'com.ruoyi.web.controller.check.CheckTextExtractRecordController.extract()', 'POST', 1, 'admin', NULL, '/check/extract/extract', '127.0.0.1', '内网IP', '{\"pictureId\":1,\"taskId\":12}', NULL, 1, 'nested exception is org.apache.ibatis.type.TypeException: Could not set parameters for mapping: ParameterMapping{property=\'id\', mode=IN, javaType=class java.lang.String, jdbcType=null, numericScale=null, resultMapId=\'null\', jdbcTypeName=\'null\', expression=\'null\'}. Cause: org.apache.ibatis.type.TypeException: Error setting non null for parameter #1 with JdbcType null . Try setting a different JdbcType for this parameter or a different configuration property. Cause: java.lang.ClassCastException: java.lang.Long cannot be cast to java.lang.String', '2025-06-08 17:07:11', 125);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (260, '文字提取', 1, 'com.ruoyi.web.controller.check.CheckTextExtractRecordController.extract()', 'POST', 1, 'admin', NULL, '/check/extract/extract', '127.0.0.1', '内网IP', '{\"pictureId\":1,\"taskId\":12}', NULL, 1, 'nested exception is org.apache.ibatis.type.TypeException: Could not set parameters for mapping: ParameterMapping{property=\'id\', mode=IN, javaType=class java.lang.String, jdbcType=null, numericScale=null, resultMapId=\'null\', jdbcTypeName=\'null\', expression=\'null\'}. Cause: org.apache.ibatis.type.TypeException: Error setting non null for parameter #1 with JdbcType null . Try setting a different JdbcType for this parameter or a different configuration property. Cause: java.lang.ClassCastException: java.lang.Long cannot be cast to java.lang.String', '2025-06-08 17:07:39', 3484);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (261, '文字提取', 1, 'com.ruoyi.web.controller.check.CheckTextExtractRecordController.extract()', 'POST', 1, 'admin', NULL, '/check/extract/extract', '127.0.0.1', '内网IP', '{\"pictureId\":1,\"taskId\":12}', NULL, 1, 'nested exception is org.apache.ibatis.type.TypeException: Could not set parameters for mapping: ParameterMapping{property=\'id\', mode=IN, javaType=class java.lang.String, jdbcType=null, numericScale=null, resultMapId=\'null\', jdbcTypeName=\'null\', expression=\'null\'}. Cause: org.apache.ibatis.type.TypeException: Error setting non null for parameter #1 with JdbcType null . Try setting a different JdbcType for this parameter or a different configuration property. Cause: java.lang.ClassCastException: java.lang.Long cannot be cast to java.lang.String', '2025-06-08 17:08:02', 17900);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (262, '文字提取', 1, 'com.ruoyi.web.controller.check.CheckTextExtractRecordController.extract()', 'POST', 1, 'admin', NULL, '/check/extract/extract', '127.0.0.1', '内网IP', '{\"pictureId\":1,\"taskId\":12}', NULL, 1, 'nested exception is org.apache.ibatis.type.TypeException: Could not set parameters for mapping: ParameterMapping{property=\'id\', mode=IN, javaType=class java.lang.String, jdbcType=BIGINT, numericScale=null, resultMapId=\'null\', jdbcTypeName=\'null\', expression=\'null\'}. Cause: org.apache.ibatis.type.TypeException: Error setting non null for parameter #1 with JdbcType BIGINT . Try setting a different JdbcType for this parameter or a different configuration property. Cause: java.lang.ClassCastException: java.lang.Long cannot be cast to java.lang.String', '2025-06-08 17:10:13', 629);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (263, '文字提取', 1, 'com.ruoyi.web.controller.check.CheckTextExtractRecordController.extract()', 'POST', 1, 'admin', NULL, '/check/extract/extract', '127.0.0.1', '内网IP', '{\"pictureId\":1,\"taskId\":12}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":\"图片文字提取结果\"}', 0, NULL, '2025-06-08 17:12:18', 640);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (264, '审核记录', 1, 'com.ruoyi.web.controller.check.CheckVerifyRecordController.verify()', 'POST', 1, 'admin', NULL, '/check/verify/verfiy', '127.0.0.1', '内网IP', '{\"extractRecordId\":7,\"taskId\":12}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":\"图片内容审核结果\"}', 0, NULL, '2025-06-08 17:14:39', 90);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (265, '图片文字稿校对', 1, 'com.ruoyi.web.controller.check.CheckProofRecordController.proof()', 'POST', 1, 'admin', NULL, '/check/proof/proof', '127.0.0.1', '内网IP', '{\"extractRecordId\":7,\"taskId\":12}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":\"图片文字稿校对结果\"}', 0, NULL, '2025-06-08 17:15:09', 177);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (266, '审核记录', 1, 'com.ruoyi.web.controller.check.CheckVerifyRecordController.verify()', 'POST', 1, 'admin', NULL, '/check/verify/verfiy', '127.0.0.1', '内网IP', '{\"extractRecordId\":7,\"pictureId\":1,\"taskId\":12}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":\"图片内容审核结果\"}', 0, NULL, '2025-06-08 17:15:31', 213);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (267, '审核记录', 1, 'com.ruoyi.web.controller.check.CheckVerifyRecordController.verify()', 'POST', 1, 'admin', NULL, '/check/verify/verfiy', '127.0.0.1', '内网IP', '{\"extractRecordId\":7,\"pictureId\":1,\"taskId\":12}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":\"图片内容审核结果\"}', 0, NULL, '2025-06-08 17:18:36', 699);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (268, '文字提取', 1, 'com.ruoyi.web.controller.check.CheckTextExtractRecordController.extract()', 'GET', 1, 'admin', NULL, '/check/extract/extract', '127.0.0.1', '内网IP', '{}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":{}}', 0, NULL, '2025-06-13 15:34:50', 74);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (269, '文字提取', 1, 'com.ruoyi.web.controller.check.CheckTextExtractRecordController.extract()', 'GET', 1, 'admin', NULL, '/check/extract/extract', '127.0.0.1', '内网IP', '{}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":{}}', 0, NULL, '2025-06-13 15:36:07', 6);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (270, '文字提取', 1, 'com.ruoyi.web.controller.check.CheckTextExtractRecordController.extract()', 'GET', 1, 'admin', NULL, '/check/extract/extract', '127.0.0.1', '内网IP', '{}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":{}}', 0, NULL, '2025-06-13 15:38:53', 6);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (271, '文字提取', 1, 'com.ruoyi.web.controller.check.CheckTextExtractRecordController.extract()', 'GET', 1, 'admin', NULL, '/check/extract/extract', '127.0.0.1', '内网IP', '{}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":{}}', 0, NULL, '2025-06-13 15:39:01', 6);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (272, '文字提取', 1, 'com.ruoyi.web.controller.check.CheckTextExtractRecordController.extract()', 'GET', 1, 'admin', NULL, '/check/extract/extract', '127.0.0.1', '内网IP', '{\"pictureId\":\"1933429179921784800\"}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":{}}', 0, NULL, '2025-06-13 15:40:17', 4);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (273, '文字提取', 1, 'com.ruoyi.web.controller.check.CheckTextExtractRecordController.extract()', 'GET', 1, 'admin', NULL, '/check/extract/extract', '127.0.0.1', '内网IP', '{\"pictureId\":\"1933429179921784800\"}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":{}}', 0, NULL, '2025-06-13 15:40:44', 9154);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (274, '文字提取', 1, 'com.ruoyi.web.controller.check.CheckTextExtractRecordController.extract()', 'GET', 1, 'admin', NULL, '/check/extract/extract', '127.0.0.1', '内网IP', '{\"pictureId\":\"1933429179921784800\"}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":{}}', 0, NULL, '2025-06-13 15:42:33', 4032);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (275, '文字提取', 1, 'com.ruoyi.web.controller.check.CheckTextExtractRecordController.extract()', 'GET', 1, 'admin', NULL, '/check/extract/extract', '127.0.0.1', '内网IP', '{}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":{}}', 0, NULL, '2025-06-13 15:44:25', 17);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (276, '文字提取', 1, 'com.ruoyi.web.controller.check.CheckTextExtractRecordController.extract()', 'GET', 1, 'admin', NULL, '/check/extract/extract', '127.0.0.1', '内网IP', '{\"pictureId\":\"1933430239373615000\"}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":{}}', 0, NULL, '2025-06-13 15:44:30', 33);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (277, '文字提取', 1, 'com.ruoyi.web.controller.check.CheckTextExtractRecordController.extract()', 'GET', 1, 'admin', NULL, '/check/extract/extract', '127.0.0.1', '内网IP', '{\"pictureId\":\"1933430239373615000\"}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":{}}', 0, NULL, '2025-06-13 15:44:35', 7);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (278, '文字提取', 1, 'com.ruoyi.web.controller.check.CheckTextExtractRecordController.extract()', 'GET', 1, 'admin', NULL, '/check/extract/extract', '127.0.0.1', '内网IP', '{\"pictureId\":\"1933430239373615000\"}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":{}}', 0, NULL, '2025-06-13 15:45:06', 6410);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (279, '文字提取', 1, 'com.ruoyi.web.controller.check.CheckTextExtractRecordController.extract()', 'GET', 1, 'admin', NULL, '/check/extract/extract', '127.0.0.1', '内网IP', '{\"pictureId\":\"1933430239373615000\"}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":{}}', 0, NULL, '2025-06-13 15:45:24', 9513);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (280, '文字提取', 1, 'com.ruoyi.web.controller.check.CheckTextExtractRecordController.extract()', 'GET', 1, 'admin', NULL, '/check/extract/extract', '127.0.0.1', '内网IP', '{\"pictureId\":\"1933430558669201400\"}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":{}}', 0, NULL, '2025-06-13 15:45:50', 6);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (281, '文字提取', 1, 'com.ruoyi.web.controller.check.CheckTextExtractRecordController.extract()', 'GET', 1, 'admin', NULL, '/check/extract/extract', '127.0.0.1', '内网IP', '{\"pictureId\":\"1933430834633433000\"}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":{}}', 0, NULL, '2025-06-13 15:52:22', 33);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (282, '文字稿校对记录', 3, 'com.ruoyi.web.controller.check.CheckProofRecordController.remove()', 'POST', 1, 'admin', NULL, '/check/proof/delete', '127.0.0.1', '内网IP', '[4]', NULL, 1, 'nested exception is org.apache.ibatis.binding.BindingException: Parameter \'array\' not found. Available parameters are [arg0, collection, list]', '2025-06-15 20:47:32', 36);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (283, '文字稿校对记录', 3, 'com.ruoyi.web.controller.check.CheckProofRecordController.remove()', 'POST', 1, 'admin', NULL, '/check/proof/delete', '127.0.0.1', '内网IP', '[4]', NULL, 1, 'nested exception is org.apache.ibatis.binding.BindingException: Parameter \'array\' not found. Available parameters are [arg0, collection, list]', '2025-06-15 20:47:47', 1);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (284, '文字稿校对记录', 3, 'com.ruoyi.web.controller.check.CheckProofRecordController.remove()', 'POST', 1, 'admin', NULL, '/check/proof/delete', '127.0.0.1', '内网IP', '[4]', NULL, 1, 'nested exception is org.apache.ibatis.binding.BindingException: Parameter \'array\' not found. Available parameters are [arg0, collection, list]', '2025-06-15 20:48:38', 3);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (285, '文字稿校对记录', 3, 'com.ruoyi.web.controller.check.CheckProofRecordController.remove()', 'POST', 1, 'admin', NULL, '/check/proof/delete', '127.0.0.1', '内网IP', '[4]', '{\"msg\":\"操作成功\",\"code\":200,\"data\":\"操作成功\"}', 0, NULL, '2025-06-15 20:50:09', 626);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (286, '文字稿校对记录', 3, 'com.ruoyi.web.controller.check.CheckProofRecordController.remove()', 'POST', 1, 'admin', NULL, '/check/proof/delete', '127.0.0.1', '内网IP', '[5]', '{\"msg\":\"操作成功\",\"code\":200,\"data\":\"操作成功\"}', 0, NULL, '2025-06-15 20:50:21', 184);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (287, '审核记录', 1, 'com.ruoyi.web.controller.check.CheckVerifyRecordController.verify()', 'POST', 1, 'admin', NULL, '/check/verify/verfiy', '127.0.0.1', '内网IP', '{\"text\":\"今天是一个好曰子，我要好好学习？\"}', NULL, 1, 'Connection reset', '2025-06-16 18:37:11', 10717);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (288, '审核记录', 1, 'com.ruoyi.web.controller.check.CheckVerifyRecordController.verify()', 'POST', 1, 'admin', NULL, '/check/verify/verfiy', '127.0.0.1', '内网IP', '{\"text\":\"今天是一个好曰子，我要好好学习？\"}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":{}}', 0, NULL, '2025-06-16 18:40:28', 28783);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (289, '审核记录', 1, 'com.ruoyi.web.controller.check.CheckVerifyRecordController.verify()', 'POST', 1, 'admin', NULL, '/check/verify/verfiy', '127.0.0.1', '内网IP', '{\"text\":\"今天是一个好曰子，我要好好学习？\"}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":{}}', 0, NULL, '2025-06-16 18:40:39', 29);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (290, '审核记录', 1, 'com.ruoyi.web.controller.check.CheckVerifyRecordController.verify()', 'POST', 1, 'admin', NULL, '/check/verify/verfiy', '127.0.0.1', '内网IP', '{\"text\":\"今天是一个好曰子，我要好好学习？\"}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":{}}', 0, NULL, '2025-06-16 18:40:48', 54);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (291, '审核记录', 1, 'com.ruoyi.web.controller.check.CheckVerifyRecordController.verify()', 'POST', 1, 'admin', NULL, '/check/verify/verfiy', '127.0.0.1', '内网IP', '{\"text\":\"今天是一个好曰子，我要好好学习？\"}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":{\"message\":\"文本校对完成\",\"status\":\"success\",\"verifyResults\":{\"错别字校对\":\"第5个字\'曰\'错误，应该为\'日\'\",\"标点符号校对\":\"句末问号使用错误，应为\'今天是一个好日子，我要好好学习。\'\",\"空格检查\":true}}}', 0, NULL, '2025-06-16 18:42:26', 15950);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (292, '保存审核记录', 1, 'com.ruoyi.web.controller.check.CheckVerifyRecordController.add()', 'POST', 1, 'admin', NULL, '/check/verify/add', '127.0.0.1', '内网IP', '{\"text\":\"今天是一个好曰子，我要好好学习？\",\"verifyResult\":\"{ \\\"错别字校对\\\":\\\"第5个字\'曰\'错误，应该为\'日\'\\\", \\\"标点符号校对\\\":\\\"句末问号使用错误，应为\'今天是一个好日子，我要好好学习。\'\\\", \\\"空格检查\\\":true }\"}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":5}', 0, NULL, '2025-06-16 19:04:08', 355);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (293, '保存审核记录', 1, 'com.ruoyi.web.controller.check.CheckVerifyRecordController.add()', 'POST', 1, 'admin', NULL, '/check/verify/add', '127.0.0.1', '内网IP', '{\"text\":\"今天是一个好曰子，我要好好学习？\",\"verifyResult\":\"{ \\\"错别字校对\\\":\\\"第5个字\'曰\'错误，应该为\'日\'\\\", \\\"标点符号校对\\\":\\\"句末问号使用错误，应为\'今天是一个好日子，我要好好学习。\'\\\", \\\"空格检查\\\":true }\"}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":6}', 0, NULL, '2025-06-16 19:11:56', 630);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (294, '保存审核记录', 1, 'com.ruoyi.web.controller.check.CheckVerifyRecordController.add()', 'POST', 1, 'admin', NULL, '/check/verify/add', '127.0.0.1', '内网IP', '{\"text\":\"今天是一个好曰子，我要好好学习？\",\"verifyResult\":\"{ \\\"错别字校对\\\":\\\"第5个字\'曰\'错误，应该为\'日\'\\\", \\\"标点符号校对\\\":\\\"句末问号使用错误，应为\'今天是一个好日子，我要好好学习。\'\\\", \\\"空格检查\\\":true }\"}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":7}', 0, NULL, '2025-06-16 19:12:01', 122);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (295, '审核记录', 1, 'com.ruoyi.web.controller.check.CheckVerifyRecordController.verify()', 'POST', 1, 'admin', NULL, '/check/verify/verfiy', '127.0.0.1', '内网IP', '{\"text\":\"今天是一个好曰子，我要好好学习？\"}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":{\"message\":\"文本校对完成\",\"status\":\"success\",\"verifyResults\":{\"错别字校对\":\"第5个字\'曰\'错误，应该为\'日\'\",\"标点符号校对\":\"句末问号使用错误，应改为句号\'。\'\",\"空格检查\":true}}}', 0, NULL, '2025-06-16 19:26:12', 18076);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (296, '审核记录', 1, 'com.ruoyi.web.controller.check.CheckVerifyRecordController.verify()', 'POST', 1, 'admin', NULL, '/check/verify/verify', '127.0.0.1', '内网IP', '{\"text\":\"1234\"}', '{\"msg\":\"操作成功\",\"code\":200,\"data\":{\"message\":\"文本校对完成\",\"status\":\"success\",\"verifyResults\":{\"错别字校对\":true,\"标点符号校对\":true,\"空格检查\":true}}}', 0, NULL, '2025-06-16 19:32:16', 13731);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (297, '审核记录', 1, 'com.ruoyi.web.controller.check.CheckVerifyRecordController.verify()', 'POST', 1, 'admin', NULL, '/check/verify/verify', '127.0.0.1', '内网IP', '{\"text\":\"这是第一行测试文本\\n这是第二行测试文本，包含一些标点符号，如：，。！？\\n这是第三行测试文本，包含一些数字：1234567890\\n这是第四行测试文本，包含一些特殊字符：@#$%^&*()\\n这是第五行测试文本，包含一些中英文混合：Hello World 你好世界\\n这是第六行测试文本，包含一些空格和缩进：    缩进测试\\n这是第七行测试文本，包含一些重复内容：测试测试测试测试测试\\n这是第八行测试文本，用于测试长文本的显示效果\"}', NULL, 1, 'ConnectException: Connection timed out: connect', '2025-06-17 12:57:14', 21543);
INSERT INTO `sys_oper_log` (`oper_id`, `title`, `business_type`, `method`, `request_method`, `operator_type`, `oper_name`, `dept_name`, `oper_url`, `oper_ip`, `oper_location`, `oper_param`, `json_result`, `status`, `error_msg`, `oper_time`, `cost_time`) VALUES (298, '审核记录', 3, 'com.ruoyi.web.controller.check.CheckVerifyRecordController.remove()', 'DELETE', 1, 'admin', NULL, '/check/verify/2', '127.0.0.1', '内网IP', '[2]', '{\"msg\":\"操作成功\",\"code\":200,\"data\":\"操作成功\"}', 0, NULL, '2025-06-17 16:56:11', 195);
COMMIT;

-- ----------------------------
-- Table structure for sys_post
-- ----------------------------
DROP TABLE IF EXISTS `sys_post`;
CREATE TABLE `sys_post` (
  `post_id` bigint NOT NULL,
  `post_code` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `post_name` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `post_sort` int NOT NULL,
  `status` char(1) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `create_by` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `create_time` datetime DEFAULT NULL,
  `update_by` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  `remark` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of sys_post
-- ----------------------------
BEGIN;
COMMIT;

-- ----------------------------
-- Table structure for sys_role
-- ----------------------------
DROP TABLE IF EXISTS `sys_role`;
CREATE TABLE `sys_role` (
  `role_id` bigint NOT NULL,
  `role_name` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `role_key` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `role_sort` int NOT NULL,
  `data_scope` char(1) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `menu_check_strictly` tinyint(1) DEFAULT NULL,
  `dept_check_strictly` tinyint(1) DEFAULT NULL,
  `status` char(1) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `del_flag` char(1) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `create_by` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `create_time` datetime DEFAULT NULL,
  `update_by` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  `remark` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of sys_role
-- ----------------------------
BEGIN;
COMMIT;

-- ----------------------------
-- Table structure for sys_role_dept
-- ----------------------------
DROP TABLE IF EXISTS `sys_role_dept`;
CREATE TABLE `sys_role_dept` (
  `role_id` bigint NOT NULL,
  `dept_id` bigint NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of sys_role_dept
-- ----------------------------
BEGIN;
COMMIT;

-- ----------------------------
-- Table structure for sys_role_menu
-- ----------------------------
DROP TABLE IF EXISTS `sys_role_menu`;
CREATE TABLE `sys_role_menu` (
  `role_id` bigint NOT NULL,
  `menu_id` bigint NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of sys_role_menu
-- ----------------------------
BEGIN;
COMMIT;

-- ----------------------------
-- Table structure for sys_user
-- ----------------------------
DROP TABLE IF EXISTS `sys_user`;
CREATE TABLE `sys_user` (
  `user_id` bigint NOT NULL,
  `dept_id` bigint DEFAULT NULL,
  `user_name` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `nick_name` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_type` varchar(2) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phonenumber` varchar(11) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sex` char(1) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `avatar` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `password` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` char(1) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `del_flag` char(1) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `login_ip` varchar(128) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `login_date` datetime DEFAULT NULL,
  `create_by` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `create_time` datetime DEFAULT NULL,
  `update_by` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  `remark` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of sys_user
-- ----------------------------
BEGIN;
INSERT INTO `sys_user` (`user_id`, `dept_id`, `user_name`, `nick_name`, `user_type`, `email`, `phonenumber`, `sex`, `avatar`, `password`, `status`, `del_flag`, `login_ip`, `login_date`, `create_by`, `create_time`, `update_by`, `update_time`, `remark`) VALUES (1, 103, 'admin', '若依', '00', 'ry@163.com', '15888888888', '1', '', '$2a$10$7JB720yubVSZvUI0rEqK/.VqGOZTH.ulu33dHOiBE8ByOhJIrdAu2', '0', '0', '127.0.0.1', '2025-06-30 22:35:23', 'admin', '2025-06-04 16:12:32', '', '2025-06-30 14:35:23', '管理员');
INSERT INTO `sys_user` (`user_id`, `dept_id`, `user_name`, `nick_name`, `user_type`, `email`, `phonenumber`, `sex`, `avatar`, `password`, `status`, `del_flag`, `login_ip`, `login_date`, `create_by`, `create_time`, `update_by`, `update_time`, `remark`) VALUES (2, 105, 'ry', '若依', '00', 'ry@qq.com', '15666666666', '1', '', '$2a$10$7JB720yubVSZvUI0rEqK/.VqGOZTH.ulu33dHOiBE8ByOhJIrdAu2', '0', '0', '127.0.0.1', '2025-06-30 22:37:13', 'admin', '2025-06-04 16:12:32', '', '2025-06-30 14:37:12', '测试员');
COMMIT;

-- ----------------------------
-- Table structure for sys_user_post
-- ----------------------------
DROP TABLE IF EXISTS `sys_user_post`;
CREATE TABLE `sys_user_post` (
  `user_id` bigint NOT NULL,
  `post_id` bigint NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of sys_user_post
-- ----------------------------
BEGIN;
COMMIT;

-- ----------------------------
-- Table structure for sys_user_role
-- ----------------------------
DROP TABLE IF EXISTS `sys_user_role`;
CREATE TABLE `sys_user_role` (
  `user_id` bigint NOT NULL,
  `role_id` bigint NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of sys_user_role
-- ----------------------------
BEGIN;
COMMIT;

-- ----------------------------
-- Table structure for system_logs
-- ----------------------------
DROP TABLE IF EXISTS `system_logs`;
CREATE TABLE `system_logs` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `action` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `entity_type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity_id` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `details` text COLLATE utf8mb4_unicode_ci,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_action` (`action`),
  KEY `idx_entity_type_id` (`entity_type`,`entity_id`),
  CONSTRAINT `system_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of system_logs
-- ----------------------------
BEGIN;
COMMIT;

-- ----------------------------
-- Table structure for traffic_data
-- ----------------------------
DROP TABLE IF EXISTS `traffic_data`;
CREATE TABLE `traffic_data` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `timestamp` timestamp NOT NULL,
  `source_ip` varchar(45) COLLATE utf8mb4_unicode_ci NOT NULL,
  `destination_ip` varchar(45) COLLATE utf8mb4_unicode_ci NOT NULL,
  `source_port` int DEFAULT NULL,
  `destination_port` int DEFAULT NULL,
  `protocol` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `http_method` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `request_path` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `request_size` int DEFAULT NULL,
  `response_size` int DEFAULT NULL,
  `status_code` int DEFAULT NULL,
  `user_agent` text COLLATE utf8mb4_unicode_ci,
  `country` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `city` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_anomaly` tinyint(1) DEFAULT '0',
  `anomaly_score` double DEFAULT NULL,
  `anomaly_type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_timestamp` (`timestamp`),
  KEY `idx_source_ip` (`source_ip`),
  KEY `idx_destination_ip` (`destination_ip`),
  KEY `idx_is_anomaly` (`is_anomaly`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of traffic_data
-- ----------------------------
BEGIN;
COMMIT;

-- ----------------------------
-- Table structure for users
-- ----------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `username` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `department` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `role` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `last_login` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`),
  KEY `idx_username` (`username`),
  KEY `idx_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of users
-- ----------------------------
BEGIN;
INSERT INTO `users` (`id`, `username`, `password`, `name`, `email`, `department`, `role`, `status`, `created_at`, `last_login`) VALUES ('35960c63-5313-4af4-b208-fb862d1ff900', 'admin', '$2b$10$l7NOdg0X/Vu2zZUiXfhOieP5k.y.0s1PAzKDSS4V5Mm05GCeo8Hb.', 'test', '272415146@qq.com', NULL, 'admin', 'active', '2025-07-11 09:46:59', '2025-07-19 13:42:16');
INSERT INTO `users` (`id`, `username`, `password`, `name`, `email`, `department`, `role`, `status`, `created_at`, `last_login`) VALUES ('3e0e72e6-5285-4046-90a5-c3b71196139f', 'test', '$2b$10$0/FR7K39YUcdD3MsyIL/0eutl.PKAFWV42QjDUVa1eWCqHBAywlte', 'liu', '231325146@qq.com', NULL, 'user', 'active', '2025-07-13 09:02:15', '2025-07-13 09:02:22');
INSERT INTO `users` (`id`, `username`, `password`, `name`, `email`, `department`, `role`, `status`, `created_at`, `last_login`) VALUES ('95eb0a93-ea54-4111-854a-8e3b581139ba', '1', '$2b$10$I54q3MNtmo5b3sEsKHJbX.E32zXrwLYLlXFIqC/EG5x54EtbliCIe', 'string', '271412@qq.com', 'string', 'user', 'pending', '2025-07-11 09:59:21', NULL);
INSERT INTO `users` (`id`, `username`, `password`, `name`, `email`, `department`, `role`, `status`, `created_at`, `last_login`) VALUES ('9d4933c8-ea76-45df-90a8-1c9c52fb6823', 'test123', '$2b$10$FYa5hLrFDTyU3UCsfoZhHu4PuYgfSN5H1fjSTh8o5fL14inrrB/qa', 'Test User', 'test@example.com', NULL, 'user', 'active', '2025-07-11 10:14:37', '2025-07-11 10:16:12');
INSERT INTO `users` (`id`, `username`, `password`, `name`, `email`, `department`, `role`, `status`, `created_at`, `last_login`) VALUES ('fc7e5a72-2286-49ea-b54b-945a168ff214', 'string', '$2b$10$imFVN1IrWxjP8NOGQi50i.8.lOdNVKYmH9zT0Tlkg8qiwYiieRCLe', 'string', 'string', 'string', 'user', 'pending', '2025-07-11 09:46:50', '2025-07-19 11:36:29');
COMMIT;

SET FOREIGN_KEY_CHECKS = 1;
