# FitLab Smart

Aplicação web em React para [DESCREVA EM UMA FRASE O QUE O PROJETO FAZ, ex.: apoiar o acompanhamento nutricional e a escolha de produtos].

## Tecnologias

- [React](https://react.dev/) 19
- [Vite](https://vite.dev/) 8
- [Tailwind CSS](https://tailwindcss.com/) 4
- [Lucide React](https://lucide.dev/) (ícones)
- [Oxlint](https://oxc.rs/docs/guide/usage/linter) (lint)

## Pré-requisitos

- [Node.js](https://nodejs.org/) (versão LTS recomendada)
- npm (já vem com o Node.js)

## Demonstração

[▶ Assistir ao vídeo](docs/Video.mp4)


## Como rodar o projeto

```bash
# 1. Clone o repositório
git clone https://github.com/Dev-JulioO/fitlab-smart.git

# 2. Entre na pasta
cd fitlab-smart

# 3. Instale as dependências
npm install

# 4. Inicie o servidor de desenvolvimento
npm run dev
```

Depois, abra no navegador o endereço exibido no terminal (normalmente `http://localhost:5173`).

## Scripts disponíveis

| Comando           | Descrição                                   |
| ----------------- | ------------------------------------------- |
| `npm run dev`     | Inicia o servidor de desenvolvimento        |
| `npm run build`   | Gera a versão de produção na pasta `dist`   |
| `npm run preview` | Visualiza localmente a build de produção    |
| `npm run lint`    | Executa o Oxlint para checar o código       |

## Estrutura do projeto

```
fitlab-smart/
├── public/              # Arquivos estáticos (favicon, ícones)
├── src/
│   ├── assets/          # Imagens e SVGs
│   ├── data/
│   │   └── produtos.js  # Dados dos produtos
│   ├── lib/
│   │   ├── nutricao.js       # Funções de cálculo/lógica nutricional
│   │   └── nutricao.test.js  # Testes da lógica nutricional
│   ├── App.jsx          # Componente raiz
│   ├── FitLabSmart.jsx  # Componente principal da aplicação
│   ├── config.js        # Configurações
│   ├── main.jsx         # Ponto de entrada
│   └── index.css        # Estilos globais (Tailwind)
├── index.html
├── vite.config.js
└── package.json
```

## Autores

| Nome                                | Matrícula |
| ----------------------------------- | --------- |
| Julio Rodrigues Alves               | 04158882  |
| Osvaldo Marcelo Dos Santos Castro   | 04153974  |

GitHub: [@Dev-JulioO](https://github.com/Dev-JulioO)
