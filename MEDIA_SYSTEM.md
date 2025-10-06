# Sistema de Mídia Mista - VixMidiaPlay

## Visão Geral

O VixMidiaPlay agora suporta múltiplos tipos de mídia em sua playlist:
- **Vídeos** (MP4, AVI, MOV, WMV, FLV, WebM)
- **Imagens/Fotos** (JPG, JPEG, PNG, GIF, BMP, WebP)
- **Conteúdo HTML** (URLs externas com conteúdo personalizado)
- **Telas Personalizadas** (Conteúdo HTML em tela cheia)

## Estrutura dos Dados de Mídia

O array `deviceData.panel.medias` deve conter objetos com a seguinte estrutura:

```javascript
{
  "url": "http://exemplo.com/arquivo.mp4",     // URL da mídia (obrigatório)
  "type": "video",                            // Tipo explícito (opcional)
  "duration": 10000,                          // Duração em ms para imagens/HTML (opcional)
  "title": "Título da mídia",                 // Título (opcional)
  "description": "Descrição da mídia"         // Descrição (opcional)
}
```

## Tipos de Mídia Suportados

### 1. Vídeos
```javascript
{
  "url": "http://servidor.com/video.mp4",
  "type": "video"  // Opcional - detectado automaticamente pela extensão
}
```

### 2. Imagens
```javascript
{
  "url": "http://servidor.com/imagem.jpg",
  "type": "image",     // Opcional - detectado automaticamente
  "duration": 15000    // Duração em ms (padrão: 10 segundos)
}
```

### 3. Fotos (equivalente a imagens)
```javascript
{
  "url": "http://servidor.com/foto.png",
  "type": "photo",     // Mapeado automaticamente para 'image'
  "duration": 12000    // Duração em ms (padrão: 10 segundos)
}
```

### 4. Conteúdo HTML
```javascript
{
  "url": "https://site-externo.com/conteudo-personalizado",
  "type": "html",      // Recomendado para URLs sem extensão
  "duration": 20000    // Duração em ms (padrão: 15 segundos)
}
```

### 5. Telas Personalizadas
```javascript
{
  "url": "https://dashboard.empresa.com/tela-personalizada",
  "type": "custom_screen", // Conteúdo HTML em tela cheia
  "duration": 25000       // Duração em ms (padrão: 15 segundos)
}
```

## Detecção Automática de Tipo

Se o campo `type` não for fornecido, o sistema detecta automaticamente baseado na extensão do arquivo:

- **Vídeos**: `.mp4`, `.avi`, `.mov`, `.wmv`, `.flv`, `.webm`
- **Imagens**: `.jpg`, `.jpeg`, `.png`, `.gif`, `.bmp`, `.webp`
- **HTML**: URLs sem extensão ou que não correspondem aos tipos acima

**Mapeamentos especiais:**
- `photo` → `image` (tratados de forma idêntica)
- `custom_screen` → renderizado como HTML em tela cheia

## Funcionalidades

### Barras de Progresso
- **Imagens** e **HTML**: Exibem uma barra de progresso animada na parte inferior
- **Vídeos**: Usam o controle nativo do player de vídeo

### Durações Personalizadas
- **Imagens**: Duração padrão de 10 segundos (configurável via `duration`)
- **HTML**: Duração padrão de 15 segundos (configurável via `duration`)
- **Vídeos**: Duração natural do arquivo de vídeo

### Tratamento de Erros
- Exibe mensagem de erro para tipos de mídia não suportados
- Logs detalhados para debugging
- Fallback para tipo "video" em caso de detecção incerta

## Exemplo de Playlist Mista

```javascript
{
  "panel": {
    "medias": [
      {
        "url": "http://servidor.com/video-promocional.mp4",
        "type": "video",
        "title": "Vídeo Promocional"
      },
      {
        "url": "http://servidor.com/banner-oferta.jpg",
        "type": "image",
        "duration": 8000,
        "title": "Banner de Oferta"
      },
      {
        "url": "http://servidor.com/foto-produto.png",
        "type": "photo",
        "duration": 10000,
        "title": "Foto do Produto"
      },
      {
        "url": "https://dashboard-personalizado.com/widget-clima",
        "type": "html",
        "duration": 12000,
        "title": "Widget do Clima"
      },
      {
        "url": "https://empresa.com/dashboard-vendas",
        "type": "custom_screen",
        "duration": 20000,
        "title": "Dashboard de Vendas"
      },
      {
        "url": "http://servidor.com/outro-video.mp4",
        "type": "video"
      }
    ]
  }
}
```

## Componentes Principais

### MediaPlayer
- **Localização**: `src/components/MediaPlayer.js`
- **Função**: Renderiza diferentes tipos de mídia baseado no tipo detectado
- **Props**:
  - `mediaItem`: Objeto com dados da mídia
  - `onMediaEnd`: Callback chamado quando a mídia termina
  - `autoPlay`: Se deve iniciar automaticamente
  - `screenData`: Dimensões da tela

### PlaylistScreen
- **Localização**: `src/screens/PlaylistScreen.js`
- **Função**: Gerencia a playlist e alternância entre mídias
- **Modificações**: Atualizado para usar `MediaPlayer` em vez de `VideoPlayer`

## Dependências Adicionais

- **react-native-webview**: Para renderizar conteúdo HTML
  ```bash
  npm install react-native-webview
  ```

## Notas Técnicas

1. **URLs Locais**: URLs com `localhost:4000` são automaticamente convertidas para `10.0.10.17:4000`
2. **Animações**: Barras de progresso usam a API `Animated` do React Native
3. **Responsividade**: Todos os tipos de mídia se adaptam às dimensões da tela
4. **Performance**: Timers são limpos adequadamente para evitar vazamentos de memória

## Troubleshooting

### Mídia não carrega
1. Verifique se a URL está acessível
2. Confirme se o tipo de arquivo é suportado
3. Para HTML, verifique se o site permite embedding

### Duração incorreta
1. Para imagens/HTML, defina explicitamente o campo `duration`
2. Valores em milissegundos (1000ms = 1 segundo)

### Tipo não detectado
1. Adicione o campo `type` explicitamente
2. Verifique se a extensão do arquivo está correta na URL