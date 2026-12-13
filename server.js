import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {calculateMortgage} from './lib/calculator.js';
import {validateMortgageInput} from './lib/validate.js';
import {addCalculation, getHistory, clearHistory} from './lib/storage.js';
import {readBody, sendHtml} from './lib/http-utils.js';

function sendJson(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8'
  });
  res.end(JSON.stringify(body));
}
function escapeHtml(value){
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}
const server = http.createServer(async (req, res) => {
const startedAt = performance.now();

res.on('finish', () => {
    const elapsedMs = (performance.now() - startedAt).toFixed(1);
    const path = req.url.split('?')[0];

    console.log(
        `${new Date().toISOString()} ${req.method} ${path} ${res.statusCode} ${elapsedMs}ms`
    );
});
  
  try {
    const url = new URL(req.url, 'https://localhost');

    if (url.pathname === '/about') {
    if (req.method !== 'GET') {
        res.setHeader('Allow', 'GET');
        return sendHtml(res, 405, '<h1>Method not allowed</h1>');
    }

    const template = await readFile(
        new URL('./public/index.html', import.meta.url),
        'utf8',
    );

    const page = template
        .replace('<title>Mortgage Calculator</title>', '<title>About</title>')
        .replace('<h1>Mortgage Calculator</h1>', '<h1>About</h1>')
        .replace(/<form\b[\s\S]*?<\/form>/, `
            <p>Domain: Real Estate Listings</p>
            <p>Assignment 1: Mortgage Calculator</p>
            <p><a href="/">Back to calculator</a></p>
        `);

    return sendHtml(res, 200, page);
}

    if (url.pathname === '/history') {
    if (req.method !== 'GET') {
        res.setHeader('Allow', 'GET');
        return sendHtml(res, 405, '<h1>Method not allowed</h1>');
    }

    const entries = await getHistory(10);
    const items = entries.map((entry) => {
        const payment = entry.result?.monthlyPayment ?? '—';

        return `<li>${escapeHtml(entry.createdAt)} — ${escapeHtml(payment)} ₸/month</li>`;
    }).join('');

    const historyContent = entries.length
        ? `<ol>${items}</ol>`
        : '<p>No calculations yet.</p>';

    const template = await readFile(
        new URL('./public/index.html', import.meta.url),
        'utf8',
    );

    const page = template
        .replace('<h1>Mortgage Calculator</h1>', '<h1>Last 10 calculations</h1>')
        .replace(/<form\b[\s\S]*?<\/form>/, () => `
            ${historyContent}
            <p><a href="/">Back to calculator</a></p>
        `);

    return sendHtml(res, 200, page);
}

    if (url.pathname === '/calculate') {
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return sendHtml(res, 405, '<h1>Method not allowed</h1>');
    }

    let body;

    try {
        body = await readBody(req);
    } catch (error) {
        if (error.code === 'Body too Large') {
            return sendHtml(res, 413, '<h1>Form exceeds the 10 KB limit</h1>');
        }
        throw error;
    }

    const input = Object.fromEntries(new URLSearchParams(body));
    const { ok, values, errors } = validateMortgageInput(input);

    const template = await readFile(
        new URL('./public/index.html', import.meta.url),
        'utf8',
    );

    const page = template.replace(
        /name="(price|downPayment|annualRate|term)"/g,
        (attribute, field) =>
            `${attribute} value="${escapeHtml(input[field] ?? '')}"`,
    );

    if (!ok) {
        const items = Object.values(errors)
            .map((message) => `<li>${escapeHtml(message)}</li>`)
            .join('');
            const statusClass = result.lowDownPaymentWarning ? 'status-warning' : 'status-ok';
            const feedback = `<section><h2>Check your input</h2><ul>${items}</ul></section>`;

    return sendHtml(res, 400, page.replace('</main>', () => `${feedback}</main>`));

    }

    const result = calculateMortgage(values);
    await addCalculation(values, result);

    const status = result.lowDownPaymentWarning ? 'Warning: down payment is below 20%' : 'Down payment meets the 20% threshold';

    const statusClass = result.lowDownPaymentWarning ? 'status-warning' : 'status-ok';


    const feedback = `
        <section>
            <h2>Calculation result</h2>
            <dl>
                <dt>Loan amount</dt><dd>${result.loanAmount} ₸</dd>
                <dt>Monthly payment</dt><dd>${result.monthlyPayment} ₸</dd>
                <dt>Total paid</dt><dd>${result.totalPaid} ₸</dd>
                <dt>Overpayment</dt><dd>${result.overpayment} ₸</dd>
            </dl>
            <p class="${statusClass}">${status}</p>
            <p><a href="/">Calculate again</a></p>
            <p><a href="/history">View last 10 calculations</a></p>
        </section>
    `;

    return sendHtml(res, 200, page.replace('</main>', () => `${feedback}</main>`));
}

    if (url.pathname === '/' || url.pathname === '/style.css') {
      if (req.method !== 'GET') {
        res.setHeader('Allow', 'GET');
        return sendJson(res, 405, {error: 'Method not allowed'});
      }
      
      const isHomePage = url.pathname === '/';
      const file = isHomePage ? './public/index.html' : './public/style.css';
      const contentType = isHomePage ? 'text/html; charset=utf-8' : 'text/css; charset=utf-8';

      const content = await readFile(new URL(file, import.meta.url), 'utf8');
      res.writeHead(200, {'Content-Type': contentType})
      return res.end(content);
    }

    if (url.pathname === '/api/history') {
    if (req.method === 'DELETE') {
        await clearHistory();
        res.writeHead(204);
        return res.end();
    }

    if (req.method !== 'GET') {
        res.setHeader('Allow', 'GET, DELETE');
        return sendJson(res, 405, { error: 'MethodNotAllowed' });
    }

    const rawLimit = url.searchParams.get('limit');
    const limit = rawLimit === null ? 20 : Number(rawLimit);

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
        return sendJson(res, 400, {
            error: 'ValidationError',
            details: { limit: 'Limit must be an integer between 1 and 100' },
        });
    }

    return sendJson(res, 200, await getHistory(limit));
}

    if (url.pathname !== '/api/calculate') {
      return sendJson(res, 404, {error: 'Not found'});
    }

    if (req.method !== 'GET'){
      res.setHeader('Allow', 'GET');
      return sendJson(res, 405, {error: 'Method not allowed'});
    }

    const input = Object.fromEntries(url.searchParams);
    console.log('Received input:', input);
    const {ok, values, errors} = validateMortgageInput(input);

    if (!ok) {
      return sendJson(res, 400, {
        error:'Validation error',
        details: errors,
      });
    }
    
    const result = calculateMortgage(values);
    const entry = await addCalculation(values,result);
    return sendJson(res, 200, {
      input: entry.input,
      result: entry.result,
      calculatedAt: entry.createdAt,
    });
  } catch (error) {
    console.error(error);
    return sendJson(res, 500, { error: 'Internal server error'});
  }

});

const port = Number(process.env.PORT ?? 3000);

server.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
