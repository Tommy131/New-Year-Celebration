import chalk from 'chalk';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOG_DIR = path.join(__dirname, '../../logs');

// 确保日志目录存在
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

const isProduction = process.env.NODE_ENV === 'production';

class Logger {
  constructor() {
    this.logFile = path.join(LOG_DIR, `${new Date().toISOString().split('T')[0]}.log`);
  }

  formatMessage(level, message, scope = 'SYSTEM') {
    const timestamp = new Date().toLocaleString();
    return `[${timestamp}] [${level}] [${scope}] ${message}`;
  }

  saveToFile(message) {
    fs.appendFileSync(this.logFile, message + '\n');
  }

  info(message, scope = 'SYSTEM') {
    const formatted = this.formatMessage('INFO', message, scope);
    if (!isProduction) {
      console.log(chalk.blue('ℹ ') + chalk.gray(`[${scope}]`) + ` ${message}`);
    }
    this.saveToFile(formatted);
  }

  success(message, scope = 'SYSTEM') {
    const formatted = this.formatMessage('SUCCESS', message, scope);
    if (!isProduction) {
      console.log(chalk.green('✔ ') + chalk.gray(`[${scope}]`) + ` ${chalk.green(message)}`);
    }
    this.saveToFile(formatted);
  }

  warn(message, scope = 'SYSTEM') {
    const formatted = this.formatMessage('WARN', message, scope);
    if (!isProduction) {
      console.log(chalk.yellow('⚠ ') + chalk.gray(`[${scope}]`) + ` ${chalk.yellow(message)}`);
    }
    this.saveToFile(formatted);
  }

  error(message, error = '', scope = 'SYSTEM') {
    const errorMsg = error.stack || error;
    const formatted = this.formatMessage('ERROR', `${message} - ${errorMsg}`, scope);
    if (!isProduction) {
      console.log(chalk.red('✖ ') + chalk.gray(`[${scope}]`) + ` ${chalk.red(message)}`);
      if (error) console.error(chalk.red(errorMsg));
    }
    this.saveToFile(formatted);
  }

  socket(id, event, message = '', type = 'IN') {
    if (isProduction) return;
    const arrow = type === 'IN' ? chalk.cyan('→') : chalk.magenta('←');
    const socketId = chalk.gray(`[${id.substring(0, 6)}]`);
    console.log(`${arrow} ${socketId} ${chalk.bold(event)} ${message}`);
  }
}

export const logger = new Logger();
