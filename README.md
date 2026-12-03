# Envio de e-mails com Amazon SES

Projeto Node.js 22+ que usa o AWS SDK para JavaScript e a API v2 do SES. Não usa SMTP.

## Configuração local

1. Rode `npm ci`. Se o `.env` não existir, copie `.env.example` para `.env` (`Copy-Item .env.example .env` no PowerShell).
2. Em `AWS_REGION`, informe o código da região selecionada no console do SES, onde o remetente foi verificado. A região do sandbox e das identidades precisa ser a mesma do envio.
3. Use `AWS_PROFILE` com um perfil AWS já configurado ou preencha `AWS_ACCESS_KEY_ID` e `AWS_SECRET_ACCESS_KEY`. Para credenciais temporárias também preencha `AWS_SESSION_TOKEN`. Use apenas uma opção. A identidade IAM precisa da permissão `ses:SendEmail` para o remetente. Usuário e senha SMTP não servem para esta integração. Não versione o `.env`.
4. Em `SES_FROM_EMAIL`, informe o remetente verificado. Em `SES_TEST_TO_EMAIL`, informe um destinatário verificado na mesma região enquanto estiver no sandbox. Você pode usar o mesmo endereço nos dois campos ou usar `success@simulator.amazonses.com` como destinatário para simular uma entrega sem receber e-mail na sua caixa.
5. Rode `npm run send:test` para enviar. O ID retornado confirma que o SES aceitou a mensagem, não que ela foi entregue. `npm test` roda os testes locais sem enviar e-mails.

## Reutilizar no projeto

Carregue o `.env` ao iniciar seu aplicativo (`node --env-file-if-exists=.env seu-app.js`) ou configure as variáveis no ambiente e reutilize a função retornada:

```js
import { createEmailSender } from './src/email.js';

const sendEmail = createEmailSender();
const { messageId } = await sendEmail({
  to: 'destinatario@example.com',
  subject: 'Olá',
  text: 'Mensagem em texto.',
  html: '<p>Mensagem em HTML.</p>',
});
```

O aviso de SPF para um MAIL FROM personalizado é resolvido no DNS, não no `.env`. Se usar esse MAIL FROM, confira os registros TXT (SPF) e MX indicados pelo SES para o subdomínio configurado.
