# Rastreamento do Site Delvechio Tech

Atualizado em 2026-12-23.

**Status:** contêiner GTM publicado na versão 3 (23/12/2026). Antes da versão 2 (10/12/2026) as tags existiam só no espaço de trabalho e nunca tinham sido publicadas, por isso o GA4 não recebia nada.

O Search Console (propriedade `https://delvechio.tech/`) foi verificado pelo GTM em 10/12/2026: não remover o snippet do GTM das páginas.

## IDs oficiais

- Google Tag Manager: `GTM-WDCNVPF5`
- Google Analytics 4: `G-0Y45T4006P`
- Meta Pixel: `1359789356013760`

## Decisão de implementação

O site instala diretamente apenas o Google Tag Manager. O GA4 e o Meta Pixel devem ser configurados dentro do GTM para evitar duplicidade de PageView e facilitar manutenção futura.

## Onde o GTM foi instalado

O snippet principal do GTM foi instalado no topo do `<head>` e o snippet `noscript` foi instalado imediatamente após a abertura do `<body>` nas páginas:

- `/index.html`
- `/clinicas/index.html`
- `/diagnostico/index.html`
- `/agente-ia/index.html`
- `/pequenas-empresas/index.html`
- `/templates/index.html`

## Eventos enviados pelo site

O arquivo `/script.js` envia eventos seguros para o `dataLayer` quando alguém clica em links de WhatsApp.

### `click_whatsapp`

Disparado em qualquer clique para WhatsApp.

Campos enviados:

- `click_text`: texto visível do link, limitado a 120 caracteres
- `page_path`: caminho da página atual
- `whatsapp_destination`: URL do WhatsApp sem parâmetros de mensagem
- `lead_intent`: `diagnostico` ou `whatsapp`

### `generate_lead`

Disparado quando o clique de WhatsApp tem intenção de diagnóstico.

Campos enviados:

- `lead_source`: `whatsapp`
- `lead_intent`: `diagnostico`
- `page_path`: caminho da página atual

### `click_agendamento`

Disparado em qualquer clique para a página de agendamento do Google Agenda (`calendar.app.google`). Vem junto com `generate_lead` com `lead_source: agenda`.

### `diagnostico_formulario_enviado`

Disparado quando o formulário de 8 perguntas do `/diagnostico/` é enviado pelo WhatsApp. Vem junto com `generate_lead` com `lead_source: formulario`. Quem envia o formulário e depois clica para agendar gera dois `generate_lead` (um `formulario`, um `agenda`).

## Tags publicadas no GTM

- `GA4 - Google Tag - Todas as páginas`: visitas (page_view) em todo o site
- `GA4 - Evento - Click WhatsApp`: evento `click_whatsapp`
- `GA4 - Evento - Agendamento, lead e formulário`: envia `click_agendamento`, `generate_lead` e `diagnostico_formulario_enviado` com o próprio nome do evento

## Publicado na versão 3 do GTM (23/12/2026)

- Variáveis da camada de dados: `DLV - lead_source`, `DLV - lead_intent`, `DLV - click_text`, `DLV - whatsapp_destination`
- `GA4 - Evento - Click WhatsApp`: `click_text`, `page_path`, `lead_intent` e `whatsapp_destination` com valor
- `GA4 - Evento - Agendamento, lead e formulário`: envia `lead_source`, `lead_intent` e `page_path`

## Configuração do GA4 (23/12/2026)

- Evento principal: `generate_lead`. `click_agendamento` fica só para análise, para não contar em dobro.
- Dimensões de evento: `Origem do lead` (`lead_source`) e `Interesse do lead` (`lead_intent`)
- Retenção de dados de 14 meses e vínculo com o Search Console
- Regra de tráfego interno publicada na tag do Google. O filtro do GA4 continua em "Teste", então essas visitas ainda contam.

## Configuração recomendada dentro do GTM (original)

1. Criar uma tag GA4 com o ID `G-0Y45T4006P`.
2. Disparar a tag GA4 em todas as páginas.
3. Criar uma tag Meta Pixel com o ID `1359789356013760`.
4. Disparar o PageView do Meta Pixel em todas as páginas.
5. Criar um acionador de evento personalizado para `click_whatsapp`.
6. Enviar `click_whatsapp` para GA4 como evento.
7. Criar um acionador de evento personalizado para `generate_lead`.
8. Enviar `generate_lead` para GA4 e para Meta como evento de lead.

## Observação de privacidade

O site não envia nome, telefone, e-mail, mensagem do WhatsApp ou dados sensíveis de saúde para o `dataLayer`. O rastreamento atual mede comportamento de clique e intenção comercial sem capturar dados pessoais do lead.
