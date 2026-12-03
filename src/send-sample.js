import { createEmailSender } from './email.js';

try {
  const sendEmail = createEmailSender();
  const to = process.env.SES_TEST_TO_EMAIL?.trim();
  if (!to) throw new Error('Preencha SES_TEST_TO_EMAIL com um destinatário de teste.');

  const { messageId } = await sendEmail({
    to,
    subject: 'Teste de envio pelo Amazon SES',
    text: 'Esta mensagem foi enviada pelo projeto Node.js usando a API do Amazon SES.',
  });
  console.log(`Mensagem aceita pelo SES. ID: ${messageId}`);
} catch (error) {
  console.error(`Falha no envio (${error.name}): ${error.message}`);
  process.exitCode = 1;
}
