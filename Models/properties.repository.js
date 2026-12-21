import { readFile } from 'node:fs/promises';

const propertiesFile = new URL('../data/properties.json', import.meta.url);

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