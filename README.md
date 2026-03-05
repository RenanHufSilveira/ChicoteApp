# 🪢 Chicote App

Aplicação React com animação de chicote controlada via MQTT (Mosquitto).

## Arquitetura

- **Gerente** (`/gerente`): Botão que publica evento no tópico MQTT `chicote/estalar`
- **Usuário** (`/usuario`): Se inscreve no tópico e exibe animação + som ao receber evento
- **Broker**: Mosquitto com WebSocket habilitado na porta 9001

## Setup

### 1. Instalar e configurar Mosquitto

```bash
# Ubuntu/Debian
sudo apt install mosquitto mosquitto-clients

# macOS
brew install mosquitto
```

Adicione ao arquivo de configuração do Mosquitto (`/etc/mosquitto/conf.d/websocket.conf`):

```
listener 1883
listener 9001
protocol websockets
allow_anonymous true
```

Reinicie o Mosquitto:

```bash
sudo systemctl restart mosquitto
```

### 2. Instalar dependências e rodar

```bash
cd whip-app
npm install
npm run dev
```

### 3. Usar

1. Abra `http://localhost:5173` no navegador
2. Abra `/gerente` em uma aba (ou dispositivo do gerente)
3. Abra `/usuario` em outra aba (ou dispositivos dos usuários)
4. Clique em "ESTALAR CHICOTE" na tela do gerente
5. Todos os usuários conectados verão a animação e ouvirão o som

## Configuração do Broker

Se o broker Mosquitto estiver em outro endereço, edite `src/mqtt.js`:

```js
const BROKER_URL = 'ws://SEU_IP:9001'
```

## Som

O som do chicote é gerado programaticamente via Web Audio API, sem necessidade de arquivos externos.
