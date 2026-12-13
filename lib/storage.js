import {mkdir,readFile,rename,writeFile,} from 'node:fs/promises';
import {randomUUID,} from 'node:crypto';

const dataDirectory = new URL('../data/', import.meta.url);
const historyFile = new URL('history.json', dataDirectory);
const tempFile = new URL('history.json.tmp', dataDirectory);

async function readHistory() {
    try {
        const content = await readFile(historyFile, 'utf-8');
        const history = JSON.parse(content);

        if (!Array.isArray(history)) {
            throw new Error('History must be a JSON array');
        }
        return history;
    } catch (error) {
        if (error.code === 'ENOENT'){
            return [];
        }
        throw error;
    }
}

async function writeHistory(history) {
    await mkdir(dataDirectory, { recursive: true});
    await writeFile(tempFile, JSON.stringify(history, null, 2), 'utf8');
    await rename(tempFile, historyFile);
}

let historyQueue = Promise.resolve();

function enqueue(operation) {
    const task = historyQueue.then(operation);
    historyQueue = task.catch(() => {});
    return task;
}


export function addCalculation(input, result) {
    return enqueue(async() => {
        const history = await readHistory();
        
        const entry = {
            id: randomUUID(),
            input,
            result,
            createdAt: new Date().toISOString(),
        };
        history.push(entry);
        await writeHistory(history);

        return entry;        
    });
}

export function getHistory(limit = 20){
    return enqueue(async() => {
        const history = await readHistory();
        return history.slice(-limit).reverse();
    });
}

export function clearHistory() {
    return enqueue(() => writeHistory([]));
}