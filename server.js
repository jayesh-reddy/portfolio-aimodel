const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = __dirname;
const ASSETS_DIR = path.join(PUBLIC_DIR, 'assets');
const TARGET_VIDEO_PATH = path.join(ASSETS_DIR, 'intro Video.mp4');

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.mov': 'video/quicktime'
};

const server = http.createServer((req, res) => {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    // Handle Upload Endpoint POST /api/upload-video
    if (req.method === 'POST' && req.url === '/api/upload-video') {
        const contentType = req.headers['content-type'] || '';
        let body = [];

        req.on('data', chunk => {
            body.push(chunk);
        });

        req.on('end', () => {
            try {
                const buffer = Buffer.concat(body);
                
                // If multipart form data, extract binary payload
                let videoData = buffer;
                if (contentType.includes('multipart/form-data')) {
                    const boundaryMatch = contentType.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
                    if (boundaryMatch) {
                        const boundary = boundaryMatch[1] || boundaryMatch[2];
                        const parts = buffer.toString('binary').split('--' + boundary);
                        for (const part of parts) {
                            if (part.includes('filename=') || part.includes('name="video"')) {
                                const headerEndIndex = part.indexOf('\r\n\r\n');
                                if (headerEndIndex !== -1) {
                                    const rawBinary = part.substring(headerEndIndex + 4, part.lastIndexOf('\r\n'));
                                    videoData = Buffer.from(rawBinary, 'binary');
                                    break;
                                }
                            }
                        }
                    }
                }

                // Ensure assets directory exists
                if (!fs.existsSync(ASSETS_DIR)) {
                    fs.mkdirSync(ASSETS_DIR, { recursive: true });
                }

                // Write video file to assets/intro Video.mp4
                fs.writeFileSync(TARGET_VIDEO_PATH, videoData);
                console.log(`[STARK_NET SERVER] Video successfully updated at: ${TARGET_VIDEO_PATH} (${videoData.length} bytes)`);

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true, message: 'Video preference saved to disk!', path: TARGET_VIDEO_PATH }));
            } catch (err) {
                console.error('[STARK_NET SERVER] Error saving video payload:', err);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, error: err.message }));
            }
        });
        return;
    }

    // Handle J.A.R.V.I.S. Email Transmission Payload Endpoint POST /api/send-payload
    if (req.method === 'POST' && req.url === '/api/send-payload') {
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', () => {
            try {
                let payload = {};
                try {
                    payload = JSON.parse(body);
                } catch (e) {
                    console.log('[J.A.R.V.I.S. TERMINAL] Raw body received:', body);
                    payload = { transmissionBody: body };
                }

                const logEntry = {
                    id: `PAYLOAD-${Date.now()}`,
                    timestamp: new Date().toISOString(),
                    recipient: 'jayeshallampati@gmail.com',
                    senderIdentity: payload.senderIdentity || 'Unknown Sender',
                    senderCommLink: payload.senderCommLink || 'N/A',
                    payloadHeader: payload.payloadHeader || 'No Subject',
                    transmissionBody: payload.transmissionBody || '',
                    status: 'TRANSMITTED_VIA_CLI'
                };

                console.log(`\n==================================================`);
                console.log(`[J.A.R.V.I.S. TERMINAL] REAL PAYLOAD TRANSMISSION DETECTED`);
                console.log(`TARGET RECIPIENT : ${logEntry.recipient}`);
                console.log(`SENDER IDENTITY  : ${logEntry.senderIdentity} <${logEntry.senderCommLink}>`);
                console.log(`PAYLOAD HEADER   : ${logEntry.payloadHeader}`);
                console.log(`TRANSMISSION BODY:\n${logEntry.transmissionBody}`);
                console.log(`==================================================\n`);

                // Persist payload to local inbox transmissions file
                const inboxPath = path.join(PUBLIC_DIR, 'inbox_transmissions.json');
                let existing = [];
                if (fs.existsSync(inboxPath)) {
                    try {
                        existing = JSON.parse(fs.readFileSync(inboxPath, 'utf-8'));
                    } catch (e) { existing = []; }
                }
                existing.push(logEntry);
                fs.writeFileSync(inboxPath, JSON.stringify(existing, null, 2));

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    success: true,
                    message: 'Payload stored in J.A.R.V.I.S. local inbox buffer and formatted for mailto client transmission.',
                    target: 'jayeshallampati@gmail.com',
                    payloadId: logEntry.id
                }));
            } catch (err) {
                console.error('[J.A.R.V.I.S. TERMINAL] Error processing transmission payload:', err);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, error: err.message }));
            }
        });
        return;
    }

    // Serve Static Files
    let filePath = path.join(PUBLIC_DIR, req.url === '/' ? 'index.html' : decodeURIComponent(req.url));
    const extname = String(path.extname(filePath)).toLowerCase();
    const contentType = MIME_TYPES[extname] || 'application/octet-stream';

    fs.stat(filePath, (err, stats) => {
        if (err || !stats.isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('404 Not Found');
            return;
        }

        res.writeHead(200, { 'Content-Type': contentType });
        fs.createReadStream(filePath).pipe(res);
    });
});

server.listen(PORT, () => {
    console.log(`🚀 Stark HUD Developer Portfolio Server running at http://localhost:${PORT}`);
});
