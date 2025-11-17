// // ============================================
// // TIPOS PARA EL SISTEMA DE CARTELERÍA DIGITAL
// // ============================================

// export interface Maquina {
//   mqnId: number
//   mqnNmb: string
//   mqnIp: string
//   mqnStatus?: string
//   lastConnection?: string
//   grpId?: number
//   grupo?: Grupo
// }

// export interface Placa {
//   plcId: number
//   plcNmb: string
//   plcPath: string
//   plcType?: string
//   plcDuration?: number
//   plcSize?: number
//   createdAt?: string
// }

// export interface Grupo {
//   grpId: number
//   grpNmb: string
//   servicio?: string
//   form_Width?: number
//   form_Height?: number
//   maquinas?: Maquina[]
//   programaciones?: Programacion[]
// }

// export interface Programacion {
//   prgId: number
//   prgNmb: string
//   grpId: number
//   tprId: number
//   grupo?: Grupo
//   tipoProgramacion?: TipoProgramacion
//   proyPlacas?: ProyPlaca[]
// }

// export interface TipoProgramacion {
//   tprId: number
//   tprNmb: string
//   tprDescription?: string
// }

// export interface ProyPlaca {
//   prpId: number
//   prgId: number
//   plcId: number
//   prpOrder?: number
//   prpDuration?: number
//   programacion?: Programacion
//   placa?: Placa
// }

// // ============================================
// // RESPUESTAS DE LA API
// // ============================================

// export interface ApiResponse<T> {
//   success: boolean
//   data: T
//   count?: number
//   message?: string
// }

// export interface ApiError {
//   success: false
//   message: string
//   error?: string
// }

// // ============================================
// // TIPOS PARA FORMULARIOS
// // ============================================

// export interface MaquinaFormData {
//   mqnNmb: string
//   mqnIp: string
//   grpId?: number
// }

// export interface PlacaFormData {
//   plcNmb: string
//   plcPath: string
//   plcType?: string
//   plcDuration?: number
// }

// export interface GrupoFormData {
//   grpNmb: string
//   servicio?: string
//   form_Width?: number
//   form_Height?: number
// }

// export interface ProgramacionFormData {
//   prgNmb: string
//   grpId: number
//   tprId: number
// }

// ============================================
// TIPOS PARA EL SISTEMA DE CARTELERÍA DIGITAL
// ============================================

export interface Maquina {
  maquinaNmb: string // 👈 Cambio: era mqnNmb
  esKiosco: boolean
  volumen: number | null
  // Campos adicionales que podrían venir
  mqnId?: number
  mqnIp?: string
  mqnStatus?: string
  lastConnection?: string
  grpId?: number
  grupo?: Grupo
}

export interface Placa {
  plcId: number
  plcNmb: string
  plcPath: string
  plcType?: string
  plcDuration?: number
  plcSize?: number
  createdAt?: string
}

export interface Grupo {
  grpId: number
  grpNmb: string
  servicio?: string
  form_Width?: number
  form_Height?: number
  maquinas?: Maquina[]
  programaciones?: Programacion[]
}

export interface Programacion {
  prgId: number
  prgNmb: string
  grpId: number
  tprId: number
  grupo?: Grupo
  tipoProgramacion?: TipoProgramacion
  proyPlacas?: ProyPlaca[]
}

export interface TipoProgramacion {
  tprId: number
  tprNmb: string
  tprDescription?: string
}

export interface ProyPlaca {
  prpId: number
  prgId: number
  plcId: number
  prpOrder?: number
  prpDuration?: number
  programacion?: Programacion
  placa?: Placa
}

// ============================================
// RESPUESTAS DE LA API
// ============================================

export interface ApiResponse<T> {
  success: boolean
  data: T
  count?: number
  message?: string
}

export interface ApiError {
  success: false
  message: string
  error?: string
}

// ============================================
// TIPOS PARA FORMULARIOS
// ============================================

export interface MaquinaFormData {
  maquinaNmb: string
  esKiosco?: boolean
  volumen?: number
}

export interface PlacaFormData {
  plcNmb: string
  plcPath: string
  plcType?: string
  plcDuration?: number
}

export interface GrupoFormData {
  grpNmb: string
  servicio?: string
  form_Width?: number
  form_Height?: number
}

export interface ProgramacionFormData {
  prgNmb: string
  grpId: number
  tprId: number
}
