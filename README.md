# Site Delvechio Tech

Site estático de `delvechio.tech` (HTML, CSS e JS, sem etapa de build), servido por nginx.

## Páginas

- `/`: CRM, sites, outras soluções, como funciona, resumo do portfólio, três apoios e quem faz
- `/portfolio/`: trabalhos feitos e em andamento
- `/privacidade/`: política de privacidade do site (a do app Garras fica em `/garras/privacidade/` e é mantida no projeto dele)
- `/diagnostico/`: página principal de conversão, com agenda, formulário e perguntas frequentes
- `/clinicas/`, `/pequenas-empresas/`, `/agente-ia/`: páginas por público e serviço
- `/templates/`: estilos de site e landing page
- `404.html`: página não encontrada

## Outros arquivos

- `styles.css` e `script.js`: visual, menu, animações e eventos de rastreamento
- `nginx.conf`: redirecionamentos, cache, compressão e cabeçalhos
- `llms.txt`, `robots.txt`, `sitemap.xml`: buscadores e IAs
- `docs/tracking-tags.md`: GTM, GA4 e eventos

## Publicação

1. Ao mudar `styles.css` ou `script.js`, atualizar o `?v=` em todos os HTML.
2. Enviar para a branch `main`.
3. Na stack do Portainer, usar "Pull and redeploy".
