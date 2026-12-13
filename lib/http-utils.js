export function readBody(req, maxBytes = 10 * 1024){
    return new Promise((resolve, reject) => {
        const chunks = [];
        let bytes = 0;

        req.on('data',(chunk) => {
            bytes += chunk.length;

            if (bytes > maxBytes) {
                const error = new Error('Request body too large');
                error.code = 'Body too Large';
                reject(error);
                return;        
            }
            chunks.push(chunk)
        });
        req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
        req.on('error', reject);
    });
}

export function sendHtml(res, status, html){
    res.writeHead(status, {'Content-type': 'text/html; charset=utf8'});
    res.end(html);
}