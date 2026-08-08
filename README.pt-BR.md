# Editorial Blog and CMS / HTML

[Read in English](./README.md)

[![Licença: MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-blue.svg)](./LICENSE) ![Grátis](https://img.shields.io/badge/pre%C3%A7o-gr%C3%A1tis-brightgreen)

Uma publicação com os dois lados, feita em HTML puro, JavaScript sem framework e Tailwind CSS v4: o site que o leitor vê e a redação que o produz. O leitor tem home com destaque, posts cujo corpo é montado a partir de blocos de conteúdo, arquivos por categoria e por autor, busca que mostra o trecho encontrado, arquivo por mês com nuvem de tags e comentários aninhados. A redação tem um CMS com editor de blocos (parágrafo, subtítulo, citação, lista, imagem, código) com reordenação e prévia ao vivo, aba de SEO com simulação do resultado de busca, agendamento, moderação de comentários, biblioteca de mídia, categorias e autores. Dez textos completos vêm como dados iniciais, persistidos no `localStorage`, então nada depende de backend.

Demonstração ao vivo: https://template.dev.br/preview/blog-html/

## Páginas incluídas

18 telas, cobrindo o site público e a área autenticada:

- Home: texto em destaque, últimos artigos, cards de categoria, mais lidos, nuvem de tags e formulário da newsletter
- Post: capa, corpo renderizado a partir dos blocos, tempo de leitura, box do autor, tags, textos relacionados e formulário de comentário aninhado
- Categoria: arquivo filtrado por categoria, com paginação e o seletor de categorias
- Autor: bio, links, estatísticas de leitura e tudo que o autor publicou
- Busca: resultados com o trecho encontrado em destaque, mais temas sugeridos
- Arquivo: todos os textos publicados agrupados por mês, com filtro por tag
- Sobre: o que é a publicação, como ela apura, a redação e os números abertos
- Contato: formulário validado com seletor de assunto e a política de correção
- Login e Registro: telas de autenticação isoladas
- Dashboard: leituras acumuladas, posts no mês, comentários pendentes, assinantes, gráficos de leituras e assinantes, mais lidos, agendados e a fila de moderação
- Posts: lista com filtros por status, categoria e autor, busca, e ações rápidas de publicar, destacar e excluir
- Editor de post: quatro abas (conteúdo, publicação, SEO, prévia) com o editor de blocos, tags, capa, agendamento e simulação do resultado de busca
- Categorias: CRUD com cor e contagem de posts
- Comentários: fila de moderação com aprovar, recusar, marcar como spam e excluir
- Mídia: grade da biblioteca com filtro por tipo, busca, drawer de detalhe e cópia da URL
- Autores: CRUD com função, bio, links e estatísticas de leitura por autor
- Configurações: perfil, dados da publicação, notificações, tema e idioma
- Not found: página 404

## Stack

- HTML5 e módulos JavaScript sem framework
- Tailwind CSS v4, compilado com a CLI do Tailwind (a saída está versionada)
- ApexCharts carregado por CDN no dashboard
- Persistência em `localStorage` para todo o domínio e para a sessão
- PWA instalável: web manifest e service worker offline-first
- i18n no cliente, lendo dicionários JSON de `assets/i18n/` (en, es, pt-BR)
- Vite 6 como servidor de desenvolvimento opcional, com hot reload

## Requisitos

Um navegador atual já basta para abrir as páginas. Node.js 18 ou mais novo só é necessário para o ferramental opcional (servidor de desenvolvimento e recompilação do CSS).

## Como rodar

```bash
npx serve .
# ou: python -m http.server
```

Abrir os arquivos `.html` direto do disco quase sempre funciona, mas o seletor de idioma carrega os dicionários JSON com `fetch()` e o service worker exige HTTP, então subir um servidor local é o caminho confiável.

Para desenvolvimento com hot reload:

```bash
npm install
npm run dev
```

Credenciais de demonstração (só no cliente):

- `redacao@blog.com` / `demo123`

Qualquer e-mail e senha não vazios entram; o par acima é a conta sugerida na tela de login e a dona dos dados de exemplo.

## Build de produção

```bash
npm run build   # recompila a folha de estilo minificada
```

O CSS compilado está versionado, então esse passo só é necessário depois de mexer nos estilos ou no markup. Para publicar, copie a pasta para qualquer host estático.

## Estrutura do projeto

```
assets/
├── css/               app.css (entrada do Tailwind) e o tailwind.css compilado
├── i18n/              en.json, es.json, pt-BR.json
└── js/                auth.js, data.js, bl.js, layout.js, i18n.js, icons.js, pwa.js
*.html                 as páginas
sw.js, manifest.webmanifest, pwa-*.png
```

## Tema e personalização

O Tailwind CSS v4 é configurado em CSS, não em arquivo JavaScript. A folha de estilo importa o Tailwind, declara a variante dark e define os tokens de design dentro de `@theme`: a fonte Outfit, breakpoints extras e a rampa da cor da marca (`--color-brand-25` até `--color-brand-950`). Os tokens semânticos de superfície usam o prefixo `--tx-`. O modo escuro é uma classe no elemento raiz, alternada em tempo de execução e persistida. As cores das categorias são dados, então acrescentar uma categoria é mudança de dado, não de template.

## Internacionalização

Três idiomas ficam em `assets/i18n/`. O `assets/js/i18n.js` busca o dicionário JSON, traduz cada nó `[data-i18n]` e guarda a escolha no `localStorage`. Como usa `fetch()`, as páginas precisam ser servidas por HTTP, não abertas direto do disco. Datas e contagens de leitura são formatadas conforme o idioma.

## O mesmo sistema em outras stacks

O mesmo sistema existe em cinco stacks, todas com as mesmas telas e a mesma identidade visual, e todas gratuitas:

- React 19: https://github.com/danilo62x/blog-react
- Vue 3.5: https://github.com/danilo62x/blog-vue3
- Angular 19: https://github.com/danilo62x/blog-angular
- Laravel 11 + Blade: https://github.com/danilo62x/blog-laravel

O catálogo completo de templates gratuitos e pagos está em https://template.dev.br

## Apoie o projeto

Este template é gratuito e licenciado sob MIT. Se ele te poupar tempo, você pode apoiar o trabalho com uma doação em https://template.dev.br/doar?template=blog-html

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
