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