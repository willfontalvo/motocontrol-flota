/**
 * MotoControl Firebase & Storage Manager
 * Allows working with LocalStorage by default and seamlessly connects
 * to Firebase Firestore / Realtime DB when user provides their Firebase credentials.
 */

// Default Seed Data with Motocarro Colors (Azul / Salmón), Cédulas, Spare Parts & Maintenance Types
const DEFAULT_INITIAL_DATA = {
  vehicles: [],
  transactions: [],
  maintenanceOrders: [],
  documents: [],
  accounts: [],
  spareParts: [],
  partUsages: [],
  equipmentReports: [],
  auditLogs: [],
  maintenanceTypes: [
    {
      id: 'mt-aceite',
      name: 'Cambio de Aceite de Motor',
      classification: 'Preventivo',
      controlType: 'dias',
      frequencyDays: 30, // Cada 30 días
      frequencyKm: 3000,
      estLabor: 15000,
      desc: 'Cambio de aceite 4T y limpieza de filtro'
    },
    {
      id: 'mt-frenos',
      name: 'Mantenimiento de Frenos',
      classification: 'Preventivo',
      controlType: 'dias',
      frequencyDays: 60, // Cada 60 días
      frequencyKm: 6000,
      estLabor: 25000,
      desc: 'Revisión y graduación de bandas, zapatas y líquido DOT4'
    },
    {
      id: 'mt-general',
      name: 'Revisión Preventiva General',
      classification: 'Preventivo',
      controlType: 'dias',
      frequencyDays: 90, // Cada 90 días (3 meses)
      frequencyKm: 10000,
      estLabor: 40000,
      desc: 'Ajuste general de chasis, tornillería, bujía y carburación'
    },
    {
      id: 'mt-arrastre',
      name: 'Kit de Arrastre y Transmisión',
      classification: 'Preventivo',
      controlType: 'dias',
      frequencyDays: 180, // Cada 180 días (6 meses)
      frequencyKm: 15000,
      estLabor: 35000,
      desc: 'Tensión y lubricación de cadena, piñones y crucetas'
    },
    {
      id: 'mt-llantas',
      name: 'Cambio de Llantas',
      classification: 'Preventivo',
      controlType: 'dias',
      frequencyDays: 365, // Hasta 365 días (1 año)
      frequencyKm: 25000,
      estLabor: 20000,
      desc: 'Reemplazo de llantas por desgaste, alineación y balanceo'
    }
  ],
  settings: {
    alertEmails: '',
    emailAlertsEnabled: true,
    notifyDaysBefore: [30, 15, 5, 1],
    notifyMaintDaysBefore: [5, 2]
  }
};

window.MotoData = {
  db: null,
  isFirebaseActive: false,
  data: JSON.parse(JSON.stringify(DEFAULT_INITIAL_DATA)),

  init() {
    if (window.AuthManager && typeof window.AuthManager.initSecurity === 'function') {
      window.AuthManager.initSecurity();
    }
    const curUser = window.AuthManager ? window.AuthManager.getCurrentUser() : null;
    if (curUser) {
      this.loadFromLocal();
    } else {
      this.data = JSON.parse(JSON.stringify(DEFAULT_INITIAL_DATA));
    }
    this.checkSavedFirebaseConfig();
  },

  getCleanData() {
    if (!this.data || typeof this.data !== 'object' || Array.isArray(this.data)) {
      this.loadFromLocal();
    }
    if (!this.data || typeof this.data !== 'object') {
      this.data = JSON.parse(JSON.stringify(DEFAULT_INITIAL_DATA));
    }
    if (!Array.isArray(this.data.vehicles)) this.data.vehicles = [];
    if (!Array.isArray(this.data.transactions)) this.data.transactions = [];
    if (!Array.isArray(this.data.maintenanceOrders)) this.data.maintenanceOrders = [];
    if (!Array.isArray(this.data.documents)) this.data.documents = [];
    if (!Array.isArray(this.data.accounts)) this.data.accounts = [];
    if (!Array.isArray(this.data.spareParts)) this.data.spareParts = [];
    if (!Array.isArray(this.data.partUsages)) this.data.partUsages = [];
    if (!Array.isArray(this.data.equipmentReports)) this.data.equipmentReports = [];
    if (!Array.isArray(this.data.auditLogs)) this.data.auditLogs = [];
    if (!Array.isArray(this.data.maintenanceTypes) || this.data.maintenanceTypes.length === 0) {
      this.data.maintenanceTypes = JSON.parse(JSON.stringify(DEFAULT_INITIAL_DATA.maintenanceTypes));
    }
    if (!this.data.settings || typeof this.data.settings !== 'object') {
      this.data.settings = JSON.parse(JSON.stringify(DEFAULT_INITIAL_DATA.settings));
    }
    return this.data;
  },

  getActor() {
    const u = window.AuthManager ? window.AuthManager.getCurrentUser() : null;
    if (!u) return { name: 'Sistema', email: '', roleKey: 'owner', role: 'Sistema' };
    return {
      name: u.name || u.username || u.email || 'Usuario',
      email: u.email || '',
      roleKey: u.roleKey || 'operator',
      role: u.role || 'Usuario'
    };
  },

  getWorkspaceId() {
    if (window.AuthManager && typeof window.AuthManager.getActiveWorkspaceId === 'function') {
      return window.AuthManager.getActiveWorkspaceId() || 'primary';
    }
    return 'primary';
  },

  _getLocalDataKey(wsId) {
    const id = wsId || this.getWorkspaceId();
    return id === 'primary' ? 'motocontrol_data' : ('motocontrol_data_' + id);
  },

  _getCleanFlagKey(wsId) {
    const id = wsId || this.getWorkspaceId();
    return id === 'primary' ? 'motocontrol_clean_v5' : ('motocontrol_clean_' + id);
  },

  _getFleetDocRef(wsId) {
    if (!this.db) return null;
    const id = wsId || this.getWorkspaceId();
    if (id === 'primary') {
      return this.db.collection('motocontrol_app').doc('fleet_data');
    }
    return this.db.collection('motocontrol_workspaces').doc(id).collection('data').doc('fleet_data');
  },

  canDo(perm) {
    if (!window.AuthManager || typeof window.AuthManager.can !== 'function') return { ok: true };
    const allowed = window.AuthManager.can(perm);
    if (allowed) return { ok: true };
    const msgs = {
      delete: 'Permiso denegado: no tienes permiso para eliminar registros en esta flota.',
      edit: 'Permiso denegado: no tienes permiso para editar registros en esta flota.',
      create: 'Permiso denegado: no tienes permiso para registrar nuevos movimientos.',
      manage_fleet: 'Permiso denegado: no tienes permiso para administrar motocarros y conductores.',
      manage_accounts: 'Permiso denegado: no tienes permiso para gestionar cuentas bancarias ni transferencias.',
      manage_inventory: 'Permiso denegado: no tienes permiso para gestionar inventario y repuestos.',
      manage_users: 'Permiso denegado: solo el Administrador Principal puede gestionar colaboradores y permisos.',
      reset_db: 'Permiso denegado: solo el Administrador Principal puede restablecer la base de datos.',
      firebase_config: 'Permiso denegado: solo el Administrador Principal puede cambiar la configuración de Firebase.'
    };
    return { ok: false, message: msgs[perm] || 'No tienes permiso para realizar esta acción.' };
  },

  getNowLocalTimestamp() {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mi = String(d.getMinutes()).padStart(2, '0');
    const ss = String(d.getSeconds()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
  },

  logAudit(action, moduleName, detail, skipPersist = false) {
    try {
      const data = this.getCleanData();
      if (!Array.isArray(data.auditLogs)) data.auditLogs = [];
      const actor = this.getActor();
      data.auditLogs.unshift({
        id: 'aud-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        timestamp: this.getNowLocalTimestamp(),
        userName: actor.name,
        userEmail: actor.email,
        userRole: actor.role,
        roleKey: actor.roleKey,
        action: action,
        module: moduleName,
        detail: detail
      });
      if (data.auditLogs.length > 300) data.auditLogs = data.auditLogs.slice(0, 300);
      if (!skipPersist) this.persist();
    } catch (e) {}
  },

  getAuditLogs() {
    const data = this.getCleanData();
    return data.auditLogs || [];
  },

  async onAuthenticatedLogin(user) {
    this.data = JSON.parse(JSON.stringify(DEFAULT_INITIAL_DATA));
    this.loadFromLocal();
    if (this.db) {
      await this.syncWithFirestore();
    }
    this.logAudit('Inicio de sesión', 'Seguridad', `Ingresó ${user?.name || user?.email || 'usuario'} (${user?.role || ''})`);
    window.dispatchEvent(new CustomEvent('motocontrol-data-updated'));
    window.dispatchEvent(new CustomEvent('motocontrol-render-dashboard'));
  },

  onLogout() {
    this.data = JSON.parse(JSON.stringify(DEFAULT_INITIAL_DATA));
    window.dispatchEvent(new CustomEvent('motocontrol-data-updated'));
  },

  loadFromLocal() {
    try {
      const wsId = this.getWorkspaceId();
      const CLEAN_FLAG = this._getCleanFlagKey(wsId);
      const DATA_KEY = this._getLocalDataKey(wsId);
      const stored = localStorage.getItem(DATA_KEY);
      const isCleaned = localStorage.getItem(CLEAN_FLAG) === 'true';

      let containsLegacyDemo = false;
      if (stored && wsId === 'primary' && !isCleaned) {
        try {
          const parsed = JSON.parse(stored);
          const demoPlates = ['MCT-305', 'MCT-218', 'MCT-402', 'MCT-514', 'MCT-109', 'MCT-611'];
          const hasDemoVehicles = parsed.vehicles && parsed.vehicles.some(v => demoPlates.includes(v.plate));
          const hasDemoOrders = parsed.maintenanceOrders && parsed.maintenanceOrders.some(o => demoPlates.includes(o.plate));
          const hasDemoDocs = parsed.documents && parsed.documents.some(d => demoPlates.includes(d.plate));
          const hasDemoAccounts = parsed.accounts && parsed.accounts.some(a => [5120000, 2480000, 1150000].includes(a.balance));
          const hasOldDefaultAccounts = parsed.accounts && parsed.accounts.some(a =>
            ['acc-1', 'acc-2', 'acc-3'].includes(a.id) &&
            ['Caja Efectivo', 'Nequi Flota', 'Bancolombia Ahorros'].includes(a.name)
          );

          if (hasDemoVehicles || hasDemoOrders || hasDemoDocs || hasDemoAccounts) {
            containsLegacyDemo = true;
          }
          if (!containsLegacyDemo && hasOldDefaultAccounts) {
            parsed.accounts = parsed.accounts.filter(a =>
              !(['acc-1', 'acc-2', 'acc-3'].includes(a.id) &&
                ['Caja Efectivo', 'Nequi Flota', 'Bancolombia Ahorros'].includes(a.name))
            );
            localStorage.setItem(DATA_KEY, JSON.stringify(parsed));
          }
        } catch (e) {
          containsLegacyDemo = true;
        }
      }

      if (!isCleaned || containsLegacyDemo || !stored) {
        this.data = JSON.parse(JSON.stringify(DEFAULT_INITIAL_DATA));
        localStorage.setItem(DATA_KEY, JSON.stringify(this.data));
        localStorage.setItem(CLEAN_FLAG, 'true');
      } else {
        this.data = JSON.parse(stored);
        if (!this.data.vehicles) this.data.vehicles = [];
        if (!this.data.transactions) this.data.transactions = [];
        if (!this.data.maintenanceOrders) this.data.maintenanceOrders = [];
        if (!this.data.documents) this.data.documents = [];
        if (!this.data.accounts) this.data.accounts = [];
        if (!this.data.spareParts) this.data.spareParts = [];
        if (!this.data.partUsages) this.data.partUsages = [];
        if (!this.data.auditLogs) this.data.auditLogs = [];
        if (!this.data.maintenanceTypes || this.data.maintenanceTypes.length === 0) {
          this.data.maintenanceTypes = JSON.parse(JSON.stringify(DEFAULT_INITIAL_DATA.maintenanceTypes));
        }
        if (!this.data.settings) {
          this.data.settings = JSON.parse(JSON.stringify(DEFAULT_INITIAL_DATA.settings));
        }
        this.reconcileAccountBalances(false);
    this.reconcileVehicleWorkshopStatus();
      }
    } catch (e) {
      this.data = JSON.parse(JSON.stringify(DEFAULT_INITIAL_DATA));
    }
  },

  saveToLocal() {
    if (window.AuthManager && !window.AuthManager.getCurrentUser()) return;
    try {
      localStorage.setItem(this._getLocalDataKey(), JSON.stringify(this.data));
      localStorage.setItem(this._getCleanFlagKey(), 'true');
    } catch (e) {
      console.error('Error saving local data:', e);
    }
  },

  checkSavedFirebaseConfig() {
    try {
      const defaultConfig = {
        apiKey: "AIzaSyD2JAuU8IlGMwWC-XniKF-7JKBY1Nm6NiY",
        authDomain: "motocontrol-flota.firebaseapp.com",
        projectId: "motocontrol-flota",
        storageBucket: "motocontrol-flota.firebasestorage.app",
        messagingSenderId: "790738974246",
        appId: "1:790738974246:web:113b64310f1f12af70d8e7"
      };

      let config = defaultConfig;
      const fbConfigStr = localStorage.getItem('motocontrol_firebase_config');
      if (fbConfigStr) {
        try {
          config = JSON.parse(fbConfigStr);
          if (config.authDomain && config.authDomain.endsWith('.cor')) {
            config.authDomain = config.authDomain.replace(/\.cor$/i, '.com');
            localStorage.setItem('motocontrol_firebase_config', JSON.stringify(config));
          }
        } catch (e) {}
      } else {
        localStorage.setItem('motocontrol_firebase_config', JSON.stringify(defaultConfig));
      }

      if (config && config.apiKey && config.projectId) {
        this.initFirebase(config);
      }
    } catch (e) {
      console.warn('Firebase config error:', e);
    }
  },

  async initFirebase(config) {
    if (!window.firebase) {
      console.warn('Firebase SDK not loaded.');
      this.updateConnectionStatus(false, 'SDK de Firebase no cargado en la página');
      return { success: false, error: 'El SDK de Firebase no está disponible en la página' };
    }
    try {
      // Si ya existía una app inicializada, la cerramos limpiamente para recargar credenciales
      if (firebase.apps && firebase.apps.length > 0) {
        await Promise.all(firebase.apps.map(app => app.delete().catch(() => {})));
      }
      firebase.initializeApp(config);
      this.firebaseConfig = config;
      this.db = firebase.firestore();
      this.auth = (typeof firebase.auth === 'function') ? firebase.auth() : null;

      // Habilitar long polling automático para sortear restricciones de red o proxies en Windows
      try {
        this.db.settings({ experimentalAutoDetectLongPolling: true });
      } catch (se) {}

      // Sincronizar seguridad (usuarios/roles) primero siempre
      if (window.AuthManager && typeof window.AuthManager.syncSecurityWithCloud === 'function') {
        await window.AuthManager.syncSecurityWithCloud();
      }

      // Cargar fleet_data SOLO si existe sesión autenticada válida
      const isAuthed = Boolean(window.AuthManager && window.AuthManager.getCurrentUser());
      if (isAuthed) {
        const syncResult = await this.syncWithFirestore();
        if (syncResult && !syncResult.success) {
          this.isFirebaseActive = false;
          return syncResult;
        }
      } else {
        // Comprobar sin exponer fleet_data si ya existe información previa en la nube (anti-toma de control inicial)
        try {
          const snap = await this.db.collection('motocontrol_app').doc('fleet_data').get();
          const d = snap.exists ? snap.data() : null;
          if (window.AuthManager) {
            window.AuthManager.cloudHasExistingData = Boolean(d && ((d.vehicles && d.vehicles.length > 0) || (d.accounts && d.accounts.length > 0)));
          }
        } catch (ce) {}
        this.isFirebaseActive = true;
        this.lastFirebaseError = null;
        this.updateConnectionStatus(true);
        window.dispatchEvent(new CustomEvent('motocontrol-security-ready'));
        return { success: true };
      }

      this.isFirebaseActive = true;
      this.lastFirebaseError = null;
      this.updateConnectionStatus(true);
      window.dispatchEvent(new CustomEvent('motocontrol-security-ready'));
      return { success: true };
    } catch (err) {
      console.error('Firebase initialization error:', err);
      this.isFirebaseActive = false;
      this.lastFirebaseError = err.message;
      this.updateConnectionStatus(false, err.message);
      return { success: false, error: err.message };
    }
  },

  async saveFirebaseConfig(config) {
    try {
      if (!config || !config.apiKey || !config.projectId) {
        return { success: false, error: 'Se requiere al menos API Key y Project ID.' };
      }

      // Auto-corregir errores tipográficos comunes en dominios (ej: .cor en lugar de .com)
      if (config.authDomain && config.authDomain.endsWith('.cor')) {
        config.authDomain = config.authDomain.replace(/\.cor$/i, '.com');
      }
      if (config.storageBucket && !config.storageBucket.includes('.')) {
        config.storageBucket = config.storageBucket + '.firebasestorage.app';
      }

      localStorage.setItem('motocontrol_firebase_config', JSON.stringify(config));
      return await this.initFirebase(config);
    } catch (e) {
      console.error('Error saving firebase config:', e);
      return { success: false, error: e.message };
    }
  },

  clearFirebaseConfig() {
    try {
      localStorage.removeItem('motocontrol_firebase_config');
      this.isFirebaseActive = false;
      this.db = null;
      this.updateConnectionStatus(false);
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  updateConnectionStatus(connected, errorMsg = '') {
    const badge = document.getElementById('firebase-status-badge');
    const badgeText = document.getElementById('firebase-status-text');
    const badgeDot = document.getElementById('firebase-status-dot');
    if (!badge || !badgeText || !badgeDot) return;

    if (connected) {
      this.lastFirebaseError = null;
      badge.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container text-xs font-label cursor-pointer shadow-xs';
      badgeText.textContent = 'Firebase Conectado';
      badgeDot.className = 'w-2 h-2 rounded-full bg-success animate-pulse';
      badge.title = 'Conectado exitosamente a Cloud Firestore';
    } else {
      this.lastFirebaseError = errorMsg || null;
      const isPerm = errorMsg === 'Reglas de Firestore bloqueadas' || 
                     errorMsg.includes('permission') || 
                     errorMsg.includes('Missing or insufficient');

      if (isPerm) {
        badge.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container text-xs font-label cursor-pointer shadow-xs';
        badgeText.textContent = 'Firestore: Activar Reglas';
        badgeDot.className = 'w-2 h-2 rounded-full bg-warning animate-ping';
        badge.title = 'Reglas de seguridad bloqueadas. Clic para ver cómo habilitarlas.';
      } else {
        badge.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-surface-container-high text-light-on-surface-variant text-xs font-label cursor-pointer hover:bg-light-surface-container-highest transition-colors';
        badgeText.textContent = errorMsg ? 'Error Firebase' : 'Modo Local (Listo para Firebase)';
        badgeDot.className = errorMsg ? 'w-2 h-2 rounded-full bg-light-error' : 'w-2 h-2 rounded-full bg-light-outline';
        badge.title = errorMsg ? `Detalle: ${errorMsg}. Haz clic para ver y corregir.` : 'Haz clic para configurar Firebase';
      }
    }
  },

  async syncWithFirestore() {
    if (!this.db) return { success: false, error: 'Instancia de Firestore no lista' };
    try {
      const wsId = this.getWorkspaceId();
      const docRef = this._getFleetDocRef(wsId);
      const docSnap = await docRef.get();
      const currentData = this.getCleanData();

      if (docSnap.exists) {
        const cloudData = docSnap.data();
        const demoPlates = ['MCT-305', 'MCT-218', 'MCT-402', 'MCT-514'];
        const isCloudDemo = wsId === 'primary' && cloudData && cloudData.vehicles && cloudData.vehicles.some(v => demoPlates.includes(v.plate));

        if (!isCloudDemo && cloudData && Array.isArray(cloudData.vehicles)) {
          this.data = cloudData;
          this.getCleanData();
          const reconciled = this.reconcileAccountBalances(false);
          this.saveToLocal();
          if (reconciled) {
            try {
              const clean = JSON.parse(JSON.stringify(this.data));
              await docRef.set(clean);
            } catch (re) {
              console.warn('Error persisting reconciled balances:', re);
            }
          }
          window.dispatchEvent(new CustomEvent('motocontrol-data-updated'));
        } else if (isCloudDemo) {
          await docRef.set(currentData);
        }
      } else {
        await docRef.set(currentData);
      }
      this.isFirebaseActive = true;
      this.lastFirebaseError = null;
      this.updateConnectionStatus(true);
      return { success: true };
    } catch (e) {
      console.warn('Firestore sync status:', e);
      this.isFirebaseActive = false;
      let errorMsg = e.message || 'Error al comunicar con Firestore';
      const isPerm = e.code === 'permission-denied' || 
                     (e.message && (e.message.includes('permission') || e.message.includes('Missing or insufficient')));
      if (isPerm) {
        errorMsg = 'Reglas de Firestore bloqueadas (requiere habilitar lectura/escritura)';
      }
      this.lastFirebaseError = errorMsg;
      this.lastFirebaseErrorCode = e.code;
      this.updateConnectionStatus(false, errorMsg);
      return { success: false, error: errorMsg, code: e.code };
    }
  },

  async persist() {
    if (window.AuthManager && !window.AuthManager.getCurrentUser()) return;
    const dataToSave = this.getCleanData();
    this.saveToLocal();
    window.dispatchEvent(new CustomEvent('motocontrol-data-updated'));
    if (this.isFirebaseActive && this.db && dataToSave && typeof dataToSave === 'object') {
      try {
        // Sanitizar: eliminar undefined antes de enviar a Firestore
        const clean = JSON.parse(JSON.stringify(dataToSave));
        await this._getFleetDocRef().set(clean);
      } catch (e) {
        console.error('Error persisting to Firestore:', e);
      }
    }
  },

  findVehicle(query) {
    if (!this.data || !this.data.vehicles) return null;
    return this.data.vehicles.find(v => {
      let match = true;
      if (query.plate && v.plate.toUpperCase() !== query.plate.toUpperCase()) match = false;
      if (query.driver && v.driver.toLowerCase() !== query.driver.toLowerCase()) match = false;
      if (query.color && (v.color || '').toLowerCase() !== query.color.toLowerCase()) match = false;
      return match;
    });
  },

  getDrivers() {
    if (!this.data || !this.data.vehicles) return [];
    const drivers = [];
    this.data.vehicles.forEach(v => {
      if (v.driver && v.driver !== 'Sin conductor' && v.status !== 'sold' && !drivers.includes(v.driver)) {
        drivers.push(v.driver);
      }
    });
    return drivers;
  },

  getDriverDetails(driverName) {
    if (!driverName || driverName === 'Sin conductor' || !this.data?.vehicles) return null;
    const v = this.data.vehicles.find(veh => veh.driver && veh.driver.toLowerCase() === driverName.toLowerCase() && veh.cedula && veh.cedula !== '-');
    if (v) {
      return {
        name: v.driver,
        cedula: v.cedula,
        phone: v.phone || '',
        license: v.license || 'A2',
        venceLicencia: v.venceLicencia || ''
      };
    }
    return null;
  },

  getDriverVehicles(driverName) {
    if (!driverName || driverName === 'Sin conductor' || !this.data?.vehicles) return [];
    return this.data.vehicles.filter(veh => veh.driver && veh.driver.toLowerCase() === driverName.toLowerCase() && veh.status !== 'sold');
  },

  getColors() {
    return ['Azul', 'Salmón'];
  },

  // 1. Alta o Modificación de Vehículo
  addVehicle(vehicle) {
    const chk = this.canDo('manage_fleet');
    if (!chk.ok) return { success: false, message: chk.message };
    const chk2 = this.canDo('create');
    if (!chk2.ok) return { success: false, message: chk2.message };
    const data = this.getCleanData();
    const actor = this.getActor();
    const cleanPlate = String(vehicle.plate || '').trim().toUpperCase();
    if (!cleanPlate) return { success: false, message: 'La placa del motocarro es obligatoria.' };
    if (data.vehicles.some(v => String(v.plate || '').trim().toUpperCase() === cleanPlate)) {
      return { success: false, message: `Ya existe un motocarro registrado con la placa ${cleanPlate}.` };
    }
    vehicle.plate = cleanPlate;
    if (!vehicle.color) vehicle.color = 'Azul';
    if (!vehicle.driver || vehicle.driver === 'Sin conductor') {
      vehicle.driver = 'Sin conductor';
      vehicle.status = 'idle';
      vehicle.statusText = 'Sin conductor';
    }
    if (!vehicle.cedula && vehicle.driver !== 'Sin conductor') vehicle.cedula = 'Sin registrar';
    if (!vehicle.ownerName) vehicle.ownerName = vehicle.driver !== 'Sin conductor' ? vehicle.driver : 'Propietario Flota';
    if (!vehicle.ownerCedula) vehicle.ownerCedula = vehicle.cedula && vehicle.cedula !== 'Sin registrar' ? vehicle.cedula : '';
    if (!vehicle.chassis) vehicle.chassis = '-';
    vehicle.createdBy = actor.name;
    vehicle.createdByRole = actor.role;
    vehicle.createdAt = this.getNowLocalTimestamp();
    data.vehicles.unshift(vehicle);
    this.logAudit('Creación', 'Flota', `Registró motocarro ${vehicle.plate} (${vehicle.color}) · Conductor: ${vehicle.driver}`, true);
    this.persist();
    return { success: true };
  },

  updateVehicle(plate, updateObj) {
    const chk = this.canDo('manage_fleet');
    if (!chk.ok) return { success: false, message: chk.message };
    const chk2 = this.canDo('edit');
    if (!chk2.ok) return { success: false, message: chk2.message };
    const data = this.getCleanData();
    const idx = data.vehicles.findIndex(v => v.plate.toUpperCase() === plate.toUpperCase());
    if (idx !== -1) {
      const actor = this.getActor();
      data.vehicles[idx] = {
        ...data.vehicles[idx],
        ...updateObj,
        updatedBy: actor.name,
        updatedAt: this.getNowLocalTimestamp()
      };
      this.logAudit('Edición', 'Flota', `Actualizó ficha del motocarro ${plate.toUpperCase()}`, true);
      this.persist();
      return { success: true };
    }
    return { success: false, message: 'Motocarro no encontrado.' };
  },

  // 2. Compra de Nuevo Motocarro (Alta + Egreso Financiero)
  buyVehicle(buyData) {
    const chk = this.canDo('manage_fleet');
    if (!chk.ok) return { success: false, message: chk.message };
    const chk2 = this.canDo('edit');
    if (!chk2.ok) return { success: false, message: chk2.message };
    const data = this.getCleanData();
    const actor = this.getActor();
    const cleanPlate = String(buyData.plate || '').trim().toUpperCase();
    if (!cleanPlate) return { success: false, message: 'La placa del motocarro es obligatoria.' };
    if (data.vehicles.some(v => String(v.plate || '').trim().toUpperCase() === cleanPlate)) {
      return { success: false, message: `Ya existe un motocarro registrado con la placa ${cleanPlate}.` };
    }
    const driverName = (buyData.driver || '').trim() || 'Sin conductor';
    const hasDriver = driverName !== 'Sin conductor';
    const cedulaVal = hasDriver ? ((buyData.cedula || '').trim() || '-') : '-';
    const newVehicle = {
      plate: buyData.plate.toUpperCase().trim(),
      color: buyData.color || 'Azul',
      model: buyData.model || 'Bajaj RE 4S',
      chassis: buyData.chassis || '-',
      ownerName: buyData.ownerName || (hasDriver ? driverName : 'Propietario Flota'),
      ownerCedula: buyData.ownerCedula || (cedulaVal !== '-' ? cedulaVal : ''),
      driver: driverName,
      cedula: cedulaVal,
      phone: hasDriver ? ((buyData.phone || '').trim() || '-') : '-',
      license: buyData.license || 'A2',
      venceLicencia: 'Vigente',
      status: hasDriver ? 'route' : 'idle',
      statusText: hasDriver ? 'En ruta' : 'Sin conductor',
      dailyRate: Number(buyData.dailyRate || 45000),
      soatExpiry: buyData.soatExpiry || 'Vigente',
      tecnoExpiry: buyData.tecnoExpiry || 'Vigente',
      km: Number(buyData.km || 0),
      purchasePrice: Number(buyData.price || 0),
      purchaseDate: buyData.date || this.getTodayLocalISO(),
      supplier: buyData.supplier || 'Concesionario',
      createdBy: actor.name,
      createdAt: this.getNowLocalTimestamp()
    };

    data.vehicles.unshift(newVehicle);
    this.logAudit('Creación', 'Flota', `Compró motocarro ${newVehicle.plate} (${newVehicle.color}) por $${Number(buyData.price || 0).toLocaleString('es-CO')}`, true);

    // Registrar egreso contable de la compra solo si se indicó cuenta válida
    if (buyData.price && Number(buyData.price) > 0 && buyData.account) {
      this.addTransaction({
        type: 'expense',
        account: buyData.account,
        plate: newVehicle.plate,
        driver: newVehicle.driver,
        category: 'Compra de vehículo',
        concept: `Compra motocarro nuevo ${newVehicle.plate} (${newVehicle.color})`,
        amount: Number(buyData.price),
        date: buyData.date || this.getTodayLocalISO(),
        sourceType: 'vehicle',
        sourceId: newVehicle.plate,
        skipAudit: true
      });
    } else {
      this.persist();
    }
    return { success: true };
  },

  // 3. Venta de Motocarro (Baja de Flota + Ingreso Financiero)
  sellVehicle(saleData) {
    const chkFleet = this.canDo('manage_fleet');
    if (!chkFleet.ok) return { success: false, message: chkFleet.message };
    const chk = this.canDo('edit');
    if (!chk.ok) return { success: false, message: chk.message };
    const data = this.getCleanData();
    const plate = saleData.plate.toUpperCase().trim();
    const idx = data.vehicles.findIndex(v => v.plate.toUpperCase() === plate);
    if (idx !== -1) {
      const v = data.vehicles[idx];
      v.status = 'sold';
      v.statusText = 'Vendido';
      v.salePrice = Number(saleData.price || 0);
      v.saleDate = saleData.date || this.getTodayLocalISO();
      v.buyer = saleData.buyer || 'Comprador particular';
      v.driver = 'Desvinculado (Vendido)';
      v.cedula = '-';
      this.logAudit('Edición', 'Flota', `Vendió motocarro ${plate} a ${v.buyer} por $${v.salePrice.toLocaleString('es-CO')}`, true);

      // Registrar ingreso contable de la venta solo si se indicó cuenta válida
      if (saleData.price && Number(saleData.price) > 0 && saleData.account) {
        this.addTransaction({
          type: 'income',
          account: saleData.account,
          plate: plate,
          category: 'Venta de vehículo',
          concept: `Venta motocarro ${plate} a ${v.buyer}`,
          amount: Number(saleData.price),
          date: saleData.date || this.getTodayLocalISO(),
          sourceType: 'vehicle',
          sourceId: plate,
          skipAudit: true
        });
      } else {
        this.persist();
      }
      return { success: true };
    }
    return { success: false, message: 'Motocarro no encontrado.' };
  },

  // 4. Categorías/Subcategorías e Ingreso/Edición/Eliminación de Repuestos
  getDefaultSparePartCategories() {
    return {
      'Sistema Eléctrico': ['Luces', 'Sensores', 'Arranque', 'Batería y Carga', 'Cableado y Fusibles', 'Encendido / CDI'],
      'Partes de Motor': ['Cilindro y Pistón', 'Carburación / Inyección', 'Empaques y Retenes', 'Válvulas y Culata', 'Bujías', 'Escape'],
      'Transmisión y Embrague': ['Kit de Arrastre', 'Embrague / Discos', 'Crucetas y Cardán', 'Caja de Cambios'],
      'Frenos y Bandas': ['Bandas y Zapatas', 'Pastillas', 'Bomba y Cilindros', 'Líquido de Frenos'],
      'Lubricantes y Fluidos': ['Aceite de Motor 4T', 'Aceite de Transmisión', 'Grasas', 'Refrigerante'],
      'Filtros': ['Filtro de Aceite', 'Filtro de Aire', 'Filtro de Combustible'],
      'Guayas y Chicotes': ['Guaya de Acelerador', 'Guaya de Embrague', 'Guaya de Freno', 'Guaya de Velocímetro'],
      'Llantas y Neumáticos': ['Llantas', 'Neumáticos / Cámaras', 'Rines y Rodamientos'],
      'Suspensión y Chasis': ['Amortiguadores', 'Bujes y Tijera', 'Dirección'],
      'Carrocería y Accesorios': ['Carpa / Lona', 'Espejos', 'Asientos', 'Tornillería']
    };
  },

  getSparePartCategories() {
    const data = this.getCleanData();
    const defaults = this.getDefaultSparePartCategories();
    const custom = (data.settings && data.settings.sparePartCategories && typeof data.settings.sparePartCategories === 'object')
      ? data.settings.sparePartCategories
      : {};
    const merged = {};
    Object.keys(defaults).forEach(cat => {
      merged[cat] = [...defaults[cat]];
    });
    Object.keys(custom).forEach(cat => {
      const cleanCat = String(cat || '').trim();
      if (!cleanCat) return;
      if (!merged[cleanCat]) merged[cleanCat] = [];
      const subs = Array.isArray(custom[cat]) ? custom[cat] : [];
      subs.forEach(s => {
        const cleanSub = String(s || '').trim();
        if (cleanSub && !merged[cleanCat].some(x => x.toLowerCase() === cleanSub.toLowerCase())) {
          merged[cleanCat].push(cleanSub);
        }
      });
    });
    return merged;
  },

  addSparePartCategory(categoryName, subcategoryName = '') {
    const chk = this.canDo('manage_inventory');
    if (!chk.ok) return { success: false, message: chk.message };
    const cleanCat = String(categoryName || '').trim();
    const cleanSub = String(subcategoryName || '').trim();
    if (!cleanCat) return { success: false, message: 'Ingresa el nombre de la categoría.' };
    const data = this.getCleanData();
    if (!data.settings) data.settings = {};
    if (!data.settings.sparePartCategories || typeof data.settings.sparePartCategories !== 'object') {
      data.settings.sparePartCategories = {};
    }
    const existingKey = Object.keys(this.getSparePartCategories()).find(k => k.toLowerCase() === cleanCat.toLowerCase()) || cleanCat;
    if (!Array.isArray(data.settings.sparePartCategories[existingKey])) {
      data.settings.sparePartCategories[existingKey] = [];
    }
    if (cleanSub) {
      const allSubs = this.getSparePartCategories()[existingKey] || [];
      if (!allSubs.some(s => s.toLowerCase() === cleanSub.toLowerCase())) {
        data.settings.sparePartCategories[existingKey].push(cleanSub);
      }
    }
    this.logAudit('Creación', 'Inventario', cleanSub
      ? `Agregó subcategoría "${cleanSub}" en "${existingKey}"`
      : `Agregó categoría de repuestos "${existingKey}"`, true);
    this.persist();
    return { success: true, category: existingKey, subcategory: cleanSub };
  },

  getDefaultCorrectiveSystems() {
    return [
      'Motor',
      'Transmisión y Embrague',
      'Sistema Eléctrico',
      'Frenos',
      'Suspensión y Chasis',
      'Dirección',
      'Combustible / Carburación',
      'Llantas y Rines',
      'Carrocería'
    ];
  },

  getCorrectiveSystems() {
    const data = this.getCleanData();
    const defaults = this.getDefaultCorrectiveSystems();
    const custom = (data.settings && Array.isArray(data.settings.correctiveSystems))
      ? data.settings.correctiveSystems
      : [];
    const merged = [...defaults];
    custom.forEach(s => {
      const clean = String(s || '').trim();
      if (clean && !merged.some(x => x.toLowerCase() === clean.toLowerCase())) {
        merged.push(clean);
      }
    });
    return merged;
  },

  addCorrectiveSystem(systemName) {
    const chk = this.canDo('create');
    if (!chk.ok) return { success: false, message: chk.message };
    const clean = String(systemName || '').trim();
    if (!clean) return { success: false, message: 'Ingresa el nombre del sistema.' };
    const data = this.getCleanData();
    if (!data.settings) data.settings = {};
    if (!Array.isArray(data.settings.correctiveSystems)) data.settings.correctiveSystems = [];
    const existing = this.getCorrectiveSystems().find(s => s.toLowerCase() === clean.toLowerCase());
    if (existing) {
      return { success: true, system: existing };
    }
    data.settings.correctiveSystems.push(clean);
    this.logAudit('Creación', 'Mantenimientos', `Agregó sistema correctivo "${clean}"`, true);
    this.persist();
    return { success: true, system: clean };
  },

  addSparePart(partData) {
    const chk = this.canDo('manage_inventory');
    if (!chk.ok) return { success: false, message: chk.message };
    const chk2 = this.canDo('create');
    if (!chk2.ok) return { success: false, message: chk2.message };
    const data = this.getCleanData();
    const name = (partData.name || '').trim();
    const code = (partData.code || '').trim();
    if (!name) return { success: false, message: 'El nombre del repuesto es obligatorio.' };
    const existing = data.spareParts.find(p => 
      (name && p.name && p.name.toLowerCase() === name.toLowerCase()) || 
      (code && p.code && p.code.toLowerCase() === code.toLowerCase())
    );
    
    const qty = Number(partData.qty !== undefined ? partData.qty : (partData.stock !== undefined ? partData.stock : 1));
    const unitPrice = Number(partData.unitPrice !== undefined ? partData.unitPrice : (partData.price !== undefined ? partData.price : 0));
    const minStock = Number(partData.minStock !== undefined ? partData.minStock : (partData.min !== undefined ? partData.min : 2));
    if (!Number.isFinite(qty) || qty <= 0) return { success: false, message: 'La cantidad debe ser un número mayor a 0.' };
    if (!Number.isFinite(unitPrice) || unitPrice < 0) return { success: false, message: 'El precio unitario no puede ser negativo.' };
    if (!Number.isFinite(minStock) || minStock < 0) return { success: false, message: 'El stock mínimo no puede ser negativo.' };
    const totalCost = qty * unitPrice;
    const isInitial = Boolean(partData.isInitial);
    const category = (partData.category || 'Repuestos generales').trim();
    const subcategory = (partData.subcategory || '').trim();
    let savedCode = code;

    if (existing) {
      const editChk = this.canDo('edit');
      if (!editChk.ok) return { success: false, message: editChk.message };
      existing.stock = Number(existing.stock || 0) + qty;
      if (unitPrice > 0) existing.unitPrice = unitPrice;
      if (partData.supplier) existing.supplier = partData.supplier;
      if (minStock > 0) existing.minStock = minStock;
      if (category) existing.category = category;
      if (subcategory) existing.subcategory = subcategory;
      if (code && !existing.code) existing.code = code;
      savedCode = existing.code || savedCode;
    } else {
      const actor = this.getActor();
      const maxNum = data.spareParts.reduce((m, p) => {
        const match = String(p.code || '').match(/^REP-(\d+)$/i);
        return match ? Math.max(m, Number(match[1])) : m;
      }, data.spareParts.length);
      savedCode = code || ('REP-' + String(maxNum + 1).padStart(3, '0'));
      data.spareParts.unshift({
        code: savedCode,
        name: name,
        category: category,
        subcategory: subcategory,
        stock: qty,
        minStock: minStock,
        unitPrice: unitPrice,
        supplier: partData.supplier || (isInitial ? 'Inventario Inicial' : 'Proveedor local'),
        isInitial: isInitial,
        essential: partData.essential !== undefined ? Boolean(partData.essential) : true,
        createdBy: actor.name,
        createdAt: this.getNowLocalTimestamp()
      });
    }

    this.logAudit('Creación', 'Inventario', `Ingresó repuesto ${name} (+${qty} und.)`, true);

    // Registrar egreso contable solo si NO es inventario inicial y se especificó una cuenta
    if (!isInitial && totalCost > 0 && partData.account && partData.account !== 'none' && partData.account !== '') {
      this.addTransaction({
        type: 'expense',
        account: partData.account,
        category: 'Repuestos',
        concept: `Compra stock: ${qty} und. ${name}`,
        amount: totalCost,
        date: this.getTodayLocalISO(),
        sourceType: 'sparePart',
        sourceId: savedCode,
        sourceName: name,
        skipAudit: true
      });
    } else {
      this.persist();
    }
    return { success: true, code: savedCode };
  },

  updateSparePart(originalCodeOrName, updates) {
    const chk = this.canDo('manage_inventory');
    if (!chk.ok) return { success: false, message: chk.message };
    const chk2 = this.canDo('edit');
    if (!chk2.ok) return { success: false, message: chk2.message };
    const data = this.getCleanData();
    const query = String(originalCodeOrName || '').toLowerCase().trim();
    const idx = data.spareParts.findIndex(p => (p.code || '').toLowerCase() === query || (p.name || '').toLowerCase() === query);
    if (idx === -1) return { success: false, message: 'Repuesto no encontrado.' };

    const target = data.spareParts[idx];
    const oldCode = target.code || '';
    const oldName = target.name || '';
    const newName = String(updates.name !== undefined ? updates.name : oldName).trim();
    const newCode = String(updates.code !== undefined ? updates.code : oldCode).trim();
    if (!newName) return { success: false, message: 'El nombre del repuesto es obligatorio.' };

    const dup = data.spareParts.find((p, i) => i !== idx && (
      (newName && (p.name || '').toLowerCase() === newName.toLowerCase()) ||
      (newCode && (p.code || '').toLowerCase() === newCode.toLowerCase())
    ));
    if (dup) {
      return { success: false, message: 'Ya existe otro repuesto con ese mismo nombre o número de parte.' };
    }

    const stock = updates.stock !== undefined ? Number(updates.stock) : Number(target.stock ?? target.qty ?? 0);
    const minStock = updates.minStock !== undefined ? Number(updates.minStock) : Number(target.minStock ?? target.min ?? 1);
    const unitPrice = updates.unitPrice !== undefined ? Number(updates.unitPrice) : Number(target.unitPrice ?? target.price ?? 0);
    if (!Number.isFinite(stock) || stock < 0) return { success: false, message: 'El stock no puede ser negativo.' };
    if (!Number.isFinite(minStock) || minStock < 0) return { success: false, message: 'El stock mínimo no puede ser negativo.' };
    if (!Number.isFinite(unitPrice) || unitPrice < 0) return { success: false, message: 'El costo unitario no puede ser negativo.' };

    const actor = this.getActor();
    target.code = newCode || oldCode;
    target.name = newName;
    if (updates.category !== undefined) target.category = String(updates.category || 'Repuestos generales').trim();
    if (updates.subcategory !== undefined) target.subcategory = String(updates.subcategory || '').trim();
    if (updates.supplier !== undefined) target.supplier = String(updates.supplier || '').trim() || target.supplier;
    target.stock = stock;
    target.minStock = minStock;
    target.unitPrice = unitPrice;
    if (updates.essential !== undefined) target.essential = Boolean(updates.essential);
    target.updatedBy = actor.name;
    target.updatedAt = this.getNowLocalTimestamp();

    // Mantener sincronizada la referencia en movimientos vinculados si cambió código o nombre
    (data.transactions || []).forEach(t => {
      if (t.sourceType === 'sparePart' && (
        (oldCode && String(t.sourceId || '').toLowerCase() === oldCode.toLowerCase()) ||
        (oldName && String(t.sourceName || '').toLowerCase() === oldName.toLowerCase())
      )) {
        t.sourceId = target.code;
        t.sourceName = target.name;
      }
    });

    this.logAudit('Edición', 'Inventario', `Editó repuesto "${target.name}" (Parte/Código: ${target.code || '-'})`, true);
    this.persist();
    return { success: true, part: target };
  },

  setEssentialSpareParts(selectedKeys) {
    const chk = this.canDo('edit');
    if (!chk.ok) return { success: false, message: chk.message };
    const data = this.getCleanData();
    const keySet = new Set((Array.isArray(selectedKeys) ? selectedKeys : []).map(k => String(k || '').toLowerCase().trim()));
    (data.spareParts || []).forEach(p => {
      const k1 = String(p.code || '').toLowerCase().trim();
      const k2 = String(p.name || '').toLowerCase().trim();
      p.essential = (k1 && keySet.has(k1)) || (k2 && keySet.has(k2));
    });
    this.logAudit('Edición', 'Inventario', `Actualizó repuestos indispensables en Dashboard (${keySet.size} seleccionados)`, true);
    this.persist();
    return { success: true };
  },

  deleteSparePart(codeOrName) {
    const chk = this.canDo('manage_inventory');
    if (!chk.ok) return { success: false, message: chk.message };
    const chk2 = this.canDo('delete');
    if (!chk2.ok) return { success: false, message: chk2.message };
    const data = this.getCleanData();
    const query = String(codeOrName || '').toLowerCase().trim();
    const target = data.spareParts.find(p => (p.code || '').toLowerCase() === query || (p.name || '').toLowerCase() === query);
    const prevLen = data.spareParts.length;
    data.spareParts = data.spareParts.filter(p => 
      (p.code || '').toLowerCase() !== query && 
      (p.name || '').toLowerCase() !== query
    );
    if (data.spareParts.length === prevLen) return { success: false, message: 'Repuesto no encontrado.' };

    // Revertir egresos de compra vinculados a este repuesto y recalcular saldos
    let removedTxCount = 0;
    if (target) {
      const tCode = String(target.code || '').toLowerCase().trim();
      const tName = String(target.name || '').toLowerCase().trim();
      const prevTxLen = data.transactions.length;
      data.transactions = data.transactions.filter(t => {
        if (t.sourceType === 'sparePart') {
          const matchId = tCode && String(t.sourceId || '').toLowerCase().trim() === tCode;
          const matchName = tName && String(t.sourceName || '').toLowerCase().trim() === tName;
          return !(matchId || matchName);
        }
        // Fallback para compras registradas antes de agregar sourceType
        const conceptLower = String(t.concept || '').toLowerCase().trim();
        const isLegacyPurchase = t.type === 'expense' &&
          String(t.category || '').toLowerCase() === 'repuestos' &&
          conceptLower.startsWith('compra stock:') &&
          tName && conceptLower.endsWith(' ' + tName);
        return !isLegacyPurchase;
      });
      removedTxCount = prevTxLen - data.transactions.length;
      if (removedTxCount > 0) {
        this.reconcileAccountBalances(false);
      }
    }

    this.logAudit('Eliminación', 'Inventario', `Eliminó repuesto ${target ? target.name : codeOrName}${removedTxCount > 0 ? ` (revirtió ${removedTxCount} egreso(s) en caja)` : ''}`, true);
    this.persist();
    return { success: true, removedTransactionsCount: removedTxCount };
  },

  // 5. Agregar y Administrar Tipos de Mantenimiento / Servicio
  addMaintenanceType(typeData) {
    const chk = this.canDo('edit');
    if (!chk.ok) return { success: false, message: chk.message };
    if (!this.data.maintenanceTypes) this.data.maintenanceTypes = [];
    const classification = typeData.classification || 'Preventivo';
    const isCorr = classification.toLowerCase().includes('correctivo') || typeData.controlType === 'none';
    const newType = {
      id: 'mt-' + Date.now(),
      name: String(typeData.name || '').trim(),
      classification: classification,
      controlType: isCorr ? 'none' : (typeData.controlType || 'dias'),
      frequencyDays: isCorr ? 0 : (Number(typeData.frequencyDays) > 0 ? Number(typeData.frequencyDays) : 30),
      frequencyKm: isCorr ? 0 : (Number(typeData.frequencyKm) > 0 ? Number(typeData.frequencyKm) : 3000),
      estLabor: Number(typeData.estLabor || 0),
      desc: typeData.desc || ''
    };
    this.data.maintenanceTypes.push(newType);
    this.logAudit('Creación', 'Mantenimientos', `Creó tipo de servicio ${newType.name} (${newType.classification})`, true);
    this.persist();
    return { success: true, item: newType };
  },

  updateMaintenanceType(id, updatedData) {
    const chk = this.canDo('edit');
    if (!chk.ok) return { success: false, message: chk.message };
    if (!this.data.maintenanceTypes) return { success: false, message: 'Sin tipos configurados.' };
    const idx = this.data.maintenanceTypes.findIndex(m => m.id === id);
    if (idx !== -1) {
      const merged = { ...this.data.maintenanceTypes[idx], ...updatedData };
      const isCorr = String(merged.classification || '').toLowerCase().includes('correctivo') || merged.controlType === 'none';
      if (isCorr) {
        merged.controlType = 'none';
        merged.frequencyDays = 0;
        merged.frequencyKm = 0;
      } else {
        merged.controlType = merged.controlType || 'dias';
        merged.frequencyDays = Number(merged.frequencyDays) > 0 ? Number(merged.frequencyDays) : 30;
        merged.frequencyKm = Number(merged.frequencyKm) > 0 ? Number(merged.frequencyKm) : 3000;
      }
      this.data.maintenanceTypes[idx] = merged;
      this.logAudit('Edición', 'Mantenimientos', `Actualizó servicio ${merged.name}`, true);
      this.persist();
      return { success: true };
    }
    return { success: false, message: 'Tipo de servicio no encontrado.' };
  },

  deleteMaintenanceType(id) {
    const chk = this.canDo('delete');
    if (!chk.ok) return { success: false, message: chk.message };
    if (!this.data.maintenanceTypes) return { success: false, message: 'Sin tipos configurados.' };
    const existing = this.data.maintenanceTypes.find(m => m.id === id);
    if (!existing) return { success: false, message: 'Tipo de servicio no encontrado.' };
    this.data.maintenanceTypes = this.data.maintenanceTypes.filter(m => m.id !== id);
    this.logAudit('Eliminación', 'Mantenimientos', `Eliminó tipo de servicio "${existing.name}"`, true);
    this.persist();
    return { success: true };
  },

  computeDocumentStatus(expiryStr, reminderDays = null) {
    if (!expiryStr || expiryStr === 'Vigente') {
      return { status: 'valid', statusText: 'Vigente' };
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const exp = new Date(expiryStr + 'T00:00:00');
    if (isNaN(exp.getTime())) {
      return { status: 'valid', statusText: 'Vigente' };
    }
    const diffDays = Math.ceil((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    const warnDays = (Array.isArray(reminderDays) && reminderDays.length > 0)
      ? Math.max(...reminderDays.map(Number).filter(n => n > 0), 7)
      : 30;
    if (diffDays < 0) {
      return { status: 'expired', statusText: `Vencido (${Math.abs(diffDays)}d)` };
    }
    if (diffDays <= warnDays) {
      return { status: 'expiring', statusText: diffDays === 0 ? 'Vence hoy' : `Vence en ${diffDays}d` };
    }
    return { status: 'valid', statusText: 'Vigente' };
  },

  syncVehicleDocExpiry(plate, docType, expiry) {
    if (!this.data?.vehicles || !plate || !expiry) return;
    const cleanPlate = plate.trim().toUpperCase();
    const v = this.data.vehicles.find(veh => (veh.plate || '').toUpperCase() === cleanPlate);
    if (!v) return;
    const t = (docType || '').toLowerCase();
    if (t.includes('soat')) {
      v.soatExpiry = expiry;
    } else if (t.includes('tecno')) {
      v.tecnoExpiry = expiry;
    }
  },

  quickUpdateDocumentByPlate(plate, docData) {
    const data = this.getCleanData();
    const cleanPlate = (plate || '').trim().toUpperCase();
    const docType = docData.type || 'SOAT';
    const computed = this.computeDocumentStatus(docData.expiry);
    const v = data.vehicles.find(veh => (veh.plate || '').toUpperCase() === cleanPlate) || null;

    const existing = data.documents.find(d =>
      (d.plate || '').toUpperCase() === cleanPlate &&
      (d.type || '').toLowerCase() === (docType || '').toLowerCase()
    );

    let savedDocId = '';
    if (existing) {
      const chk = this.canDo('edit');
      if (!chk.ok) return { success: false, message: chk.message };
      const actor = this.getActor();
      savedDocId = existing.id;
      existing.expiry = docData.expiry;
      if (docData.expedition !== undefined && docData.expedition !== '') existing.expedition = docData.expedition;
      if (docData.number !== undefined && docData.number !== '') existing.number = docData.number;
      if (docData.entity !== undefined && docData.entity !== '') existing.entity = docData.entity;
      if (docData.cost !== undefined && docData.cost !== null && docData.cost !== '') {
        existing.cost = Number(docData.cost);
      }
      if (Array.isArray(docData.reminderDays) && docData.reminderDays.length > 0) {
        existing.reminderDays = docData.reminderDays.slice(0, 3).map(Number).sort((a, b) => b - a);
      }
      if (docData.account !== undefined) existing.account = docData.account;
      if (v) {
        existing.driver = v.driver || existing.driver;
        existing.cedula = v.cedula || existing.cedula || '-';
      }
      existing.status = computed.status;
      existing.statusText = computed.statusText;
      existing.updatedBy = actor.name;
      existing.lastUpdated = new Date().toISOString();
      this.logAudit('Edición', 'Documentación', `Actualizó ${docType} de ${cleanPlate} hasta ${docData.expiry}`, true);
    } else {
      const chk = this.canDo('create');
      if (!chk.ok) return { success: false, message: chk.message };
      const actor = this.getActor();
      savedDocId = 'doc-' + Date.now();
      data.documents.unshift({
        id: savedDocId,
        plate: cleanPlate,
        driver: v ? v.driver : 'Sin conductor',
        cedula: v ? (v.cedula || '-') : '-',
        type: docType,
        number: docData.number || 'Registro Manual',
        entity: docData.entity || (docType === 'SOAT' ? 'Aseguradora SOAT' : (docType.includes('Tecno') ? 'CDA Certificado' : (docType.includes('Gobern') ? 'Gobernación' : 'Alcaldía / Tránsito'))),
        expedition: docData.expedition || '',
        expiry: docData.expiry,
        cost: Number(docData.cost || 0),
        account: docData.account || '',
        reminderDays: (Array.isArray(docData.reminderDays) && docData.reminderDays.length > 0)
          ? docData.reminderDays.slice(0, 3).map(Number).sort((a, b) => b - a)
          : [30, 15, 7],
        status: computed.status,
        statusText: computed.statusText,
        createdBy: actor.name,
        createdByRole: actor.role,
        createdAt: this.getNowLocalTimestamp(),
        lastUpdated: new Date().toISOString()
      });
      this.logAudit('Creación', 'Documentación', `Registró ${docType} de ${cleanPlate} (vence ${docData.expiry})`, true);
    }
    this.syncVehicleDocExpiry(cleanPlate, docType, docData.expiry);
    this.persist();
    return { success: true, id: savedDocId };
  },

  getTodayLocalISO() {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  },

  isTransferTx(tx) {
    return Boolean(tx && (tx.type === 'transfer' || (tx.category || '').toLowerCase() === 'transferencia'));
  },

  getSettings() {
    if (!this.data.settings) {
      this.data.settings = {};
    }
    if (!this.data.settings.workPlan) {
      this.data.settings.workPlan = {
        azulDays: 'even',
        salmonDays: 'odd',
        day31Color: 'salmon'
      };
    }
    if (!this.data.settings.workPlan.day31Color) {
      this.data.settings.workPlan.day31Color = 'salmon';
    }
    if (this.data.settings.alertEmails === undefined) this.data.settings.alertEmails = '';
    if (this.data.settings.emailAlertsEnabled === undefined) this.data.settings.emailAlertsEnabled = true;
    if (!this.data.settings.notifyDaysBefore) this.data.settings.notifyDaysBefore = [30, 15, 5, 1];
    if (!this.data.settings.notifyMaintDaysBefore) this.data.settings.notifyMaintDaysBefore = [5, 2];
    return this.data.settings;
  },

  getVehicleWorkStatus(v, dateStr) {
    const targetDate = dateStr || this.getTodayLocalISO();
    if (!v || v.status === 'sold') {
      return { code: 'sold', label: 'Vendido', paidToday: 0, isWorkingDay: false, expectedRate: 0 };
    }

    const txs = this.data?.transactions || [];
    const plateUpper = (v.plate || '').trim().toUpperCase();
    const paidToday = txs
      .filter(t => {
        if (t.type !== 'income' || this.isTransferTx(t)) return false;
        if (t.category === 'Apertura de cuenta' || t.category === 'Venta de vehículo') return false;
        if ((t.plate || '').trim().toUpperCase() !== plateUpper) return false;
        // Si el pago especifica explícitamente para qué fecha de tarifa corresponde (o lo indica en el concepto), usar esa fecha
        let effectiveTariffDate = t.tariffForDate || '';
        if (!effectiveTariffDate && t.concept) {
          const m = String(t.concept).match(/\((\d{4}-\d{2}-\d{2})\)/);
          if (m) effectiveTariffDate = m[1];
        }
        return (effectiveTariffDate || t.date) === targetDate;
      })
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    const expectedRate = Number(v.dailyRate || 45000);
    if (paidToday > 0) {
      return { code: 'paid', label: 'Pago', paidToday, isWorkingDay: true, expectedRate };
    }
    if (v.status === 'workshop') {
      return { code: 'workshop', label: 'En taller', paidToday: 0, isWorkingDay: false, expectedRate };
    }
    if (v.status === 'resting') {
      return { code: 'resting', label: 'Descansando', paidToday: 0, isWorkingDay: false, expectedRate };
    }

    const settings = this.getSettings();
    const restKey = `${targetDate}|${plateUpper}`;
    if (settings.restOverrides && settings.restOverrides[restKey]) {
      return { code: 'resting', label: 'Descansando', isManualRest: true, paidToday: 0, isWorkingDay: false, expectedRate };
    }
    const plan = settings.workPlan || { azulDays: 'even', salmonDays: 'odd', day31Color: 'salmon' };
    const dayNum = Number((targetDate.split('-')[2] || new Date().getDate()));
    const isSalmon = (v.color || '').toLowerCase().includes('salm');
    let isWorkingDay = true;
    if (dayNum === 31) {
      const d31 = plan.day31Color || 'salmon';
      if (d31 === 'all') isWorkingDay = true;
      else if (d31 === 'none') isWorkingDay = false;
      else if (d31 === 'azul') isWorkingDay = !isSalmon;
      else isWorkingDay = isSalmon;
    } else {
      const parity = (dayNum % 2 === 0) ? 'even' : 'odd';
      const rule = isSalmon ? (plan.salmonDays || 'odd') : (plan.azulDays || 'even');
      isWorkingDay = (rule === 'all' || rule === parity);
    }

    if (!isWorkingDay) {
      return { code: 'resting', label: 'Descansando', paidToday: 0, isWorkingDay: false, expectedRate };
    }
    if (!v.driver || v.driver === 'Sin conductor' || v.status === 'idle') {
      return { code: 'idle', label: 'Sin conductor', paidToday: 0, isWorkingDay: true, expectedRate };
    }
    return { code: 'pending', label: 'Pendiente', paidToday: 0, isWorkingDay: true, expectedRate };
  },

  toggleVehicleRestDay(plate, dateStr) {
    const chk = this.canDo('edit');
    if (!chk.ok) return { success: false, message: chk.message };
    const cleanPlate = String(plate || '').trim().toUpperCase();
    if (!cleanPlate) return { success: false, message: 'Placa inválida.' };
    const targetDate = dateStr || this.getTodayLocalISO();
    const settings = this.getSettings();
    const overrides = { ...(settings.restOverrides || {}) };
    const key = `${targetDate}|${cleanPlate}`;
    let isResting = false;
    if (overrides[key]) {
      delete overrides[key];
      isResting = false;
    } else {
      overrides[key] = true;
      isResting = true;
    }
    this.saveSettings({ restOverrides: overrides });
    this.logAudit('Edición', 'Tarifas', `${isResting ? 'Marcó descanso' : 'Quitó descanso'} para ${cleanPlate} el ${targetDate}`, true);
    return { success: true, isResting };
  },

  saveSettings(newSettings) {
    const chk = this.canDo('edit');
    if (!chk.ok) return { success: false, message: chk.message };
    if (!this.data.settings) this.data.settings = {};
    this.data.settings = { ...this.data.settings, ...newSettings };
    this.logAudit('Edición', 'Configuración', 'Actualizó parámetros operativos / plan de trabajo', true);
    this.persist();
    return { success: true };
  },

  reconcileAccountBalances(shouldPersist = false) {
    const data = this.getCleanData();
    let changed = false;
    data.accounts.forEach(acc => {
      const accLower = String(acc.name || '').trim().toLowerCase();
      if (!accLower) return;
      let calculated = 0;
      data.transactions.forEach(t => {
        const amt = Number(t.amount || 0);
        if (!Number.isFinite(amt) || amt <= 0) return;
        if (this.isTransferTx(t)) {
          if (String(t.fromAccount || '').trim().toLowerCase() === accLower) calculated -= amt;
          if (String(t.toAccount || '').trim().toLowerCase() === accLower) calculated += amt;
        } else if (String(t.account || '').trim().toLowerCase() === accLower) {
          if (t.type === 'income') calculated += amt;
          else if (t.type === 'expense') calculated -= amt;
        }
      });
      if (Number(acc.balance || 0) !== calculated) {
        acc.balance = calculated;
        changed = true;
      }
    });
    if (changed && shouldPersist) {
      this.persist();
    }
    return changed;
  },

  addTransaction(tx) {
    const chk = this.canDo('create');
    if (!chk.ok) return { success: false, message: chk.message };
    const data = this.getCleanData();
    const actor = this.getActor();
    const amt = Number(tx.amount);
    if (!Number.isFinite(amt) || amt <= 0) {
      return { success: false, message: 'El monto del movimiento debe ser mayor a 0.' };
    }
    if (!tx.id) tx.id = 'tx-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
    const { skipBalanceUpdate, skipAudit, ...cleanTx } = tx;
    cleanTx.amount = amt;
    cleanTx.createdBy = cleanTx.createdBy || actor.name;
    cleanTx.createdByEmail = cleanTx.createdByEmail || actor.email;
    cleanTx.createdByRole = cleanTx.createdByRole || actor.role;
    cleanTx.createdAt = cleanTx.createdAt || this.getNowLocalTimestamp();
    data.transactions.unshift(cleanTx);

    this.reconcileAccountBalances(false);
    this.reconcileVehicleWorkshopStatus();
    if (!skipAudit) {
      const tipoTxt = cleanTx.type === 'income' ? 'Ingreso' : 'Egreso';
      this.logAudit('Creación', cleanTx.type === 'income' ? 'Tarifas / Caja' : 'Gastos y Cuentas', `${tipoTxt}: ${cleanTx.concept || cleanTx.category} ($${amt.toLocaleString('es-CO')}) en ${cleanTx.account || '-'}`, true);
    }
    this.persist();
    return { success: true };
  },

  transferBetweenAccounts({ fromAccount, toAccount, amount, plate, concept, date }) {
    const chk = this.canDo('manage_accounts');
    if (!chk.ok) return { success: false, message: chk.message };
    const chk2 = this.canDo('create');
    if (!chk2.ok) return { success: false, message: chk2.message };
    const data = this.getCleanData();
    const actor = this.getActor();
    const amt = Number(amount);
    if (!fromAccount || !toAccount || fromAccount === toAccount || !Number.isFinite(amt) || amt <= 0) {
      return { success: false, message: 'Datos de transferencia inválidos.' };
    }
    const fromAcc = data.accounts.find(a => a.name.toLowerCase() === fromAccount.toLowerCase());
    const toAcc = data.accounts.find(a => a.name.toLowerCase() === toAccount.toLowerCase());
    if (!fromAcc || !toAcc) {
      return { success: false, message: 'No se encontró la cuenta origen o destino.' };
    }

    const record = {
      id: 'tx-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      type: 'transfer',
      category: 'Transferencia',
      account: `${fromAcc.name} → ${toAcc.name}`,
      fromAccount: fromAcc.name,
      toAccount: toAcc.name,
      plate: plate || 'Entre cuentas',
      driver: '',
      concept: concept || `Transferencia ${fromAcc.name} → ${toAcc.name}`,
      amount: amt,
      date: date || this.getTodayLocalISO(),
      createdBy: actor.name,
      createdByEmail: actor.email,
      createdByRole: actor.role,
      createdAt: this.getNowLocalTimestamp()
    };
    data.transactions.unshift(record);
    this.reconcileAccountBalances(false);
    this.reconcileVehicleWorkshopStatus();
    this.logAudit('Transferencia', 'Gastos y Cuentas', `Traspasó $${amt.toLocaleString('es-CO')} de ${fromAcc.name} a ${toAcc.name}`, true);
    this.persist();
    return { success: true, record };
  },

  updateTransaction(id, updates) {
    const chk = this.canDo('edit');
    if (!chk.ok) return { success: false, message: chk.message };
    const data = this.getCleanData();
    const tx = (data.transactions || []).find(t => t.id === id);
    if (!tx) return { success: false, message: 'Movimiento no encontrado.' };

    const amt = Number(updates.amount);
    if (!Number.isFinite(amt) || amt <= 0) {
      return { success: false, message: 'El monto del movimiento debe ser mayor a 0.' };
    }

    const oldSummary = `${tx.type} | ${tx.account || '-'} | $${Number(tx.amount || 0).toLocaleString('es-CO')}`;
    const actor = this.getActor();
    const newType = updates.type || tx.type || 'expense';

    if (newType === 'transfer') {
      const fromName = String(updates.fromAccount || '').trim();
      const toName = String(updates.toAccount || '').trim();
      if (!fromName || !toName || fromName.toLowerCase() === toName.toLowerCase()) {
        return { success: false, message: 'Selecciona cuenta origen y destino distintas para la transferencia.' };
      }
      tx.type = 'transfer';
      tx.category = 'Transferencia';
      tx.fromAccount = fromName;
      tx.toAccount = toName;
      tx.account = `${fromName} → ${toName}`;
    } else {
      const acctName = String(updates.account || '').trim();
      if (!acctName) {
        return { success: false, message: 'Selecciona la cuenta bancaria o caja.' };
      }
      tx.type = newType;
      tx.account = acctName;
      delete tx.fromAccount;
      delete tx.toAccount;
      tx.category = String(updates.category || (newType === 'income' ? 'Recaudo tarifa diaria' : 'Gasto administrativo')).trim();
    }

    tx.amount = amt;
    tx.date = updates.date || tx.date || this.getTodayLocalISO();
    tx.concept = String(updates.concept || tx.concept || '').trim() || tx.category;
    if (updates.plate !== undefined) tx.plate = updates.plate || 'General';
    if (updates.driver !== undefined) tx.driver = updates.driver || '';
    tx.updatedBy = actor.name;
    tx.lastUpdated = new Date().toISOString();

    this.reconcileAccountBalances(false);
    this.reconcileVehicleWorkshopStatus();
    const newSummary = `${tx.type} | ${tx.account || '-'} | $${amt.toLocaleString('es-CO')}`;
    this.logAudit('Edición', 'Gastos y Cuentas', `Editó movimiento "${tx.concept}" (${oldSummary} → ${newSummary})`, true);
    this.persist();
    return { success: true, transaction: tx };
  },

  deleteTransaction(id) {
    const chk = this.canDo('delete');
    if (!chk.ok) return { success: false, message: chk.message };
    const data = this.getCleanData();
    const idx = data.transactions.findIndex(t => t.id === id);
    if (idx === -1) return { success: false, message: 'Movimiento no encontrado.' };
    const tx = data.transactions[idx];
    const amt = Number(tx.amount || 0);
    data.transactions.splice(idx, 1);
    this.reconcileAccountBalances(false);
    this.reconcileVehicleWorkshopStatus();
    this.logAudit('Eliminación', 'Gastos y Cuentas', `Eliminó movimiento "${tx.concept}" ($${amt.toLocaleString('es-CO')})`, true);
    this.persist();
    return { success: true };
  },

  addMaintenanceOrder(order) {
    const chk = this.canDo('create');
    if (!chk.ok) return { success: false, message: chk.message };
    const data = this.getCleanData();
    const actor = this.getActor();
    if (!order.id) order.id = 'm-' + Date.now();
    order.createdBy = actor.name;
    order.createdByRole = actor.role;
    order.createdAt = this.getNowLocalTimestamp();
    if (Array.isArray(order.reminderDays) && order.reminderDays.length > 0) {
      order.reminderDays = order.reminderDays.slice(0, 3).map(Number).sort((a, b) => b - a);
    }
    const isCorrective = String(order.type || '').toLowerCase().includes('correctivo');
    if (!isCorrective) {
      // Los preventivos son operativos (vigente / próximo a vencer / vencido), nunca "en taller"
      order.status = 'valid';
    } else {
      // Correctivo: solo va a taller si no se solucionó el mismo día
      const inWorkshop = order.status !== 'done';
      const v = (data.vehicles || []).find(veh => (veh.plate || '').toUpperCase() === (order.plate || '').toUpperCase());
      if (v && v.status !== 'sold') {
        v.status = inWorkshop ? 'workshop' : 'active';
      }
    }
    data.maintenanceOrders.unshift(order);
    this.logAudit('Creación', 'Mantenimientos', `Registró orden ${order.type || 'Preventivo'} para ${order.plate}: ${order.desc || ''}`, true);
    this.persist();
    return { success: true, id: order.id };
  },

  updateMaintenanceOrder(id, updates) {
    const chk = this.canDo('edit');
    if (!chk.ok) return { success: false, message: chk.message };
    const data = this.getCleanData();
    const order = (data.maintenanceOrders || []).find(o => o.id === id);
    if (!order) return { success: false, message: 'Orden no encontrada.' };
    const actor = this.getActor();
    const prevPlate = order.plate;
    Object.assign(order, updates);
    if (Array.isArray(updates.reminderDays) && updates.reminderDays.length > 0) {
      order.reminderDays = updates.reminderDays.slice(0, 3).map(Number).sort((a, b) => b - a);
    }
    const isCorrective = String(order.type || '').toLowerCase().includes('correctivo');
    if (!isCorrective) {
      order.status = 'valid';
    }
    if (prevPlate) this.reconcileVehicleWorkshopStatus(prevPlate);
    if (order.plate) this.reconcileVehicleWorkshopStatus(order.plate);
    order.updatedBy = actor.name;
    order.lastUpdated = new Date().toISOString();
    this.logAudit('Edición', 'Mantenimientos', `Editó orden ${order.type || 'Preventivo'} de ${order.plate}`, true);
    this.persist();
    return { success: true };
  },

  updateDocumentById(id, docData) {
    const chk = this.canDo('edit');
    if (!chk.ok) return { success: false, message: chk.message };
    const data = this.getCleanData();
    const existing = (data.documents || []).find(d => d.id === id);
    if (!existing) return this.quickUpdateDocumentByPlate(docData.plate, docData);
    const actor = this.getActor();
    const cleanPlate = (docData.plate || existing.plate || '').trim().toUpperCase();
    const v = (data.vehicles || []).find(veh => (veh.plate || '').toUpperCase() === cleanPlate) || null;
    const computed = this.computeDocumentStatus(docData.expiry || existing.expiry);
    existing.plate = cleanPlate;
    if (docData.type) existing.type = docData.type;
    if (docData.expedition !== undefined) existing.expedition = docData.expedition;
    if (docData.expiry) existing.expiry = docData.expiry;
    if (docData.number !== undefined) existing.number = docData.number || existing.number;
    if (docData.entity !== undefined && docData.entity !== '') existing.entity = docData.entity;
    if (docData.cost !== undefined && docData.cost !== null && docData.cost !== '') {
      existing.cost = Number(docData.cost);
    }
    if (docData.account !== undefined) existing.account = docData.account;
    if (Array.isArray(docData.reminderDays) && docData.reminderDays.length > 0) {
      existing.reminderDays = docData.reminderDays.slice(0, 3).map(Number).sort((a, b) => b - a);
    }
    if (v) {
      existing.driver = v.driver || existing.driver;
      existing.cedula = v.cedula || existing.cedula || '-';
    }
    existing.status = computed.status;
    existing.statusText = computed.statusText;
    existing.updatedBy = actor.name;
    existing.lastUpdated = new Date().toISOString();
    this.syncVehicleDocExpiry(cleanPlate, existing.type, existing.expiry);
    this.logAudit('Edición', 'Documentación', `Editó ${existing.type} de ${cleanPlate} hasta ${existing.expiry}`, true);
    this.persist();
    return { success: true };
  },

  reconcileVehicleWorkshopStatus(plate = null) {
    const data = this.getCleanData();
    const vehicles = data.vehicles || [];
    const orders = data.maintenanceOrders || [];
    const targets = plate
      ? vehicles.filter(v => (v.plate || '').toUpperCase() === String(plate).trim().toUpperCase())
      : vehicles;
    let changed = false;
    targets.forEach(v => {
      if (!v || v.status === 'sold') return;
      const pUp = (v.plate || '').toUpperCase();
      const hasActiveCorrective = orders.some(o =>
        (o.plate || '').toUpperCase() === pUp &&
        String(o.type || '').toLowerCase().includes('correctivo') &&
        o.status !== 'done'
      );
      if (hasActiveCorrective && v.status !== 'workshop') {
        v.status = 'workshop';
        changed = true;
      } else if (!hasActiveCorrective && v.status === 'workshop') {
        v.status = 'active';
        changed = true;
      }
    });
    return changed;
  },

  completeMaintenanceOrder(id) {
    const chk = this.canDo('edit');
    if (!chk.ok) return { success: false, message: chk.message };
    const data = this.getCleanData();
    const order = data.maintenanceOrders.find(o => o.id === id);
    if (!order) return { success: false };
    order.status = order.status === 'done' ? 'workshop' : 'done';
    this.reconcileVehicleWorkshopStatus(order.plate);
    this.logAudit('Edición', 'Mantenimientos', `Marcó orden de ${order.plate} como ${order.status === 'done' ? 'Operativo' : 'En taller'}`, true);
    this.persist();
    return { success: true, status: order.status };
  },

  deleteMaintenanceOrder(id) {
    const chk = this.canDo('delete');
    if (!chk.ok) return { success: false, message: chk.message };
    const data = this.getCleanData();
    const order = data.maintenanceOrders.find(o => o.id === id);
    const prevLen = data.maintenanceOrders.length;
    data.maintenanceOrders = data.maintenanceOrders.filter(o => o.id !== id);
    if (data.maintenanceOrders.length === prevLen) return { success: false };

    // 1. Revertir egreso de mantenimiento vinculado y recalcular saldos
    let removedTxCount = 0;
    if (order) {
      const orderPlate = String(order.plate || '').toUpperCase().trim();
      const orderLabor = Number(order.laborCost || 0);
      const orderCost = Number(order.cost || 0);
      const prevTxLen = data.transactions.length;
      data.transactions = data.transactions.filter(t => {
        if (t.sourceType === 'maintenanceOrder' && t.sourceId === id) return false;
        // Fallback para órdenes creadas antes de sourceType
        const isLegacyMaint = t.type === 'expense' &&
          String(t.category || '').toLowerCase() === 'mantenimiento' &&
          String(t.plate || '').toUpperCase().trim() === orderPlate &&
          t.date === order.date &&
          ((orderLabor > 0 && Number(t.amount || 0) === orderLabor) || (orderCost > 0 && Number(t.amount || 0) === orderCost));
        return !isLegacyMaint;
      });
      removedTxCount = prevTxLen - data.transactions.length;

      // 2. Devolver al stock los repuestos consumidos por esta orden
      if (Array.isArray(data.partUsages)) {
        const linkedUsages = data.partUsages.filter(u => u.orderId === id);
        linkedUsages.forEach(u => {
          const part = data.spareParts.find(p =>
            (u.partCode && p.code === u.partCode) ||
            (u.partName && (p.name || '').toLowerCase() === (u.partName || '').toLowerCase())
          );
          if (part) part.stock = Number(part.stock || 0) + Number(u.qty || 0);
        });
        if (linkedUsages.length > 0) {
          data.partUsages = data.partUsages.filter(u => u.orderId !== id);
        }
      }

      if (removedTxCount > 0) this.reconcileAccountBalances(false);
    }

    if (order && order.plate) {
      this.reconcileVehicleWorkshopStatus(order.plate);
    }
    this.logAudit('Eliminación', 'Mantenimientos', `Eliminó orden de mantenimiento ${order ? order.plate : id}${removedTxCount > 0 ? ` (revirtió ${removedTxCount} egreso(s) en caja)` : ''}`, true);
    this.persist();
    return { success: true, removedTransactionsCount: removedTxCount };
  },

  addDocument(doc) {
    const chk = this.canDo('create');
    if (!chk.ok) return { success: false, message: chk.message };
    const data = this.getCleanData();
    const actor = this.getActor();
    if (!doc.id) doc.id = 'doc-' + Date.now();
    const computed = this.computeDocumentStatus(doc.expiry);
    doc.status = computed.status;
    doc.statusText = computed.statusText;
    doc.createdBy = actor.name;
    doc.createdByRole = actor.role;
    doc.createdAt = this.getNowLocalTimestamp();
    data.documents.unshift(doc);
    this.syncVehicleDocExpiry(doc.plate, doc.type, doc.expiry);
    this.logAudit('Creación', 'Documentación', `Registró ${doc.type} para ${doc.plate}`, true);
    this.persist();
    return { success: true, id: doc.id };
  },

  deleteDocument(id) {
    const chk = this.canDo('delete');
    if (!chk.ok) return { success: false, message: chk.message };
    const data = this.getCleanData();
    const doc = data.documents.find(d => d.id === id);
    const prevLen = data.documents.length;
    data.documents = data.documents.filter(d => d.id !== id);
    if (data.documents.length === prevLen) return { success: false };

    // Revertir egreso de póliza/documento vinculado y recalcular saldos
    let removedTxCount = 0;
    if (doc) {
      const docPlate = String(doc.plate || '').toUpperCase().trim();
      const docCost = Number(doc.cost || 0);
      const docNum = String(doc.number || '').toLowerCase().trim();
      const docType = String(doc.type || '').toLowerCase().trim();
      const prevTxLen = data.transactions.length;
      data.transactions = data.transactions.filter(t => {
        if (t.sourceType === 'document' && t.sourceId === id) return false;
        const conceptLower = String(t.concept || '').toLowerCase();
        const isLegacyDoc = t.type === 'expense' &&
          String(t.category || '').toLowerCase().includes('soat') &&
          String(t.plate || '').toUpperCase().trim() === docPlate &&
          docCost > 0 && Number(t.amount || 0) === docCost &&
          ((docNum && conceptLower.includes(docNum)) || (docType && conceptLower.includes(docType)));
        return !isLegacyDoc;
      });
      removedTxCount = prevTxLen - data.transactions.length;
      if (removedTxCount > 0) this.reconcileAccountBalances(false);
    }

    this.logAudit('Eliminación', 'Documentación', `Eliminó documento ${doc ? doc.type + ' ' + doc.plate : id}${removedTxCount > 0 ? ` (revirtió ${removedTxCount} egreso(s) en caja)` : ''}`, true);
    this.persist();
    return { success: true, removedTransactionsCount: removedTxCount };
  },

  getPartUsages() {
    const data = this.getCleanData();
    return data.partUsages || [];
  },

  addPartUsage(usageData) {
    const chk = this.canDo('create');
    if (!chk.ok) return { success: false, message: chk.message };
    const data = this.getCleanData();
    const actor = this.getActor();
    if (!Array.isArray(data.partUsages)) data.partUsages = [];
    const qty = Math.max(1, Number(usageData.qty || 1));
    let unitPrice = Number(usageData.unitPrice || 0);
    let partName = usageData.partName || '';
    let service = usageData.service || 'Mantenimiento';

    // Descontar del inventario real si existe en spareParts
    const part = data.spareParts.find(p =>
      (usageData.partCode && p.code === usageData.partCode) ||
      (partName && (p.name || '').toLowerCase() === partName.toLowerCase())
    );
    if (part) {
      part.stock = Math.max(0, Number(part.stock || 0) - qty);
      if (!unitPrice) unitPrice = Number(part.unitPrice ?? part.price ?? 0);
      partName = part.name;
      if (!usageData.service && part.category) service = part.category;
    }

    const total = qty * unitPrice;
    const record = {
      id: 'use-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      orderId: usageData.orderId || '',
      plate: (usageData.plate || '').toUpperCase(),
      partCode: part ? part.code : (usageData.partCode || '-'),
      partName: partName,
      service: service,
      qty: qty,
      unitPrice: unitPrice,
      total: total,
      date: usageData.date || this.getTodayLocalISO(),
      createdBy: actor.name,
      createdAt: this.getNowLocalTimestamp()
    };
    data.partUsages.unshift(record);
    this.logAudit('Creación', 'Inventario', `Descontó ${qty} und. de ${partName} para ${record.plate}`, true);
    this.persist();
    return { success: true, record };
  },

  getEquipmentReports() {
    const data = this.getCleanData();
    return data.equipmentReports || [];
  },

  _nextReportCode(reports) {
    const maxNum = (reports || []).reduce((m, r) => {
      const match = String(r.code || '').match(/^RPT-(\d+)$/i);
      return match ? Math.max(m, Number(match[1])) : m;
    }, 0);
    return 'RPT-' + String(maxNum + 1).padStart(4, '0');
  },

  _getReportPhotosDocRef(reportId, wsId) {
    if (!this.db || !reportId) return null;
    const id = wsId || this.getWorkspaceId();
    const docName = 'report_photos_' + String(reportId).replace(/[^a-zA-Z0-9_-]/g, '');
    if (id === 'primary') {
      return this.db.collection('motocontrol_app').doc(docName);
    }
    return this.db.collection('motocontrol_workspaces').doc(id).collection('data').doc(docName);
  },

  async saveReportPhotos(reportId, photos) {
    if (!reportId || !Array.isArray(photos) || photos.length === 0) return { success: true };
    const cleanPhotos = photos.slice(0, 4).map(p => ({
      dataUrl: String(p.dataUrl || ''),
      name: String(p.name || 'foto.jpg'),
      sizeKb: Number(p.sizeKb || 0)
    })).filter(p => p.dataUrl.startsWith('data:image/'));
    try {
      localStorage.setItem('mc_rep_photos_' + reportId, JSON.stringify(cleanPhotos));
    } catch (e) {}
    const docRef = this._getReportPhotosDocRef(reportId);
    if (this.isFirebaseActive && docRef) {
      try {
        await docRef.set({
          reportId,
          photos: cleanPhotos,
          updatedAt: new Date().toISOString()
        });
      } catch (e) {
        console.warn('Error saving report photos to Firestore:', e);
      }
    }
    return { success: true, count: cleanPhotos.length };
  },

  async getReportPhotos(reportId) {
    if (!reportId) return [];
    const docRef = this._getReportPhotosDocRef(reportId);
    if (this.isFirebaseActive && docRef) {
      try {
        const snap = await docRef.get();
        if (snap.exists) {
          const d = snap.data() || {};
          if (Array.isArray(d.photos)) {
            try { localStorage.setItem('mc_rep_photos_' + reportId, JSON.stringify(d.photos)); } catch (e) {}
            return d.photos;
          }
        }
      } catch (e) {
        console.warn('Error loading report photos from Firestore:', e);
      }
    }
    try {
      const raw = localStorage.getItem('mc_rep_photos_' + reportId);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [];
  },

  async deleteReportPhotos(reportId) {
    if (!reportId) return;
    try { localStorage.removeItem('mc_rep_photos_' + reportId); } catch (e) {}
    const docRef = this._getReportPhotosDocRef(reportId);
    if (this.isFirebaseActive && docRef) {
      try { await docRef.delete(); } catch (e) {}
    }
  },

  addEquipmentReport({ plate, driver, date, items, parentReportCode = '', notes = '', photoCount = 0 }) {
    const chk = this.canDo('create');
    if (!chk.ok) return { success: false, message: chk.message };
    const data = this.getCleanData();
    const actor = this.getActor();
    const cleanPlate = String(plate || '').trim().toUpperCase();
    if (!cleanPlate) return { success: false, message: 'Selecciona el motocarro para el reporte.' };
    const validItems = (Array.isArray(items) ? items : [])
      .map((it, idx) => ({
        id: it.id || ('nov-' + Date.now() + '-' + idx + '-' + Math.floor(Math.random() * 1000)),
        text: String(it.text || '').trim(),
        severity: it.severity === 'critical' ? 'critical' : 'normal',
        solved: Boolean(it.solved),
        solvedAt: it.solved ? (it.solvedAt || this.getNowLocalTimestamp()) : '',
        solvedByOrderId: it.solvedByOrderId || ''
      }))
      .filter(it => it.text.length > 0);
    if (validItems.length === 0) {
      return { success: false, message: 'Agrega al menos una novedad al reporte.' };
    }
    const v = data.vehicles.find(veh => String(veh.plate || '').toUpperCase() === cleanPlate) || {};
    const code = this._nextReportCode(data.equipmentReports);
    const report = {
      id: 'rpt-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      code,
      plate: cleanPlate,
      driver: driver || v.driver || 'Sin conductor',
      date: date || this.getTodayLocalISO(),
      notes: String(notes || '').trim(),
      parentReportCode: String(parentReportCode || '').trim(),
      linkedOrderIds: [],
      photoCount: Number(photoCount || 0),
      status: validItems.every(it => it.solved) ? 'closed' : 'open',
      items: validItems,
      createdBy: actor.name,
      createdAt: this.getNowLocalTimestamp()
    };
    data.equipmentReports.unshift(report);
    this.logAudit('Creación', 'Reportes', `Creó reporte ${code} para ${cleanPlate} (${validItems.length} novedad(es))`, true);
    this.persist();
    return { success: true, report };
  },

  toggleReportItemSolved(reportId, itemId) {
    const chk = this.canDo('edit');
    if (!chk.ok) return { success: false, message: chk.message };
    const data = this.getCleanData();
    const report = (data.equipmentReports || []).find(r => r.id === reportId);
    if (!report) return { success: false, message: 'Reporte no encontrado.' };
    const item = (report.items || []).find(it => it.id === itemId);
    if (!item) return { success: false, message: 'Novedad no encontrada.' };
    item.solved = !item.solved;
    item.solvedAt = item.solved ? this.getNowLocalTimestamp() : '';
    const allSolved = report.items.length > 0 && report.items.every(it => it.solved);
    if (allSolved && report.status === 'open') {
      report.status = 'in_progress';
    } else if (!allSolved && report.status === 'closed') {
      report.status = 'open';
    }
    this.logAudit('Edición', 'Reportes', `Marcó novedad "${item.text}" en ${report.code} como ${item.solved ? 'Solucionada' : 'Pendiente'}`, true);
    this.persist();
    return { success: true, report, item };
  },

  linkOrderToReport(reportId, orderId, solvedItemIds = [], closeIfRequested = false) {
    const data = this.getCleanData();
    const report = (data.equipmentReports || []).find(r => r.id === reportId || r.code === reportId);
    if (!report) return { success: false, message: 'Reporte no encontrado.' };
    if (!Array.isArray(report.linkedOrderIds)) report.linkedOrderIds = [];
    if (orderId && !report.linkedOrderIds.includes(orderId)) {
      report.linkedOrderIds.push(orderId);
    }
    const idSet = new Set(Array.isArray(solvedItemIds) ? solvedItemIds : []);
    (report.items || []).forEach(it => {
      if (idSet.has(it.id)) {
        it.solved = true;
        it.solvedAt = this.getNowLocalTimestamp();
        if (orderId) it.solvedByOrderId = orderId;
      }
    });
    if (report.status === 'open') report.status = 'in_progress';
    if (closeIfRequested) {
      return this.closeEquipmentReport(report.id, { createPendingFollowUp: true });
    }
    this.persist();
    return { success: true, report };
  },

  closeEquipmentReport(reportId, { createPendingFollowUp = true } = {}) {
    const chk = this.canDo('edit');
    if (!chk.ok) return { success: false, message: chk.message };
    const data = this.getCleanData();
    const actor = this.getActor();
    const report = (data.equipmentReports || []).find(r => r.id === reportId);
    if (!report) return { success: false, message: 'Reporte no encontrado.' };

    const pendingItems = (report.items || []).filter(it => !it.solved);
    report.status = 'closed';
    report.closedAt = this.getNowLocalTimestamp();
    report.closedBy = actor.name;

    let followUpReport = null;
    if (pendingItems.length > 0 && createPendingFollowUp) {
      const nextCode = this._nextReportCode(data.equipmentReports);
      followUpReport = {
        id: 'rpt-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        code: nextCode,
        plate: report.plate,
        driver: report.driver,
        date: this.getTodayLocalISO(),
        notes: `Generado automáticamente por pendientes al cerrar ${report.code}`,
        parentReportCode: report.code,
        linkedOrderIds: [],
        status: 'open',
        items: pendingItems.map((it, idx) => ({
          id: 'nov-' + Date.now() + '-' + idx + '-' + Math.floor(Math.random() * 1000),
          text: it.text,
          severity: it.severity,
          solved: false,
          solvedAt: '',
          solvedByOrderId: ''
        })),
        createdBy: actor.name,
        createdAt: this.getNowLocalTimestamp()
      };
      report.followUpReportCode = nextCode;
      data.equipmentReports.unshift(followUpReport);
    }

    this.logAudit('Edición', 'Reportes', `Cerró orden de reporte ${report.code}${followUpReport ? ` y generó orden pendiente ${followUpReport.code} (${pendingItems.length} pendiente(s))` : ' (100% solucionado)'}`, true);
    this.persist();
    return { success: true, report, followUpReport, pendingCount: pendingItems.length };
  },

  deleteEquipmentReport(reportId) {
    const chk = this.canDo('delete');
    if (!chk.ok) return { success: false, message: chk.message };
    const data = this.getCleanData();
    const target = (data.equipmentReports || []).find(r => r.id === reportId);
    const prevLen = (data.equipmentReports || []).length;
    data.equipmentReports = (data.equipmentReports || []).filter(r => r.id !== reportId);
    if (data.equipmentReports.length === prevLen) return { success: false, message: 'Reporte no encontrado.' };
    this.deleteReportPhotos(reportId);
    this.logAudit('Eliminación', 'Reportes', `Eliminó reporte ${target ? target.code : reportId}`, true);
    this.persist();
    return { success: true };
  },

  getVehicles() {
    const data = this.getCleanData();
    return data.vehicles || [];
  },

  getTransactions() {
    const data = this.getCleanData();
    return data.transactions || [];
  },

  getMaintenanceOrders() {
    const data = this.getCleanData();
    return data.maintenanceOrders || [];
  },

  getDocuments() {
    const data = this.getCleanData();
    return data.documents || [];
  },

  getSpareParts() {
    const data = this.getCleanData();
    return data.spareParts || [];
  },

  getMaintenanceTypes() {
    const data = this.getCleanData();
    return data.maintenanceTypes || [];
  },

  async clearAllData() {
    const chk = this.canDo('reset_db');
    if (!chk.ok) return { success: false, message: chk.message };
    this.data = {
      vehicles: [],
      transactions: [],
      maintenanceOrders: [],
      documents: [],
      accounts: JSON.parse(JSON.stringify(DEFAULT_INITIAL_DATA.accounts)),
      spareParts: [],
      partUsages: [],
      auditLogs: [],
      maintenanceTypes: JSON.parse(JSON.stringify(DEFAULT_INITIAL_DATA.maintenanceTypes)),
      settings: JSON.parse(JSON.stringify(DEFAULT_INITIAL_DATA.settings))
    };
    try {
      localStorage.removeItem(this._getLocalDataKey());
      localStorage.setItem(this._getCleanFlagKey(), 'true');
    } catch (e) {}
    this.logAudit('Eliminación', 'Seguridad', 'Restableció la base de datos a cero', true);
    this.saveToLocal();
    if (this.isFirebaseActive && this.db) {
      try {
        await this._getFleetDocRef().set(JSON.parse(JSON.stringify(this.getCleanData())));
      } catch (e) {
        console.error('Error clearing Firestore:', e);
      }
    }
    window.dispatchEvent(new CustomEvent('motocontrol-data-updated'));
    window.dispatchEvent(new CustomEvent('motocontrol-render-dashboard'));
    return { success: true };
  },

  getAccounts() {
    if (!this.data || !this.data.accounts) {
      this.data.accounts = [];
    }
    return this.data.accounts;
  },

  addAccount(accountData) {
    const chk = this.canDo('manage_accounts');
    if (!chk.ok) return { success: false, message: chk.message };
    const chk2 = this.canDo('edit');
    if (!chk2.ok) return { success: false, message: chk2.message };
    const data = this.getCleanData();
    const name = String(accountData.name || '').trim();
    if (!name) return { success: false, message: 'El nombre de la cuenta es obligatorio.' };
    const existing = data.accounts.find(a => a.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      return { success: false, message: 'Ya existe una cuenta con este nombre.' };
    }
    const actor = this.getActor();
    const balance = Number(accountData.balance || 0);
    if (!Number.isFinite(balance) || balance < 0) {
      return { success: false, message: 'El saldo inicial debe ser un número mayor o igual a 0.' };
    }
    const newAccount = {
      id: 'acc-' + Date.now(),
      name: name,
      type: accountData.type || 'Bancaria',
      bank: accountData.bank || name,
      number: accountData.number || 'Sin número',
      balance: balance,
      description: accountData.description || 'Cuenta para operaciones de la flota',
      createdBy: actor.name,
      createdAt: this.getNowLocalTimestamp()
    };
    data.accounts.push(newAccount);
    this.logAudit('Creación', 'Gastos y Cuentas', `Creó cuenta "${name}" con saldo inicial $${balance.toLocaleString('es-CO')}`, true);

    if (balance > 0) {
      this.addTransaction({
        id: 'tx-init-' + Date.now(),
        type: 'income',
        account: name,
        category: 'Apertura de cuenta',
        concept: `Saldo inicial apertura ${name}`,
        amount: balance,
        date: this.getTodayLocalISO(),
        plate: 'General',
        skipAudit: true
      });
    } else {
      this.persist();
    }
    return { success: true, account: newAccount };
  },

  updateAccount(originalName, updates) {
    const chk = this.canDo('manage_accounts');
    if (!chk.ok) return { success: false, message: chk.message };
    const chk2 = this.canDo('edit');
    if (!chk2.ok) return { success: false, message: chk2.message };
    const data = this.getCleanData();
    const acc = (data.accounts || []).find(a => a.name.toLowerCase() === String(originalName || '').toLowerCase());
    if (!acc) return { success: false, message: 'Cuenta no encontrada.' };

    const newName = String(updates.name || '').trim();
    if (!newName) return { success: false, message: 'El nombre de la cuenta es obligatorio.' };
    const duplicate = data.accounts.find(a => a !== acc && a.name.toLowerCase() === newName.toLowerCase());
    if (duplicate) return { success: false, message: 'Ya existe otra cuenta con ese nombre.' };

    const oldName = acc.name;
    const actor = this.getActor();
    acc.name = newName;
    acc.type = updates.type || acc.type || 'Bancaria';
    acc.bank = updates.bank !== undefined ? String(updates.bank).trim() || newName : acc.bank;
    acc.number = updates.number !== undefined ? String(updates.number).trim() || 'Sin número' : acc.number;
    acc.description = updates.description !== undefined ? String(updates.description).trim() || 'Cuenta para operaciones de la flota' : acc.description;
    acc.updatedBy = actor.name;
    acc.lastUpdated = new Date().toISOString();

    // Si cambió el nombre, propagar en todos los movimientos y documentos
    if (oldName.toLowerCase() !== newName.toLowerCase()) {
      const oldLower = oldName.toLowerCase();
      (data.transactions || []).forEach(tx => {
        if (String(tx.account || '').toLowerCase() === oldLower) tx.account = newName;
        if (String(tx.fromAccount || '').toLowerCase() === oldLower) {
          tx.fromAccount = newName;
          if (tx.toAccount) tx.account = `${tx.fromAccount} → ${tx.toAccount}`;
        }
        if (String(tx.toAccount || '').toLowerCase() === oldLower) {
          tx.toAccount = newName;
          if (tx.fromAccount) tx.account = `${tx.fromAccount} → ${tx.toAccount}`;
        }
      });
      (data.documents || []).forEach(d => {
        if (String(d.account || '').toLowerCase() === oldLower) d.account = newName;
      });
    }

    this.reconcileAccountBalances(false);
    this.reconcileVehicleWorkshopStatus();
    this.logAudit('Edición', 'Gastos y Cuentas', `Editó cuenta "${oldName}"${oldName !== newName ? ` → "${newName}"` : ''} (N°: ${acc.number})`, true);
    this.persist();
    return { success: true, account: acc };
  },

  // --- Gestión de Categorías Independientes (Gastos vs. Ingresos) ---
  getDefaultCategories() {
    return {
      expense: [
        'Combustible / Tanqueo',
        'Mantenimiento / Taller',
        'Compra de repuestos',
        'SOAT / Tecnomecánica',
        'Gasto administrativo',
        'Multas / Comparendos',
        'Lavado / Aseo'
      ],
      income: [
        'Recaudo tarifa diaria',
        'Abono deuda / Cuota',
        'Venta de motocarro',
        'Ingreso adicional / Otros',
        'Apertura de cuenta'
      ]
    };
  },

  getCategories(kind = null) {
    const data = this.getCleanData();
    const defs = this.getDefaultCategories();
    if (!data.categories || typeof data.categories !== 'object') {
      data.categories = { expense: [...defs.expense], income: [...defs.income] };
    }
    if (!Array.isArray(data.categories.expense) || data.categories.expense.length === 0) {
      data.categories.expense = [...defs.expense];
    }
    if (!Array.isArray(data.categories.income) || data.categories.income.length === 0) {
      data.categories.income = [...defs.income];
    }
    if (kind === 'expense') return data.categories.expense;
    if (kind === 'income') return data.categories.income;
    return data.categories;
  },

  addCategory(kind, name) {
    const chk = this.canDo('edit');
    if (!chk.ok) return { success: false, message: chk.message };
    const k = kind === 'income' ? 'income' : 'expense';
    const clean = String(name || '').trim();
    if (!clean) return { success: false, message: 'Escribe el nombre de la categoría.' };
    const list = this.getCategories(k);
    if (list.some(c => c.toLowerCase() === clean.toLowerCase())) {
      return { success: false, message: 'Ya existe una categoría con ese nombre en esta sección.' };
    }
    list.push(clean);
    this.logAudit('Creación', 'Categorías', `Agregó categoría de ${k === 'income' ? 'Ingresos' : 'Gastos'}: "${clean}"`, true);
    this.persist();
    return { success: true, list };
  },

  renameCategory(kind, oldName, newName) {
    const chk = this.canDo('edit');
    if (!chk.ok) return { success: false, message: chk.message };
    const k = kind === 'income' ? 'income' : 'expense';
    const cleanNew = String(newName || '').trim();
    if (!cleanNew) return { success: false, message: 'El nuevo nombre no puede estar vacío.' };
    const list = this.getCategories(k);
    const idx = list.findIndex(c => c.toLowerCase() === String(oldName || '').toLowerCase());
    if (idx === -1) return { success: false, message: 'Categoría no encontrada.' };
    if (list.some((c, i) => i !== idx && c.toLowerCase() === cleanNew.toLowerCase())) {
      return { success: false, message: 'Ya existe otra categoría con ese nombre.' };
    }
    const prev = list[idx];
    list[idx] = cleanNew;
    const data = this.getCleanData();
    (data.transactions || []).forEach(tx => {
      if (tx.type === k && String(tx.category || '').toLowerCase() === prev.toLowerCase()) {
        tx.category = cleanNew;
      }
    });
    this.logAudit('Edición', 'Categorías', `Renombró categoría (${k === 'income' ? 'Ingresos' : 'Gastos'}): "${prev}" → "${cleanNew}"`, true);
    this.persist();
    return { success: true, list };
  },

  deleteCategory(kind, name) {
    const chk = this.canDo('delete');
    if (!chk.ok) return { success: false, message: chk.message };
    const k = kind === 'income' ? 'income' : 'expense';
    const list = this.getCategories(k);
    if (list.length <= 1) {
      return { success: false, message: 'Debe quedar al menos una categoría disponible.' };
    }
    const prevLen = list.length;
    const data = this.getCleanData();
    data.categories[k] = list.filter(c => c.toLowerCase() !== String(name || '').toLowerCase());
    if (data.categories[k].length === prevLen) return { success: false, message: 'Categoría no encontrada.' };
    this.logAudit('Eliminación', 'Categorías', `Eliminó categoría de ${k === 'income' ? 'Ingresos' : 'Gastos'}: "${name}"`, true);
    this.persist();
    return { success: true };
  },

  deleteAccount(accountName) {
    const chk = this.canDo('manage_accounts');
    if (!chk.ok) return { success: false, message: chk.message };
    const chk2 = this.canDo('delete');
    if (!chk2.ok) return { success: false, message: chk2.message };
    const data = this.getCleanData();
    const accLower = String(accountName || '').trim().toLowerCase();
    const prevLen = data.accounts.length;
    data.accounts = data.accounts.filter(a => a.name.toLowerCase() !== accLower);
    if (data.accounts.length === prevLen) return { success: false, message: 'Cuenta no encontrada.' };
    // Eliminar el movimiento sintético de apertura de esa cuenta
    data.transactions = data.transactions.filter(t => !(
      t.category === 'Apertura de cuenta' &&
      String(t.account || '').trim().toLowerCase() === accLower
    ));
    this.logAudit('Eliminación', 'Gastos y Cuentas', `Eliminó la cuenta "${accountName}"`, true);
    this.persist();
    return { success: true };
  },

  deleteVehicle(plate) {
    const chk = this.canDo('manage_fleet');
    if (!chk.ok) return { success: false, message: chk.message };
    const chk2 = this.canDo('delete');
    if (!chk2.ok) return { success: false, message: chk2.message };
    const data = this.getCleanData();
    const plateUp = String(plate || '').trim().toUpperCase();
    const prevLen = data.vehicles.length;
    data.vehicles = data.vehicles.filter(v => v.plate.toUpperCase() !== plateUp);
    if (data.vehicles.length === prevLen) return { success: false, message: 'Motocarro no encontrado.' };

    // Revertir movimientos de Compra/Venta del vehículo eliminado y recalcular saldos
    const prevTxLen = data.transactions.length;
    data.transactions = data.transactions.filter(t => {
      if (t.sourceType === 'vehicle' && String(t.sourceId || '').toUpperCase() === plateUp) return false;
      const isBuyOrSell = (t.category === 'Compra de vehículo' || t.category === 'Venta de vehículo') &&
        String(t.plate || '').trim().toUpperCase() === plateUp;
      return !isBuyOrSell;
    });
    const removedTxCount = prevTxLen - data.transactions.length;
    if (removedTxCount > 0) this.reconcileAccountBalances(false);

    this.logAudit('Eliminación', 'Flota', `Eliminó el motocarro ${plateUp}${removedTxCount > 0 ? ` (revirtió ${removedTxCount} movimiento(s) de compra/venta)` : ''}`, true);
    this.persist();
    return { success: true, removedTransactionsCount: removedTxCount };
  }
};

// --- Utilidad Criptográfica SHA-256 (sin dependencias externas, funciona en HTTPS, localhost y Node) ---
function mcSha256Hex(str) {
  const bytes = new TextEncoder().encode(str);
  const K = [
    0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
  ];
  const H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const len = bytes.length;
  const totalLen = Math.ceil((len + 9) / 64) * 64;
  const padded = new Uint8Array(totalLen);
  padded.set(bytes);
  padded[len] = 0x80;
  const bitLenHi = Math.floor((len * 8) / 0x100000000);
  const bitLenLo = (len * 8) >>> 0;
  const view = new DataView(padded.buffer);
  view.setUint32(totalLen - 8, bitLenHi, false);
  view.setUint32(totalLen - 4, bitLenLo, false);

  const w = new Uint32Array(64);
  const rrot = (x, n) => (x >>> n) | (x << (32 - n));
  for (let offset = 0; offset < totalLen; offset += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(offset + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rrot(w[i - 15], 7) ^ rrot(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rrot(w[i - 2], 17) ^ rrot(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rrot(e, 6) ^ rrot(e, 11) ^ rrot(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rrot(a, 2) ^ rrot(a, 13) ^ rrot(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  return H.map(x => x.toString(16).padStart(8, '0')).join('');
}

// --- Gestor de Autenticación Segura, Roles por Turno y Cuentas en la Nube ---
window.AuthManager = {
  STORAGE_USERS_KEY: 'motocontrol_security_users',
  STORAGE_SESSION_KEY: 'motocontrol_auth_user',
  STORAGE_LOCK_KEY: 'motocontrol_login_lock',
  STORAGE_WORKSPACE_KEY: 'motocontrol_active_workspace',
  LEGACY_USERS_KEY: 'motocontrol_registered_users',
  LEGACY_DEMO_EMAILS: ['admin@motocontrol.com', 'operador@motocontrol.com', 'tesoreria@motocontrol.com'],
  LEGACY_DEMO_USERNAMES: ['admin', 'operador', 'tesoreria'],
  OWNER_ONLY_PERMS: ['manage_users', 'reset_db', 'firebase_config'],
  cloudHasExistingData: false,
  PERM_DEFS: [
    { key: 'view', label: 'Ver dashboard, flota y reportes' },
    { key: 'create', label: 'Registrar ingresos, gastos y tarifas' },
    { key: 'edit', label: 'Editar registros y mantenimientos' },
    { key: 'delete', label: 'Eliminar registros' },
    { key: 'manage_fleet', label: 'Gestionar motocarros y conductores' },
    { key: 'manage_accounts', label: 'Gestionar cuentas bancarias y traspasos' },
    { key: 'manage_inventory', label: 'Gestionar inventario y repuestos' },
    { key: 'view_audit', label: 'Ver historial de turnos (auditoría)' }
  ],
  ROLE_DEFS: {
    owner: { label: 'Administrador Principal', perms: ['view', 'create', 'edit', 'delete', 'manage_fleet', 'manage_accounts', 'manage_inventory', 'manage_users', 'view_audit', 'reset_db', 'firebase_config'] },
    admin: { label: 'Co-Administrador', perms: ['view', 'create', 'edit', 'delete', 'manage_fleet', 'manage_accounts', 'manage_inventory', 'view_audit'] },
    supervisor: { label: 'Supervisor', perms: ['view', 'create', 'edit', 'manage_fleet', 'manage_inventory', 'view_audit'] },
    operator: { label: 'Operario', perms: ['view', 'create'] }
  },

  sanitizePermissions(roleKey, perms) {
    const rk = this.ROLE_DEFS[roleKey] && roleKey !== 'owner' ? roleKey : 'operator';
    const validSet = new Set(this.PERM_DEFS.map(p => p.key));
    const list = Array.isArray(perms) ? perms : this.ROLE_DEFS[rk].perms;
    const cleaned = [...new Set(list.filter(p => validSet.has(p) && !this.OWNER_ONLY_PERMS.includes(p)))];
    if (!cleaned.includes('view')) cleaned.unshift('view');
    return cleaned;
  },

  getActiveWorkspaceId() {
    const cur = this.getCurrentUser();
    if (cur && cur.workspaceId) return cur.workspaceId;
    try { return localStorage.getItem(this.STORAGE_WORKSPACE_KEY) || 'primary'; } catch (e) { return 'primary'; }
  },

  _setActiveWorkspaceId(wsId) {
    try {
      if (wsId) localStorage.setItem(this.STORAGE_WORKSPACE_KEY, wsId);
      else localStorage.removeItem(this.STORAGE_WORKSPACE_KEY);
    } catch (e) {}
  },

  getActiveWorkspaceName() {
    const cur = this.getCurrentUser();
    return (cur && cur.workspaceName) || 'Flota Principal';
  },

  _getUsersStorageKey(wsId) {
    const id = wsId || this.getActiveWorkspaceId();
    return id === 'primary' ? this.STORAGE_USERS_KEY : (this.STORAGE_USERS_KEY + '_' + id);
  },

  _getSecurityDocRef(wsId) {
    if (!window.MotoData || !window.MotoData.db) return null;
    const id = wsId || this.getActiveWorkspaceId();
    if (id === 'primary') {
      return window.MotoData.db.collection('motocontrol_app').doc('security_config');
    }
    return window.MotoData.db.collection('motocontrol_workspaces').doc(id).collection('data').doc('security_config');
  },

  _emailHash(email) {
    return mcSha256Hex('mc-dir:' + String(email || '').trim().toLowerCase()).slice(0, 32);
  },

  _getDirectoryDocRef(email) {
    if (!window.MotoData || !window.MotoData.db) return null;
    return window.MotoData.db.collection('motocontrol_directory').doc(this._emailHash(email));
  },

  async _getDirectoryMemberships(email) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const list = [];
    if (!window.MotoData || !window.MotoData.db || !cleanEmail) return list;
    try {
      const ref = this._getDirectoryDocRef(cleanEmail);
      const snap = await ref.get();
      if (snap.exists) {
        const data = snap.data() || {};
        if (Array.isArray(data.memberships)) {
          data.memberships.forEach(m => {
            if (m && m.workspaceId && !list.some(x => x.workspaceId === m.workspaceId)) list.push(m);
          });
        }
      }
    } catch (e) {}
    return list;
  },

  async _upsertDirectoryMembership(email, entry) {
    const ref = this._getDirectoryDocRef(email);
    if (!ref || !entry || !entry.workspaceId) return;
    try {
      const existing = await this._getDirectoryMemberships(email);
      const idx = existing.findIndex(m => m.workspaceId === entry.workspaceId);
      if (idx !== -1) existing[idx] = { ...existing[idx], ...entry };
      else existing.push(entry);
      await ref.set(JSON.parse(JSON.stringify({ memberships: existing, updatedAt: new Date().toISOString() })));
    } catch (e) {
      console.warn('Error updating directory:', e);
    }
  },

  async _removeDirectoryMembership(email, wsId) {
    const ref = this._getDirectoryDocRef(email);
    if (!ref || !wsId) return;
    try {
      const existing = await this._getDirectoryMemberships(email);
      const filtered = existing.filter(m => m.workspaceId !== wsId);
      await ref.set(JSON.parse(JSON.stringify({ memberships: filtered, updatedAt: new Date().toISOString() })));
    } catch (e) {
      console.warn('Error removing directory entry:', e);
    }
  },

  _randomChars(len, alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789') {
    const arr = new Uint8Array(len);
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(arr, b => alphabet[b % alphabet.length]).join('');
  },

  generateSalt() {
    return this._randomChars(24, '0123456789abcdef');
  },

  generateRecoveryCode() {
    return `MC-${this._randomChars(4)}-${this._randomChars(4)}-${this._randomChars(4)}`;
  },

  hashPassword(plain, salt) {
    return mcSha256Hex(`${salt}:motocontrol:${plain}`);
  },

  _constantTimeEqual(a, b) {
    const s1 = String(a || '');
    const s2 = String(b || '');
    if (!s1 || s1.length !== s2.length) return false;
    let diff = 0;
    for (let i = 0; i < s1.length; i++) {
      diff |= s1.charCodeAt(i) ^ s2.charCodeAt(i);
    }
    return diff === 0;
  },

  verifyPassword(plain, storedHash, salt) {
    if (!plain || !storedHash || !salt) return false;
    return this._constantTimeEqual(this.hashPassword(plain, salt), storedHash);
  },

  normalizeRoleKey(roleInput) {
    const r = String(roleInput || '').toLowerCase();
    if (r === 'owner' || r.includes('principal')) return 'owner';
    if (r === 'supervisor' || r.includes('supervis')) return 'supervisor';
    if (r === 'operator' || r.includes('solo ingreso') || r.includes('operad') || r.includes('operar')) return 'operator';
    return 'admin';
  },

  _isLegacyDemo(u) {
    if (!u) return true;
    const email = (u.email || '').toLowerCase().trim();
    const uname = (u.username || '').toLowerCase().trim();
    return this.LEGACY_DEMO_EMAILS.includes(email) || (this.LEGACY_DEMO_USERNAMES.includes(uname) && (!u.passwordHash && u.password === '123456'));
  },

  getUsers(wsId) {
    try {
      const raw = localStorage.getItem(this._getUsersStorageKey(wsId));
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter(u => !this._isLegacyDemo(u));
      }
    } catch (e) {}
    return [];
  },

  _saveUsersLocal(users, wsId) {
    try {
      localStorage.setItem(this._getUsersStorageKey(wsId), JSON.stringify(users));
    } catch (e) {}
  },

  async _pushUsersToCloud(users, wsId) {
    const docRef = this._getSecurityDocRef(wsId);
    if (!docRef) return;
    try {
      const clean = JSON.parse(JSON.stringify({
        users: users,
        setupLocked: users.length > 0,
        updatedAt: new Date().toISOString()
      }));
      await docRef.set(clean);
    } catch (e) {
      console.error('Error syncing security_config:', e);
    }
  },

  initSecurity() {
    // 1. Limpiar sesiones demo antiguas inmediatamente
    const sess = this.getCurrentUser();
    if (sess && this._isLegacyDemo(sess)) {
      this._clearSessionStorage();
    }

    // 2. Migrar cuenta real previa (del dueño) guardada sin hash y eliminar cuentas demo
    try {
      const legacyRaw = localStorage.getItem(this.LEGACY_USERS_KEY);
      if (legacyRaw) {
        const legacyList = JSON.parse(legacyRaw);
        if (Array.isArray(legacyList)) {
          const currentSec = this.getUsers();
          const realLegacy = legacyList.filter(u => !this._isLegacyDemo(u) && (u.email || u.username) && u.password);
          let hasOwner = currentSec.some(u => u.roleKey === 'owner');
          realLegacy.forEach((lu, idx) => {
            const email = (lu.email || lu.username || '').toLowerCase().trim();
            if (!email || currentSec.some(cu => cu.email === email || cu.username === email)) return;
            const roleKey = !hasOwner && idx === 0 ? 'owner' : this.normalizeRoleKey(lu.role);
            if (roleKey === 'owner') hasOwner = true;
            const salt = this.generateSalt();
            currentSec.push({
              id: 'usr-' + Date.now() + '-' + idx,
              name: (lu.name || email.split('@')[0]).trim(),
              username: (lu.username || email.split('@')[0]).toLowerCase().trim(),
              email: email,
              roleKey: roleKey,
              role: this.ROLE_DEFS[roleKey].label,
              salt: salt,
              passwordHash: this.hashPassword(String(lu.password), salt),
              active: true,
              createdAt: new Date().toISOString()
            });
          });
          if (currentSec.length > 0) this._saveUsersLocal(currentSec);
        }
        localStorage.removeItem(this.LEGACY_USERS_KEY);
      }
    } catch (e) {}

    // 3. Revalidar sesión actual contra usuarios seguros
    const updatedUsers = this.getUsers();
    const cur = this.getCurrentUser();
    if (cur && updatedUsers.length > 0) {
      const match = updatedUsers.find(u => u.id === cur.id || u.email === (cur.email || '').toLowerCase());
      if (!match || match.active === false) {
        this._clearSessionStorage();
      } else {
        this._persistSessionObject(this._toSafeSession(match, {
          workspaceId: cur.workspaceId,
          workspaceName: cur.workspaceName,
          memberships: cur.memberships
        }), this._isRememberedSession());
      }
    } else if (cur && updatedUsers.length === 0) {
      this._clearSessionStorage();
    }
  },

  async syncSecurityWithCloud(wsId) {
    const targetWs = wsId || this.getActiveWorkspaceId();
    const docRef = this._getSecurityDocRef(targetWs);
    if (!docRef) return;
    try {
      const snap = await docRef.get();
      let localUsers = this.getUsers(targetWs);

      if (snap.exists) {
        const cloud = snap.data() || {};
        const cloudUsers = Array.isArray(cloud.users) ? cloud.users.filter(u => !this._isLegacyDemo(u)) : [];
        if (cloudUsers.length > 0) {
          if (targetWs === 'primary') {
            const cloudEmails = new Set(cloudUsers.map(u => (u.email || '').toLowerCase()));
            const extraLocal = localUsers.filter(u => !cloudEmails.has((u.email || '').toLowerCase()));
            if (extraLocal.length > 0) {
              const hasCloudOwner = cloudUsers.some(u => u.roleKey === 'owner');
              extraLocal.forEach(eu => {
                if (hasCloudOwner && eu.roleKey === 'owner') {
                  eu.roleKey = 'admin';
                  eu.role = this.ROLE_DEFS.admin.label;
                }
              });
              const merged = [...cloudUsers, ...extraLocal];
              this._saveUsersLocal(merged, targetWs);
              await this._pushUsersToCloud(merged, targetWs);
            } else {
              this._saveUsersLocal(cloudUsers, targetWs);
            }
          } else {
            this._saveUsersLocal(cloudUsers, targetWs);
          }
        } else if (localUsers.length > 0) {
          await this._pushUsersToCloud(localUsers, targetWs);
        }
      } else if (localUsers.length > 0 && targetWs === 'primary') {
        await this._pushUsersToCloud(localUsers, targetWs);
      }

      if (targetWs === this.getActiveWorkspaceId()) {
        const finalUsers = this.getUsers(targetWs);
        const cur = this.getCurrentUser();
        if (cur) {
          const match = finalUsers.find(u => u.id === cur.id || (u.email || '').toLowerCase() === (cur.email || '').toLowerCase());
          if (!match || match.active === false) {
            this._clearSessionStorage();
          } else {
            this._persistSessionObject(this._toSafeSession(match, {
              workspaceId: targetWs,
              workspaceName: cur.workspaceName || (targetWs === 'primary' ? 'Flota Principal' : 'Mi Flota'),
              memberships: cur.memberships
            }), this._isRememberedSession());
          }
        }
      }
    } catch (e) {
      console.warn('Error syncing security_config:', e);
    }
  },

  needsInitialSetup() {
    return this.getUsers('primary').length === 0;
  },

  _toSafeSession(u, meta = {}) {
    const rk = this.ROLE_DEFS[u.roleKey] ? u.roleKey : this.normalizeRoleKey(u.role);
    const wsId = meta.workspaceId || this.getActiveWorkspaceId() || 'primary';
    const wsName = meta.workspaceName || (wsId === 'primary' ? 'Flota Principal' : 'Mi Flota');
    const perms = rk === 'owner'
      ? [...this.ROLE_DEFS.owner.perms]
      : (Array.isArray(u.permissions) ? this.sanitizePermissions(rk, u.permissions) : [...this.ROLE_DEFS[rk].perms]);
    return {
      id: u.id,
      name: u.name,
      username: u.username,
      email: u.email,
      roleKey: rk,
      role: this.ROLE_DEFS[rk].label,
      permissions: perms,
      firebaseAuthLinked: Boolean(u.firebaseAuthLinked),
      workspaceId: wsId,
      workspaceName: wsName,
      memberships: Array.isArray(meta.memberships) ? meta.memberships : undefined,
      active: u.active !== false
    };
  },

  _isRememberedSession() {
    try {
      return Boolean(localStorage.getItem(this.STORAGE_SESSION_KEY));
    } catch (e) {
      return true;
    }
  },

  _persistSessionObject(safeUser, remember = true) {
    try {
      const json = JSON.stringify(safeUser);
      if (remember) {
        localStorage.setItem(this.STORAGE_SESSION_KEY, json);
        if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(this.STORAGE_SESSION_KEY);
      } else {
        if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(this.STORAGE_SESSION_KEY, json);
        localStorage.removeItem(this.STORAGE_SESSION_KEY);
      }
    } catch (e) {}
  },

  _clearSessionStorage() {
    try {
      localStorage.removeItem(this.STORAGE_SESSION_KEY);
      if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(this.STORAGE_SESSION_KEY);
    } catch (e) {}
  },

  getCurrentUser() {
    try {
      const raw = localStorage.getItem(this.STORAGE_SESSION_KEY) || (typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(this.STORAGE_SESSION_KEY) : null);
      if (!raw) return null;
      const u = JSON.parse(raw);
      if (!u || this._isLegacyDemo(u)) return null;
      return u;
    } catch (e) {
      return null;
    }
  },

  can(perm) {
    const u = this.getCurrentUser();
    if (!u) return false;
    const rk = u.roleKey || this.normalizeRoleKey(u.role);
    if (rk === 'owner') return this.ROLE_DEFS.owner.perms.includes(perm);
    if (this.OWNER_ONLY_PERMS.includes(perm)) return false;
    if (Array.isArray(u.permissions)) return u.permissions.includes(perm);
    const def = this.ROLE_DEFS[rk] || this.ROLE_DEFS.operator;
    return def.perms.includes(perm);
  },

  _getLockState() {
    try {
      const raw = localStorage.getItem(this.STORAGE_LOCK_KEY);
      return raw ? JSON.parse(raw) : { attempts: 0, lockedUntil: 0 };
    } catch (e) {
      return { attempts: 0, lockedUntil: 0 };
    }
  },

  _setLockState(state) {
    try {
      localStorage.setItem(this.STORAGE_LOCK_KEY, JSON.stringify(state));
    } catch (e) {}
  },

  _getAuth() {
    if (window.MotoData && window.MotoData.auth) return window.MotoData.auth;
    if (typeof firebase !== 'undefined' && typeof firebase.auth === 'function' && firebase.apps && firebase.apps.length > 0) {
      return firebase.auth();
    }
    return null;
  },

  _isAuthNotEnabledError(err) {
    const code = String((err && err.code) || '');
    return code === 'auth/operation-not-allowed' || code === 'auth/configuration-not-found';
  },

  _isInvalidCredentialError(err) {
    const code = String((err && err.code) || '');
    return code === 'auth/wrong-password' || code === 'auth/invalid-credential' || code === 'auth/invalid-login-credentials';
  },

  _stripLegacyHash(u) {
    if (!u) return;
    u.firebaseAuthLinked = true;
    delete u.passwordHash;
    delete u.salt;
  },

  async _createAuthUserSecondary(email, password) {
    const cfg = window.MotoData && window.MotoData.firebaseConfig;
    if (typeof firebase === 'undefined' || typeof firebase.initializeApp !== 'function' || !cfg) {
      return { handled: false };
    }
    const helperName = 'mc-user-helper-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
    let secApp = null;
    try {
      secApp = firebase.initializeApp(cfg, helperName);
      await secApp.auth().createUserWithEmailAndPassword(email, password);
      return { handled: true, success: true };
    } catch (err) {
      if (this._isAuthNotEnabledError(err)) return { handled: false };
      return { handled: true, success: false, error: err };
    } finally {
      if (secApp) {
        try { await secApp.auth().signOut(); } catch (e) {}
        try { await secApp.delete(); } catch (e) {}
      }
    }
  },

  async login(identifier, password, remember = true) {
    const blockedMsg = this._getLockBlockedMessage();
    if (blockedMsg) return { success: false, message: blockedMsg };

    const id = (identifier || '').trim().toLowerCase();
    const pass = (password || '').trim();
    if (!id || !pass) {
      return { success: false, message: 'Ingresa tu correo/usuario y contraseña.' };
    }

    const auth = this._getAuth();
    let firebaseSignedIn = false;
    let authNotEnabled = false;
    let firebaseAuthError = null;

    // 1. Si es correo y Firebase Auth está disponible, autenticar PRIMERO
    //    para que request.auth != null esté activo bajo firestore.rules.
    if (auth && id.includes('@')) {
      try {
        if (typeof firebase !== 'undefined' && firebase.auth && firebase.auth.Auth && firebase.auth.Auth.Persistence) {
          await auth.setPersistence(remember ? firebase.auth.Auth.Persistence.LOCAL : firebase.auth.Auth.Persistence.SESSION);
        }
      } catch (pe) {}
      try {
        await auth.signInWithEmailAndPassword(id, pass);
        firebaseSignedIn = true;
      } catch (err) {
        if (this._isAuthNotEnabledError(err)) {
          authNotEnabled = true;
        } else if (err && err.code === 'auth/too-many-requests') {
          return { success: false, message: 'Firebase bloqueó temporalmente los intentos por seguridad. Espera unos minutos o usa "¿Olvidaste tu contraseña?".' };
        } else {
          firebaseAuthError = err;
        }
      }
    }

    // 2. Leer membresías y usuarios (si firebaseSignedIn === true ya tenemos request.auth activo)
    let memberships = [];
    if (window.MotoData && window.MotoData.db) {
      if (id.includes('@')) {
        memberships = await this._getDirectoryMemberships(id);
      }
      await this.syncSecurityWithCloud('primary');
    }

    const primaryUsers = this.getUsers('primary');
    const primaryMatch = primaryUsers.find(u => (u.email || '').toLowerCase() === id || (u.username || '').toLowerCase() === id);
    if (primaryMatch && !memberships.some(m => m.workspaceId === 'primary')) {
      memberships.unshift({
        workspaceId: 'primary',
        workspaceName: 'Flota Principal',
        roleKey: primaryMatch.roleKey || 'owner',
        role: this.ROLE_DEFS[primaryMatch.roleKey || 'owner']?.label || 'Usuario'
      });
    }

    if (memberships.length === 0) {
      if (firebaseSignedIn && auth) {
        try { await auth.signOut(); } catch (e) {}
        return {
          success: false,
          message: 'Tu correo ingresó en Firebase Authentication, pero aún no está vinculado a ninguna flota. Verifica que coincida con el correo registrado o pulsa "Crear Cuenta".'
        };
      }
      const fail = this._recordFailedAttempt();
      if (fail.lockedUntil) {
        return { success: false, message: 'Cuenta temporalmente bloqueada 30 segundos por seguridad (5 intentos fallidos).' };
      }
      return { success: false, message: `Correo/usuario o contraseña incorrectos (${fail.attempts}/5).` };
    }

    const ownerWs = memberships.find(m => m.roleKey === 'owner');
    const targetMembership = ownerWs || memberships[0];
    const targetWsId = targetMembership.workspaceId;
    const targetWsName = targetMembership.workspaceName || (targetWsId === 'primary' ? 'Flota Principal' : 'Mi Flota');

    if (window.MotoData && window.MotoData.db && targetWsId !== 'primary') {
      await this.syncSecurityWithCloud(targetWsId);
    }

    const users = this.getUsers(targetWsId);
    const idx = users.findIndex(u => (u.email || '').toLowerCase() === id || (u.username || '').toLowerCase() === id);
    if (idx === -1) {
      if (firebaseSignedIn && auth) {
        try { await auth.signOut(); } catch (e) {}
      }
      const fail = this._recordFailedAttempt();
      if (fail.lockedUntil) {
        return { success: false, message: 'Cuenta temporalmente bloqueada 30 segundos por seguridad (5 intentos fallidos).' };
      }
      return { success: false, message: `Correo/usuario o contraseña incorrectos (${fail.attempts}/5).` };
    }

    const user = users[idx];
    if (user.active === false) {
      if (firebaseSignedIn && auth) {
        try { await auth.signOut(); } catch (e) {}
      }
      return { success: false, message: 'Este usuario está desactivado en esta flota. Contacta al Administrador Principal.' };
    }

    let authenticated = false;
    let shouldPersistUsers = false;

    if (firebaseSignedIn) {
      authenticated = true;
      if (!user.firebaseAuthLinked || user.passwordHash || user.salt) {
        this._stripLegacyHash(user);
        shouldPersistUsers = true;
      }
    } else if (auth && user.email) {
      // Caso A: el usuario escribió su username (no correo), intentar ahora con user.email
      if (!id.includes('@')) {
        try {
          if (typeof firebase !== 'undefined' && firebase.auth && firebase.auth.Auth && firebase.auth.Auth.Persistence) {
            await auth.setPersistence(remember ? firebase.auth.Auth.Persistence.LOCAL : firebase.auth.Auth.Persistence.SESSION);
          }
        } catch (pe) {}
        try {
          await auth.signInWithEmailAndPassword(user.email, pass);
          authenticated = true;
          if (!user.firebaseAuthLinked || user.passwordHash || user.salt) {
            this._stripLegacyHash(user);
            shouldPersistUsers = true;
          }
        } catch (err) {
          if (this._isAuthNotEnabledError(err)) authNotEnabled = true;
          else if (err && err.code === 'auth/too-many-requests') {
            return { success: false, message: 'Firebase bloqueó temporalmente los intentos por seguridad. Espera unos minutos o usa "¿Olvidaste tu contraseña?".' };
          } else firebaseAuthError = err;
        }
      }

      if (!authenticated) {
        if (authNotEnabled) {
          if (user.firebaseAuthLinked) {
            return { success: false, message: 'Firebase Authentication está desactivado. Habilita "Correo electrónico/contraseña" en Firebase Console.' };
          }
          authenticated = this.verifyPassword(pass, user.passwordHash, user.salt);
        } else if (firebaseAuthError &&
                   (firebaseAuthError.code === 'auth/user-not-found' || this._isInvalidCredentialError(firebaseAuthError)) &&
                   !user.firebaseAuthLinked && user.passwordHash && user.salt &&
                   this.verifyPassword(pass, user.passwordHash, user.salt)) {
          // Migración transparente: usuario legacy con clave válida -> crear en Firebase Auth
          try {
            await auth.createUserWithEmailAndPassword(user.email, pass);
            this._stripLegacyHash(user);
            shouldPersistUsers = true;
            authenticated = true;
          } catch (migErr) {
            if (this._isAuthNotEnabledError(migErr)) {
              authenticated = true;
            } else if (migErr && migErr.code === 'auth/email-already-in-use') {
              this._stripLegacyHash(user);
              shouldPersistUsers = true;
              authenticated = false;
            } else {
              return { success: false, message: 'No se pudo migrar la cuenta a Firebase Authentication: ' + ((migErr && migErr.message) || 'error desconocido') };
            }
          }
        } else {
          authenticated = false;
        }
      }
    } else if (!user.firebaseAuthLinked) {
      authenticated = this.verifyPassword(pass, user.passwordHash, user.salt);
    } else {
      return { success: false, message: 'Firebase Authentication no está disponible. Verifica tu conexión a internet y recarga la página.' };
    }

    if (shouldPersistUsers) {
      this._saveUsersLocal(users, targetWsId);
      await this._pushUsersToCloud(users, targetWsId);
    }

    if (!authenticated) {
      const fail = this._recordFailedAttempt();
      if (fail.lockedUntil) {
        return { success: false, message: 'Cuenta temporalmente bloqueada 30 segundos por seguridad (5 intentos fallidos).' };
      }
      return { success: false, message: `Correo/usuario o contraseña incorrectos (${fail.attempts}/5).` };
    }

    if (window.MotoData && window.MotoData.db && user.email) {
      this._upsertDirectoryMembership(user.email, {
        workspaceId: targetWsId,
        workspaceName: targetWsName,
        roleKey: user.roleKey || 'owner',
        role: this.ROLE_DEFS[user.roleKey || 'owner']?.label || user.role
      });
    }

    this._setLockState({ attempts: 0, lockedUntil: 0 });
    this._setActiveWorkspaceId(targetWsId);
    const safeUser = this._toSafeSession(user, { workspaceId: targetWsId, workspaceName: targetWsName, memberships });
    this._persistSessionObject(safeUser, remember);
    if (window.MotoData && typeof window.MotoData.onAuthenticatedLogin === 'function') {
      await window.MotoData.onAuthenticatedLogin(safeUser);
    }
    return { success: true, user: safeUser };
  },

  async switchWorkspace(targetWsId) {
    const cur = this.getCurrentUser();
    if (!cur) return { success: false, message: 'Sesión no iniciada.' };
    const memberships = await this._getDirectoryMemberships(cur.email);
    const primaryMatch = memberships.find(m => m.workspaceId === targetWsId);
    if (!primaryMatch) {
      return { success: false, message: 'No tienes acceso a esa flota.' };
    }
    await this.syncSecurityWithCloud(targetWsId);
    const users = this.getUsers(targetWsId);
    const match = users.find(u => (u.email || '').toLowerCase() === (cur.email || '').toLowerCase());
    if (!match || match.active === false) {
      return { success: false, message: 'Tu acceso a esa flota fue desactivado o eliminado.' };
    }
    this._setActiveWorkspaceId(targetWsId);
    const safeUser = this._toSafeSession(match, {
      workspaceId: targetWsId,
      workspaceName: primaryMatch.workspaceName || (targetWsId === 'primary' ? 'Flota Principal' : 'Mi Flota'),
      memberships
    });
    this._persistSessionObject(safeUser, this._isRememberedSession());
    if (window.MotoData && typeof window.MotoData.onAuthenticatedLogin === 'function') {
      await window.MotoData.onAuthenticatedLogin(safeUser);
    }
    return { success: true, user: safeUser };
  },

  async registerNewAccount({ businessName, name, email, password, recoveryKey }) {
    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPass = String(password || '').trim();
    const cleanBiz = String(businessName || '').trim() || `Flota de ${cleanName}`;
    const cleanRecKey = String(recoveryKey || '').trim();

    if (!cleanName || !cleanEmail || !cleanPass) {
      return { success: false, message: 'Completa nombre, correo electrónico y contraseña.' };
    }
    if (!cleanEmail.includes('@') || cleanEmail.length < 5) {
      return { success: false, message: 'Ingresa un correo electrónico válido.' };
    }
    if (cleanPass.length < 6) {
      return { success: false, message: 'La contraseña debe tener mínimo 6 caracteres.' };
    }
    if (cleanRecKey && cleanRecKey.length < 4) {
      return { success: false, message: 'Si ingresas llave de recuperación, debe tener mínimo 4 caracteres.' };
    }

    // Crear primero en Firebase Auth para tener request.auth activo si firestore.rules exige sesión
    const auth = this._getAuth();
    let firebaseAuthLinked = false;
    if (auth) {
      try {
        await auth.createUserWithEmailAndPassword(cleanEmail, cleanPass);
        firebaseAuthLinked = true;
      } catch (err) {
        if (!this._isAuthNotEnabledError(err)) {
          if (err && err.code === 'auth/email-already-in-use') {
            return { success: false, message: 'Este correo ya está registrado en Firebase Authentication. Inicia sesión o recupera tu clave.' };
          }
          return { success: false, message: 'No se pudo crear la cuenta: ' + ((err && err.message) || 'error') };
        }
      }
    }

    if (window.MotoData && window.MotoData.db) {
      const existingMem = await this._getDirectoryMemberships(cleanEmail);
      await this.syncSecurityWithCloud('primary');
      const inPrimary = this.getUsers('primary').some(u => (u.email || '').toLowerCase() === cleanEmail);
      if (inPrimary || existingMem.some(m => m.roleKey === 'owner')) {
        if (firebaseAuthLinked && auth && auth.currentUser && typeof auth.currentUser.delete === 'function') {
          try { await auth.currentUser.delete(); } catch (e) {}
        }
        return { success: false, message: 'Ya existe una cuenta registrada con este correo. Inicia sesión o usa "¿Olvidaste tu contraseña?".' };
      }
    }

    const wsId = 'ws-' + Date.now().toString(36) + '-' + this._randomChars(6).toLowerCase();
    const salt = firebaseAuthLinked ? '' : this.generateSalt();
    const recSalt = cleanRecKey ? this.generateSalt() : '';
    const ownerUser = {
      id: 'usr-' + Date.now(),
      name: cleanName,
      username: cleanEmail.split('@')[0],
      email: cleanEmail,
      roleKey: 'owner',
      role: this.ROLE_DEFS.owner.label,
      ...(firebaseAuthLinked ? { firebaseAuthLinked: true } : { salt, passwordHash: this.hashPassword(cleanPass, salt) }),
      ...(cleanRecKey ? { recoverySalt: recSalt, recoveryHash: this.hashPassword(cleanRecKey, recSalt), recoveryUpdatedAt: new Date().toISOString() } : {}),
      active: true,
      createdAt: new Date().toISOString()
    };

    const list = [ownerUser];
    this._saveUsersLocal(list, wsId);
    if (window.MotoData && window.MotoData.db) {
      try {
        await window.MotoData.db.collection('motocontrol_workspaces').doc(wsId).set({
          workspaceId: wsId,
          name: cleanBiz,
          ownerEmail: cleanEmail,
          ownerName: cleanName,
          createdAt: new Date().toISOString()
        });
        await window.MotoData._getFleetDocRef(wsId).set(JSON.parse(JSON.stringify(DEFAULT_INITIAL_DATA)));
      } catch (e) {
        console.warn('Error initializing new workspace:', e);
      }
      await this._pushUsersToCloud(list, wsId);
      await this._upsertDirectoryMembership(cleanEmail, {
        workspaceId: wsId,
        workspaceName: cleanBiz,
        roleKey: 'owner',
        role: this.ROLE_DEFS.owner.label,
        joinedAt: new Date().toISOString()
      });
    }

    this._setActiveWorkspaceId(wsId);
    const memberships = [{ workspaceId: wsId, workspaceName: cleanBiz, roleKey: 'owner', role: this.ROLE_DEFS.owner.label }];
    const safeUser = this._toSafeSession(ownerUser, { workspaceId: wsId, workspaceName: cleanBiz, memberships });
    this._persistSessionObject(safeUser, true);
    if (window.MotoData && typeof window.MotoData.onAuthenticatedLogin === 'function') {
      await window.MotoData.onAuthenticatedLogin(safeUser);
    }
    return { success: true, user: safeUser };
  },

  async createInvitation({ name, email, roleKey, permissions }) {
    if (!this.can('manage_users')) {
      return { success: false, message: 'Solo el Administrador Principal puede enviar invitaciones.' };
    }
    if (!window.MotoData || !window.MotoData.db) {
      return { success: false, message: 'Conecta Firebase primero para enviar invitaciones.' };
    }
    const cur = this.getCurrentUser();
    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanName || !cleanEmail || !cleanEmail.includes('@')) {
      return { success: false, message: 'Ingresa nombre completo y correo válido del colaborador.' };
    }

    const rk = (roleKey === 'admin' || roleKey === 'supervisor' || roleKey === 'operator') ? roleKey : 'operator';
    const perms = this.sanitizePermissions(rk, permissions);
    const wsId = this.getActiveWorkspaceId();
    const wsName = this.getActiveWorkspaceName();
    const token = this._randomChars(24, 'abcdefghijkmnpqrstuvwxyz23456789');
    const createdAt = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();

    const invitation = {
      token,
      workspaceId: wsId,
      workspaceName: wsName,
      name: cleanName,
      email: cleanEmail,
      roleKey: rk,
      role: this.ROLE_DEFS[rk].label,
      permissions: perms,
      invitedByName: cur ? cur.name : 'Administrador Principal',
      invitedByEmail: cur ? cur.email : '',
      status: 'pending',
      createdAt,
      expiresAt
    };

    try {
      await window.MotoData.db.collection('motocontrol_invitations').doc(token).set(JSON.parse(JSON.stringify(invitation)));
    } catch (e) {
      return { success: false, message: 'No se pudo guardar la invitación en Firebase: ' + (e.message || 'error') };
    }

    if (window.MotoData && window.MotoData.logAudit) {
      window.MotoData.logAudit('Creación', 'Colaboradores', `Invitó a ${cleanName} (${cleanEmail}) como ${invitation.role}`);
    }
    const baseUrl = (typeof window !== 'undefined' && window.location)
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://willfontalvo.github.io/motocontrol-flota/';
    const link = `${baseUrl}?invite=${token}`;
    return { success: true, invitation, link };
  },

  async getWorkspaceInvitations() {
    if (!this.can('manage_users') || !window.MotoData || !window.MotoData.db) return [];
    const wsId = this.getActiveWorkspaceId();
    try {
      const snap = await window.MotoData.db.collection('motocontrol_invitations').where('workspaceId', '==', wsId).get();
      const items = [];
      snap.forEach(doc => {
        const d = doc.data();
        if (d) items.push(d);
      });
      return items.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    } catch (e) {
      console.warn('Error loading invitations:', e);
      return [];
    }
  },

  async revokeInvitation(token) {
    if (!this.can('manage_users') || !window.MotoData || !window.MotoData.db) {
      return { success: false, message: 'Permiso denegado.' };
    }
    try {
      const ref = window.MotoData.db.collection('motocontrol_invitations').doc(token);
      const snap = await ref.get();
      if (!snap.exists) return { success: false, message: 'Invitación no encontrada.' };
      const inv = snap.data() || {};
      if (inv.workspaceId !== this.getActiveWorkspaceId()) {
        return { success: false, message: 'No puedes revocar invitaciones de otra flota.' };
      }
      await ref.set({ ...inv, status: 'revoked', revokedAt: new Date().toISOString() });
      if (window.MotoData.logAudit) {
        window.MotoData.logAudit('Eliminación', 'Colaboradores', `Revocó invitación de ${inv.email || token}`);
      }
      return { success: true };
    } catch (e) {
      return { success: false, message: 'Error revocando invitación: ' + (e.message || 'error') };
    }
  },

  async getInvitationByToken(token) {
    if (!token || !window.MotoData || !window.MotoData.db) {
      return { success: false, message: 'Enlace de invitación inválido.' };
    }
    try {
      const snap = await window.MotoData.db.collection('motocontrol_invitations').doc(String(token).trim()).get();
      if (!snap.exists) return { success: false, message: 'Esta invitación no existe o fue eliminada.' };
      const inv = snap.data() || {};
      if (inv.status !== 'pending') {
        return { success: false, message: inv.status === 'accepted' ? 'Esta invitación ya fue aceptada. Inicia sesión con tu correo.' : 'Esta invitación fue revocada por el administrador.' };
      }
      if (inv.expiresAt && Date.now() > new Date(inv.expiresAt).getTime()) {
        return { success: false, message: 'Esta invitación expiró. Pide al administrador enviarte una nueva.' };
      }
      return { success: true, invitation: inv };
    } catch (e) {
      return { success: false, message: 'No se pudo consultar la invitación: ' + (e.message || 'error') };
    }
  },

  async acceptInvitation({ token, name, email, password }) {
    const check = await this.getInvitationByToken(token);
    if (!check.success) return check;
    const inv = check.invitation;
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = String(name || inv.name || '').trim();
    const cleanPass = String(password || '').trim();

    if (!cleanEmail || cleanEmail !== String(inv.email || '').toLowerCase()) {
      return { success: false, message: `Debes usar el correo exacto invitado: ${inv.email}` };
    }
    if (!cleanName) return { success: false, message: 'Ingresa tu nombre completo.' };
    if (cleanPass.length < 6) return { success: false, message: 'La contraseña debe tener mínimo 6 caracteres.' };

    const auth = this._getAuth();
    let firebaseAuthLinked = false;
    if (auth) {
      try {
        await auth.createUserWithEmailAndPassword(cleanEmail, cleanPass);
        firebaseAuthLinked = true;
      } catch (err) {
        if (err && err.code === 'auth/email-already-in-use') {
          // Si ya tiene cuenta en MotoControl, verificar su clave actual
          try {
            await auth.signInWithEmailAndPassword(cleanEmail, cleanPass);
            firebaseAuthLinked = true;
          } catch (siErr) {
            return { success: false, message: 'Ese correo ya tiene cuenta. Ingresa tu contraseña actual para aceptar la invitación.' };
          }
        } else if (!this._isAuthNotEnabledError(err)) {
          return { success: false, message: 'No se pudo activar tu acceso: ' + ((err && err.message) || 'error') };
        }
      }
    }

    const wsId = inv.workspaceId;
    await this.syncSecurityWithCloud(wsId);
    const users = this.getUsers(wsId);
    const perms = this.sanitizePermissions(inv.roleKey, inv.permissions);
    const roleLabel = this.ROLE_DEFS[inv.roleKey]?.label || inv.role || 'Operario';

    let member = users.find(u => (u.email || '').toLowerCase() === cleanEmail);
    if (member) {
      member.name = cleanName;
      member.roleKey = inv.roleKey;
      member.role = roleLabel;
      member.permissions = perms;
      member.active = true;
      if (firebaseAuthLinked) this._stripLegacyHash(member);
    } else {
      const salt = firebaseAuthLinked ? '' : this.generateSalt();
      member = {
        id: 'usr-' + Date.now() + '-' + Math.floor(Math.random() * 100),
        name: cleanName,
        username: cleanEmail.split('@')[0],
        email: cleanEmail,
        roleKey: inv.roleKey,
        role: roleLabel,
        permissions: perms,
        ...(firebaseAuthLinked ? { firebaseAuthLinked: true } : { salt, passwordHash: this.hashPassword(cleanPass, salt) }),
        invitedBy: inv.invitedByName || 'Administrador Principal',
        active: true,
        createdAt: new Date().toISOString()
      };
      users.push(member);
    }

    this._saveUsersLocal(users, wsId);
    await this._pushUsersToCloud(users, wsId);
    await this._upsertDirectoryMembership(cleanEmail, {
      workspaceId: wsId,
      workspaceName: inv.workspaceName || 'Flota',
      roleKey: inv.roleKey,
      role: roleLabel,
      joinedAt: new Date().toISOString()
    });
    await window.MotoData.db.collection('motocontrol_invitations').doc(inv.token).set({
      ...inv,
      status: 'accepted',
      acceptedAt: new Date().toISOString()
    });

    const memberships = await this._getDirectoryMemberships(cleanEmail);
    this._setActiveWorkspaceId(wsId);
    const safeUser = this._toSafeSession(member, {
      workspaceId: wsId,
      workspaceName: inv.workspaceName || 'Flota',
      memberships
    });
    this._persistSessionObject(safeUser, true);
    if (window.MotoData && typeof window.MotoData.onAuthenticatedLogin === 'function') {
      await window.MotoData.onAuthenticatedLogin(safeUser);
    }
    return { success: true, user: safeUser };
  },

  async sendPasswordResetEmailLink(identifier) {
    const blockedMsg = this._getLockBlockedMessage();
    if (blockedMsg) return { success: false, message: blockedMsg };

    const id = String(identifier || '').trim().toLowerCase();
    if (!id) {
      return { success: false, message: 'Ingresa el correo electrónico de tu cuenta.' };
    }

    const auth = this._getAuth();
    if (!auth) {
      return { success: false, message: 'Firebase Authentication no está cargado. Verifica tu conexión a internet y recarga la página.' };
    }

    // Resolución opcional de username / estado (no bloquea el envío real si firestore.rules impide leer sin sesión)
    let user = null;
    if (window.MotoData && window.MotoData.db) {
      try {
        await this.syncSecurityWithCloud('primary');
        const primaryUsers = this.getUsers('primary');
        user = primaryUsers.find(u => (u.email || '').toLowerCase() === id || (u.username || '').toLowerCase() === id) || null;
        if (!user && id.includes('@')) {
          const memberships = await this._getDirectoryMemberships(id);
          if (memberships.length > 0) {
            const wsId = memberships[0].workspaceId;
            await this.syncSecurityWithCloud(wsId);
            const wsUsers = this.getUsers(wsId);
            user = wsUsers.find(u => (u.email || '').toLowerCase() === id) || null;
          }
        }
      } catch (e) {}
    }

    if (user && user.active === false) {
      return { success: false, message: 'Esta cuenta está desactivada. Contacta al Administrador Principal.' };
    }

    const targetEmail = (user && user.email) ? String(user.email).toLowerCase() : id;
    if (!targetEmail.includes('@')) {
      return { success: false, message: 'Ingresa un correo electrónico válido (ej. tu-correo@gmail.com).' };
    }

    // Llamar SIEMPRE a Firebase Auth real (antes podía simular éxito sin enviar si Firestore bloqueaba la lectura sin sesión)
    try {
      auth.languageCode = 'es';
      const actionUrl = (typeof window !== 'undefined' && window.location && /^https?:/.test(window.location.protocol))
        ? `${window.location.origin}${window.location.pathname}`
        : '';
      if (actionUrl) {
        try {
          await auth.sendPasswordResetEmail(targetEmail, { url: actionUrl });
        } catch (uriErr) {
          if (uriErr && uriErr.code === 'auth/unauthorized-continue-uri') {
            await auth.sendPasswordResetEmail(targetEmail);
          } else {
            throw uriErr;
          }
        }
      } else {
        await auth.sendPasswordResetEmail(targetEmail);
      }
      this._setLockState({ attempts: 0, lockedUntil: 0 });
      return {
        success: true,
        email: targetEmail,
        message: `📧 Solicitud enviada a Firebase para ${targetEmail}. Revisa Bandeja de entrada, Spam / Correo no deseado y Promociones (1–3 min). Si no llega, confirma que ${targetEmail} exista exactamente en Firebase Console → Authentication → Users.`
      };
    } catch (err) {
      const code = String((err && err.code) || '');
      if (this._isAuthNotEnabledError(err)) {
        return {
          success: false,
          code,
          message: 'Falta habilitar el correo en Firebase Console: ve a console.firebase.google.com → proyecto motocontrol-flota → Authentication → Sign-in method → habilita "Correo electrónico/contraseña" y guarda.'
        };
      }
      if (code === 'auth/user-not-found') {
        return {
          success: false,
          code,
          message: 'Este correo aún no está registrado en Firebase Authentication. Entra a Firebase Console → Authentication → Users → Agregar usuario con ese correo y tu nueva clave (solo una vez), o usa la opción manual con código temporal.'
        };
      }
      if (code === 'auth/too-many-requests') {
        return { success: false, code, message: 'Se solicitaron demasiados correos seguidos. Espera unos minutos antes de reintentar.' };
      }
      if (code === 'auth/invalid-email') {
        return { success: false, code, message: 'El correo electrónico registrado no es válido.' };
      }
      return { success: false, code, message: 'No se pudo enviar el correo: ' + ((err && err.message) || code || 'error desconocido') };
    }
  },

  async verifyPasswordResetCode(oobCode) {
    const auth = this._getAuth();
    if (!auth || typeof auth.verifyPasswordResetCode !== 'function') {
      return { success: false, message: 'Firebase Authentication no está disponible. Recarga la página e intenta de nuevo.' };
    }
    const code = String(oobCode || '').trim();
    if (!code) {
      return { success: false, message: 'El enlace de restablecimiento no es válido.' };
    }
    try {
      const email = await auth.verifyPasswordResetCode(code);
      return { success: true, email };
    } catch (err) {
      const ec = String((err && err.code) || '');
      if (ec === 'auth/expired-action-code') {
        return { success: false, code: ec, message: 'Este enlace ya venció. Solicita un nuevo correo de restablecimiento.' };
      }
      if (ec === 'auth/invalid-action-code') {
        return { success: false, code: ec, message: 'Este enlace ya fue usado o no es válido. Solicita uno nuevo.' };
      }
      return { success: false, code: ec, message: 'No se pudo validar el enlace: ' + ((err && err.message) || ec || 'error') };
    }
  },

  async confirmPasswordReset(oobCode, newPassword) {
    const auth = this._getAuth();
    if (!auth || typeof auth.confirmPasswordReset !== 'function') {
      return { success: false, message: 'Firebase Authentication no está disponible. Recarga la página.' };
    }
    const code = String(oobCode || '').trim();
    const np = String(newPassword || '').trim();
    if (!code) return { success: false, message: 'Enlace inválido.' };
    if (np.length < 6) return { success: false, message: 'La nueva contraseña debe tener mínimo 6 caracteres.' };
    try {
      await auth.confirmPasswordReset(code, np);
      this._setLockState({ attempts: 0, lockedUntil: 0 });
      return { success: true };
    } catch (err) {
      const ec = String((err && err.code) || '');
      if (ec === 'auth/expired-action-code') {
        return { success: false, code: ec, message: 'El enlace venció. Solicita un nuevo correo.' };
      }
      if (ec === 'auth/invalid-action-code') {
        return { success: false, code: ec, message: 'El enlace ya fue utilizado o no es válido.' };
      }
      if (ec === 'auth/weak-password') {
        return { success: false, code: ec, message: 'La contraseña es muy débil. Usa al menos 6 caracteres combinando letras y números.' };
      }
      return { success: false, code: ec, message: 'No se pudo guardar la contraseña: ' + ((err && err.message) || ec || 'error') };
    }
  },

  async registerInitialOwner({ name, email, password, recoveryKey, projectVerify }) {
    if (window.MotoData && window.MotoData.db) {
      await this.syncSecurityWithCloud();
    }
    if (!this.needsInitialSetup()) {
      return { success: false, message: 'Ya existe un Administrador Principal registrado. Por seguridad el registro público está cerrado.' };
    }

    const cleanName = (name || '').trim();
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();
    const cleanRecKey = (recoveryKey || '').trim();
    if (!cleanName || !cleanEmail || !cleanPass) {
      return { success: false, message: 'Completa nombre completo, correo electrónico y contraseña.' };
    }
    if (!cleanEmail.includes('@') || cleanEmail.length < 5) {
      return { success: false, message: 'Ingresa un correo electrónico válido.' };
    }
    if (cleanPass.length < 6) {
      return { success: false, message: 'La contraseña debe tener al menos 6 caracteres.' };
    }
    if (cleanRecKey && cleanRecKey.length < 4) {
      return { success: false, message: 'Si ingresas llave de recuperación personal, debe tener mínimo 4 caracteres.' };
    }
    if (this.cloudHasExistingData) {
      const expectedPid = (() => {
        try { return JSON.parse(localStorage.getItem('motocontrol_firebase_config') || '{}').projectId || 'motocontrol-flota'; } catch (e) { return 'motocontrol-flota'; }
      })();
      if ((projectVerify || '').trim() !== expectedPid) {
        return { success: false, message: 'Código de verificación de proyecto Firebase incorrecto. No se puede reclamar la base existente sin verificarlo.' };
      }
    }

    const auth = this._getAuth();
    let firebaseAuthLinked = false;
    if (auth) {
      try {
        await auth.createUserWithEmailAndPassword(cleanEmail, cleanPass);
        firebaseAuthLinked = true;
      } catch (err) {
        if (!this._isAuthNotEnabledError(err)) {
          if (err && err.code === 'auth/email-already-in-use') {
            return { success: false, message: 'Ese correo ya existe en Firebase Authentication. Inicia sesión o usa "¿Olvidaste tu contraseña?".' };
          }
          return { success: false, message: 'No se pudo crear la cuenta en Firebase Authentication: ' + ((err && err.message) || 'error') };
        }
      }
    }

    const salt = firebaseAuthLinked ? '' : this.generateSalt();
    const recSalt = cleanRecKey ? this.generateSalt() : '';
    const ownerUser = {
      id: 'usr-' + Date.now(),
      name: cleanName,
      username: cleanEmail.split('@')[0],
      email: cleanEmail,
      roleKey: 'owner',
      role: this.ROLE_DEFS.owner.label,
      ...(firebaseAuthLinked ? { firebaseAuthLinked: true } : { salt: salt, passwordHash: this.hashPassword(cleanPass, salt) }),
      ...(cleanRecKey ? { recoverySalt: recSalt, recoveryHash: this.hashPassword(cleanRecKey, recSalt), recoveryUpdatedAt: new Date().toISOString() } : {}),
      active: true,
      createdAt: new Date().toISOString()
    };

    const list = [ownerUser];
    this._saveUsersLocal(list);
    await this._pushUsersToCloud(list);
    const safeUser = this._toSafeSession(ownerUser);
    this._persistSessionObject(safeUser, true);
    if (window.MotoData && typeof window.MotoData.onAuthenticatedLogin === 'function') {
      await window.MotoData.onAuthenticatedLogin(safeUser);
    }
    return { success: true, user: safeUser };
  },

  async adminCreateUser({ name, email, roleKey, permissions, password }) {
    if (!this.can('manage_users')) {
      return { success: false, message: 'Solo el Administrador Principal puede crear cuentas.' };
    }
    const cleanName = (name || '').trim();
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();
    if (!cleanName || !cleanEmail || !cleanPass) {
      return { success: false, message: 'Completa nombre, correo y contraseña.' };
    }
    if (!cleanEmail.includes('@')) {
      return { success: false, message: 'Ingresa un correo electrónico válido para el usuario.' };
    }
    if (cleanPass.length < 6) {
      return { success: false, message: 'La contraseña debe tener mínimo 6 caracteres.' };
    }

    const users = this.getUsers();
    if (users.some(u => (u.email || '').toLowerCase() === cleanEmail || (u.username || '').toLowerCase() === cleanEmail.split('@')[0])) {
      return { success: false, message: 'Ya existe un usuario registrado con ese correo.' };
    }

    const rk = (roleKey === 'admin' || roleKey === 'supervisor' || roleKey === 'operator') ? roleKey : 'operator';
    const perms = this.sanitizePermissions(rk, permissions);
    const secRes = await this._createAuthUserSecondary(cleanEmail, cleanPass);
    let firebaseAuthLinked = false;
    if (secRes.handled) {
      if (!secRes.success) {
        const err = secRes.error;
        if (err && err.code === 'auth/email-already-in-use') {
          return { success: false, message: 'Ese correo ya existe en Firebase Authentication. Mejor envíale una invitación por enlace.' };
        }
        return { success: false, message: 'No se pudo registrar en Firebase Authentication: ' + ((err && err.message) || 'error') };
      }
      firebaseAuthLinked = true;
    }

    const salt = firebaseAuthLinked ? '' : this.generateSalt();
    const newUser = {
      id: 'usr-' + Date.now() + '-' + Math.floor(Math.random() * 100),
      name: cleanName,
      username: cleanEmail.split('@')[0],
      email: cleanEmail,
      roleKey: rk,
      role: this.ROLE_DEFS[rk].label,
      permissions: perms,
      ...(firebaseAuthLinked ? { firebaseAuthLinked: true } : { salt: salt, passwordHash: this.hashPassword(cleanPass, salt) }),
      active: true,
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    this._saveUsersLocal(users);
    await this._pushUsersToCloud(users);
    if (window.MotoData && window.MotoData.db) {
      await this._upsertDirectoryMembership(cleanEmail, {
        workspaceId: this.getActiveWorkspaceId(),
        workspaceName: this.getActiveWorkspaceName(),
        roleKey: rk,
        role: this.ROLE_DEFS[rk].label,
        joinedAt: new Date().toISOString()
      });
    }
    if (window.MotoData && window.MotoData.logAudit) {
      window.MotoData.logAudit('Creación', 'Colaboradores', `Agregó colaborador ${cleanName} (${newUser.role})`);
    }
    return { success: true, user: this._toSafeSession(newUser) };
  },

  async adminUpdateUser(userId, updates) {
    if (!this.can('manage_users')) {
      return { success: false, message: 'Solo el Administrador Principal puede modificar usuarios.' };
    }
    const users = this.getUsers();
    const idx = users.findIndex(u => u.id === userId);
    if (idx === -1) return { success: false, message: 'Usuario no encontrado.' };
    if (users[idx].roleKey === 'owner' && (updates.active === false || (updates.roleKey && updates.roleKey !== 'owner'))) {
      return { success: false, message: 'No puedes desactivar ni degradar al Administrador Principal.' };
    }

    if (updates.roleKey && this.ROLE_DEFS[updates.roleKey] && users[idx].roleKey !== 'owner') {
      users[idx].roleKey = updates.roleKey;
      users[idx].role = this.ROLE_DEFS[updates.roleKey].label;
      if (!Array.isArray(updates.permissions)) {
        users[idx].permissions = this.sanitizePermissions(updates.roleKey, this.ROLE_DEFS[updates.roleKey].perms);
      }
    }
    if (Array.isArray(updates.permissions) && users[idx].roleKey !== 'owner') {
      users[idx].permissions = this.sanitizePermissions(users[idx].roleKey, updates.permissions);
    }
    if (typeof updates.active === 'boolean' && users[idx].roleKey !== 'owner') {
      users[idx].active = updates.active;
    }
    if (updates.sendResetEmail) {
      return this.sendPasswordResetEmailLink(users[idx].email);
    }
    if (updates.newPassword) {
      if (users[idx].firebaseAuthLinked) {
        return {
          success: false,
          needsEmailReset: true,
          message: 'Esta cuenta usa Firebase Authentication. Pulsa "Correo clave" para mandarle un enlace de restablecimiento.'
        };
      }
      const np = String(updates.newPassword).trim();
      if (np.length < 6) return { success: false, message: 'La nueva contraseña debe tener mínimo 6 caracteres.' };
      const salt = this.generateSalt();
      users[idx].salt = salt;
      users[idx].passwordHash = this.hashPassword(np, salt);
    }

    this._saveUsersLocal(users);
    await this._pushUsersToCloud(users);
    if (users[idx].email && window.MotoData && window.MotoData.db) {
      await this._upsertDirectoryMembership(users[idx].email, {
        workspaceId: this.getActiveWorkspaceId(),
        workspaceName: this.getActiveWorkspaceName(),
        roleKey: users[idx].roleKey,
        role: users[idx].role
      });
    }
    if (window.MotoData && window.MotoData.logAudit) {
      window.MotoData.logAudit('Edición', 'Colaboradores', `Actualizó permisos/estado de ${users[idx].name}`);
    }
    return { success: true };
  },

  async adminDeleteUser(userId) {
    if (!this.can('manage_users')) {
      return { success: false, message: 'Solo el Administrador Principal puede eliminar usuarios.' };
    }
    const users = this.getUsers();
    const target = users.find(u => u.id === userId);
    if (!target) return { success: false, message: 'Usuario no encontrado.' };
    if (target.roleKey === 'owner') {
      return { success: false, message: 'No se puede eliminar al Administrador Principal.' };
    }
    const filtered = users.filter(u => u.id !== userId);
    this._saveUsersLocal(filtered);
    await this._pushUsersToCloud(filtered);
    if (target.email && window.MotoData && window.MotoData.db) {
      await this._removeDirectoryMembership(target.email, this.getActiveWorkspaceId());
    }
    if (window.MotoData && window.MotoData.logAudit) {
      window.MotoData.logAudit('Eliminación', 'Colaboradores', `Eliminó colaborador ${target.name} (${target.email})`);
    }
    return { success: true };
  },

  async changeOwnPassword(currentPassword, newPassword) {
    const cur = this.getCurrentUser();
    if (!cur) return { success: false, message: 'Sesión no iniciada.' };
    const np = String(newPassword || '').trim();
    if (np.length < 6) return { success: false, message: 'La nueva contraseña debe tener mínimo 6 caracteres.' };
    const users = this.getUsers();
    const idx = users.findIndex(u => u.id === cur.id || u.email === cur.email);
    if (idx === -1) return { success: false, message: 'Usuario no encontrado.' };
    if (users[idx].firebaseAuthLinked) {
      const auth = this._getAuth();
      if (!auth || !auth.currentUser) {
        return { success: false, message: 'Vuelve a iniciar sesión (o usa "¿Olvidaste tu contraseña?") para cambiar tu clave.' };
      }
      try {
        if (typeof firebase !== 'undefined' && firebase.auth && firebase.auth.EmailAuthProvider) {
          const cred = firebase.auth.EmailAuthProvider.credential(auth.currentUser.email || users[idx].email, String(currentPassword || '').trim());
          await auth.currentUser.reauthenticateWithCredential(cred);
        }
        await auth.currentUser.updatePassword(np);
      } catch (err) {
        const code = String((err && err.code) || '');
        if (this._isInvalidCredentialError(err)) {
          return { success: false, message: 'La contraseña actual ingresada es incorrecta.' };
        }
        if (code === 'auth/requires-recent-login') {
          return { success: false, message: 'Por seguridad cierra sesión, vuelve a entrar e intenta cambiar tu clave nuevamente.' };
        }
        return { success: false, message: 'No se pudo actualizar la contraseña: ' + ((err && err.message) || code || 'error') };
      }
      if (window.MotoData && window.MotoData.logAudit) {
        window.MotoData.logAudit('Edición', 'Seguridad', `Cambió su contraseña en Firebase Auth (${cur.name})`);
      }
      return { success: true };
    }
    if (!this.verifyPassword(String(currentPassword || '').trim(), users[idx].passwordHash, users[idx].salt)) {
      return { success: false, message: 'La contraseña actual ingresada es incorrecta.' };
    }
    const salt = this.generateSalt();
    users[idx].salt = salt;
    users[idx].passwordHash = this.hashPassword(np, salt);
    this._saveUsersLocal(users);
    await this._pushUsersToCloud(users);
    if (window.MotoData && window.MotoData.logAudit) {
      window.MotoData.logAudit('Edición', 'Seguridad', `Cambió su contraseña (${cur.name})`);
    }
    return { success: true };
  },

  _getLockBlockedMessage() {
    const lock = this._getLockState();
    const now = Date.now();
    if (lock.lockedUntil && now < lock.lockedUntil) {
      const secs = Math.ceil((lock.lockedUntil - now) / 1000);
      return `Demasiados intentos fallidos. Espera ${secs}s antes de intentar de nuevo.`;
    }
    return '';
  },

  _recordFailedAttempt() {
    const lock = this._getLockState();
    const attempts = (lock.attempts || 0) + 1;
    const lockedUntil = attempts >= 5 ? (Date.now() + 30000) : 0;
    this._setLockState({ attempts: lockedUntil ? 0 : attempts, lockedUntil });
    return { attempts, lockedUntil };
  },

  hasPersonalRecoveryKey(identifier) {
    const users = this.getUsers();
    let target = null;
    if (identifier) {
      const id = String(identifier).trim().toLowerCase();
      target = users.find(u => (u.email || '').toLowerCase() === id || (u.username || '').toLowerCase() === id);
    } else {
      const cur = this.getCurrentUser();
      if (!cur) return false;
      target = users.find(u => u.id === cur.id || (u.email || '').toLowerCase() === (cur.email || '').toLowerCase());
    }
    return Boolean(target && target.recoveryHash && target.recoverySalt);
  },

  async setPersonalRecoveryKey(currentPassword, recoveryPhrase) {
    const cur = this.getCurrentUser();
    if (!cur) return { success: false, message: 'Sesión no iniciada.' };
    const phrase = String(recoveryPhrase || '').trim();
    if (phrase.length < 4) {
      return { success: false, message: 'La llave de recuperación debe tener mínimo 4 caracteres.' };
    }
    const users = this.getUsers();
    const idx = users.findIndex(u => u.id === cur.id || u.email === cur.email);
    if (idx === -1) return { success: false, message: 'Usuario no encontrado.' };
    if (users[idx].firebaseAuthLinked) {
      return { success: false, message: 'Tu cuenta ya usa recuperación por enlace de correo (Firebase Authentication).' };
    }
    if (!this.verifyPassword(String(currentPassword || '').trim(), users[idx].passwordHash, users[idx].salt)) {
      return { success: false, message: 'La contraseña actual ingresada es incorrecta.' };
    }
    const recSalt = this.generateSalt();
    users[idx].recoverySalt = recSalt;
    users[idx].recoveryHash = this.hashPassword(phrase, recSalt);
    users[idx].recoveryUpdatedAt = new Date().toISOString();
    this._saveUsersLocal(users);
    await this._pushUsersToCloud(users);
    if (window.MotoData && window.MotoData.logAudit) {
      window.MotoData.logAudit('Edición', 'Seguridad', `Configuró llave de recuperación personal (${cur.name})`);
    }
    return { success: true };
  },

  async recoverPassword({ identifier, recoveryKey, newPassword }) {
    const blockedMsg = this._getLockBlockedMessage();
    if (blockedMsg) return { success: false, message: blockedMsg };

    const id = String(identifier || '').trim().toLowerCase();
    const key = String(recoveryKey || '').trim();
    const np = String(newPassword || '').trim();
    if (!id || !key) {
      return { success: false, message: 'Ingresa tu correo/usuario y la llave de recuperación.' };
    }
    if (np.length < 6) {
      return { success: false, message: 'La nueva contraseña debe tener mínimo 6 caracteres.' };
    }

    if (window.MotoData && window.MotoData.db) {
      await this.syncSecurityWithCloud();
    }
    const users = this.getUsers();
    if (users.length === 0) {
      return { success: false, message: 'No hay cuentas registradas aún. Configura el Administrador Principal primero.' };
    }

    const idx = users.findIndex(u => (u.email || '').toLowerCase() === id || (u.username || '').toLowerCase() === id);
    if (idx === -1) {
      const fail = this._recordFailedAttempt();
      if (fail.lockedUntil) {
        return { success: false, message: 'Bloqueado 30 segundos por seguridad (5 intentos fallidos).' };
      }
      return { success: false, message: `Correo/usuario o llave de recuperación incorrectos (${fail.attempts}/5).` };
    }

    const targetUser = users[idx];
    if (targetUser.active === false) {
      return { success: false, message: 'Esta cuenta está desactivada. Contacta al Administrador Principal.' };
    }
    if (targetUser.firebaseAuthLinked) {
      return {
        success: false,
        message: 'Esta cuenta usa Firebase Authentication. Usa la opción "Enviar enlace a mi correo" arriba para restablecer tu contraseña.'
      };
    }

    let verified = false;
    let method = '';
    if (targetUser.recoveryHash && targetUser.recoverySalt && this.verifyPassword(key, targetUser.recoveryHash, targetUser.recoverySalt)) {
      verified = true;
      method = 'personal_key';
    } else if (targetUser.roleKey === 'owner' && window.MotoData && window.MotoData.db) {
      try {
        const overrideRef = window.MotoData.db.collection('motocontrol_app').doc('recovery_override');
        const snap = await overrideRef.get();
        if (snap.exists) {
          const overrideData = snap.data() || {};
          const expectedCode = String(overrideData.code || '').trim();
          if (expectedCode.length >= 4 && this._constantTimeEqual(key, expectedCode)) {
            verified = true;
            method = 'firebase_override';
            await overrideRef.delete().catch(() => {});
          }
        }
      } catch (e) {
        console.warn('Error consultando recovery_override:', e);
      }
    }

    if (!verified) {
      const fail = this._recordFailedAttempt();
      if (fail.lockedUntil) {
        return { success: false, message: 'Bloqueado 30 segundos por seguridad (5 intentos fallidos).' };
      }
      if (targetUser.roleKey !== 'owner' && !(targetUser.recoveryHash && targetUser.recoverySalt)) {
        return {
          success: false,
          message: `Esta cuenta no tiene llave de recuperación personal. Solicita al Administrador Principal restablecerla en Seguridad → Usuarios y Roles (${fail.attempts}/5).`
        };
      }
      if (targetUser.roleKey === 'owner' && !(targetUser.recoveryHash && targetUser.recoverySalt)) {
        return {
          success: false,
          message: `Código incorrecto o no se encontró el documento recovery_override.code en Firebase Console (${fail.attempts}/5).`
        };
      }
      return { success: false, message: `Llave de recuperación incorrecta (${fail.attempts}/5).` };
    }

    this._setLockState({ attempts: 0, lockedUntil: 0 });
    const salt = this.generateSalt();
    users[idx].salt = salt;
    users[idx].passwordHash = this.hashPassword(np, salt);
    users[idx].passwordRecoveredAt = new Date().toISOString();
    this._saveUsersLocal(users);
    await this._pushUsersToCloud(users);
    return { success: true, method, email: users[idx].email, name: users[idx].name };
  },

  logout() {
    const cur = this.getCurrentUser();
    if (cur && window.MotoData && typeof window.MotoData.logAudit === 'function') {
      window.MotoData.logAudit('Cierre de sesión', 'Seguridad', `Cerró sesión ${cur.name}`);
    }
    const auth = this._getAuth();
    if (auth && typeof auth.signOut === 'function') {
      auth.signOut().catch(() => {});
    }
    this._clearSessionStorage();
    this._setActiveWorkspaceId('');
    if (window.MotoData && typeof window.MotoData.onLogout === 'function') {
      window.MotoData.onLogout();
    }
  }
};

// Auto-inicializar MotoData inmediatamente al cargar el script para garantizar que this.data siempre exista
try {
  if (window.MotoData && typeof window.MotoData.init === 'function') {
    window.MotoData.init();
  }
} catch (e) {}
