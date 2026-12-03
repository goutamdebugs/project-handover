import { createLogger, format, transports } from 'winston';
import path from 'path';
import fs from 'fs';

const logDir = 'logs';

// Automatically create the logs directory if it doesn't exist
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir);
}

const logger = createLogger({
  level: 'info',
  defaultMeta: { 
    service: 'employee-management-service', 
    environment: process.env.NODE_ENV || 'development' 
  },
  format: format.combine(
    format.timestamp(),
    format.printf((info) => {
      return JSON.stringify(info, null, 2); 
    })
  ),
  transports: [
    new transports.File({ filename: path.join(logDir, 'error.log'), level: 'error' }),
    new transports.File({ filename: path.join(logDir, 'combined.log') }),
  ],
});

// Add pretty console logging when running locally
if (process.env.NODE_ENV !== 'production') {
  logger.add(new transports.Console({
    format: format.combine(
      format.colorize(),
      format.printf((info) => {
        const { timestamp, level, message, service, environment, ...meta } = info;
        
        // Only append the meta JSON if there is actually extra data
        const metaString = Object.keys(meta).length ? `\n${JSON.stringify(meta, null, 2)}` : '';
        return `${timestamp} [${level}]: ${message}${metaString}`;
      })
    )
  }));
}

export default logger;