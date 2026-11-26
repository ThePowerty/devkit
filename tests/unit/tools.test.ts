import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tools, searchTools } from '../../src/app/core/catalog';
import { formatJson, parseJson } from '../../src/app/tools/data-formats';
import { evaluateRegex, compareText } from '../../src/app/tools/development-operations';
import { convertColor } from '../../src/app/tools/design';
import { convertTimestamp, decodeBase64, encodeBase64 } from '../../src/app/tools/encoding';
import { loadTool } from '../../src/app/tools/load-tool';
import { calculateIpv4 } from '../../src/app/tools/networking';
import { generatePassword, generateUuid, hashText, inspectJwt } from '../../src/app/tools/security';

test('catalog resolves every definition and supports bilingual partial search', async () => {
  assert.equal(new Set(tools.map(tool => tool.route)).size, tools.length);
  assert.ok(searchTools('comparar text').some(tool => tool.id === 'diff'));
  assert.equal(searchTools('codificador b64')[0]?.id, 'base64');
  assert.ok(searchTools('subred').some(tool => tool.id === 'ipv4'));
  assert.equal(searchTools('impossible match').length, 0);
  for (const tool of tools) assert.equal(typeof (await loadTool(tool)).run, 'function');
});

test('JSON retains original numeric lexemes and rejects invalid grammar', () => {
  const source = '{ "value": 9007199254740993, "exp": 1e+10, "v": "hola  mundo" }';
  assert.equal(formatJson(source, '2', true), '{"value":9007199254740993,"exp":1e+10,"v":"hola  mundo"}');
  assert.match(formatJson(source, '4', false), /\n {4}"value"/);
  assert.match(formatJson(source, 'tab', false), /\n\t"value"/);
  assert.equal(parseJson('null').type, 'null');
  for (const input of ['{"x":1,}', '[1,]', '01', '/* comment */{}', 'true false', '', '{"x":"line\nfeed"}']) {
    assert.throws(() => parseJson(input), /Invalid JSON/);
  }
  assert.throws(() => parseJson('{\n  "x":\n}'), /Line 3, column 1/);
});

test('Base64 and Base64URL preserve characters and reject invalid bytes', () => {
  assert.equal(encodeBase64('✓ à la mode'), '4pyTIMOgIGxhIG1vZGU=');
  const source = '🧰 España 日本語'.repeat(1000);
  assert.equal(decodeBase64(encodeBase64(source)), source);
  assert.equal(decodeBase64(encodeBase64(source, true), true), source);
  assert.equal(decodeBase64(''), '');
  assert.throws(() => decodeBase64('/w=='));
  assert.throws(() => decodeBase64('YQ='));
});

test('timestamps handle units, timezones and invalid dates', () => {
  assert.equal(convertTimestamp('-1', 's').iso, '1969-12-31T23:59:59.000Z');
  assert.equal(convertTimestamp('2000', 'ms').unixSeconds, 2);
  assert.equal(convertTimestamp('2024-02-29T12:00:00+01:00', 'auto').iso, '2024-02-29T11:00:00.000Z');
  assert.throws(() => convertTimestamp('2023-02-29T00:00:00Z', 'iso'));
  assert.throws(() => convertTimestamp('2024-03-01T12:00', 'iso'));
});

test('known hash vectors match MD5 and all supported SHA digests', async () => {
  const known: Record<string, string> = {
    MD5: '900150983cd24fb0d6963f7d28e17f72',
    'SHA-1': 'a9993e364706816aba3e25717850c26c9cd0d89d',
    'SHA-256': 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    'SHA-384': 'cb00753f45a35e8bb5a03d699ac65007272c32ab0eded1631a8b605a43ff5bed8086072ba1e7cc2358baeca134c825a7',
    'SHA-512': 'ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f',
  };
  for (const [type, value] of Object.entries(known)) assert.equal(await hashText('abc', type), value);
});

test('UUID versions, variant, timestamp and password constraints', () => {
  assert.match(generateUuid('4'), /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  assert.match(generateUuid('7', 0x010203040506), /^01020304-0506-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  const password = generatePassword(24, true);
  assert.equal(password.length, 24);
  for (const characterClass of [/[A-Z]/, /[a-z]/, /\d/, /\W|_/]) assert.match(password, characterClass);
  assert.match(generatePassword(8, false), /^[a-zA-Z0-9]{8}$/);
  assert.throws(() => generatePassword(7, true));
});

test('JWT is decoded without claiming signature verification', () => {
  const header = encodeBase64('{"alg":"HS256"}', true);
  const payload = encodeBase64('{"sub":"123","name":"José"}', true);
  assert.deepEqual(inspectJwt(header + '.' + payload + '.c2ln'), {
    header: { alg: 'HS256' }, payload: { sub: '123', name: 'José' }, signaturePresent: true, verified: false,
  });
  assert.throws(() => inspectJwt('bad.token'));
  assert.throws(() => inspectJwt(header + '.*.'));
});

test('IPv4 subnet boundaries include /0, /31, /32 and invalid input', () => {
  assert.deepEqual(calculateIpv4('192.168.1.42/24'), {
    cidr: '192.168.1.0/24', mask: '255.255.255.0', network: '192.168.1.0',
    broadcast: '192.168.1.255', firstHost: '192.168.1.1', lastHost: '192.168.1.254', usableHosts: 254,
  });
  assert.equal(calculateIpv4('255.255.255.255/0').usableHosts, 4294967294);
  assert.equal(calculateIpv4('10.0.0.1/31').firstHost, '10.0.0.0');
  assert.equal(calculateIpv4('10.0.0.1/31').broadcast, null);
  assert.equal(calculateIpv4('10.0.0.1/32').lastHost, '10.0.0.1');
  assert.throws(() => calculateIpv4('256.0.0.0/12'));
  assert.throws(() => calculateIpv4('127.0.0.1/33'));
});

test('regex handles no matches, groups and truncation, and diff reports edits', () => {
  assert.equal(JSON.parse(evaluateRegex('log 42', '(?<id>\\d+)', 'g').text).matches[0].groups.id, '42');
  assert.equal(JSON.parse(evaluateRegex('a', '', 'g').text).shown, 2);
  assert.equal(JSON.parse(evaluateRegex('x'.repeat(510), 'x', 'g').text).truncated, true);
  assert.throws(() => evaluateRegex('', '[', 'g'));
  assert.match(compareText('a\nb\n', 'a\nc\n').text, /- b\n\+ c/);
  assert.equal(compareText('before', 'after').text, '- before\n+ after\n');
  assert.equal(compareText('same', 'same').text, '  same\n');
});

test('color conversion preserves two byte alpha, wraps hue and validates channels', () => {
  assert.equal(convertColor('#ff000080').rgba, 'rgba(255, 0, 0, 0.502)');
  assert.equal(convertColor('rgb(100% 0% 0% / 50%)').hex, '#FF000080');
  assert.equal(convertColor('hsl(-120deg, 100%, 50%)').hex, '#0000FF');
  assert.equal(convertColor('hsv(120, 100%, 100%)').hex, '#00FF00');
  assert.throws(() => convertColor('rgb(256, 0, 0)'));
});
