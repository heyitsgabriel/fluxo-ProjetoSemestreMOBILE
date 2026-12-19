# Fluxo - Aplicativo de Finanças Pessoais

<div align="center">
  <img src="resources/icon.png" alt="Fluxo Logo" width="120" />
  <h1>Fluxo</h1>
  <p>Aplicativo mobile de gestão financeira pessoal</p>

  ![Angular](https://img.shields.io/badge/Angular-20-DD0031?style=flat-square&logo=angular)
  ![Ionic](https://img.shields.io/badge/Ionic-8-3880FF?style=flat-square&logo=ionic)
  ![Capacitor](https://img.shields.io/badge/Capacitor-8-119EFF?style=flat-square&logo=capacitor)
  ![Firebase](https://img.shields.io/badge/Firebase-12-FFCA28?style=flat-square&logo=firebase)
  ![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript)
  ![Platform](https://img.shields.io/badge/Platform-Android-3DDC84?style=flat-square&logo=android)
</div>

---

## 📌 Status do Projeto

Esta versão atual é a versão semi-definitiva onde foi implementado todas as atualizações e a partir de agora apenas será feita correções de possíveis erros ou bugs.

---

## 🚀 Sobre o Aplicativo

O **Fluxo** foi idealizado para ajudar usuários a gerenciar suas finanças pessoais de forma eficaz. Através de uma interface moderna e amigável, o aplicativo permite:

*   Acompanhar despesas diárias de forma simples e categorizada.
*   Planejar orçamentos mensais e controlar gastos.
*   Visualizar a saúde financeira através de estatísticas e gráficos detalhados.
*   Gerenciar múltiplas contas e saldos.

---

## 🔌 Integrações (APIs e Backend)

Para fornecer dados precisos e em tempo real, e garantir a segurança e persistência das informações, o aplicativo utiliza as seguintes integrações:

*   **Firebase (Google)**: Utilizado para backend, autenticação de usuários (e-mail e senha), armazenamento de dados (Firestore) e gerenciamento de perfis. Garante segurança e sincronização em tempo real.
*   **[brapi.dev](https://brapi.dev/)**: Utilizada para consultas de ações, fundos imobiliários e dados do mercado financeiro brasileiro.
*   **[awesomeAPI](https://docs.awesomeapi.com.br/)**: Utilizada para conversão de moedas, cotações de câmbio e criptomoedas.

---

## 👥 Autores

Este projeto foi desenvolvido por:

*   **Gabriel da Silva Rocha**
*   **Lucas da Silva de Moura**
*   **Patrick Ribeiro**

---

## 🛠️ Tecnologias Utilizadas

| Camada | Tecnologia |
|---|---|
| Framework Mobile | Ionic 8 + Angular 20 |
| Runtime Nativo | Capacitor 8 |
| Linguagem | TypeScript 5.9 |
| Backend / Auth | Firebase 12 + AngularFire |
| Geração de PDF | jsPDF + html2canvas |
| Estilização | SCSS |
| Plataforma | Android |

---

## Pré-requisitos

Para executar o projeto localmente, certifique-se de ter instalado:

*   [Node.js](https://nodejs.org/) 18+
*   [Android Studio](https://developer.android.com/studio) com SDK Android instalado
*   [Java JDK](https://www.oracle.com/java/technologies/downloads/) 17+

---

## Instalação e execução

### 1. Clone o repositório

```bash
git clone https://github.com/devlucasmoura/fluxo.git
cd fluxo
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Execute no navegador (desenvolvimento)

```bash
npm start
```

### 4. Gerar e abrir no Android Studio

```bash
ionic build
npx cap sync android
npx cap open android
```

No Android Studio: **Build → Build Bundle(s) / APK(s) → Build APK(s)**

---

## Estrutura do projeto

```
fluxo/
├── src/
│   └── app/
│       └── pages/
│           ├── login/
│           ├── cadastro/
│           ├── home/
│           ├── carteira/
│           ├── adicionar-gasto/
│           ├── adicionar-saldo/
│           ├── statistics/
│           ├── perfil/
│           ├── sobre-nos/ # Nova página institucional
│           └── ...
├── android/          # Projeto Android gerado pelo Capacitor
├── resources/        # Ícones e splash screens
└── capacitor.config.ts
```

---

## Licença

Este projeto foi desenvolvido para fins acadêmicos.

---

<div align="center">
  Desenvolvido por Gabriel da Silva Rocha, Lucas da Silva de Moura e Patrick Ribeiro.
</div>
