import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import request from 'supertest';
import { validate } from '../Middlewares/validate.js';
import { propertySchema } from '../Services/property-schema.js';

const dir = await mkdtemp(join(tmpdir(), 'qala-test-'));
after(() => rm(dir, { recursive: true, force: true }));
const file = join(dir, 'properties.json');
process.env.PROPERTIES_FILE = file;
const seed = [30, 45, 60].map((areaM2, index) => ({
    id: 'fixture-' + index,
    type: 'apartment',
    dealType: 'sale',
    title: 'Test listing ' + index,
    rooms: 2,
    city: 'Astana',
    areaM2,
    price: areaM2 * 100000,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
}));
await writeFile(file, JSON.stringify(seed));
const { default: app } = await import('../app.js');
const http = request(app);
const valid = {
    title: 'Garden house',
    city: 'Astana',
    type: 'house',
    dealType: 'sale',
    areaM2: '59.5',
    rooms: '2',
    price: '32000000',
};

function check(schema, body) {
    const req = { body };
    const calls = [];
    validate(schema)(req, {}, (err) => calls.push(err));
    assert.equal(calls.length, 1);
    return { error: calls[0], data: req.validated };
}

test('validator normalizes input, preserves zero and discards undeclared fields', () => {
    const { data } = check(propertySchema, { ...valid, rooms: '0', id: 'bad', title: '  City home  ' });
    assert.equal(data.rooms, 0);
    assert.equal(data.title, 'City home');
    assert.equal(data.areaM2, 59.5);
    assert.equal(data.id, undefined);
});

test('validator reports all field errors at once', () => {
    const { error } = check(propertySchema, {
        title: ' ',
        city: [],
        type: 'hotel',
        rooms: '2.5',
        areaM2: 10,
        price: 0,
    });
    assert.equal(error.status, 400);
    assert.deepEqual(Object.keys(error.details), Object.keys(propertySchema));
});

test('date validation rejects impossible and out-of-range dates', () => {
    const schema = { day: { type: 'date', min: '2024-01-01', max: '2025-12-31' } };
    assert.ok(check(schema, { day: '2024-02-29' }).data);
    for (const day of ['2025-02-29', '2026-01-01', 'not-a-date'])
        assert.ok(check(schema, { day }).error);
});

test('GET API returns all records and supports combined search, type and sort', async () => {
    assert.deepEqual((await http.get('/api/properties').expect(200)).body, seed);
    const expected = seed
        .filter((x) => x.city === 'Astana' && x.type === 'apartment')
        .sort((a, b) => b.price - a.price);
    const res = await http
        .get('/api/properties?q=ASTANA&type=apartment&sort=price&order=desc')
        .expect(200);
    assert.deepEqual(res.body, expected);
});

test('API and pages reject invalid list parameters', async () => {
    for (const query of ['sort=bad', 'order=up', 'type=hotel', 'q=a&q=b', 'limit=0', 'page=-2']) {
        await http.get('/properties?' + query).expect(400);
        await http
            .get('/api/properties?' + query)
            .expect(400)
            .expect('Content-Type', /json/);
    }
});

test('API details, missing items and unknown routes use the right format', async () => {
    assert.deepEqual((await http.get('/api/properties/' + seed[0].id).expect(200)).body, seed[0]);
    for (const path of ['/api/properties/missing', '/api/unknown']) {
        const { body } = await http.get(path).expect(404);
        assert.equal(body.error, 'NotFound');
        assert.ok(body.message);
    }
    await http.get('/properties/missing/edit').expect(404).expect('Content-Type', /html/);
});

test('pagination preserves filters and direction', async () => {
    const { text } = await http
        .get('/properties?limit=1&type=apartment&q=Astana&sort=areaM2&order=desc')
        .expect(200);
    assert.match(text, /rel="next".*page=2.*limit=1.*q=Astana.*type=apartment.*sort=areaM2.*order=desc/);
    await http.get('/properties?limit=1&page=2').expect(/rel="prev"/);
});

test('A1 calculation supports HTML and JSON without writing history', async () => {
    const query = '?price=10000000&downPayment=20&annualRate=12&term=1';
    const { body } = await http.get('/api/calculate' + query).expect(200);
    assert.equal(body.result.monthlyPayment, 710790.31);
    await http
        .get('/calculator' + query)
        .expect(200)
        .expect(/710,790.31/);
    await http.get('/api/calculate?price=-1').expect(400);
    await http.get('/calculator?price=-1').expect(400);
});

test('invalid form and domain rule preserve submitted values and do not write', async () => {
    const before = await readFile(file, 'utf8');
    await http
        .post('/properties')
        .type('form')
        .send({ ...valid, price: 0 })
        .expect(400)
        .expect(/Garden house/);
    await http
        .post('/properties')
        .type('form')
        .send({ ...valid, rooms: 0 })
        .expect(400)
        .expect(/at least one room/);
    assert.equal(await readFile(file, 'utf8'), before);
});

test('create, edit, reject invalid changes and delete using PRG and escaped output', async () => {
    await http.get('/properties/new').expect(200);
    const created = await http
        .post('/properties')
        .type('form')
        .send({ ...valid, title: '<script>alert(1)</script>' })
        .expect(303);
    assert.match(created.headers.location, /^\/properties\/[a-f0-9-]+\?msg=created$/);
    const path = created.headers.location.split('?')[0];
    const { text } = await http.get(created.headers.location).expect(200);
    assert.match(text, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
    assert.doesNotMatch(text, /<script>alert/);
    await http
        .get(path + '/edit')
        .expect(200)
        .expect(/&lt;script&gt;/);
    await http
        .post(path)
        .type('form')
        .send({ ...valid, rooms: 0 })
        .expect(400);
    await http
        .post(path)
        .type('form')
        .send(valid)
        .expect(303)
        .expect('Location', path + '?msg=updated');
    assert.equal((await http.get('/api' + path)).body.title, valid.title);
    await http
        .post(path + '/delete')
        .expect(303)
        .expect('Location', '/properties?msg=deleted');
    await http.post(path + '/delete').expect(404);
    assert.deepEqual(JSON.parse(await readFile(file)), seed);
});
