# SoundPulse: Web Music Player

[![Licença: MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue.svg)](LICENSE)

Player de música para navegador feito com **HTML, CSS e JavaScript puro**, sem frameworks. As músicas vêm da **API pública do iTunes**: você busca um artista ou uma música e ouve a prévia de 30 segundos de cada faixa.

**▶️ [Testar online](https://ryan-sf-tech.github.io/soundpulse-player/)**

| Tema escuro | Tema claro |
|---|---|
| ![Tema escuro](docs/tema-escuro.jpg) | ![Tema claro](docs/tema-claro.jpg) |

## Funcionalidades

- **Busca em tempo real** na API do iTunes, com espera de 600 ms depois da digitação (debounce) para não disparar uma requisição a cada tecla
- **Controles completos:** play/pause, anterior, próxima, barra de progresso clicável e volume
- **Playlist** com os resultados da busca; clique numa faixa para tocar
- **Favoritos** e **volume** salvos no navegador (`localStorage`)
- **Tema claro e escuro** com variáveis CSS
- **Media Session API:** título, artista e capa aparecem nos controles de mídia do sistema, e as teclas de mídia do teclado funcionam
- Toca a próxima faixa automaticamente quando uma termina
- Textos vindos da API inseridos com `textContent`, nunca interpretados como HTML

## Tecnologias

- HTML5 (elemento `<audio>`)
- CSS3 (variáveis, layout responsivo)
- JavaScript (ES6+, `fetch`, `async/await`)
- [iTunes Search API](https://performance-partners.apple.com/search-api)
- Font Awesome e Google Fonts (Inter)

## Como executar

Não precisa instalar nada: abra o arquivo `index.html` no navegador.

Ou acesse a versão publicada no GitHub Pages: <https://ryan-sf-tech.github.io/soundpulse-player/>

## Estrutura

```
.
├── index.html   # estrutura do player
├── style.css    # estilos e temas claro/escuro
└── script.js    # busca na API, reprodução, favoritos e Media Session
```

## Licença

Distribuído sob a licença MIT. Veja o arquivo [LICENSE](LICENSE).
