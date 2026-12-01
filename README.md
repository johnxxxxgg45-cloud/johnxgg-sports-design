# JOHNXGG SPORTS DESIGN TOOLKIT

Painel web estático para Photopea, em HTML/CSS/JavaScript, sem build ou dependências pagas.

## TEXT · SVG LAB

As dez ferramentas TEXT agora geram SVG com efeitos gráficos reais (profundidade/extrusão em cópias vetoriais, sombra SVG, contorno, gradiente, eco angular, texto em curva, texto em arco, metálico por gradiente e efeito combinado). Cada ferramenta pede texto, fonte, tamanho, cores e parâmetros; o arquivo é enviado ao Photopea como um documento separado. O documento atual permanece intacto. Copie o resultado para sua composição.

**Limite importante:** estes são efeitos SVG renderizados/importados, não Layer Styles nativos editáveis do Photopea. A API pública documenta Live Messaging e scripts, mas não documenta um setter para criar os Layer Styles. Para evitar efeitos falsos, o painel não afirma que altera o estilo nativo da camada selecionada.

## Recursos existentes

- Integração Photopea Live Messaging; leitura de documento e camadas.
- Ferramentas de camadas, PLAYER, PLAYER SHADOW, guias e modelos conforme implementado no painel.
- O painel não declara recorte automático de atleta, filtros fotográficos ou PSDs de templates como concluídos quando não estão implementados.

## Publicar no GitHub Pages

1. Extraia o ZIP e envie o conteúdo da pasta `johnxgg-sports-design` para a raiz do repositório.
2. Em **Settings > Pages**, selecione `Deploy from a branch`, branch `main` e pasta `/ (root)`.
3. Aguarde a publicação HTTPS.
4. Substitua `SEU-USUARIO` em `plugin-config.json` pelo seu usuário GitHub.
5. Abra o site publicado e use o link de abertura no Photopea ou carregue o JSON de configuração no Photopea.

## Integração e limitações

- O plugin usa `window.parent.postMessage`, `app.echoToOE` e Live Messaging do Photopea.
- O envio do SVG abre um documento independente; a cópia para a composição final é feita pelo usuário.
- Teste no Photopea real antes de publicar como versão estável, especialmente no Android.

## Referências oficiais

- https://www.photopea.com/api/plugins
- https://www.photopea.com/api/live
- https://www.photopea.com/learn/scripts
- https://www.photopea.com/learn/layer-styles
