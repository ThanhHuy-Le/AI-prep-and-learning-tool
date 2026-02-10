import fs from 'fs';
import path from 'path';

const LOG_FILE = path.join(process.cwd(), 'source_material', 'execution.log');
const METRICS_FILE = path.join(process.cwd(), 'source_material', 'metrics.json');

// Ensure source_material exists
if (!fs.existsSync(path.dirname(LOG_FILE))) {
    fs.mkdirSync(path.dirname(LOG_FILE), { recursive: true });
}

interface LogEntry {
    timestamp: string;
    level: 'INFO' | 'WARN' | 'ERROR';
    agent: string;
    message: string;
    data?: any;
}

interface MetricEntry {
    agent: string;
    step: string;
    startTime: number;
    endTime: number;
    durationMs: number;
    tokensIn?: number;
    tokensOut?: number;
    success: boolean;
}

export class Logger {
    private agentName: string;

    constructor(agentName: string) {
        this.agentName = agentName;
    }

    private write(level: LogEntry['level'], message: string, data?: any) {
        const entry: LogEntry = {
            timestamp: new Date().toISOString(),
            level,
            agent: this.agentName,
            message,
            data
        };

        // Console Output (Human Readable)
        const color = level === 'ERROR' ? '\x1b[31m' : level === 'WARN' ? '\x1b[33m' : '\x1b[36m';
        console.log(`${color}[${entry.timestamp}] [${this.agentName}] ${level}: ${message}\x1b[0m`);
        if (data) console.log(JSON.stringify(data, null, 2));

        // File Output (JSON Lines)
        fs.appendFileSync(LOG_FILE, JSON.stringify(entry) + '\n');
    }

    info(message: string, data?: any) {
        this.write('INFO', message, data);
    }

    warn(message: string, data?: any) {
        this.write('WARN', message, data);
    }

    error(message: string, error?: any) {
        if (error instanceof Error) {
            this.write('ERROR', message, { errorMessage: error.message, stack: error.stack, ...error });
        } else {
            this.write('ERROR', message, error);
        }
    }

    async logMetric(metric: MetricEntry) {
        let metrics: MetricEntry[] = [];
        if (fs.existsSync(METRICS_FILE)) {
            try {
                const content = fs.readFileSync(METRICS_FILE, 'utf-8');
                metrics = JSON.parse(content);
            } catch (e) {
                // Ignore parse errors, start fresh
            }
        }
        metrics.push(metric);
        fs.writeFileSync(METRICS_FILE, JSON.stringify(metrics, null, 2));
    }
}
