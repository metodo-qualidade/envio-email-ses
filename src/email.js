import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';

function emailAddress(value, field) {
  const address = typeof value === 'string' ? value.trim() : '';
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(address)) {
    throw new Error(`Informe um endereço de e-mail válido em ${field}.`);
  }
  return address;
}

export function createEmailSender({ env = process.env, client } = {}) {
  const region = env.AWS_REGION?.trim();
  if (!region) throw new Error('Preencha AWS_REGION com a região do SES.');
  const from = emailAddress(env.SES_FROM_EMAIL, 'SES_FROM_EMAIL');
  const ses = client ?? new SESv2Client({ region });

  return async function sendEmail({ to, subject, text, html }) {
    const recipients = (Array.isArray(to) ? to : [to]).map((value) => emailAddress(value, 'to'));
    if (recipients.length < 1 || recipients.length > 50) {
      throw new Error('Informe entre 1 e 50 destinatários.');
    }
    if (typeof subject !== 'string' || !subject.trim()) {
      throw new Error('Informe o assunto do e-mail.');
    }

    const body = {};
    if (typeof text === 'string' && text.trim()) body.Text = { Data: text, Charset: 'UTF-8' };
    if (typeof html === 'string' && html.trim()) body.Html = { Data: html, Charset: 'UTF-8' };
    if (!body.Text && !body.Html) throw new Error('Informe um corpo em texto ou HTML.');

    const { MessageId } = await ses.send(new SendEmailCommand({
      FromEmailAddress: from,
      Destination: { ToAddresses: recipients },
      Content: { Simple: { Subject: { Data: subject, Charset: 'UTF-8' }, Body: body } },
    }));
    return { messageId: MessageId };
  };
}
