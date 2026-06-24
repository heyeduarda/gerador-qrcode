# 🔳 Gerador de QR Code

Site para criar QR Codes personalizados a partir de qualquer texto ou link — sem cadastro, sem backend e sem etapa de build. Basta abrir o `index.html`.

## Funcionalidades

- Geração de QR Code em tempo real, conforme você digita.
- Tamanho ajustável (120px a 400px).
- Cor do QR Code e cor de fundo personalizáveis.
- Nível de correção de erro configurável (L, M, Q, H), com explicação de cada nível.
- Download do QR Code gerado como imagem PNG.
- Copiar o QR Code direto para a área de transferência.
- Totalmente responsivo (mobile e desktop).

## Tecnologias

- HTML5, CSS3 e JavaScript puro (sem frameworks, sem build step).
- [qrcodejs](https://github.com/davidshimjs/qrcodejs) (vendorizado em `assets/js/vendor`) para a geração do QR Code — biblioteca leve, sem dependências, licença MIT.

## Como rodar

Não há instalação nem build. Para usar localmente:

1. Baixe ou clone este repositório.
2. Abra o arquivo `index.html` diretamente no navegador (duplo clique).

Alternativamente, sirva a pasta com qualquer servidor estático (opcional, útil para evitar peculiaridades de `file://` em alguns navegadores):

```bash
npx serve .
# ou
python -m http.server 8000
```

## Estrutura

```
gerador_QrCode/
├── index.html
├── assets/
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── app.js
│       └── vendor/
│           └── qrcode.min.js
├── LICENSE
└── README.md
```

## Licença

Distribuído sob a licença MIT. Veja [LICENSE](LICENSE) para mais detalhes.
