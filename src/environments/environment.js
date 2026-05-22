"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.environment = void 0;
// This file is the default environment configuration for development
const package_json_1 = __importDefault(require("../../package.json"));
exports.environment = {
    production: false,
    stage: false,
    version: package_json_1.default.version,
};
//# sourceMappingURL=environment.js.map