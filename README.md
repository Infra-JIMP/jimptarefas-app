# Tarefas TI Mobile

Aplicativo Expo para acompanhar tarefas e a produção diária da equipe no iPhone e, depois, no Android.

## Fonte dos dados

O aplicativo consome a API já existente deste projeto. Ele não conhece e nunca deve receber a `DATABASE_URL` do Neon.

Na prévia web local, o aplicativo usa automaticamente `http://127.0.0.1:3000`. Inicie primeiro a API na pasta principal com `npm start`.

Para usar uma API publicada ou gerar a versão final, copie `.env.example` para `.env` e preencha a URL pública do servidor:

```env
EXPO_PUBLIC_TAREFAS_API_URL=https://seu-dominio-publico
```

Durante o desenvolvimento no Expo Go, o aplicativo tenta usar automaticamente o endereço de rede do computador. O iPhone e o computador precisam estar na mesma rede. Para uma versão publicada, use sempre uma API HTTPS pública.

## Executar

```bash
npm install
npm run start
```

Com o Expo aberto, leia o QR Code pelo Expo Go. Para conferir no navegador, use `npm run web`.

## Primeira entrega

- Hoje: tarefas em andamento e registros do dia.
- Tarefas: lista objetiva com filtros por status.
- Produção: resumo diário simples para o gerente.
- Interface escura, com abas nativas e comportamento de minimização no iOS 26.

Esta etapa é somente leitura. Criar, editar, concluir tarefas e notificações entram na próxima etapa, depois de validarmos o uso da equipe e a proteção de acesso da API.
