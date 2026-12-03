import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { SendEmailCommand } from '@aws-sdk/client-sesv2';
import { createEmailSender } from '../src/email.js';

const env = { AWS_REGION: 'us-east-1', SES_FROM_EMAIL: 'sender@example.com' };

test('monta o pedido SES v2 em UTF-8 e retorna o ID da mensagem', async () => {
  const client = { async send(command) {
    assert.ok(command instanceof SendEmailCommand);
    assert.deepEqual(command.input, {
      FromEmailAddress: 'sender@example.com',
      Destination: { ToAddresses: ['to@example.com', 'other@example.com'] },
      Content: { Simple: {
        Subject: { Data: 'Olá', Charset: 'UTF-8' },
        Body: {
          Text: { Data: 'Mensagem de teste', Charset: 'UTF-8' },
          Html: { Data: '<p>Mensagem de teste</p>', Charset: 'UTF-8' },
        },
      } },
    });
    return { MessageId: 'ses-test-id' };
  } };
  const sendEmail = createEmailSender({ env, client });
  assert.deepEqual(await sendEmail({
    to: ['to@example.com', 'other@example.com'], subject: 'Olá',
    text: 'Mensagem de teste', html: '<p>Mensagem de teste</p>',
  }), { messageId: 'ses-test-id' });
});

test('rejeita entradas incompletas sem consultar a AWS', async () => {
  assert.throws(() => createEmailSender({ env: {} }), /AWS_REGION/);
  assert.throws(() => createEmailSender({ env: { AWS_REGION: 'us-east-1' } }), /SES_FROM_EMAIL/);
  const sendEmail = createEmailSender({ env, client: { send: () => assert.fail('Envio inesperado') } });
  await assert.rejects(sendEmail({ to: 'invalido', subject: 'Teste', text: 'Oi' }), /endereço/);
  await assert.rejects(sendEmail({ to: [], subject: 'Teste', text: 'Oi' }), /destinatários/);
  await assert.rejects(sendEmail({ to: 'to@example.com', text: 'Oi' }), /assunto/);
  await assert.rejects(sendEmail({ to: 'to@example.com', subject: 'Teste' }), /corpo/);
});

test('o comando de teste falha sem região e não envia a mensagem', () => {
  const result = spawnSync(process.execPath, ['--env-file-if-exists=.env', 'src/send-sample.js'], {
    cwd: new URL('../', import.meta.url),
    env: { ...process.env, AWS_REGION: '' },
    encoding: 'utf8',
  });
  assert.ifError(result.error);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Preencha AWS_REGION/);
});
