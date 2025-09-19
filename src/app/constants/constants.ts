export const Roles = {
    ADMIN: 'ROLE_ADMIN',
    USER: 'ROLE_USER'
};

export const Permisos = {
    // Permisos de Huéspedes
    HUESPEDES_VER: 'huespedes.ver',
    HUESPEDES_CREAR: 'huespedes.crear',
    HUESPEDES_EDITAR: 'huespedes.editar',
    HUESPEDES_ELIMINAR: 'huespedes.eliminar',
    
    // Permisos de Reservas
    RESERVAS_VER: 'reservas.ver',
    RESERVAS_CREAR: 'reservas.crear',
    RESERVAS_EDITAR: 'reservas.editar',
    RESERVAS_ELIMINAR: 'reservas.eliminar',
    RESERVAS_CHECKIN: 'reservas.checkin',
    RESERVAS_CHECKOUT: 'reservas.checkout',
    
    // Permisos de Habitaciones
    HABITACIONES_VER: 'habitaciones.ver',
    HABITACIONES_CREAR: 'habitaciones.crear',
    HABITACIONES_EDITAR: 'habitaciones.editar',
    HABITACIONES_ELIMINAR: 'habitaciones.eliminar',
    HABITACIONES_CAMBIAR_PRECIOS: 'habitaciones.cambiar_precios',
    HABITACIONES_CAMBIAR_ESTADOS: 'habitaciones.cambiar_estados',
    
    // Permisos de Usuarios
    USUARIOS_VER: 'usuarios.ver',
    USUARIOS_CREAR: 'usuarios.crear',
    USUARIOS_EDITAR: 'usuarios.editar',
    USUARIOS_ELIMINAR: 'usuarios.eliminar',
    
    // Permisos de Reportes
    REPORTES_VER: 'reportes.ver',
    REPORTES_OCUPACION: 'reportes.ocupacion',
    REPORTES_INGRESOS: 'reportes.ingresos'
};

// Mapeo de roles a permisos
export const RolePermisos = {
    [Roles.USER]: [
        // Recepcionista - Huéspedes
        Permisos.HUESPEDES_VER,
        Permisos.HUESPEDES_CREAR,
        Permisos.HUESPEDES_EDITAR,
        
        // Recepcionista - Reservas
        Permisos.RESERVAS_VER,
        Permisos.RESERVAS_CREAR,
        Permisos.RESERVAS_EDITAR,
        Permisos.RESERVAS_CHECKIN,
        Permisos.RESERVAS_CHECKOUT,
        
        // Recepcionista - Habitaciones (solo ver y crear)
        Permisos.HABITACIONES_VER,
        Permisos.HABITACIONES_CREAR
        // Removido: HABITACIONES_EDITAR, HABITACIONES_ELIMINAR, HABITACIONES_CAMBIAR_ESTADOS
    ],
    
    [Roles.ADMIN]: [
        // Gerente - Huéspedes completo
        Permisos.HUESPEDES_VER,
        Permisos.HUESPEDES_CREAR,
        Permisos.HUESPEDES_EDITAR,
        Permisos.HUESPEDES_ELIMINAR,
        
        // Gerente - Reservas completo
        Permisos.RESERVAS_VER,
        Permisos.RESERVAS_CREAR,
        Permisos.RESERVAS_EDITAR,
        Permisos.RESERVAS_ELIMINAR,
        Permisos.RESERVAS_CHECKIN,
        Permisos.RESERVAS_CHECKOUT,
        
        // Gerente - Habitaciones completo
        Permisos.HABITACIONES_VER,
        Permisos.HABITACIONES_CREAR,
        Permisos.HABITACIONES_EDITAR,
        Permisos.HABITACIONES_ELIMINAR,
        Permisos.HABITACIONES_CAMBIAR_PRECIOS,
        Permisos.HABITACIONES_CAMBIAR_ESTADOS,
        
        // Gerente - Usuarios
        Permisos.USUARIOS_VER,
        Permisos.USUARIOS_CREAR,
        Permisos.USUARIOS_EDITAR,
        Permisos.USUARIOS_ELIMINAR,
        
        // Gerente - Reportes
        Permisos.REPORTES_VER,
        Permisos.REPORTES_OCUPACION,
        Permisos.REPORTES_INGRESOS
    ]
};