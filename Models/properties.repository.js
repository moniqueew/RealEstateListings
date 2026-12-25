import { randomUUID } from 'node:crypto';
import { readFile, writeFile, rename } from 'node:fs/promises';

const propertiesFile = process.env.PROPERTIES_FILE || new URL('../data/properties.json', import.meta.url);
const tempFile = process.env.PROPERTIES_FILE ? propertiesFile + '.tmp' : new URL('../data/properties.json.tmp', import.meta.url);


let propertiesQueue = Promise.resolve();
function enqueue(operation) {
    const task = propertiesQueue.then(operation);
    propertiesQueue = task.catch(() => { });
    return task;
}


export async function findAll() {
    const content = await readFile(propertiesFile, 'utf8');

    return JSON.parse(content);
}

export async function findById(id) {
    const properties = await findAll();

    return properties.find(property => property.id === id);
}

async function writeProperties(properties) {
    const content = JSON.stringify(properties, null, 2);

    await writeFile(tempFile, content, 'utf8');

    await rename(tempFile, propertiesFile);
}

export async function create(property) {
    return enqueue(async () => {
        const properties = await findAll();

        const now = new Date().toISOString();

        const newProperty = {
            ...property,
            id: randomUUID(),
            createdAt: now,
            updatedAt: now,
        };
        properties.push(newProperty);
        await writeProperties(properties);

        return newProperty;
    });
}

export async function update(id, changes) {
    return enqueue(async () => {
        const properties = await findAll();

        const index = properties.findIndex(
            property => property.id === id
        );
        if (index === -1) {
            return null;
        }
        const existingProperty = properties[index];

        const updatedProperty = {
            ...existingProperty,
            ...changes,
            id: existingProperty.id,
            createdAt: existingProperty.createdAt,
            updatedAt: new Date().toISOString(),
        };
        properties[index] = updatedProperty;
        await writeProperties(properties);
        return updatedProperty;
    });
}

export async function remove(id) {
    return enqueue(async () => {
        const properties = await findAll();

        const index = properties.findIndex(
            property => property.id === id
        );
        if (index === -1) {
            return null;
        }
        const [removedProperty] = properties.splice(index, 1);

        await writeProperties(properties);
        return removedProperty;
    });
}
