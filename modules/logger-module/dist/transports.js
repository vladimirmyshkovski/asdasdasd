"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTransports = void 0;
const winston_1 = require("winston");
const winston_elasticsearch_1 = require("winston-elasticsearch");
const getTransports = () => {
    const defaultTransports = [];
    const productionTransports = defaultTransports;
    if (process.env.NODE_ENV === "production") {
        const elasticSearchTransportOptions = {
            level: process.env.LOGGING_LEVEL || "info",
            clientOpts: {
                node: process.env.LOGGING_NODE,
                host: process.env.LOGGING_HOST,
            },
            transformer: (logData) => {
                return {
                    "@timestamp": new Date().getTime(),
                    severity: logData.level,
                    message: `[${logData.level}] LOG Message: ${logData.message}`,
                    fields: {},
                };
            },
        };
        const elasticSearchTransport = new winston_elasticsearch_1.ElasticsearchTransport(elasticSearchTransportOptions);
        productionTransports.push(elasticSearchTransport);
        return productionTransports;
    }
    const consoleTransport = new winston_1.transports.Console({ level: "info" });
    const fileTransport = new winston_1.transports.File({ filename: "file.log" });
    const devTransports = defaultTransports.concat([
        consoleTransport,
        fileTransport,
    ]);
    return devTransports;
};
exports.getTransports = getTransports;
