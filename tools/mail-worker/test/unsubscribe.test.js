// Unit tests for unsubscribe-by-reply (no Worker needed): node --test test/unsubscribe.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isUnsubscribeReply, plainText, listUnsubscribeHeaders } from '../src/index.js';

const quote = '\n\npo 30. 11. 2026 o 20:01 Jergušino <noreply@jergusino.com> napísal(a):\n\n> Tvoj Font Tool.\n> odhlásiť sa\n';

test('short unsubscribe replies match', () => {
  for (const t of ['odhlasiť', 'Odhlásiť', 'odhlásiť sa', 'Odhláste ma prosím', 'prosím odhlásiť', 'STOP', 'unsubscribe', 'Zrušiť odber', 'odhlasit!']) {
    assert.equal(isUnsubscribeReply('Re: Tvoj Font Tool od Jergušina', t + quote), true, t);
  }
});

test('normal replies do not match', () => {
  for (const t of ['Ďakujem, funguje!', 'odhlásiť sa neviem, link nefunguje, pomôžeš?', 'stop motion je super', 'Ahoj, mám otázku', '']) {
    assert.equal(isUnsubscribeReply('Re: Tvoj Font Tool od Jergušina', t + quote), false, JSON.stringify(t));
  }
});

test('Gmail mailto unsubscribe: empty body, subject only', () => {
  assert.equal(isUnsubscribeReply('odhlasit', ''), true);
  assert.equal(isUnsubscribeReply('Re: Tvoj Font Tool', ''), false);
});

test('MIME: multipart with base64 and quoted-printable parts', () => {
  const b64 = Buffer.from('odhlasiť\n\n> quoted').toString('base64');
  const raw = [
    'From: X <x@gmail.com>', 'Content-Type: multipart/alternative; boundary="b1"', '',
    '--b1', 'Content-Type: text/plain; charset="UTF-8"', 'Content-Transfer-Encoding: base64', '', b64,
    '--b1', 'Content-Type: text/html; charset="UTF-8"', '', '<div>odhlasiť</div>', '--b1--', ''].join('\r\n');
  assert.equal(plainText(raw).split('\n')[0], 'odhlasiť');
  const qp = ['Content-Type: text/plain; charset=utf-8', 'Content-Transfer-Encoding: quoted-printable', '', 'odhl=C3=A1si=C5=A5 sa=', '', '> x'].join('\r\n');
  assert.equal(plainText(qp).split(/\r?\n/)[0], 'odhlásiť sa');
});

test('List-Unsubscribe headers', () => {
  const h = listUnsubscribeHeaders({ OWNER: 'mail@jergusino.com' }, 'https://api.jergusino.com/unsubscribe?e=a');
  assert.match(h['List-Unsubscribe'], /^<https:.*>, <mailto:mail@jergusino.com\?subject=odhlasit>$/);
  assert.equal(h['List-Unsubscribe-Post'], 'List-Unsubscribe=One-Click');
});
