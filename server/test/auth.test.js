import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import { withDatabase, FIXTURES } from './helpers/app.js';

const app = withDatabase();

/** Cree le compte admin d'amorcage et renvoie la reponse brute. */
const bootstrap = (overrides = {}) =>
  request(app())
    .post('/api/auth/register')
    .send({ ...FIXTURES.admin, ...overrides });

const login = (credentials = FIXTURES.admin) =>
  request(app())
    .post('/api/auth/login')
    .send({ email: credentials.email, password: credentials.password });

describe('POST /api/auth/register — amorcage', () => {
  it('cree le premier compte en administrateur', async () => {
    const res = await bootstrap();

    assert.equal(res.status, 201);
    assert.equal(res.body.user.role, 'admin');
    assert.equal(res.body.user.email, FIXTURES.admin.email);
    // Le hash ne doit jamais transiter vers le client.
    assert.equal(res.body.user.passwordHash, undefined);
  });

  it("refuse l'escalade de privileges via le champ role", async () => {
    // Regression : la route etait publique et recopiait `role` depuis le corps
    // de la requete. N'importe qui pouvait donc se creer un compte admin sur
    // une instance deja peuplee. Le champ doit desormais etre ignore.
    await bootstrap();

    const attaque = await request(app()).post('/api/auth/register').send({
      name: 'Intrus',
      email: 'intrus@example.test',
      password: 'mot-de-passe-attaquant',
      role: 'admin',
    });

    assert.equal(attaque.status, 403);

    const total = await mongoose.connection.collection('users').countDocuments();
    assert.equal(total, 1, 'aucun compte supplementaire ne doit etre cree');
  });

  it('ignore un role fourni lors du tout premier amorcage', async () => {
    // Meme sur une base vide, le role transmis ne doit avoir aucun effet :
    // l'amorcage produit un admin, jamais un designer choisi par le client.
    const res = await bootstrap({ role: 'designer' });

    assert.equal(res.status, 201);
    assert.equal(res.body.user.role, 'admin');
  });

  it('refuse un mot de passe trop court', async () => {
    const res = await bootstrap({ password: 'court' });

    assert.equal(res.status, 400);
    const total = await mongoose.connection.collection('users').countDocuments();
    assert.equal(total, 0);
  });
});

describe('POST /api/auth/login', () => {
  it('renvoie un access token et pose le cookie de rafraichissement', async () => {
    await bootstrap();
    const res = await login();

    assert.equal(res.status, 200);
    assert.ok(res.body.accessToken, 'accessToken attendu');
    assert.equal(res.body.user.role, 'admin');

    const cookies = res.headers['set-cookie'] ?? [];
    const refresh = cookies.find((c) => c.startsWith('bloomworks_refresh='));
    assert.ok(refresh, 'cookie bloomworks_refresh attendu');
    assert.match(refresh, /HttpOnly/i);
    assert.match(refresh, /SameSite=Strict/i);
  });

  it('ne stocke jamais le refresh token en clair', async () => {
    // Une lecture de la base ne doit pas suffire a rejouer une session.
    await bootstrap();
    const res = await login();

    const raw = (res.headers['set-cookie'] ?? [])
      .find((c) => c.startsWith('bloomworks_refresh='))
      .split(';')[0]
      .split('=')[1];

    const user = await mongoose.connection.collection('users').findOne({});
    assert.notEqual(user.refreshToken, raw, 'le jeton brut ne doit pas etre persiste');
    assert.match(user.refreshToken, /^[a-f0-9]{64}$/, 'empreinte SHA-256 attendue');
  });

  it('rejette un mot de passe incorrect', async () => {
    await bootstrap();
    const res = await login({ email: FIXTURES.admin.email, password: 'mauvais-mot-de-passe' });

    assert.equal(res.status, 401);
    assert.equal(res.body.accessToken, undefined);
  });

  it('rejette un compte inexistant', async () => {
    await bootstrap();
    const res = await login({ email: 'fantome@example.test', password: 'peu-importe-ici' });

    assert.equal(res.status, 401);
  });
});

describe('Controle d acces', () => {
  it('refuse /api/users sans jeton', async () => {
    const res = await request(app()).get('/api/users');
    assert.equal(res.status, 401);
  });

  it('refuse /api/users avec un jeton invalide', async () => {
    const res = await request(app())
      .get('/api/users')
      .set('Authorization', 'Bearer jeton.totalement.invalide');

    assert.equal(res.status, 401);
  });

  it('autorise /api/users pour un administrateur', async () => {
    await bootstrap();
    const { body } = await login();

    const res = await request(app())
      .get('/api/users')
      .set('Authorization', `Bearer ${body.accessToken}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.total, 1);
  });

  it("n'accepte plus l'en-tete x-admin-token seul", async () => {
    // Le client envoie encore cet en-tete ; aucun middleware ne l'a jamais lu.
    // Le test fige ce comportement pour eviter qu'il redevienne une porte.
    await bootstrap();
    const { body } = await login();

    const res = await request(app()).get('/api/users').set('x-admin-token', body.accessToken);

    assert.equal(res.status, 401);
  });
});

describe('Cycle de session', () => {
  it('rafraichit la session et fait tourner le jeton', async () => {
    await bootstrap();
    const first = await login();
    const cookie = first.headers['set-cookie'].find((c) => c.startsWith('bloomworks_refresh='));

    const refreshed = await request(app()).post('/api/auth/refresh').set('Cookie', cookie);

    assert.equal(refreshed.status, 200);
    assert.ok(refreshed.body.accessToken);

    const rotated = refreshed.headers['set-cookie'].find((c) =>
      c.startsWith('bloomworks_refresh='),
    );
    assert.notEqual(rotated.split(';')[0], cookie.split(';')[0], 'le jeton doit tourner');
  });

  it('invalide la session quand un ancien jeton est rejoue', async () => {
    await bootstrap();
    const first = await login();
    const cookie = first.headers['set-cookie'].find((c) => c.startsWith('bloomworks_refresh='));

    await request(app()).post('/api/auth/refresh').set('Cookie', cookie);
    // Rejouer le jeton d'origine, deja consomme.
    const replay = await request(app()).post('/api/auth/refresh').set('Cookie', cookie);

    assert.equal(replay.status, 401);
  });

  it('refuse le rafraichissement sans cookie', async () => {
    const res = await request(app()).post('/api/auth/refresh');
    assert.equal(res.status, 401);
  });
});
