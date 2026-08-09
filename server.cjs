import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8081;
const LOG_FILE = path.join(__dirname, 'data', 'audit.json');

// 解析 JSON Body
app.use(express.json());

// 靜態檔案目錄 (將 O-Flux HTML 設為首頁)
app.use(express.static(path.join(__dirname, 'public')));

// 確保 Log 目錄存在
if (!fs.existsSync(path.join(__dirname, 'data'))) {
    fs.mkdirSync(path.join(__dirname, 'data'));
}
if (!fs.existsSync(LOG_FILE)) {
    fs.writeFileSync(LOG_FILE, JSON.stringify([]));
}

// 接收來自 O-Flux 前端的動作紀錄 POST API
app.post('/api/logs', (req, res) => {
    try {
        const { action, status, taskId, details } = req.body;
        const logs = JSON.parse(fs.readFileSync(LOG_FILE, 'utf8'));

        const now = new Date();
        const taipeiTime = new Date(now.getTime() + (8 * 60 * 60 * 1000)).toISOString().replace('Z', '+08:00');

        const newLog = {
            id: `LOG-${Date.now()}`,
            timestamp: taipeiTime,
            action: action || 'UNKNOWN_ACTION',
            status: status || 'COMPLETED',
            taskId: taskId || 'N/A',
            details: details || ''
        };

        logs.unshift(newLog);
        fs.writeFileSync(LOG_FILE, JSON.stringify(logs.slice(0, 500), null, 2));

        res.status(200).json({ success: true, log: newLog });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// 查詢審計紀錄 API
app.get('/api/logs', (req, res) => {
    try {
        const logs = JSON.parse(fs.readFileSync(LOG_FILE, 'utf8'));
        res.status(200).json(logs);
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Onyx Flux (O-Flux) 後端伺服器已於 http://localhost:${PORT} 啟動`);
});
