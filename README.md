# VixMidiaPlay - React Native App

Um aplicativo React Native criado com Expo para consumir sua API existente.

## 🚀 Funcionalidades

- ✅ Autenticação de usuários
- ✅ Navegação entre telas
- ✅ Consumo de API com Axios
- ✅ Gerenciamento de estado com Context API
- ✅ Armazenamento local com AsyncStorage
- ✅ Interface moderna e responsiva

## 📱 Estrutura do Projeto

```
src/
├── components/     # Componentes reutilizáveis
├── contexts/       # Contextos React (AuthContext)
├── hooks/          # Custom hooks
├── navigation/     # Configuração de navegação
├── screens/        # Telas do aplicativo
├── services/       # Serviços de API
└── utils/          # Utilitários e helpers
```

## 🛠️ Instalação e Configuração

### Pré-requisitos
- Node.js (versão 16 ou superior)
- npm ou yarn
- Expo CLI
- Expo Go app (para testar no dispositivo)

### Passos para executar

1. **Instalar dependências:**
   ```bash
   npm install
   ```

2. **Configurar sua API:**
   - Abra o arquivo `src/services/api.js`
   - Altere a variável `BASE_URL` para a URL da sua API:
   ```javascript
   const BASE_URL = 'https://sua-api.com/api'; // Substitua pela URL da sua API
   ```

3. **Executar o projeto:**
   ```bash
   npm start
   ```

4. **Testar no dispositivo:**
   - Instale o app "Expo Go" no seu celular
   - Escaneie o QR code que aparece no terminal
   - Ou pressione 'w' para abrir no navegador web

## 🔧 Configuração da API

### Endpoints Esperados

O aplicativo espera que sua API tenha os seguintes endpoints:

- `POST /auth/login` - Login do usuário
- `GET /auth/me` - Dados do usuário autenticado
- `GET /users` - Lista de usuários
- `GET /users/:id` - Usuário específico
- `POST /users` - Criar usuário
- `PUT /users/:id` - Atualizar usuário
- `DELETE /users/:id` - Deletar usuário

### Formato de Resposta do Login

```json
{
  "token": "jwt_token_aqui",
  "user": {
    "id": 1,
    "name": "Nome do Usuário",
    "email": "usuario@email.com"
  }
}
```

### Headers de Autenticação

O aplicativo automaticamente adiciona o header de autorização:
```
Authorization: Bearer {token}
```

## 📱 Telas Disponíveis

1. **LoadingScreen** - Tela de carregamento inicial
2. **LoginScreen** - Tela de login com formulário
3. **HomeScreen** - Tela principal após login

## 🎨 Personalização

### Cores do Tema
As cores principais estão definidas nos arquivos de estilo:
- Cor primária: `#6200EE`
- Cor de erro: `#ff4444`
- Fundo: `#f5f5f5`

### Adicionando Novas Telas
1. Crie o arquivo da tela em `src/screens/`
2. Adicione a rota em `src/navigation/AppNavigator.js`
3. Importe e configure a navegação

## 🔒 Segurança

- Tokens são armazenados de forma segura com AsyncStorage
- Interceptors do Axios tratam automaticamente tokens expirados
- Headers de autenticação são adicionados automaticamente

## 📦 Dependências Principais

- **React Native** - Framework principal
- **Expo** - Plataforma de desenvolvimento
- **React Navigation** - Navegação entre telas
- **Axios** - Cliente HTTP para API
- **AsyncStorage** - Armazenamento local

## 🚀 Deploy

### Para Android/iOS
```bash
npx expo build:android
npx expo build:ios
```

### Para Web
```bash
npx expo build:web
```

## 🤝 Contribuição

1. Faça um fork do projeto
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT.

---

**Desenvolvido para consumir sua API existente** 🚀