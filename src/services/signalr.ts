import * as signalR from '@microsoft/signalr'

/**
 * Cliente de SignalR para recibir actualizaciones en tiempo real
 */
class SignalRService {
  private connection: signalR.HubConnection | null = null
  private listeners: Map<string, Set<Function>> = new Map()

  /**
   * Iniciar la conexión con el hub de SignalR
   */
  async start() {
    if (this.connection) {
      console.warn('⚠️ SignalR ya está conectado')
      return
    }

    this.connection = new signalR.HubConnectionBuilder()
      .withUrl('http://10.190.20.230:7251/adminHub')
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Information)
      .build()

    // Manejar eventos de reconexión
    this.connection.onreconnecting((error) => {
      console.warn('🔄 SignalR reconectando...', error)
    })

    this.connection.onreconnected((connectionId) => {
      console.log('✅ SignalR reconectado:', connectionId)
    })

    this.connection.onclose((error) => {
      console.error('❌ SignalR desconectado:', error)
    })

    try {
      await this.connection.start()
      console.log('✅ SignalR conectado')
      this.setupEventHandlers()
    } catch (error) {
      console.error('❌ Error al conectar SignalR:', error)
      throw error
    }
  }

  /**
   * Detener la conexión
   */
  async stop() {
    if (this.connection) {
      await this.connection.stop()
      this.connection = null
      console.log('🛑 SignalR desconectado')
    }
  }

  /**
   * Configurar los manejadores de eventos del servidor
   */
  private setupEventHandlers() {
    if (!this.connection) return

    // Evento: Nueva máquina registrada
    this.connection.on('machine_registered', (data) => {
      console.log('📺 Nueva máquina registrada:', data)
      this.emit('machine_registered', data)
    })

    // Evento: Máquina actualizada
    this.connection.on('machine_updated', (data) => {
      console.log('🔄 Máquina actualizada:', data)
      this.emit('machine_updated', data)
    })

    // Evento: Contenido actualizado
    this.connection.on('content_updated', (data) => {
      console.log('🖼️ Contenido actualizado:', data)
      this.emit('content_updated', data)
    })

    // Evento: Programación actualizada
    this.connection.on('schedule_updated', (data) => {
      console.log('📅 Programación actualizada:', data)
      this.emit('schedule_updated', data)
    })

    // Evento: Notificación administrativa
    this.connection.on('admin_notification', (data) => {
      console.log('🔔 Notificación admin:', data)
      this.emit('admin_notification', data)
    })
  }

  /**
   * Suscribirse a un evento
   */
  on(event: string, callback: Function) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set())
    }
    this.listeners.get(event)!.add(callback)

    // Retornar función para desuscribirse
    return () => {
      this.off(event, callback)
    }
  }

  /**
   * Desuscribirse de un evento
   */
  off(event: string, callback: Function) {
    const callbacks = this.listeners.get(event)
    if (callbacks) {
      callbacks.delete(callback)
    }
  }

  /**
   * Emitir un evento a todos los listeners
   */
  private emit(event: string, data: any) {
    const callbacks = this.listeners.get(event)
    if (callbacks) {
      callbacks.forEach((callback) => callback(data))
    }
  }

  /**
   * Verificar si está conectado
   */
  isConnected(): boolean {
    return this.connection?.state === signalR.HubConnectionState.Connected
  }
}

// Exportar una instancia única (singleton)
export const signalRService = new SignalRService()
