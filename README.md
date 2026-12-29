# Encurtador de Links

Encurtador de URLs feito com HTML, CSS e **TypeScript**, usando uma API pública, **gratuita e sem chave** ([da.gd](https://da.gd/help)).

## Funcionalidades

- Encurta links diretamente no navegador (aceita `example.com` ou `https://example.com`)
- Botão para copiar a URL com fallback para navegadores sem Clipboard API
- Atalho `Enter` no campo para encurtar
- Feedback visual de cores:
  - **Verde**: URL encurtada com sucesso
  - **Azul**: URL copiada (botão muda para "Copiado!")
  - **Vermelho**: erro de validação ou da API

## API utilizada

`GET https://da.gd/s?url=<URL codificada>`

Retorna o link encurtado em texto puro, sem necessidade de cadastro, chave ou pagamento, e com suporte a CORS no navegador.

## Como usar

Basta abrir o arquivo `index.html` no navegador.

## Desenvolvimento

O código-fonte fica em `script.ts` e é compilado para `script.js` (arquivo carregado pelo `index.html`).

```bash
npm install
npm run build      # compila script.ts -> script.js
npm run watch      # recompila automaticamente a cada alteração
```

## Estrutura

- `index.html` — página e campos de interação
- `style.css` — estilos e cores dos estados de feedback
- `script.ts` — lógica em TypeScript (validação, chamada à API, cópia e estados visuais)
- `script.js` — arquivo compilado a partir do TypeScript
