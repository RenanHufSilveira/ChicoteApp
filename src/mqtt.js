import mqtt from 'mqtt'

const BROKER_URL = 'wss://test.mosquitto.org:8081/mqtt'

// Tópicos
const TOPIC_WHIP_ALL = 'chicote/estalar/todos'
const TOPIC_WHIP_USER = 'chicote/estalar/usuario' // + /{userId}
const TOPIC_PRESENCE = 'chicote/presenca'
const TOPIC_PO_ONLINE = 'chicote/po/online'

export function createManagerClient({ onPresence }) {
  const client = mqtt.connect(BROKER_URL, {
    clientId: `gerente_${Math.random().toString(16).slice(2, 10)}`,
    clean: true,
    reconnectPeriod: 3000
  })

  client.on('connect', () => {
    client.subscribe(TOPIC_PRESENCE, { qos: 1 })
  })

  client.on('message', (topic, message) => {
    if (topic === TOPIC_PRESENCE) {
      try {
        const data = JSON.parse(message.toString())
        if (data.type === 'heartbeat' && onPresence) {
          onPresence(data)
        }
      } catch {}
    }
  })

  return client
}

export function publishPoOnline(client) {
  client.publish(TOPIC_PO_ONLINE, JSON.stringify({
    action: 'po_online',
    timestamp: Date.now()
  }), { qos: 1 })
}

export function publishWhipAll(client) {
  client.publish(TOPIC_WHIP_ALL, JSON.stringify({
    action: 'whip',
    target: 'all',
    timestamp: Date.now()
  }), { qos: 1 })
}

export function publishWhipUser(client, userId) {
  client.publish(`${TOPIC_WHIP_USER}/${userId}`, JSON.stringify({
    action: 'whip',
    target: userId,
    timestamp: Date.now()
  }), { qos: 1 })
}

export function createUserClient({ userId, userName, onWhip, onPoOnline }) {
  const client = mqtt.connect(BROKER_URL, {
    clientId: `user_${userId}`,
    clean: true,
    reconnectPeriod: 3000
  })

  let heartbeatInterval = null

  const sendHeartbeat = () => {
    if (client.connected) {
      client.publish(TOPIC_PRESENCE, JSON.stringify({
        type: 'heartbeat',
        userId,
        userName,
        timestamp: Date.now()
      }), { qos: 1 })
    }
  }

  client.on('connect', () => {
    client.subscribe(TOPIC_WHIP_ALL, { qos: 1 })
    client.subscribe(`${TOPIC_WHIP_USER}/${userId}`, { qos: 1 })
    client.subscribe(TOPIC_PO_ONLINE, { qos: 1 })

    sendHeartbeat()
    heartbeatInterval = setInterval(sendHeartbeat, 15000)
  })

  client.on('message', (topic, message) => {
    try {
      const data = JSON.parse(message.toString())
      if (data.action === 'whip' && onWhip) {
        onWhip(data)
      }
      if (data.action === 'po_online' && onPoOnline) {
        onPoOnline(data)
      }
    } catch {}
  })

  client.on('close', () => {
    if (heartbeatInterval) clearInterval(heartbeatInterval)
  })

  client._heartbeatInterval = heartbeatInterval

  return client
}

export { BROKER_URL }
