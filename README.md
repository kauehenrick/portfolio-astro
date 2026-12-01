# Portfólio — Kaue Henrick

Portfólio pessoal estático criado com Astro, Tailwind CSS e suporte a inglês, português e
espanhol.

## Desenvolvimento

```bash
pnpm install
pnpm dev
```

Comandos de qualidade e produção:

```bash
pnpm format:check
pnpm lint
pnpm build
pnpm preview
```

## Mockups de projetos

O repositório possui a skill local
[`project-mockups`](skills/project-mockups/SKILL.md) para criar capas de projetos no mesmo
padrão visual do Norea, preservando a interface real.

Ela precisa apenas de uma referência da interface e, opcionalmente, do logo do projeto. Para
um app mobile, ela aplica uma moldura de celular; para dashboard, site ou sistema desktop, uma
janela de navegador. Sem logo, o mockup fica centralizado. Com logo, a marca aparece à esquerda
e a interface à direita.

```bash
# Projeto web/desktop com logo
node skills/project-mockups/scripts/create-project-mockup.mjs \
  --type web \
  --logo /caminho/para/logo.svg \
  --reference /caminho/para/interface.png \
  --output src/assets/project-exemplo-mockup.webp

# App mobile sem logo
node skills/project-mockups/scripts/create-project-mockup.mjs \
  --type mobile \
  --reference /caminho/para/tela.png \
  --output src/assets/project-exemplo-mockup.webp
```

Os arquivos finais têm 1200×800 em WebP. Após gerar o mockup, importe-o em
`src/components/ProjectSection.astro` e valide com `pnpm format:check`, `pnpm lint` e
`pnpm build`.

### Via agente de IA

Envie esta instrução ao agente junto da logo e da referência:

```text
Use a skill local em skills/project-mockups para criar e aplicar o mockup deste projeto.
Logo: /caminho/para/logo.svg
Referência: /caminho/para/interface.png
```

O agente identifica se a referência é mobile ou web/desktop, usa a moldura correta e salva a
imagem final em `src/assets/`.

A skill fica em `skills/`, fora de `src/`, e não é incluída no build de produção.
