/**
 * MotoControl - Frontend Controller Application
 * Sistema Integral de Gestión de Flota de Motocarros
 * Basado en las guías de diseño y componentes de Stitch
 */

(function () {
  'use strict';

  // --- Notificación Central Atractiva con Auto-Cierre (Reemplaza alert() nativo) ---
  let _mcToastTimer = null;
  function showMotoToast(rawMessage, forcedType = null) {
    const backdrop = document.getElementById('mc-center-toast-backdrop');
    const titleEl = document.getElementById('mc-toast-title');
    const msgEl = document.getElementById('mc-toast-message');
    const accentEl = document.getElementById('mc-toast-accent');
    const iconBox = document.getElementById('mc-toast-icon-box');
    const iconImg = document.getElementById('mc-toast-icon');
    const progressEl = document.getElementById('mc-toast-progress');
    if (!backdrop || !msgEl) return;

    const text = String(rawMessage ?? '').trim();
    let type = forcedType;
    if (!type) {
      if (/❌|error|permiso denegado|no se pudo|falló/i.test(text)) type = 'error';
      else if (/⚠️|por favor|primero debes|debe ser|requiere|alerta|máximo|hasta 3/i.test(text)) type = 'warning';
      else type = 'success';
    }

    const cleanText = text.replace(/^[✅⚠️❌💡ℹ️]+\s*/, '');
    const cfg = {
      success: {
        title: '¡Operación exitosa!',
        accent: 'linear-gradient(90deg, #0E9469 0%, #16B882 65%, #F5B82E 100%)',
        boxBg: '#EEF8F4',
        boxBorder: '#D5ECE3',
        progColor: '#0E9469',
        icon: 'assets/icons/recaudo.png?v=4'
      },
      warning: {
        title: 'Atención',
        accent: 'linear-gradient(90deg, #D97706 0%, #F59E0B 100%)',
        boxBg: '#FEF6E0',
        boxBorder: '#FDE4A5',
        progColor: '#D97706',
        icon: 'assets/icons/alertas.png?v=4'
      },
      error: {
        title: 'No se pudo completar',
        accent: 'linear-gradient(90deg, #DC2626 0%, #EF4444 100%)',
        boxBg: '#FEF0F0',
        boxBorder: '#FECACA',
        progColor: '#DC2626',
        icon: 'assets/icons/seguridad.png?v=4'
      }
    }[type] || {};

    if (titleEl) titleEl.textContent = cfg.title || 'Aviso';
    msgEl.textContent = cleanText;
    if (accentEl) accentEl.style.background = cfg.accent;
    if (iconBox) {
      iconBox.style.backgroundColor = cfg.boxBg;
      iconBox.style.borderColor = cfg.boxBorder;
    }
    if (iconImg) iconImg.src = cfg.icon;

    const durationMs = cleanText.length > 90 ? 4400 : 3200;
    if (progressEl) {
      progressEl.style.backgroundColor = cfg.progColor;
      progressEl.style.animation = 'none';
      void progressEl.offsetWidth;
      progressEl.style.setProperty('--toast-duration', `${durationMs}ms`);
      progressEl.style.animation = `mcToastProgress ${durationMs}ms linear forwards`;
    }

    backdrop.classList.add('is-open');
    if (_mcToastTimer) clearTimeout(_mcToastTimer);
    _mcToastTimer = setTimeout(() => {
      backdrop.classList.remove('is-open');
    }, durationMs);
  }

  function hideMotoToast() {
    const backdrop = document.getElementById('mc-center-toast-backdrop');
    if (backdrop) backdrop.classList.remove('is-open');
    if (_mcToastTimer) {
      clearTimeout(_mcToastTimer);
      _mcToastTimer = null;
    }
  }

  document.getElementById('mc-toast-close-btn')?.addEventListener('click', hideMotoToast);
  document.getElementById('mc-center-toast-backdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'mc-center-toast-backdrop') hideMotoToast();
  });
  window.showMotoToast = showMotoToast;
  window.alert = (msg) => showMotoToast(msg);

  // --- Diálogos Centrados Personalizados (Reemplazan confirm() y prompt() nativos) ---
  function showMotoDialog({ message, title = 'Confirmar acción', confirmText = 'Confirmar', cancelText = 'Cancelar', danger = true, isPrompt = false, defaultValue = '', placeholder = '', inputType = 'text' }) {
    return new Promise((resolve) => {
      const backdrop = document.getElementById('mc-confirm-backdrop');
      const titleEl = document.getElementById('mc-confirm-title');
      const msgEl = document.getElementById('mc-confirm-message');
      const accentEl = document.getElementById('mc-confirm-accent');
      const iconBox = document.getElementById('mc-confirm-icon-box');
      const iconImg = document.getElementById('mc-confirm-icon');
      const inputWrap = document.getElementById('mc-prompt-input-wrap');
      const inputEl = document.getElementById('mc-prompt-input');
      const okBtn = document.getElementById('mc-confirm-ok-btn');
      const cancelBtn = document.getElementById('mc-confirm-cancel-btn');

      if (!backdrop || !okBtn || !cancelBtn) {
        resolve(isPrompt ? null : false);
        return;
      }

      if (titleEl) titleEl.textContent = title;
      if (msgEl) msgEl.textContent = message;
      okBtn.textContent = confirmText;
      cancelBtn.textContent = cancelText;

      if (danger) {
        if (accentEl) accentEl.style.background = 'linear-gradient(90deg, #DC2626 0%, #F59E0B 100%)';
        if (iconBox) { iconBox.style.backgroundColor = '#FEF0F0'; iconBox.style.borderColor = '#FECACA'; }
        if (iconImg) iconImg.src = 'assets/icons/eliminar.png?v=5';
        okBtn.className = 'px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-label text-[13.5px] font-semibold shadow-sm transition-colors';
      } else {
        if (accentEl) accentEl.style.background = 'linear-gradient(90deg, #0E9469 0%, #16B882 70%, #F5B82E 100%)';
        if (iconBox) { iconBox.style.backgroundColor = '#EEF8F4'; iconBox.style.borderColor = '#D5ECE3'; }
        if (iconImg) iconImg.src = 'assets/icons/seguridad.png?v=5';
        okBtn.className = 'px-4 py-2 rounded-xl bg-light-primary hover:bg-light-primary-container text-white font-label text-[13.5px] font-semibold shadow-sm transition-colors';
      }

      if (inputWrap && inputEl) {
        inputWrap.classList.toggle('hidden', !isPrompt);
        if (isPrompt) {
          inputEl.type = inputType;
          inputEl.value = defaultValue || '';
          inputEl.placeholder = placeholder || '';
        }
      }

      const cleanup = (result) => {
        backdrop.classList.add('hidden');
        backdrop.classList.remove('flex');
        okBtn.removeEventListener('click', onOk);
        cancelBtn.removeEventListener('click', onCancel);
        backdrop.removeEventListener('click', onBackdrop);
        document.removeEventListener('keydown', onKey);
        resolve(result);
      };

      const onOk = () => cleanup(isPrompt ? (inputEl ? inputEl.value : '') : true);
      const onCancel = () => cleanup(isPrompt ? null : false);
      const onBackdrop = (e) => { if (e.target === backdrop) onCancel(); };
      const onKey = (e) => {
        if (e.key === 'Escape') onCancel();
        else if (e.key === 'Enter' && isPrompt) onOk();
      };

      okBtn.addEventListener('click', onOk);
      cancelBtn.addEventListener('click', onCancel);
      backdrop.addEventListener('click', onBackdrop);
      document.addEventListener('keydown', onKey);

      backdrop.classList.remove('hidden');
      backdrop.classList.add('flex');
      if (isPrompt && inputEl) {
        setTimeout(() => { inputEl.focus(); inputEl.select(); }, 40);
      } else {
        setTimeout(() => okBtn.focus(), 40);
      }
    });
  }

  function showMotoConfirm(message, opts = {}) {
    const isDelete = /eliminar|borrar|revocar|vaciar|desconectar/i.test(message);
    return showMotoDialog({
      message,
      title: opts.title || (isDelete ? 'Confirmar eliminación' : 'Confirmar acción'),
      confirmText: opts.confirmText || (isDelete ? 'Sí, eliminar' : 'Aceptar'),
      cancelText: opts.cancelText || 'Cancelar',
      danger: opts.danger !== undefined ? opts.danger : isDelete,
      isPrompt: false
    });
  }

  function showMotoPrompt(message, defaultValue = '', opts = {}) {
    return showMotoDialog({
      message,
      title: opts.title || 'Ingresar dato',
      confirmText: opts.confirmText || 'Aceptar',
      cancelText: opts.cancelText || 'Cancelar',
      danger: false,
      isPrompt: true,
      defaultValue,
      placeholder: opts.placeholder || '',
      inputType: opts.inputType || 'text'
    });
  }
  window.showMotoConfirm = showMotoConfirm;
  window.showMotoPrompt = showMotoPrompt;

  // --- Selector de Recordatorios Múltiples (hasta 3 por documento o mantenimiento) ---
  function updateReminderCounter(groupEl) {
    if (!groupEl || !groupEl.id) return;
    const max = Number(groupEl.dataset.maxReminders || 3);
    const count = groupEl.querySelectorAll('.mc-rem-chip.is-selected').length;
    const counter = document.querySelector(`[data-rem-counter="${groupEl.id}"]`);
    if (counter) counter.textContent = `${count} / ${max}`;
  }

  function getReminderDays(groupId, fallback = [30, 15, 7]) {
    const groupEl = document.getElementById(groupId);
    if (!groupEl) return fallback;
    const days = Array.from(groupEl.querySelectorAll('.mc-rem-chip.is-selected'))
      .map(btn => Number(btn.dataset.days))
      .filter(n => Number.isFinite(n) && n > 0)
      .sort((a, b) => b - a);
    return days.length > 0 ? days.slice(0, 3) : fallback;
  }

  function setReminderDays(groupId, daysArr) {
    const groupEl = document.getElementById(groupId);
    if (!groupEl) return;
    const validSet = new Set((Array.isArray(daysArr) && daysArr.length > 0 ? daysArr : [30, 15, 7]).slice(0, 3).map(Number));
    groupEl.querySelectorAll('.mc-rem-chip').forEach(btn => {
      const d = Number(btn.dataset.days);
      btn.classList.toggle('is-selected', validSet.has(d));
    });
    updateReminderCounter(groupEl);
  }

  document.addEventListener('click', (e) => {
    const chip = e.target.closest('.mc-rem-chip');
    if (!chip) return;
    const groupEl = chip.closest('[data-max-reminders]');
    if (!groupEl) return;
    const max = Number(groupEl.dataset.maxReminders || 3);
    if (chip.classList.contains('is-selected')) {
      chip.classList.remove('is-selected');
    } else {
      const selected = groupEl.querySelectorAll('.mc-rem-chip.is-selected').length;
      if (selected >= max) {
        showMotoToast(`⚠️ Puedes programar hasta ${max} recordatorios. Desmarca uno para elegir otro.`, 'warning');
        return;
      }
      chip.classList.add('is-selected');
    }
    updateReminderCounter(groupEl);
  });

  // --- Estado Inteligente de Mantenimientos (Preventivo: Vigente/Próximo/Vencido | Correctivo: Operativo/En taller) ---
  function computeMaintenanceStatus(order) {
    const isCorrective = String(order.type || '').toLowerCase().includes('correctivo');
    if (isCorrective) {
      const isOperative = order.status === 'done';
      return {
        isCorrective: true,
        code: isOperative ? 'operative' : 'workshop',
        label: isOperative ? 'Operativo' : 'En taller',
        badgeClass: isOperative
          ? 'bg-success-container text-on-success-container'
          : 'bg-warning-container text-on-warning-container',
        needsAttention: !isOperative
      };
    }
    // Preventivo: se evalúa como los documentos (Vigente / Próximo a vencer / Vencido)
    const refDateStr = order.nextDate || order.date || '';
    if (!refDateStr) {
      return {
        isCorrective: false,
        code: 'valid',
        label: 'Vigente',
        badgeClass: 'bg-success-container text-on-success-container',
        needsAttention: false
      };
    }
    const todayStr = getTodayISO();
    const todayMs = new Date(`${todayStr}T00:00:00`).getTime();
    const targetMs = new Date(`${refDateStr}T00:00:00`).getTime();
    const diffDays = Math.ceil((targetMs - todayMs) / (1000 * 60 * 60 * 24));
    const reminders = Array.isArray(order.reminderDays) && order.reminderDays.length > 0
      ? order.reminderDays.map(Number)
      : [15, 7, 1];
    const warnThreshold = Math.max(...reminders, 7);

    if (diffDays < 0) {
      return {
        isCorrective: false,
        code: 'expired',
        label: 'Vencido',
        badgeClass: 'bg-light-error-container text-light-on-error-container',
        needsAttention: true
      };
    }
    if (diffDays <= warnThreshold) {
      return {
        isCorrective: false,
        code: 'expiring',
        label: diffDays === 0 ? 'Vence hoy' : `Próximo (${diffDays}d)`,
        badgeClass: 'bg-warning-container text-on-warning-container',
        needsAttention: true
      };
    }
    return {
      isCorrective: false,
      code: 'valid',
      label: 'Vigente',
      badgeClass: 'bg-success-container text-on-success-container',
      needsAttention: false
    };
  }

  // --- Sincronizar Conductor y Color automáticamente desde la Placa ---
  function syncVehicleCascadeByPlate({ driverSelectId, colorSelectId, plateSelectId, badgeId, badgeTextId, plate }) {
    const cleanPlate = String(plate || '').trim().toUpperCase();
    const driverSel = document.getElementById(driverSelectId);
    const colorSel = document.getElementById(colorSelectId);
    const plateSel = document.getElementById(plateSelectId);
    const badge = document.getElementById(badgeId);
    const badgeText = document.getElementById(badgeTextId);

    const vehicles = (MotoData.data && MotoData.data.vehicles) ? MotoData.data.vehicles : [];
    const v = vehicles.find(veh => String(veh.plate || '').toUpperCase() === cleanPlate);

    if (plateSel && cleanPlate) {
      plateSel.value = cleanPlate;
    }
    if (v) {
      if (driverSel && v.driver) {
        if (!Array.from(driverSel.options).some(o => o.value === v.driver)) {
          const opt = document.createElement('option');
          opt.value = v.driver;
          opt.textContent = v.driver;
          driverSel.appendChild(opt);
        }
        driverSel.value = v.driver;
      }
      if (colorSel && v.color) {
        colorSel.value = v.color;
      }
      if (badge) {
        badge.classList.remove('hidden');
        if (badgeText) badgeText.textContent = `${v.plate} (${v.color || 'Azul'})`;
      }
    } else {
      if (driverSel) driverSel.value = '';
      if (colorSel) colorSel.value = '';
      if (badge) badge.classList.add('hidden');
    }
  }

  // --- Utilidades de Seguridad, Fechas Locales y Filtros ---
  function escapeHtml(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getTodayISO() {
    if (window.MotoData && typeof window.MotoData.getTodayLocalISO === 'function') {
      return window.MotoData.getTodayLocalISO();
    }
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getYesterdayISO() {
    const todayStr = getTodayISO();
    const [y, m, d] = todayStr.split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, (d || 1) - 1);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }

  function matchesAccountFilter(tx, acctFilterVal) {
    if (!acctFilterVal || acctFilterVal === 'all') return true;
    const target = String(acctFilterVal).trim().toLowerCase();
    if (!target) return true;
    if (String(tx.account || '').trim().toLowerCase() === target) return true;
    if (String(tx.fromAccount || '').trim().toLowerCase() === target) return true;
    if (String(tx.toAccount || '').trim().toLowerCase() === target) return true;
    return false;
  }

  // --- Meta-configuración de Vistas del Sistema ---
  const VIEWS_META = {
    dashboard: {
      title: 'Dashboard de Flota',
      subtitle: 'Resumen financiero, mantenimientos y vigencia documental',
      navKey: 'dashboard',
      btnText: 'Registrar Recaudo / Tarifa',
      btnIcon: 'assets/icons/recaudo.png?v=3',
      btnAction: 'tarifa'
    },
    flota: {
      title: 'Gestión de Conductores y Vehículos',
      subtitle: 'Control de motocarros, asignación de conductores con cédula, compras y ventas',
      navKey: 'flota',
      btnText: 'Registrar Motocarro',
      btnIcon: 'assets/icons/flota.png?v=3',
      btnAction: 'form-motocarro'
    },
    tarifas: {
      title: 'Tarifas y Control Financiero',
      subtitle: 'Reglas de cobro diario, liquidaciones y conciliación por cuenta bancaria',
      navKey: 'tarifas',
      btnText: 'Configurar Tarifa',
      btnIcon: 'assets/icons/tarifas.png?v=3',
      btnAction: 'form-tarifa'
    },
    mantenimientos: {
      title: 'Mantenimientos e Inventario de Repuestos',
      subtitle: 'Órdenes preventivas, correctivas, agenda de taller y stock de repuestos',
      navKey: 'mantenimientos',
      btnText: 'Registrar Mantenimiento',
      btnIcon: 'assets/icons/mantenimientos.png?v=3',
      btnAction: 'form-mantenimiento'
    },
    documentacion: {
      title: 'Control de Documentación Legal',
      subtitle: 'Vigencia de SOAT, Tecnomecánica CDA y licencias de conducción con cédulas',
      navKey: 'documentacion',
      btnText: 'Registrar SOAT / Tecno',
      btnIcon: 'assets/icons/documentacion.png?v=3',
      btnAction: 'form-soat'
    },
    gastos: {
      title: 'Control de Gastos y Cuentas',
      subtitle: 'Libro diario, conciliación de cuentas y egresos operativos',
      navKey: 'gastos',
      btnText: 'Registrar Gasto',
      btnIcon: 'assets/icons/recaudo.png?v=3',
      btnAction: 'form-movimiento'
    },
    'form-motocarro': {
      title: 'Registrar Motocarro y Conductor',
      subtitle: 'Alta de nueva unidad en la flota con color (Azul / Salmón), placa y conductor',
      navKey: 'flota',
      btnText: 'Ver Flota Completa',
      btnIcon: 'assets/icons/flota.png?v=3',
      btnAction: 'flota'
    },
    'form-tarifa': {
      title: 'Configurar Tarifa Diaria',
      subtitle: 'Esquema de liquidación diaria ordinaria y dominical (Turno intercalado)',
      navKey: 'tarifas',
      btnText: 'Ver Lista de Tarifas',
      btnIcon: 'assets/icons/tarifas.png?v=3',
      btnAction: 'tarifas'
    },
    'form-mantenimiento': {
      title: 'Registrar Mantenimiento y Repuestos',
      subtitle: 'Creación de orden de trabajo, repuestos utilizados y cargo a cuenta',
      navKey: 'mantenimientos',
      btnText: 'Ver Agenda de Taller',
      btnIcon: 'assets/icons/mantenimientos.png?v=3',
      btnAction: 'mantenimientos'
    },
    'form-soat': {
      title: 'Registrar SOAT o Tecnomecánica',
      subtitle: 'Renovación de pólizas, certificados CDA y alertas de vencimiento',
      navKey: 'documentacion',
      btnText: 'Ver Documentación',
      btnIcon: 'assets/icons/documentacion.png?v=3',
      btnAction: 'documentacion'
    },
    'form-movimiento': {
      title: 'Registrar Gasto o Movimiento',
      subtitle: 'Entrada o salida de dinero asociada a motocarro, repuesto o administración',
      navKey: 'gastos',
      btnText: 'Ver Libro de Gastos',
      btnIcon: 'assets/icons/gastos.png?v=3',
      btnAction: 'gastos'
    }
  };

  // --- Capa de Datos Reactiva ---
  // IMPORTANTE: usar window.MotoData que es definido por firebase_manager.js
  // No declarar una variable local para no sombear el objeto global
  if (!window.MotoData) {
    window.MotoData = {
      data: { vehicles: [], transactions: [], maintenanceOrders: [], documents: [], accounts: [], spareParts: [], maintenanceTypes: [] },
      init() {},
      getVehicles() { return this.data.vehicles || []; },
      getTransactions() { return this.data.transactions || []; },
      getDocuments() { return this.data.documents || []; },
      getAccounts() { return this.data.accounts || []; },
      getSpareParts() { return this.data.spareParts || []; },
      getMaintenanceTypes() { return this.data.maintenanceTypes || []; },
      getDrivers() { return []; },
      getDriverDetails() { return null; },
      getDriverVehicles() { return []; },
      getColors() { return ['Azul', 'Salmón']; }
    };
  }
  const MotoData = window.MotoData;

  // --- Controlador Dinámico del Botón Superior ---
  function updateHeaderActionButton(viewId) {
    const meta = VIEWS_META[viewId] || VIEWS_META.dashboard;
    const btn = document.getElementById('global-new-tx-btn');
    const iconEl = document.getElementById('global-btn-icon');
    const textEl = document.getElementById('global-btn-text');

    if (!btn) return;
    if (iconEl) {
      if (iconEl.tagName === 'IMG') {
        iconEl.src = meta.btnIcon || 'assets/icons/recaudo.png?v=3';
      } else {
        iconEl.className = `ti ${meta.btnIcon || 'ti-plus'} text-[18px]`;
        iconEl.textContent = '';
      }
    }
    if (textEl) textEl.textContent = meta.btnText;
    btn.dataset.action = meta.btnAction;
  }

  const globalBtn = document.getElementById('global-new-tx-btn');
  if (globalBtn) {
    globalBtn.addEventListener('click', () => {
      const action = globalBtn.dataset.action;
      if (action === 'tarifa') {
        if (window.AuthManager && !window.AuthManager.can('create')) {
          alert('No tienes permiso para registrar recaudos o movimientos.');
          return;
        }
        const quickTarifaModal = document.getElementById('fin-modal');
        if (quickTarifaModal) {
          if (typeof populateDynamicSelects === 'function') populateDynamicSelects();
          quickTarifaModal.classList.remove('hidden');
          quickTarifaModal.classList.add('flex');
        } else {
          navigateTo('form-tarifa');
        }
      } else if (action && VIEWS_META[action]) {
        if (window.history && window.history.pushState) {
          window.history.pushState(null, '', '#' + action);
        }
        navigateTo(action);
      } else {
        if (window.history && window.history.pushState) {
          window.history.pushState(null, '', '#form-motocarro');
        }
        navigateTo('form-motocarro');
      }
    });
  }

  // --- Router y Navegación SPA ---
  function navigateTo(viewId) {
    if (window.AuthManager && window.AuthManager.getCurrentUser()) {
      const routePerms = {
        'form-motocarro': ['manage_fleet', 'create'],
        'form-tarifa': ['edit'],
        'form-mantenimiento': ['create'],
        'form-soat': ['create'],
        'form-movimiento': ['create']
      };
      const reqPerms = routePerms[viewId];
      if (reqPerms && reqPerms.some(p => !window.AuthManager.can(p))) {
        alert('Permiso denegado: tu rol no tiene acceso a este formulario.');
        if (viewId !== 'dashboard') navigateTo('dashboard');
        return;
      }
    }
    const targetMeta = VIEWS_META[viewId] || VIEWS_META.dashboard;
    const targetSection = document.getElementById(`view-${viewId}`);

    if (!targetSection) {
      console.warn(`Vista no encontrada: view-${viewId}, redirigiendo a dashboard.`);
      navigateTo('dashboard');
      return;
    }

    document.querySelectorAll('.app-view').forEach(v => {
      v.classList.add('hidden');
      v.classList.remove('flex');
    });

    targetSection.classList.remove('hidden');
    targetSection.classList.add('flex');

    const header = document.getElementById('main-app-header');
    if (viewId.startsWith('form-')) {
      if (header) header.classList.add('hidden');
    } else {
      if (header) header.classList.remove('hidden');
      const titleEl = document.getElementById('app-header-title');
      const subEl = document.getElementById('app-header-subtitle');
      if (titleEl) titleEl.textContent = targetMeta.title;
      if (subEl) subEl.textContent = targetMeta.subtitle;
    }

    updateActiveNav(viewId);
    updateHeaderActionButton(viewId);
    setSidebar(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Re-render context
    if (typeof populateDynamicSelects === 'function') populateDynamicSelects();
    const todayStr = (window.MotoData && window.MotoData.getTodayLocalISO) ? window.MotoData.getTodayLocalISO() : new Date().toISOString().split('T')[0];
    if (viewId === 'form-movimiento') {
      const mf = document.getElementById('mov-fecha');
      if (mf && !mf.value) mf.value = todayStr;
    } else if (viewId === 'form-tarifa') {
      const vf = document.getElementById('vigencia-desde');
      if (vf && !vf.value) vf.value = todayStr;
    } else if (viewId === 'form-mantenimiento') {
      const mtf = document.getElementById('mant-fecha');
      if (mtf && !mtf.value) mtf.value = todayStr;
    } else if (viewId === 'form-soat') {
      const df = document.getElementById('doc-expedicion');
      if (df && !df.value) df.value = todayStr;
    }

    if (viewId === 'dashboard') {
      window.dispatchEvent(new CustomEvent('motocontrol-render-dashboard'));
    } else {
      window.dispatchEvent(new CustomEvent('motocontrol-data-updated'));
    }
  }

  function updateActiveNav(viewId) {
    const navKey = VIEWS_META[viewId]?.navKey || viewId;
    document.querySelectorAll('#app-sidebar nav a').forEach(link => {
      const href = link.getAttribute('href');
      const isCta = href === '#form-motocarro';
      const hasBadge = href === '#mantenimientos' || href === '#documentacion';
      const match = href === `#${viewId}` || (!isCta && navKey && href === `#${navKey}`);
      const baseClass = isCta ? 'sidebar-nav-cta' : (hasBadge ? 'sidebar-nav-link justify-between' : 'sidebar-nav-link');
      if (match) {
        link.setAttribute('aria-current', 'page');
        link.className = `${baseClass} is-active`;
      } else {
        link.removeAttribute('aria-current');
        link.className = baseClass;
      }
    });
  }

  // --- Sidebar Mobile Controller ---
  const sidebar = document.getElementById('app-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  const openBtn = document.getElementById('open-sidebar-btn');
  const closeBtn = document.getElementById('close-sidebar-btn');

  function setSidebar(open) {
    if (!sidebar || !backdrop) return;
    if (open) {
      sidebar.classList.remove('-translate-x-full');
      backdrop.classList.remove('hidden');
    } else {
      sidebar.classList.add('-translate-x-full');
      backdrop.classList.add('hidden');
    }
  }

  if (openBtn) openBtn.addEventListener('click', () => setSidebar(true));
  if (closeBtn) closeBtn.addEventListener('click', () => setSidebar(false));
  if (backdrop) backdrop.addEventListener('click', () => setSidebar(false));

  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a');
    if (anchor) {
      const href = anchor.getAttribute('href');
      if (href && href.startsWith('#')) {
        const route = href.substring(1);
        if (VIEWS_META[route]) {
          e.preventDefault();
          history.pushState(null, '', href);
          navigateTo(route);
        }
      }
    }
  });

  window.addEventListener('popstate', () => {
    const hash = window.location.hash.replace('#', '') || 'dashboard';
    navigateTo(hash);
  });

  // --- Firebase Modal Management ---
  const fbModal = document.getElementById('firebase-config-modal');
  const openFbBtn = document.getElementById('firebase-status-badge');
  const closeFbBtn = document.getElementById('close-fb-modal-btn');
  const cancelFbBtn = document.getElementById('cancel-fb-btn');
  const clearFbBtn = document.getElementById('clear-fb-btn');
  const fbStatusMsg = document.getElementById('fb-status-msg');

  function toggleFbModal(show) {
    if (!fbModal) return;
    if (show) {
      // Cargar credenciales guardadas en el formulario
      try {
        const storedStr = localStorage.getItem('motocontrol_firebase_config');
        if (storedStr) {
          const cfg = JSON.parse(storedStr);
          if (cfg.apiKey) document.getElementById('fb-apiKey').value = cfg.apiKey;
          if (cfg.authDomain) document.getElementById('fb-authDomain').value = cfg.authDomain.replace(/\.cor$/i, '.com');
          if (cfg.projectId) document.getElementById('fb-projectId').value = cfg.projectId;
          if (cfg.storageBucket) document.getElementById('fb-storageBucket').value = cfg.storageBucket;
          if (cfg.messagingSenderId) document.getElementById('fb-messagingSenderId').value = cfg.messagingSenderId;
          if (cfg.appId) document.getElementById('fb-appId').value = cfg.appId;
        }
      } catch (e) {}

      if (fbStatusMsg) {
        if (window.MotoData && window.MotoData.isFirebaseActive) {
          fbStatusMsg.className = 'p-3 rounded text-xs font-body border border-success bg-success-container text-on-success-container flex items-center gap-2';
          fbStatusMsg.innerHTML = '<i class="ti ti-cloud-check text-[18px]"></i> <span><strong>Conectado:</strong> Base de datos sincronizada en tiempo real con Cloud Firestore.</span>';
          fbStatusMsg.classList.remove('hidden');
        } else if (window.MotoData && window.MotoData.lastFirebaseError) {
          const err = window.MotoData.lastFirebaseError;
          const isPerm = err.includes('Reglas') || err.includes('permission') || err.includes('insufficient');
          fbStatusMsg.className = 'p-3 rounded text-xs font-body border border-light-error bg-light-error-container text-light-on-error-container flex flex-col gap-1.5';
          fbStatusMsg.innerHTML = `
            <div class="flex items-center gap-1.5 font-bold">
              <i class="ti ti-alert-circle text-[18px]"></i>
              <span>Error de sincronización con Firestore</span>
            </div>
            <p class="text-xs"><strong>Causa reportada:</strong> ${err}</p>
            ${isPerm ? `
            <div class="mt-1 p-2 bg-light-surface rounded border border-light-outline-variant text-[11px] text-light-on-surface">
              <strong>Solución:</strong> En Firebase Console &gt; Firestore Database &gt; Reglas, asegúrate de permitir lectura/escritura (<code>allow read, write: if true;</code>) y pulsar <strong>Publicar</strong>.
            </div>` : ''}
          `;
          fbStatusMsg.classList.remove('hidden');
        } else {
          fbStatusMsg.className = 'p-3 rounded text-xs font-body border border-warning bg-warning-container text-on-warning-container flex items-center gap-2';
          fbStatusMsg.innerHTML = '<i class="ti ti-cloud text-[18px]"></i> <span><strong>Modo Local activo:</strong> Haz clic en "Conectar Firebase" para sincronizar tus datos en la nube.</span>';
          fbStatusMsg.classList.remove('hidden');
        }
      }
      fbModal.classList.remove('hidden');
      fbModal.classList.add('flex');
    } else {
      fbModal.classList.add('hidden');
      fbModal.classList.remove('flex');
    }
  }

  if (openFbBtn) openFbBtn.addEventListener('click', () => {
    if (window.AuthManager && typeof window.AuthManager.can === 'function' && !window.AuthManager.can('firebase_config')) {
      alert('Solo el Administrador Principal puede ver o modificar la configuración de Firebase.');
      return;
    }
    toggleFbModal(true);
  });
  if (closeFbBtn) closeFbBtn.addEventListener('click', () => toggleFbModal(false));
  if (cancelFbBtn) cancelFbBtn.addEventListener('click', () => toggleFbModal(false));

  if (clearFbBtn) {
    clearFbBtn.addEventListener('click', async () => {
      if (await showMotoConfirm('¿Deseas desconectar Firebase y volver a trabajar únicamente en almacenamiento local (LocalStorage)?', { title: 'Desconectar Firebase', confirmText: 'Desconectar' })) {
        if (window.MotoData && window.MotoData.clearFirebaseConfig) {
          window.MotoData.clearFirebaseConfig();
        }
        toggleFbModal(false);
        alert('Firebase desconectado. Modo Local activo.');
      }
    });
  }

  const fbForm = document.getElementById('firebase-config-form');
  if (fbForm) {
    fbForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const apiKey = (document.getElementById('fb-apiKey') || document.getElementById('fb-api-key'))?.value.trim();
      let authDomain = document.getElementById('fb-authDomain')?.value.trim();
      const projectId = (document.getElementById('fb-projectId') || document.getElementById('fb-project-id'))?.value.trim();
      let storageBucket = (document.getElementById('fb-storageBucket') || document.getElementById('fb-storage-bucket'))?.value.trim();
      const messagingSenderId = document.getElementById('fb-messagingSenderId')?.value.trim();
      const appId = (document.getElementById('fb-appId') || document.getElementById('fb-app-id'))?.value.trim();

      if (!apiKey || !projectId) {
        alert('Por favor ingresa al menos API Key y Project ID.');
        return;
      }

      // Auto-corregir .cor a .com
      if (authDomain && authDomain.endsWith('.cor')) {
        authDomain = authDomain.replace(/\.cor$/i, '.com');
        const authDomInput = document.getElementById('fb-authDomain');
        if (authDomInput) authDomInput.value = authDomain;
      }
      if (storageBucket && !storageBucket.includes('.')) {
        storageBucket += '.firebasestorage.app';
        const stInput = document.getElementById('fb-storageBucket');
        if (stInput) stInput.value = storageBucket;
      }

      const submitBtn = fbForm.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn ? submitBtn.innerHTML : 'Conectar Firebase';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="ti ti-refresh text-[16px] animate-spin"></i> Conectando...';
      }

      if (window.MotoData && window.MotoData.saveFirebaseConfig) {
        try {
          const res = await window.MotoData.saveFirebaseConfig({
            apiKey,
            authDomain,
            projectId,
            storageBucket,
            messagingSenderId,
            appId
          });

          if (res && res.success) {
            toggleFbModal(false);
            alert('✅ ¡Conectado exitosamente a Firebase Cloud Firestore!\n\nTu base de datos ahora está respaldada y sincronizada en tiempo real.');
          } else {
            const errText = res && res.error ? res.error : 'Verifica tus credenciales y que las reglas de Firestore permitan lectura y escritura.';
            if (fbStatusMsg) {
              fbStatusMsg.className = 'p-3 rounded text-xs font-body border border-light-error bg-light-error-container text-light-on-error-container';
              fbStatusMsg.innerHTML = `<strong>Error de conexión:</strong> ${escapeHtml(errText)}`;
              fbStatusMsg.classList.remove('hidden');
            }
            alert(`⚠️ No se pudo completar la conexión con Firebase:\n\n${errText}`);
          }
        } catch (err) {
          alert(`⚠️ Error inesperado conectando con Firebase: ${err?.message || err}`);
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;
          }
        }
      } else if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
      }
    });
  }

  // =========================================================================
  // CONTROL DE PERMISOS POR ROL (OWNER / CO-ADMIN / OPERADOR SOLO INGRESO)
  // =========================================================================
  function applyRolePermissions() {
    const am = window.AuthManager;
    if (!am) return;
    const cur = am.getCurrentUser();
    if (!cur) return;

    const canEdit = am.can('edit');
    const canDelete = am.can('delete');
    const canManageFleet = am.can('manage_fleet');
    const canManageAccounts = am.can('manage_accounts');
    const canManageInventory = am.can('manage_inventory');
    const canManageUsers = am.can('manage_users');
    const canAudit = am.can('view_audit');

    // Controles de edición bloqueados según permisos asignados
    const editSelectors = [
      '#edit-tariff-btn', '#btn-open-intervals-config', '#btn-open-intervals-from-form',
      '#btn-open-new-maint-type', '#btn-open-buy-modal', '#btn-open-sell-modal',
      '#btn-open-email-alerts-modal', '.reassign-btn',
      '.complete-order-btn', '.renew-doc-btn'
    ];
    editSelectors.forEach(sel => {
      document.querySelectorAll(sel).forEach(el => {
        el.classList.toggle('hidden', !canEdit);
      });
    });

    // Permisos específicos por módulo
    document.querySelectorAll('#open-account-modal-btn, .btn-create-first-account').forEach(el => {
      el.classList.toggle('hidden', !(canManageAccounts && canEdit));
    });
    document.querySelectorAll('#btn-goto-add-motocarro, [href="#form-motocarro"]').forEach(el => {
      el.classList.toggle('hidden', !canManageFleet);
    });
    document.querySelectorAll('.btn-open-spare-modal, [onclick*="spare-part"]').forEach(el => {
      el.classList.toggle('hidden', !canManageInventory);
    });
    document.querySelectorAll('.btn-edit-part').forEach(el => {
      el.classList.toggle('hidden', !(canManageInventory && canEdit));
    });
    document.querySelectorAll('#global-new-tx-btn').forEach(el => {
      const act = el.dataset.action;
      let allowed = true;
      if (act === 'form-motocarro') allowed = canManageFleet && am.can('create');
      else if (act === 'form-tarifa') allowed = canEdit;
      else if (act === 'tarifa' || act === 'form-mantenimiento' || act === 'form-soat' || act === 'form-movimiento') allowed = am.can('create');
      el.classList.toggle('hidden', !allowed);
    });

    // Controles de eliminación bloqueados según permiso delete
    const deleteSelectors = [
      '.delete-vehicle-btn', '.delete-order-btn', '.btn-del-part',
      '.delete-doc-btn', '.delete-tx-btn', '.btn-delete-account'
    ];
    deleteSelectors.forEach(sel => {
      document.querySelectorAll(sel).forEach(el => {
        el.classList.toggle('hidden', !canDelete);
      });
    });

    // Selectores de plan de trabajo (solo lectura para Operador)
    ['workplan-azul-days', 'workplan-salmon-days', 'workplan-day31-color'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.disabled = !canEdit;
    });

    // Botón Firebase (solo Administrador Principal)
    const fbBadge = document.getElementById('firebase-status-badge');
    if (fbBadge) {
      fbBadge.classList.toggle('cursor-pointer', am.can('firebase_config'));
      fbBadge.classList.toggle('cursor-default', !am.can('firebase_config'));
    }

    // Pestañas del modal de seguridad
    const secTabUsers = document.getElementById('sec-tab-btn-users');
    const secTabAudit = document.getElementById('sec-tab-btn-audit');
    if (secTabUsers) secTabUsers.classList.toggle('hidden', !canManageUsers);
    if (secTabAudit) secTabAudit.classList.toggle('hidden', !canAudit);
  }

  // =========================================================================
  // SISTEMA DE AUTENTICACIÓN SEGURA, ROLES Y AUDITORÍA DE TURNOS
  // =========================================================================
  function initAuthLogic() {
    const appShell = document.getElementById('app-main-shell');
    const authModal = document.getElementById('auth-modal');
    const authTabsBar = document.getElementById('auth-tabs-bar');
    const authSecPill = document.getElementById('auth-security-pill');
    const tabLogin = document.getElementById('tab-auth-login');
    const tabSignup = document.getElementById('tab-auth-signup');
    const tabRegister = document.getElementById('tab-auth-register');
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const registerForm = document.getElementById('register-form');
    const inviteAcceptForm = document.getElementById('invite-accept-form');
    const resetPasswordForm = document.getElementById('reset-password-form');
    const forgotPanel = document.getElementById('forgot-panel');
    const forgotEmailForm = document.getElementById('forgot-email-form');
    const forgotForm = document.getElementById('forgot-form');
    const forgotManualDetails = document.getElementById('forgot-manual-details');
    const feedback = document.getElementById('auth-feedback');
    let activeAuthMode = 'login';
    let pendingInviteToken = null;
    let inviteModeChecked = false;
    let pendingResetOobCode = null;
    let pendingResetEmail = '';
    let resetCodeChecked = false;
    let collabFormMode = 'invite';
    let editingUserId = null;

    function showFeedback(msg, isError = true) {
      if (!feedback) return;
      feedback.textContent = msg;
      feedback.className = isError
        ? 'p-2.5 rounded text-xs font-body border border-light-error bg-light-error-container text-light-on-error-container'
        : 'p-2.5 rounded text-xs font-body border border-success bg-success-container text-on-success-container';
      feedback.classList.remove('hidden');
    }

    function clearFeedback() {
      if (feedback) feedback.classList.add('hidden');
    }

    function setTabStyle(el, active) {
      if (!el) return;
      el.classList.toggle('bg-light-surface-container-lowest', active);
      el.classList.toggle('text-light-on-surface', active);
      el.classList.toggle('font-bold', active);
      el.classList.toggle('shadow-xs', active);
      el.classList.toggle('text-light-on-surface-variant', !active);
      el.classList.toggle('font-medium', !active);
    }

    function setFormVis(el, show) {
      if (!el) return;
      el.classList.toggle('hidden', !show);
      el.classList.toggle('flex', show);
    }

    function setAuthMode(mode, preserveFeedback = false) {
      if (!preserveFeedback) clearFeedback();
      const canSetup = window.AuthManager && window.AuthManager.needsInitialSetup();
      let effectiveMode = 'login';
      if (mode === 'signup') effectiveMode = 'signup';
      else if (mode === 'register' && canSetup) effectiveMode = 'register';
      else if (mode === 'forgot') effectiveMode = 'forgot';
      else if (mode === 'invite' && pendingInviteToken) effectiveMode = 'invite';
      else if (mode === 'reset' && pendingResetOobCode) effectiveMode = 'reset';
      activeAuthMode = effectiveMode;

      setTabStyle(tabLogin, effectiveMode === 'login');
      setTabStyle(tabSignup, effectiveMode === 'signup');
      setTabStyle(tabRegister, effectiveMode === 'register');

      setFormVis(loginForm, effectiveMode === 'login');
      setFormVis(signupForm, effectiveMode === 'signup');
      setFormVis(registerForm, effectiveMode === 'register');
      setFormVis(forgotPanel, effectiveMode === 'forgot');
      setFormVis(inviteAcceptForm, effectiveMode === 'invite');
      setFormVis(resetPasswordForm, effectiveMode === 'reset');

      if (effectiveMode === 'forgot') {
        const loginIdVal = document.getElementById('login-identifier')?.value.trim();
        const forgotEmailInp = document.getElementById('forgot-email');
        const forgotManualEmailInp = document.getElementById('forgot-manual-email');
        if (forgotEmailInp && loginIdVal && !forgotEmailInp.value) forgotEmailInp.value = loginIdVal;
        if (forgotManualEmailInp && loginIdVal && !forgotManualEmailInp.value) forgotManualEmailInp.value = loginIdVal;
      }
    }

    if (tabLogin) tabLogin.addEventListener('click', () => setAuthMode('login'));
    if (tabSignup) tabSignup.addEventListener('click', () => setAuthMode('signup'));
    if (tabRegister) tabRegister.addEventListener('click', () => setAuthMode('register'));
    document.getElementById('btn-invite-cancel')?.addEventListener('click', () => {
      pendingInviteToken = null;
      clearAuthQueryParams();
      setAuthMode('login');
      syncAuthChrome();
      checkAuth();
    });
    document.getElementById('btn-forgot-password')?.addEventListener('click', () => setAuthMode('forgot'));
    document.getElementById('btn-back-to-login')?.addEventListener('click', () => setAuthMode('login'));

    function bindPasswordToggle(btnId, inputId, iconSize = 18) {
      const btn = document.getElementById(btnId);
      const inp = document.getElementById(inputId);
      if (!btn || !inp) return;
      btn.addEventListener('click', () => {
        const isPass = inp.type === 'password';
        inp.type = isPass ? 'text' : 'password';
        btn.innerHTML = `<i class="ti ${isPass ? 'ti-eye-off' : 'ti-eye'} text-[${iconSize}px]"></i>`;
      });
    }
    bindPasswordToggle('toggle-login-pass', 'login-password', 18);
    bindPasswordToggle('toggle-signup-pass', 'signup-password', 18);
    bindPasswordToggle('toggle-forgot-rec-key', 'forgot-recovery-key', 18);
    bindPasswordToggle('toggle-forgot-new-pass', 'forgot-new-password', 17);
    bindPasswordToggle('toggle-reset-new-pass', 'reset-new-password', 18);
    bindPasswordToggle('toggle-reset-confirm-pass', 'reset-confirm-password', 18);

    function clearAuthQueryParams() {
      if (window.history && window.history.replaceState) {
        window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
      }
    }

    function updateResetMatchHint() {
      const hint = document.getElementById('reset-match-hint');
      const p1 = document.getElementById('reset-new-password')?.value || '';
      const p2 = document.getElementById('reset-confirm-password')?.value || '';
      if (!hint) return;
      if (!p1 && !p2) {
        hint.classList.add('hidden');
        return;
      }
      hint.classList.remove('hidden');
      if (p1.length < 6) {
        hint.textContent = 'La contraseña debe tener al menos 6 caracteres.';
        hint.className = 'text-xs font-label font-semibold px-2.5 py-1.5 rounded border border-warning/40 bg-warning-container text-on-warning-container';
      } else if (!p2) {
        hint.textContent = 'Ahora repite la nueva contraseña abajo para confirmarla.';
        hint.className = 'text-xs font-label font-semibold px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant';
      } else if (p1 !== p2) {
        hint.textContent = 'Las contraseñas no coinciden.';
        hint.className = 'text-xs font-label font-semibold px-2.5 py-1.5 rounded border border-light-error bg-light-error-container text-light-on-error-container';
      } else {
        hint.textContent = '✅ Las contraseñas coinciden.';
        hint.className = 'text-xs font-label font-semibold px-2.5 py-1.5 rounded border border-success bg-success-container text-on-success-container';
      }
    }

    document.getElementById('reset-new-password')?.addEventListener('input', updateResetMatchHint);
    document.getElementById('reset-confirm-password')?.addEventListener('input', updateResetMatchHint);
    document.getElementById('btn-reset-back-login')?.addEventListener('click', () => {
      pendingResetOobCode = null;
      pendingResetEmail = '';
      clearAuthQueryParams();
      setAuthMode('login');
      syncAuthChrome();
    });

    if (resetPasswordForm) {
      resetPasswordForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!window.AuthManager || !pendingResetOobCode) return;
        const p1 = document.getElementById('reset-new-password')?.value.trim() || '';
        const p2 = document.getElementById('reset-confirm-password')?.value.trim() || '';
        if (p1.length < 6) {
          showFeedback('La nueva contraseña debe tener mínimo 6 caracteres.', true);
          return;
        }
        if (p1 !== p2) {
          showFeedback('Las contraseñas no coinciden. Verifica ambos campos.', true);
          return;
        }
        const btn = document.getElementById('btn-reset-submit');
        if (btn) { btn.disabled = true; btn.textContent = 'Guardando...'; }
        try {
          const res = await window.AuthManager.confirmPasswordReset(pendingResetOobCode, p1);
          if (res.success) {
            const recoveredEmail = pendingResetEmail;
            pendingResetOobCode = null;
            pendingResetEmail = '';
            resetPasswordForm.reset();
            updateResetMatchHint();
            clearAuthQueryParams();
            const loginIdInp = document.getElementById('login-identifier');
            if (loginIdInp && recoveredEmail) loginIdInp.value = recoveredEmail;
            setAuthMode('login', true);
            syncAuthChrome();
            showFeedback('✅ ¡Contraseña actualizada correctamente! Ya puedes iniciar sesión con tu nueva clave.', false);
          } else {
            showFeedback('⚠️ ' + res.message, true);
          }
        } finally {
          if (btn) { btn.disabled = false; btn.textContent = 'Guardar Nueva Contraseña'; }
        }
      });
    }

    if (forgotManualDetails) {
      forgotManualDetails.addEventListener('toggle', () => {
        if (!forgotManualDetails.open) return;
        const emailVal = document.getElementById('forgot-email')?.value.trim();
        const manualInp = document.getElementById('forgot-manual-email');
        if (manualInp && emailVal && !manualInp.value) manualInp.value = emailVal;
      });
    }

    if (forgotEmailForm) {
      forgotEmailForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!window.AuthManager) return;
        const email = document.getElementById('forgot-email')?.value.trim();
        const btn = document.getElementById('btn-forgot-send-email');
        if (btn) {
          btn.disabled = true;
          btn.textContent = 'Enviando enlace...';
        }
        try {
          const res = await window.AuthManager.sendPasswordResetEmailLink(email);
          showFeedback(res.message, !res.success);
          if (res.success) {
            const loginIdInp = document.getElementById('login-identifier');
            if (loginIdInp && res.email) loginIdInp.value = res.email;
          }
        } finally {
          if (btn) {
            btn.disabled = false;
            btn.textContent = 'Enviar enlace a mi correo';
          }
        }
      });
    }

    if (forgotForm) {
      forgotForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!window.AuthManager) return;
        const email = document.getElementById('forgot-manual-email')?.value.trim() || document.getElementById('forgot-email')?.value.trim();
        const recoveryKey = document.getElementById('forgot-recovery-key')?.value.trim();
        const newPassword = document.getElementById('forgot-new-password')?.value.trim();
        const confirmPassword = document.getElementById('forgot-confirm-password')?.value.trim();
        if (newPassword !== confirmPassword) {
          showFeedback('Las nuevas contraseñas no coinciden.', true);
          return;
        }
        const btn = document.getElementById('btn-forgot-submit');
        if (btn) {
          btn.disabled = true;
          btn.textContent = 'Verificando...';
        }
        try {
          const res = await window.AuthManager.recoverPassword({ identifier: email, recoveryKey, newPassword });
          if (res.success) {
            forgotForm.reset();
            forgotEmailForm?.reset();
            const loginIdInp = document.getElementById('login-identifier');
            if (loginIdInp && res.email) loginIdInp.value = res.email;
            setAuthMode('login', true);
            showFeedback('✅ Contraseña restablecida correctamente. Ya puedes iniciar sesión con tu nueva clave.', false);
          } else {
            showFeedback(res.message, true);
          }
        } finally {
          if (btn) {
            btn.disabled = false;
            btn.textContent = 'Restablecer con llave o código';
          }
        }
      });
    }

    function updateProfileUI(user) {
      if (!user) return;
      const initials = (user.name || user.username || 'US')
        .split(' ')
        .map(w => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

      const sideAvatar = document.getElementById('sidebar-user-avatar');
      const sideName = document.getElementById('sidebar-user-name');
      const sideRole = document.getElementById('sidebar-user-role');
      const headAvatar = document.getElementById('header-user-avatar');
      const headName = document.getElementById('header-user-name');

      if (sideAvatar) sideAvatar.textContent = initials;
      if (sideName) sideName.textContent = user.name || user.username;
      if (sideRole) sideRole.textContent = user.role || 'Administrador';
      if (headAvatar) headAvatar.textContent = initials;
      if (headName) headName.textContent = user.name || user.username;

      // Selector de flota si pertenece a más de un negocio (propio + colaboración)
      const wsWrap = document.getElementById('sidebar-workspace-wrap');
      const wsSel = document.getElementById('sidebar-workspace-switcher');
      const mems = Array.isArray(user.memberships) ? user.memberships : [];
      if (wsWrap && wsSel) {
        if (mems.length > 1) {
          wsWrap.classList.remove('hidden');
          wsSel.innerHTML = mems.map(m =>
            `<option value="${m.workspaceId}" ${m.workspaceId === user.workspaceId ? 'selected' : ''}>${m.workspaceName || 'Flota'} (${m.role || 'Miembro'})</option>`
          ).join('');
        } else {
          wsWrap.classList.add('hidden');
        }
      }
    }

    document.getElementById('sidebar-workspace-switcher')?.addEventListener('change', async (e) => {
      if (!window.AuthManager) return;
      const res = await window.AuthManager.switchWorkspace(e.target.value);
      if (res.success) {
        if (typeof populateDynamicSelects === 'function') populateDynamicSelects();
        checkAuth();
        navigateTo('dashboard');
      } else {
        alert('⚠️ ' + res.message);
        checkAuth();
      }
    });

    function syncAuthChrome() {
      const canSetup = window.AuthManager && window.AuthManager.needsInitialSetup();
      if (authTabsBar) {
        const hideTabs = activeAuthMode === 'reset' || activeAuthMode === 'invite';
        authTabsBar.classList.toggle('hidden', hideTabs);
        authTabsBar.classList.toggle('flex', !hideTabs);
      }
      if (tabRegister) {
        tabRegister.classList.toggle('hidden', !canSetup);
      }
      if (authSecPill) {
        const hidePill = activeAuthMode === 'invite' || activeAuthMode === 'reset';
        authSecPill.classList.toggle('hidden', hidePill);
        authSecPill.classList.toggle('inline-flex', !hidePill);
      }
      const projWrap = document.getElementById('reg-project-verify-wrap');
      if (projWrap) {
        const needVerify = Boolean(canSetup && window.AuthManager && window.AuthManager.cloudHasExistingData);
        projWrap.classList.toggle('hidden', !needVerify);
        projWrap.classList.toggle('flex', needVerify);
      }
      if (activeAuthMode === 'register' && !canSetup) {
        setAuthMode('login', !feedback?.classList.contains('hidden'));
      }
    }

    async function checkPendingInvite() {
      if (inviteModeChecked || !window.AuthManager || !window.MotoData?.db) return;
      const params = new URLSearchParams(window.location.search);
      const token = params.get('invite');
      if (!token) return;
      inviteModeChecked = true;
      const res = await window.AuthManager.getInvitationByToken(token);
      if (!res.success) {
        clearAuthQueryParams();
        if (window.AuthManager.getCurrentUser()) {
          alert('⚠️ ' + res.message);
          return;
        }
        if (authModal) { authModal.classList.remove('hidden'); authModal.classList.add('flex'); }
        if (appShell) appShell.classList.add('hidden');
        setAuthMode('login', true);
        showFeedback('⚠️ ' + res.message, true);
        return;
      }
      const inv = res.invitation;
      pendingInviteToken = inv.token;
      const titleEl = document.getElementById('invite-accept-title');
      const sumEl = document.getElementById('invite-accept-summary');
      const permsEl = document.getElementById('invite-accept-perms');
      const emailEl = document.getElementById('invite-accept-email');
      const nameEl = document.getElementById('invite-accept-name');
      if (titleEl) titleEl.textContent = `Invitación a ${inv.workspaceName || 'Flota MotoControl'}`;
      if (sumEl) sumEl.textContent = `${inv.invitedByName || 'El administrador'} te invitó como ${inv.role} con estos permisos:`;
      if (permsEl) {
        const defs = window.AuthManager.PERM_DEFS || [];
        permsEl.innerHTML = (inv.permissions || []).map(pk => {
          const d = defs.find(x => x.key === pk);
          return `<span class="inline-flex px-2 py-0.5 rounded-full bg-light-surface text-[10px] font-label font-semibold text-light-primary border border-light-primary/20">${d ? d.label : pk}</span>`;
        }).join('');
      }
      if (emailEl) emailEl.value = inv.email || '';
      if (nameEl) nameEl.value = inv.name || '';
      if (appShell) appShell.classList.add('hidden');
      if (authModal) { authModal.classList.remove('hidden'); authModal.classList.add('flex'); }
      setAuthMode('invite');
      syncAuthChrome();
    }

    async function checkPendingPasswordReset() {
      if (resetCodeChecked || !window.AuthManager) return;
      const params = new URLSearchParams(window.location.search);
      const mode = params.get('mode');
      const oobCode = params.get('oobCode');
      if (mode !== 'resetPassword' || !oobCode) return;
      if (!window.AuthManager._getAuth || !window.AuthManager._getAuth()) return;
      resetCodeChecked = true;
      const res = await window.AuthManager.verifyPasswordResetCode(oobCode);
      if (appShell) appShell.classList.add('hidden');
      if (authModal) { authModal.classList.remove('hidden'); authModal.classList.add('flex'); }
      if (!res.success) {
        clearAuthQueryParams();
        setAuthMode('forgot', true);
        syncAuthChrome();
        showFeedback('⚠️ ' + res.message, true);
        return;
      }
      pendingResetOobCode = oobCode;
      pendingResetEmail = res.email || '';
      const badge = document.getElementById('reset-email-badge');
      if (badge) badge.textContent = pendingResetEmail || 'tu cuenta';
      setAuthMode('reset');
      syncAuthChrome();
    }

    function checkAuth() {
      const cur = window.AuthManager ? window.AuthManager.getCurrentUser() : null;
      syncAuthChrome();
      const params = new URLSearchParams(window.location.search);
      if (pendingResetOobCode) {
        if (appShell) appShell.classList.add('hidden');
        if (authModal) { authModal.classList.remove('hidden'); authModal.classList.add('flex'); }
        setAuthMode('reset', true);
        syncAuthChrome();
        return;
      }
      if (params.get('mode') === 'resetPassword' && params.get('oobCode') && !resetCodeChecked) {
        if (appShell) appShell.classList.add('hidden');
        if (authModal) { authModal.classList.remove('hidden'); authModal.classList.add('flex'); }
        checkPendingPasswordReset();
        return;
      }
      if (pendingInviteToken) {
        if (appShell) appShell.classList.add('hidden');
        if (authModal) { authModal.classList.remove('hidden'); authModal.classList.add('flex'); }
        setAuthMode('invite', true);
        return;
      }
      if (!cur) {
        if (appShell) appShell.classList.add('hidden');
        if (authModal) {
          authModal.classList.remove('hidden');
          authModal.classList.add('flex');
        }
        checkPendingInvite();
      } else {
        forgotPanel?.classList.add('hidden');
        forgotPanel?.classList.remove('flex');
        if (appShell) appShell.classList.remove('hidden');
        if (authModal) {
          authModal.classList.add('hidden');
          authModal.classList.remove('flex');
        }
        updateProfileUI(cur);
        applyRolePermissions();
        if (params.get('invite')) {
          checkPendingInvite();
        }
      }
    }

    if (signupForm) {
      signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!window.AuthManager) return;
        const businessName = document.getElementById('signup-business-name')?.value.trim();
        const name = document.getElementById('signup-name')?.value.trim();
        const email = document.getElementById('signup-email')?.value.trim();
        const password = document.getElementById('signup-password')?.value.trim();
        const btn = document.getElementById('btn-signup-submit');
        if (btn) { btn.disabled = true; btn.textContent = 'Creando tu flota...'; }
        try {
          const res = await window.AuthManager.registerNewAccount({ businessName, name, email, password });
          if (res.success) {
            clearFeedback();
            signupForm.reset();
            if (typeof populateDynamicSelects === 'function') populateDynamicSelects();
            checkAuth();
            navigateTo('dashboard');
            alert(`✅ ¡Bienvenido ${res.user.name}! Tu flota "${res.user.workspaceName}" está lista y totalmente separada de otras cuentas.`);
          } else {
            showFeedback(res.message, true);
          }
        } finally {
          if (btn) { btn.disabled = false; btn.textContent = 'Crear mi Cuenta Privada'; }
        }
      });
    }

    if (inviteAcceptForm) {
      inviteAcceptForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!window.AuthManager || !pendingInviteToken) return;
        const email = document.getElementById('invite-accept-email')?.value.trim();
        const name = document.getElementById('invite-accept-name')?.value.trim();
        const password = document.getElementById('invite-accept-password')?.value.trim();
        const btn = document.getElementById('btn-invite-accept-submit');
        if (btn) { btn.disabled = true; btn.textContent = 'Activando acceso...'; }
        try {
          const res = await window.AuthManager.acceptInvitation({ token: pendingInviteToken, name, email, password });
          if (res.success) {
            pendingInviteToken = null;
            inviteAcceptForm.reset();
            if (window.history && window.history.replaceState) {
              window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
            }
            clearFeedback();
            if (typeof populateDynamicSelects === 'function') populateDynamicSelects();
            checkAuth();
            navigateTo('dashboard');
            alert(`✅ ¡Acceso activado! Ya colaboras en "${res.user.workspaceName}" como ${res.user.role}.`);
          } else {
            showFeedback(res.message, true);
          }
        } finally {
          if (btn) { btn.disabled = false; btn.textContent = 'Aceptar Invitación y Entrar'; }
        }
      });
    }

    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('login-identifier')?.value.trim();
        const pass = document.getElementById('login-password')?.value.trim();
        const remember = document.getElementById('login-remember')?.checked !== false;
        if (!window.AuthManager) return;

        const submitBtn = document.getElementById('btn-login-submit');
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Verificando...';
        }
        try {
          const res = await window.AuthManager.login(id, pass, remember);
          if (res.success) {
            clearFeedback();
            loginForm.reset();
            if (typeof populateDynamicSelects === 'function') populateDynamicSelects();
            checkAuth();
            const activeView = window.location.hash.replace('#', '') || 'dashboard';
            navigateTo(activeView);
          } else {
            showFeedback(res.message, true);
          }
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Ingresar al Sistema';
          }
        }
      });
    }

    if (registerForm) {
      registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('reg-name')?.value.trim();
        const email = document.getElementById('reg-identifier')?.value.trim();
        const pass = document.getElementById('reg-password')?.value.trim();
        const recoveryKey = document.getElementById('reg-recovery-key')?.value.trim() || '';
        const projectVerify = document.getElementById('reg-project-verify')?.value.trim() || '';
        if (!window.AuthManager) return;

        const submitBtn = registerForm.querySelector('button[type="submit"]');
        const prevTxt = submitBtn ? submitBtn.textContent : '';
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Creando cuenta...';
        }
        try {
          const res = await window.AuthManager.registerInitialOwner({ name, email, password: pass, recoveryKey, projectVerify });
          if (res.success) {
            clearFeedback();
            registerForm.reset();
            if (typeof populateDynamicSelects === 'function') populateDynamicSelects();
            checkAuth();
            navigateTo('dashboard');
            alert(`¡Bienvenido ${res.user.name}! Tu cuenta de Administrador Principal está protegida y el registro público ha quedado bloqueado.`);
          } else {
            showFeedback(res.message, true);
          }
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = prevTxt;
          }
        }
      });
    }

    async function doLogout() {
      if (await showMotoConfirm('¿Deseas cerrar tu sesión en MotoControl?', { title: 'Cerrar sesión', confirmText: 'Cerrar sesión', danger: false })) {
        if (window.AuthManager) window.AuthManager.logout();
        editingUserId = null;
        pendingInviteToken = null;
        const editBox = document.getElementById('sec-edit-perms-box');
        if (editBox) { editBox.classList.add('hidden'); editBox.classList.remove('flex'); }
        const shareBox = document.getElementById('sec-invite-share-box');
        if (shareBox) shareBox.classList.add('hidden');
        const li = document.getElementById('login-identifier');
        const lp = document.getElementById('login-password');
        if (li) li.value = '';
        if (lp) lp.value = '';
        forgotForm?.reset();
        forgotEmailForm?.reset();
        if (forgotManualDetails) forgotManualDetails.open = false;
        setAuthMode('login');
        clearFeedback();
        if (secModal) {
          secModal.classList.add('hidden');
          secModal.classList.remove('flex');
        }
        checkAuth();
      }
    }

    document.getElementById('btn-sidebar-logout')?.addEventListener('click', doLogout);
    document.getElementById('btn-header-logout')?.addEventListener('click', doLogout);

    // =========================================================================
    // CENTRO DE SEGURIDAD, USUARIOS Y AUDITORÍA DE TURNOS
    // =========================================================================
    const secModal = document.getElementById('security-center-modal');
    const secPanelUsers = document.getElementById('sec-panel-users');
    const secPanelAudit = document.getElementById('sec-panel-audit');
    const secPanelAccount = document.getElementById('sec-panel-account');

    function updateRecoveryStatusUI() {
      const badge = document.getElementById('sec-recovery-status-badge');
      const form = document.getElementById('sec-recovery-phrase-form');
      if (!badge || !window.AuthManager) return;
      const cur = window.AuthManager.getCurrentUser();
      const users = window.AuthManager.getUsers();
      const fullUser = cur ? users.find(u => u.id === cur.id || (u.email || '').toLowerCase() === (cur.email || '').toLowerCase()) : null;
      const linked = Boolean(fullUser && fullUser.firebaseAuthLinked);
      if (form) form.classList.toggle('hidden', linked);
      if (linked) {
        badge.textContent = '✅ Correo de recuperación activo';
        badge.className = 'inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-label font-semibold bg-success-container text-on-success-container';
        return;
      }
      const configured = window.AuthManager.hasPersonalRecoveryKey();
      badge.textContent = configured ? '✅ Llave personal configurada' : 'Pendiente de configurar';
      badge.className = configured
        ? 'inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-label font-semibold bg-success-container text-on-success-container'
        : 'inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-label font-semibold bg-warning-container text-on-warning-container';
    }

    function switchSecTab(tab) {
      const canUsers = window.AuthManager?.can('manage_users');
      const canAudit = window.AuthManager?.can('view_audit');
      let target = tab;
      if (target === 'users' && !canUsers) target = canAudit ? 'audit' : 'account';
      if (target === 'audit' && !canAudit) target = 'account';

      if (secPanelUsers) {
        secPanelUsers.classList.toggle('hidden', target !== 'users');
        secPanelUsers.classList.toggle('flex', target === 'users');
      }
      if (secPanelAudit) {
        secPanelAudit.classList.toggle('hidden', target !== 'audit');
        secPanelAudit.classList.toggle('flex', target === 'audit');
      }
      if (secPanelAccount) {
        secPanelAccount.classList.toggle('hidden', target !== 'account');
        secPanelAccount.classList.toggle('flex', target === 'account');
      }
      document.querySelectorAll('.sec-tab-btn').forEach(btn => {
        const active = btn.dataset.secTab === target;
        btn.className = active
          ? 'sec-tab-btn px-3 py-1.5 rounded font-label text-label-sm bg-light-surface-container-lowest text-light-on-surface font-bold shadow-xs'
          : 'sec-tab-btn px-3 py-1.5 rounded font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface';
        if (btn.dataset.secTab === 'users' && !canUsers) btn.classList.add('hidden');
        if (btn.dataset.secTab === 'audit' && !canAudit) btn.classList.add('hidden');
      });
      if (target === 'users') renderUsersTable();
      if (target === 'audit') renderAuditTable();
      if (target === 'account') updateRecoveryStatusUI();
    }

    function renderPermCheckboxes(containerId, selectedPerms, prefix = 'perm') {
      const grid = document.getElementById(containerId);
      if (!grid || !window.AuthManager) return;
      const defs = window.AuthManager.PERM_DEFS || [];
      const set = new Set(Array.isArray(selectedPerms) ? selectedPerms : []);
      grid.innerHTML = defs.map(p => `
        <label class="flex items-start gap-2 p-1.5 rounded bg-light-surface border border-light-outline-variant/70 text-[11px] font-body text-light-on-surface cursor-pointer">
          <input type="checkbox" class="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary ${prefix}-cb" value="${p.key}" ${set.has(p.key) ? 'checked' : ''} ${p.key === 'view' ? 'checked disabled' : ''}/>
          <span>${p.label}</span>
        </label>
      `).join('');
    }

    function getCheckedPerms(containerId) {
      const grid = document.getElementById(containerId);
      if (!grid) return ['view'];
      const vals = [...grid.querySelectorAll('input[type="checkbox"]:checked')].map(el => el.value);
      if (!vals.includes('view')) vals.unshift('view');
      return vals;
    }

    function syncInviteRoleDefaults() {
      const rk = document.getElementById('sec-new-role')?.value || 'supervisor';
      const def = window.AuthManager?.ROLE_DEFS[rk];
      renderPermCheckboxes('sec-invite-perms-grid', def ? def.perms : ['view', 'create'], 'inv-perm');
    }

    function setCollabFormMode(mode) {
      collabFormMode = mode === 'direct' ? 'direct' : 'invite';
      const btnInv = document.getElementById('btn-mode-invite');
      const btnDir = document.getElementById('btn-mode-direct');
      const pwWrap = document.getElementById('sec-new-password-wrap');
      const pwInp = document.getElementById('sec-new-password');
      const subBtn = document.getElementById('sec-create-user-submit');
      if (btnInv) btnInv.className = collabFormMode === 'invite' ? 'px-2.5 py-1 rounded bg-light-primary text-light-on-primary font-semibold' : 'px-2.5 py-1 rounded text-light-on-surface-variant';
      if (btnDir) btnDir.className = collabFormMode === 'direct' ? 'px-2.5 py-1 rounded bg-light-primary text-light-on-primary font-semibold' : 'px-2.5 py-1 rounded text-light-on-surface-variant';
      if (pwWrap) {
        pwWrap.classList.toggle('hidden', collabFormMode !== 'direct');
        pwWrap.classList.toggle('flex', collabFormMode === 'direct');
      }
      if (pwInp) pwInp.required = collabFormMode === 'direct';
      if (subBtn) subBtn.textContent = collabFormMode === 'invite' ? 'Generar Invitación' : 'Crear';
    }

    function showInviteShareBox(invitation, link) {
      const box = document.getElementById('sec-invite-share-box');
      const title = document.getElementById('sec-invite-share-title');
      const inp = document.getElementById('sec-invite-share-link');
      const mailA = document.getElementById('btn-email-invite-link');
      const waA = document.getElementById('btn-wa-invite-link');
      if (!box || !inp) return;
      box.classList.remove('hidden');
      box.classList.add('flex');
      if (title) title.textContent = `✅ Invitación lista para ${invitation.name} (${invitation.role})`;
      inp.value = link;
      const msg = `Hola ${invitation.name}, te invito a colaborar en ${invitation.workspaceName || 'MotoControl'} como ${invitation.role}. Abre este enlace para crear tu contraseña y entrar:\n${link}`;
      if (mailA) mailA.href = `mailto:${encodeURIComponent(invitation.email)}?subject=${encodeURIComponent('Invitación a MotoControl - ' + (invitation.workspaceName || 'Flota'))}&body=${encodeURIComponent(msg)}`;
      if (waA) waA.href = `https://wa.me/?text=${encodeURIComponent(msg)}`;
    }

    async function renderInvitationsTable() {
      const tbody = document.getElementById('sec-invitations-tbody');
      if (!tbody || !window.AuthManager) return;
      const list = await window.AuthManager.getWorkspaceInvitations();
      tbody.innerHTML = '';
      if (list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="px-3 py-4 text-center text-xs text-light-outline font-body">Aún no has enviado invitaciones.</td></tr>';
        return;
      }
      const defs = window.AuthManager.PERM_DEFS || [];
      const baseUrl = `${window.location.origin}${window.location.pathname}`;
      list.forEach(inv => {
        const isExpired = inv.status === 'pending' && inv.expiresAt && Date.now() > new Date(inv.expiresAt).getTime();
        const statusTxt = inv.status === 'accepted' ? 'Aceptada' : (inv.status === 'revoked' ? 'Revocada' : (isExpired ? 'Expirada' : 'Pendiente'));
        const statusCls = inv.status === 'accepted'
          ? 'bg-success-container text-on-success-container'
          : (inv.status === 'pending' && !isExpired ? 'bg-warning-container text-on-warning-container' : 'bg-light-error-container text-light-on-error-container');
        const link = `${baseUrl}?invite=${inv.token}`;
        const permCount = Array.isArray(inv.permissions) ? inv.permissions.length : 0;
        const permTip = (inv.permissions || []).map(k => defs.find(d => d.key === k)?.label || k).join(', ');
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td class="px-3 py-2">
            <p class="font-body text-xs font-bold text-light-on-surface">${inv.name || '-'}</p>
            <p class="font-mono text-[11px] text-light-outline">${inv.email || '-'}</p>
          </td>
          <td class="px-3 py-2">
            <p class="font-label text-xs font-semibold text-light-on-surface">${inv.role || inv.roleKey}</p>
            <p class="font-body text-[10px] text-light-outline" title="${permTip}">${permCount} permisos asignados</p>
          </td>
          <td class="px-3 py-2"><span class="inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold ${statusCls}">${statusTxt}</span></td>
          <td class="px-3 py-2 text-right whitespace-nowrap">
            ${inv.status === 'pending' && !isExpired ? `
              <div class="inline-flex items-center gap-1">
                <button type="button" class="inv-copy-btn px-2 py-1 rounded border border-light-outline-variant text-[11px] font-label hover:bg-light-surface-container" data-link="${link}">Copiar</button>
                <button type="button" class="inv-share-btn px-2 py-1 rounded border border-light-outline-variant text-[11px] font-label text-light-primary hover:bg-light-secondary-container/40" data-token="${inv.token}">Enviar</button>
                <button type="button" class="inv-revoke-btn px-2 py-1 rounded border border-light-error/30 text-[11px] font-label text-light-error hover:bg-light-error-container/40" data-token="${inv.token}">Revocar</button>
              </div>` : '<span class="text-[11px] text-light-outline">-</span>'}
          </td>
        `;
        tbody.appendChild(tr);
      });
      tbody.querySelectorAll('.inv-copy-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          try { await navigator.clipboard.writeText(btn.dataset.link); alert('📋 Enlace de invitación copiado.'); }
          catch (e) { await showMotoPrompt('Copia este enlace de invitación:', btn.dataset.link, { title: 'Enlace de invitación', confirmText: 'Listo' }); }
        });
      });
      tbody.querySelectorAll('.inv-share-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const found = list.find(x => x.token === btn.dataset.token);
          if (found) showInviteShareBox(found, `${baseUrl}?invite=${found.token}`);
        });
      });
      tbody.querySelectorAll('.inv-revoke-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (!(await showMotoConfirm('¿Revocar esta invitación? El enlace dejará de funcionar.', { title: 'Revocar invitación', confirmText: 'Sí, revocar' }))) return;
          const res = await window.AuthManager.revokeInvitation(btn.dataset.token);
          if (res.success) renderInvitationsTable();
          else alert('⚠️ ' + res.message);
        });
      });
    }

    function renderUsersTable() {
      const tbody = document.getElementById('sec-users-tbody');
      if (!tbody || !window.AuthManager) return;
      const users = window.AuthManager.getUsers();
      const defs = window.AuthManager.PERM_DEFS || [];
      tbody.innerHTML = '';
      users.forEach(u => {
        const isOwner = u.roleKey === 'owner';
        const isActive = u.active !== false;
        const userPerms = Array.isArray(u.permissions)
          ? u.permissions
          : (window.AuthManager.ROLE_DEFS[u.roleKey]?.perms || []);
        const permTip = userPerms.map(k => defs.find(d => d.key === k)?.label || k).join(', ');
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td class="px-3 py-2.5">
            <p class="font-body text-body-sm font-bold text-light-on-surface">${u.name}</p>
            <p class="font-mono text-body-xs text-light-outline">${u.email}</p>
          </td>
          <td class="px-3 py-2.5">
            ${isOwner
              ? `<span class="inline-flex px-2 py-0.5 rounded-full text-[11px] font-label font-bold bg-light-primary text-light-on-primary">${u.role}</span>`
              : `<div class="flex flex-col gap-1">
                  <select class="sec-user-role-sel h-8 rounded border border-light-outline-variant bg-light-surface px-2 font-body text-xs" data-uid="${u.id}">
                    <option value="supervisor" ${u.roleKey === 'supervisor' ? 'selected' : ''}>Supervisor</option>
                    <option value="operator" ${u.roleKey === 'operator' ? 'selected' : ''}>Operario</option>
                    <option value="admin" ${u.roleKey === 'admin' ? 'selected' : ''}>Co-Administrador</option>
                  </select>
                  <span class="text-[10px] font-body text-light-outline" title="${permTip}">${userPerms.length} permisos activos</span>
                </div>`
            }
          </td>
          <td class="px-3 py-2.5">
            <span class="inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold ${isActive ? 'bg-success-container text-on-success-container' : 'bg-light-error-container text-light-on-error-container'}">
              ${isActive ? 'Activo' : 'Bloqueado'}
            </span>
          </td>
          <td class="px-3 py-2.5 text-right whitespace-nowrap">
            ${isOwner ? '<span class="text-[11px] text-light-outline font-body">Cuenta protegida</span>' : `
            <div class="inline-flex items-center gap-1.5">
              <button type="button" class="sec-edit-perms-btn px-2 py-1 rounded border border-light-outline-variant text-xs font-label text-light-primary hover:bg-light-secondary-container/40" data-uid="${u.id}">
                Permisos
              </button>
              <button type="button" class="sec-toggle-user-btn px-2 py-1 rounded border border-light-outline-variant text-xs font-label hover:bg-light-surface-container" data-uid="${u.id}" data-next="${!isActive}">
                ${isActive ? 'Bloquear' : 'Activar'}
              </button>
              <button type="button" class="sec-reset-pass-btn px-2 py-1 rounded border border-light-outline-variant text-xs font-label text-light-primary hover:bg-light-secondary-container/40" data-uid="${u.id}" data-name="${u.name}" data-linked="${u.firebaseAuthLinked ? 'true' : 'false'}">
                ${u.firebaseAuthLinked ? 'Correo clave' : 'Clave'}
              </button>
              <button type="button" class="sec-del-user-btn p-1 rounded text-red-500 hover:bg-red-50" data-uid="${u.id}" data-name="${u.name}" title="Eliminar colaborador">
                <i class="ti ti-trash text-[16px]"></i>
              </button>
            </div>`}
          </td>
        `;
        tbody.appendChild(tr);
      });

      tbody.querySelectorAll('.sec-edit-perms-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = users.find(x => x.id === btn.dataset.uid);
          if (!target) return;
          editingUserId = target.id;
          const box = document.getElementById('sec-edit-perms-box');
          const title = document.getElementById('sec-edit-perms-title');
          if (title) title.textContent = `Permisos de ${target.name} (${target.role})`;
          const perms = Array.isArray(target.permissions) ? target.permissions : (window.AuthManager.ROLE_DEFS[target.roleKey]?.perms || []);
          renderPermCheckboxes('sec-edit-perms-grid', perms, 'edit-perm');
          box?.classList.remove('hidden');
          box?.classList.add('flex');
        });
      });

      tbody.querySelectorAll('.sec-user-role-sel').forEach(sel => {
        sel.addEventListener('change', async () => {
          const res = await window.AuthManager.adminUpdateUser(sel.dataset.uid, { roleKey: sel.value });
          if (res.success) renderUsersTable();
          else {
            alert(res.message);
            renderUsersTable();
          }
        });
      });
      renderInvitationsTable();
      syncInviteRoleDefaults();
      tbody.querySelectorAll('.sec-toggle-user-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const res = await window.AuthManager.adminUpdateUser(btn.dataset.uid, { active: btn.dataset.next === 'true' });
          if (res.success) renderUsersTable();
          else alert(res.message);
        });
      });
      tbody.querySelectorAll('.sec-reset-pass-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (btn.dataset.linked === 'true') {
            if (!(await showMotoConfirm(`¿Enviar enlace para restablecer contraseña al correo de ${btn.dataset.name}?`, { title: 'Restablecer contraseña', confirmText: 'Enviar enlace', danger: false }))) return;
            const res = await window.AuthManager.adminUpdateUser(btn.dataset.uid, { sendResetEmail: true });
            alert((res.success ? '✅ ' : '⚠️ ') + res.message);
            return;
          }
          const np = await showMotoPrompt(`Ingresa nueva contraseña (mínimo 6 caracteres) para ${btn.dataset.name}:`, '', { title: 'Nueva contraseña', confirmText: 'Actualizar', inputType: 'password', placeholder: 'Mínimo 6 caracteres' });
          if (!np) return;
          const res = await window.AuthManager.adminUpdateUser(btn.dataset.uid, { newPassword: np });
          if (res.success) alert(`✅ Contraseña actualizada para ${btn.dataset.name}.`);
          else alert(res.message);
        });
      });
      tbody.querySelectorAll('.sec-del-user-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (await showMotoConfirm(`¿Seguro que deseas eliminar el acceso de "${btn.dataset.name}"?`, { title: 'Eliminar acceso' })) {
            const res = await window.AuthManager.adminDeleteUser(btn.dataset.uid);
            if (res.success) renderUsersTable();
            else alert(res.message);
          }
        });
      });
    }

    function renderAuditTable() {
      const tbody = document.getElementById('audit-logs-tbody');
      const userSel = document.getElementById('audit-filter-user');
      const actionSel = document.getElementById('audit-filter-action');
      const countLbl = document.getElementById('audit-count-label');
      if (!tbody || !window.MotoData) return;

      const logs = window.MotoData.getAuditLogs ? window.MotoData.getAuditLogs() : [];
      if (userSel) {
        const curU = userSel.value || 'all';
        const names = [...new Set(logs.map(l => l.userName).filter(Boolean))];
        userSel.innerHTML = '<option value="all">Todos los usuarios</option>';
        names.forEach(n => {
          const opt = document.createElement('option');
          opt.value = n;
          opt.textContent = n;
          userSel.appendChild(opt);
        });
        if (names.includes(curU)) userSel.value = curU;
      }

      const fUser = userSel ? userSel.value : 'all';
      const fAct = actionSel ? actionSel.value : 'all';
      const filtered = logs.filter(l => (fUser === 'all' || l.userName === fUser) && (fAct === 'all' || l.action === fAct));

      tbody.innerHTML = '';
      if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="px-3 py-8 text-center text-xs text-light-outline font-body">No hay eventos registrados aún para este filtro.</td></tr>';
      } else {
        filtered.forEach(l => {
          const badgeMap = {
            'Creación': 'bg-success-container text-on-success-container',
            'Transferencia': 'bg-light-secondary-container text-light-on-secondary-container',
            'Edición': 'bg-warning-container text-on-warning-container',
            'Eliminación': 'bg-light-error-container text-light-on-error-container',
            'Inicio de sesión': 'bg-light-surface-container text-light-primary'
          };
          const cls = badgeMap[l.action] || 'bg-light-surface-container text-light-on-surface';
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td class="px-3 py-2 font-mono text-[11px] text-light-outline whitespace-nowrap">${l.timestamp || '-'}</td>
            <td class="px-3 py-2">
              <p class="font-body text-xs font-bold text-light-on-surface whitespace-nowrap">${l.userName || '-'}</p>
              <p class="font-body text-[10px] text-light-outline whitespace-nowrap">${l.userRole || ''}</p>
            </td>
            <td class="px-3 py-2"><span class="inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${cls}">${l.action}</span></td>
            <td class="px-3 py-2 font-body text-xs text-light-on-surface">${l.detail || l.module || '-'}</td>
          `;
          tbody.appendChild(tr);
        });
      }
      if (countLbl) countLbl.textContent = `${filtered.length} evento${filtered.length === 1 ? '' : 's'}`;
    }

    function openSecModal() {
      if (!secModal) return;
      applyRolePermissions();
      secModal.classList.remove('hidden');
      secModal.classList.add('flex');
      const canUsers = window.AuthManager?.can('manage_users');
      const canAudit = window.AuthManager?.can('view_audit');
      switchSecTab(canUsers ? 'users' : (canAudit ? 'audit' : 'account'));
    }

    document.getElementById('btn-open-security-modal')?.addEventListener('click', openSecModal);
    document.getElementById('btn-sidebar-security')?.addEventListener('click', openSecModal);
    document.getElementById('close-security-modal-btn')?.addEventListener('click', () => {
      secModal?.classList.add('hidden');
      secModal?.classList.remove('flex');
    });
    document.querySelectorAll('.sec-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => switchSecTab(btn.dataset.secTab));
    });
    document.getElementById('audit-filter-user')?.addEventListener('change', renderAuditTable);
    document.getElementById('audit-filter-action')?.addEventListener('change', renderAuditTable);

    document.getElementById('sec-new-role')?.addEventListener('change', syncInviteRoleDefaults);
    document.getElementById('btn-mode-invite')?.addEventListener('click', () => setCollabFormMode('invite'));
    document.getElementById('btn-mode-direct')?.addEventListener('click', () => setCollabFormMode('direct'));
    document.getElementById('btn-copy-invite-link')?.addEventListener('click', async () => {
      const val = document.getElementById('sec-invite-share-link')?.value || '';
      if (!val) return;
      try { await navigator.clipboard.writeText(val); alert('📋 Enlace de invitación copiado.'); }
      catch (e) { await showMotoPrompt('Copia este enlace de invitación:', val, { title: 'Enlace de invitación', confirmText: 'Listo' }); }
    });
    document.getElementById('btn-cancel-edit-perms')?.addEventListener('click', () => {
      editingUserId = null;
      const box = document.getElementById('sec-edit-perms-box');
      box?.classList.add('hidden');
      box?.classList.remove('flex');
    });
    document.getElementById('btn-save-edit-perms')?.addEventListener('click', async () => {
      if (!editingUserId || !window.AuthManager) return;
      const perms = getCheckedPerms('sec-edit-perms-grid');
      const res = await window.AuthManager.adminUpdateUser(editingUserId, { permissions: perms });
      if (res.success) {
        editingUserId = null;
        const box = document.getElementById('sec-edit-perms-box');
        box?.classList.add('hidden');
        box?.classList.remove('flex');
        renderUsersTable();
        alert('✅ Permisos actualizados correctamente.');
      } else {
        alert('⚠️ ' + res.message);
      }
    });

    document.getElementById('sec-create-user-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!window.AuthManager) return;
      const name = document.getElementById('sec-new-name')?.value.trim();
      const email = document.getElementById('sec-new-email')?.value.trim();
      const roleKey = document.getElementById('sec-new-role')?.value;
      const permissions = getCheckedPerms('sec-invite-perms-grid');
      if (collabFormMode === 'invite') {
        const res = await window.AuthManager.createInvitation({ name, email, roleKey, permissions });
        if (res.success) {
          e.target.reset();
          syncInviteRoleDefaults();
          showInviteShareBox(res.invitation, res.link);
          renderInvitationsTable();
        } else {
          alert('⚠️ ' + res.message);
        }
        return;
      }
      const password = document.getElementById('sec-new-password')?.value.trim();
      const res = await window.AuthManager.adminCreateUser({ name, email, roleKey, permissions, password });
      if (res.success) {
        e.target.reset();
        syncInviteRoleDefaults();
        renderUsersTable();
        alert(`✅ Colaborador ${res.user.name} (${res.user.role}) agregado correctamente.`);
      } else {
        alert('⚠️ ' + res.message);
      }
    });

    document.getElementById('sec-change-pass-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!window.AuthManager) return;
      const curr = document.getElementById('sec-curr-pass')?.value.trim();
      const next = document.getElementById('sec-next-pass')?.value.trim();
      const confirmNext = document.getElementById('sec-confirm-next-pass')?.value.trim();
      if (next !== confirmNext) {
        alert('⚠️ Las nuevas contraseñas no coinciden. Verifica ambos campos.');
        return;
      }
      const res = await window.AuthManager.changeOwnPassword(curr, next);
      if (res.success) {
        e.target.reset();
        alert('✅ Tu contraseña se actualizó de forma segura.');
      } else {
        alert('⚠️ ' + res.message);
      }
    });

    document.getElementById('btn-gen-rec-phrase')?.addEventListener('click', () => {
      if (!window.AuthManager) return;
      const inp = document.getElementById('sec-rec-phrase');
      if (!inp) return;
      inp.value = window.AuthManager.generateRecoveryCode();
      inp.focus();
      inp.select();
    });

    document.getElementById('btn-copy-rec-phrase')?.addEventListener('click', async () => {
      const inp = document.getElementById('sec-rec-phrase');
      const val = inp ? inp.value.trim() : '';
      if (!val) {
        alert('Primero escribe o genera una llave de recuperación.');
        return;
      }
      try {
        await navigator.clipboard.writeText(val);
        alert('📋 Llave copiada al portapapeles. Guárdala en un lugar seguro y luego pulsa "Guardar Llave".');
      } catch (e) {
        inp.select();
        document.execCommand('copy');
        alert('📋 Llave copiada. Luego pulsa "Guardar Llave" para activarla.');
      }
    });

    document.getElementById('sec-recovery-phrase-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!window.AuthManager) return;
      const curr = document.getElementById('sec-rec-curr-pass')?.value.trim();
      const phrase = document.getElementById('sec-rec-phrase')?.value.trim();
      const res = await window.AuthManager.setPersonalRecoveryKey(curr, phrase);
      if (res.success) {
        e.target.reset();
        updateRecoveryStatusUI();
        alert('✅ Llave de recuperación personal guardada (cifrada SHA-256). Recuerda conservar una copia segura.');
      } else {
        alert('⚠️ ' + res.message);
      }
    });

    async function doResetDatabase() {
      if (window.AuthManager && !window.AuthManager.can('reset_db')) {
        alert('Solo el Administrador Principal puede restablecer la base de datos.');
        return;
      }
      const msg = '¿Deseas vaciar los datos operativos y dejar la base de datos en blanco?\n\n' +
                  'Se borrarán los motocarros, repuestos, movimientos y documentos.';
      if (await showMotoConfirm(msg, { title: 'Restablecer base de datos', confirmText: 'Sí, vaciar todo' })) {
        if (window.MotoData && window.MotoData.clearAllData) {
          window.MotoData.clearAllData().then(() => {
            alert('¡Base de datos restablecida a cero! Tu sistema ahora está completamente en blanco.');
            window.location.reload();
          });
        }
      }
    }
    document.getElementById('btn-reset-db-header')?.addEventListener('click', doResetDatabase);
    document.getElementById('btn-reset-db-sidebar')?.addEventListener('click', doResetDatabase);

    window.addEventListener('motocontrol-security-ready', checkAuth);
    checkAuth();
  }

  // =========================================================================
  // AUTO-COMPLETADO INTELIGENTE (CONDUCTOR + COLOR -> PLACA)
  // CON SOPORTE PARA ASOCIAR UN MISMO CONDUCTOR A DOS MOTOCARROS
  // =========================================================================
  function setupVehicleAutoFiller({
    driverSelectId,
    colorSelectId,
    plateSelectId,
    badgeId,
    badgeTextId,
    onMatched
  }) {
    const driverSelect = document.getElementById(driverSelectId);
    const colorSelect = document.getElementById(colorSelectId);
    const plateSelect = document.getElementById(plateSelectId);
    const badge = document.getElementById(badgeId);
    const badgeText = document.getElementById(badgeTextId);

    function refreshOptions() {
      const vehicles = (MotoData.data && MotoData.data.vehicles) ? MotoData.data.vehicles.filter(v => v.status !== 'sold') : [];
      const drivers = MotoData.getDrivers ? MotoData.getDrivers() : [];

      if (driverSelect) {
        const curD = driverSelect.value;
        const firstOptText = driverSelect.options[0]?.text || '-- Seleccionar Conductor --';
        driverSelect.innerHTML = `<option value="">${firstOptText}</option>`;
        drivers.forEach(d => {
          const opt = document.createElement('option');
          opt.value = d;
          opt.textContent = d;
          driverSelect.appendChild(opt);
        });
        driverSelect.value = curD;
      }

      if (colorSelect && colorSelect.options.length <= 1) {
        colorSelect.innerHTML = `
          <option value="">-- Seleccionar Color --</option>
          <option value="Azul">🔵 Azul</option>
          <option value="Salmón">🟠 Salmón</option>
        `;
      }

      if (plateSelect) {
        const curP = plateSelect.value;
        const firstOptText = plateSelect.options[0]?.text || '-- Seleccionar Placa --';
        plateSelect.innerHTML = `<option value="">${firstOptText}</option>`;
        vehicles.forEach(v => {
          const opt = document.createElement('option');
          opt.value = v.plate;
          opt.textContent = `${v.plate} (${v.color || 'Azul'} — ${v.driver})`;
          plateSelect.appendChild(opt);
        });
        plateSelect.value = curP;
      }
    }

    function matchVehicle() {
      const dVal = driverSelect ? driverSelect.value.trim() : '';
      const cVal = colorSelect ? colorSelect.value.trim() : '';
      const vehicles = (MotoData.data && MotoData.data.vehicles) ? MotoData.data.vehicles.filter(v => v.status !== 'sold') : [];

      if (!dVal && !cVal) {
        if (badge) badge.classList.add('hidden');
        return;
      }

      let matched = null;

      // 1. Si se eligió conductor y color, buscar la unidad exacta
      if (dVal && cVal) {
        matched = vehicles.find(v =>
          String(v.driver || '').toLowerCase() === dVal.toLowerCase() &&
          (v.color || '').toLowerCase() === cVal.toLowerCase()
        );
      } else if (dVal && !cVal) {
        // Conductor seleccionado sin color aún
        const matches = vehicles.filter(v => String(v.driver || '').toLowerCase() === dVal.toLowerCase());
        if (matches.length === 1) {
          matched = matches[0];
          if (colorSelect && matched.color) {
            colorSelect.value = matched.color;
          }
        } else if (matches.length > 1) {
          // Conductor asignado a más de 1 motocarro (intercalado)
          if (plateSelect) plateSelect.value = '';
          if (badge) {
            badge.classList.remove('hidden');
            if (badgeText) badgeText.textContent = `${matches.length} motocarros asignados. Escoge color.`;
          }
        }
      } else if (!dVal && cVal) {
        // Color seleccionado sin conductor
        const matches = vehicles.filter(v => (v.color || '').toLowerCase() === cVal.toLowerCase());
        if (matches.length === 1) {
          matched = matches[0];
          if (driverSelect && matched.driver) {
            driverSelect.value = matched.driver;
          }
        }
      }

      if (matched && plateSelect) {
        plateSelect.value = matched.plate;
        if (badge) {
          badge.classList.remove('hidden');
          if (badgeText) {
            badgeText.textContent = `Placa ${matched.plate} cargada (${matched.color || 'Azul'})`;
          }
        }
        if (typeof onMatched === 'function') {
          onMatched(matched);
        }
      } else if (!matched && dVal && cVal) {
        if (plateSelect) plateSelect.value = '';
        if (badge) {
          badge.classList.remove('hidden');
          if (badgeText) badgeText.textContent = 'Sin motocarro para esta combinación';
        }
      }
    }

    if (driverSelect) driverSelect.addEventListener('change', matchVehicle);
    if (colorSelect) colorSelect.addEventListener('change', matchVehicle);
    if (plateSelect) {
      plateSelect.addEventListener('change', () => {
        if (plateSelect.value) {
          syncVehicleCascadeByPlate({
            driverSelectId,
            colorSelectId,
            plateSelectId,
            badgeId,
            badgeTextId,
            plate: plateSelect.value
          });
        }
      });
    }

    if (plateSelect) {
      plateSelect.addEventListener('change', () => {
        const val = plateSelect.value;
        const vehicles = (MotoData.data && MotoData.data.vehicles) ? MotoData.data.vehicles : [];
        const found = vehicles.find(v => v.plate === val);
        if (found) {
          if (driverSelect) {
            driverSelect.value = (found.driver && found.driver !== 'Sin conductor') ? found.driver : '';
          }
          if (colorSelect && found.color) {
            colorSelect.value = found.color;
          }
          if (badge) {
            badge.classList.remove('hidden');
            if (badgeText) badgeText.textContent = `Placa ${found.plate} (${found.color || 'Azul'})`;
          }
          if (typeof onMatched === 'function') onMatched(found);
        } else {
          if (driverSelect) driverSelect.value = '';
          if (colorSelect) colorSelect.value = '';
          if (badge) badge.classList.add('hidden');
        }
      });
    }

    refreshOptions();
    window.addEventListener('motocontrol-data-updated', refreshOptions);
  }

  // --- Poblado de Selects Globales y Datalist de Conductores ---
  function populateDynamicSelects() {
    const vehicles = (MotoData.data && MotoData.data.vehicles) ? MotoData.data.vehicles.filter(v => v.status !== 'sold') : [];
    const drivers = MotoData.getDrivers ? MotoData.getDrivers() : [];

    // Poblado de datalist de conductores existentes para asociar a un 2do motocarro
    const conductorList = document.getElementById('existing-conductores-list');
    if (conductorList) {
      conductorList.innerHTML = '';
      drivers.forEach(d => {
        const opt = document.createElement('option');
        opt.value = d;
        conductorList.appendChild(opt);
      });
    }

    document.querySelectorAll('.vehicle-plate-select').forEach(sel => {
      const cur = sel.value;
      sel.innerHTML = '<option value="">-- Seleccionar Placa --</option>';
      vehicles.forEach(v => {
        const opt = document.createElement('option');
        opt.value = v.plate;
        opt.textContent = `${v.plate} (${v.color || 'Azul'} — ${v.driver})`;
        sel.appendChild(opt);
      });
      sel.value = cur;
    });

    document.querySelectorAll('.driver-name-select, #tarifa-filter-driver').forEach(sel => {
      const cur = sel.value;
      sel.innerHTML = '<option value="">-- Seleccionar Conductor --</option>';
      drivers.forEach(d => {
        const opt = document.createElement('option');
        opt.value = d;
        opt.textContent = d;
        sel.appendChild(opt);
      });
      sel.value = cur;
    });

    // Poblado de selects de cuentas bancarias
    let accounts = MotoData.getAccounts ? MotoData.getAccounts() : [];
    if (!accounts) accounts = [];
    const accountSelectIds = [
      'filter-account', 'dashboard-filter-account', 'account-filter',
      'mov-cuenta', 'mov-cuenta-destino', 'fin-tx-account', 'modal-doc-account',
      'cuenta-recaudo', 'cuenta-pago', 'doc-cuenta', 'sp-account', 'buy-account', 'sell-account'
    ];
    const optionalAccountIds = new Set(['cuenta-pago', 'doc-cuenta', 'modal-doc-account', 'buy-account', 'sell-account', 'sp-account']);

    accountSelectIds.forEach(id => {
      const sel = document.getElementById(id);
      if (!sel) return;
      const cur = sel.value;
      const hasAll = id.includes('filter');
      if (hasAll) {
        sel.innerHTML = '<option value="all">Todas las cuentas</option>';
      } else if (optionalAccountIds.has(id)) {
        sel.innerHTML = '<option value="">-- Sin descontar / No afecta caja --</option>';
      } else if (accounts.length === 0) {
        sel.innerHTML = '<option value="">-- Sin cuentas (Crea una en Gastos y Cuentas) --</option>';
      } else {
        sel.innerHTML = '';
      }
      accounts.forEach(a => {
        const opt = document.createElement('option');
        opt.value = a.name;
        opt.textContent = `${a.name} (${a.type || 'Bancaria'})`;
        sel.appendChild(opt);
      });
      if (cur && Array.from(sel.options).some(o => o.value === cur)) {
        sel.value = cur;
      }
    });

    // Poblado dinámico de selects de repuestos en bodega
    const parts = MotoData.getSpareParts ? MotoData.getSpareParts() : [];
    ['usage-part', 'repuesto-select'].forEach(id => {
      const sel = document.getElementById(id);
      if (!sel) return;
      const cur = sel.value;
      if (parts.length === 0) {
        sel.innerHTML = '<option value="">-- Sin repuestos en bodega --</option>';
      } else {
        sel.innerHTML = '<option value="">-- Seleccionar repuesto --</option>';
        parts.forEach(p => {
          const price = Number(p.unitPrice ?? p.price ?? 0);
          const stock = Number(p.stock ?? 0);
          const opt = document.createElement('option');
          opt.value = p.code || p.name;
          opt.textContent = `${p.name} (Stock: ${stock} · $${price.toLocaleString('es-CO')})`;
          sel.appendChild(opt);
        });
      }
      if (cur && Array.from(sel.options).some(o => o.value === cur)) sel.value = cur;
    });

    // Badges dinámicos en cabeceras de formularios
    const activeCount = vehicles.length;
    const fleetBadge = document.getElementById('form-moto-fleet-badge');
    if (fleetBadge) fleetBadge.textContent = `Flota activa: ${activeCount}`;

    const docs = MotoData.getDocuments ? MotoData.getDocuments() : [];
    const alertDocsCount = docs.filter(d => {
      const st = MotoData.computeDocumentStatus ? MotoData.computeDocumentStatus(d.expiry, d.reminderDays).status : (d.status || 'valid');
      return st === 'expired' || st === 'expiring';
    }).length;
    const soatAlertsBadge = document.getElementById('form-soat-alerts-badge');
    if (soatAlertsBadge) {
      soatAlertsBadge.textContent = alertDocsCount > 0 ? `${alertDocsCount} alerta${alertDocsCount === 1 ? '' : 's'} documental${alertDocsCount === 1 ? '' : 'es'}` : 'Documentación al día';
      soatAlertsBadge.className = alertDocsCount > 0
        ? 'font-label text-label-md px-gutter-sm py-1 rounded-full bg-light-error-container text-light-on-error-container whitespace-nowrap'
        : 'font-label text-label-md px-gutter-sm py-1 rounded-full bg-success-container text-on-success-container whitespace-nowrap';
    }

    const saldoTotalEl = document.getElementById('mov-saldo-total');
    if (saldoTotalEl) {
      const sumAccounts = accounts.reduce((acc, cur) => acc + Number(cur.balance || 0), 0);
      saldoTotalEl.textContent = `Saldo total: $ ${sumAccounts.toLocaleString('es-CO')}`;
    }
  }

  // =========================================================================
  // 1. DASHBOARD PRINCIPAL (CON FILTROS DE CUENTA BANCARIA Y CONDUCTOR)
  // =========================================================================
  function initDashboardLogic() {
    const fromInput = document.getElementById('date-from');
    const toInput = document.getElementById('date-to');
    const filterAccount = document.getElementById('dashboard-filter-account');
    const filterDriver = document.getElementById('dashboard-filter-driver');
    const filterPlate = document.getElementById('dashboard-filter-plate');
    const resetFiltersBtn = document.getElementById('btn-dashboard-reset-filters');
    const activeBadge = document.getElementById('dashboard-active-filter-badge');
    const activeBadgeText = document.getElementById('dashboard-active-filter-text');
    const activeBadgeStats = document.getElementById('dashboard-active-filter-stats');
    const accountsContainer = document.getElementById('dashboard-accounts-container');
    const accountsCountEl = document.getElementById('dashboard-accounts-count');
    const maintTableBody = document.getElementById('dashboard-maint-table-body');
    const docTableBody = document.getElementById('doc-table-body');

    function populateDashboardDrivers() {
      if (filterDriver) {
        const cur = filterDriver.value;
        filterDriver.innerHTML = '<option value="all">Todos los conductores</option>';
        const drivers = MotoData.getDrivers ? MotoData.getDrivers() : [];
        drivers.forEach(d => {
          const opt = document.createElement('option');
          opt.value = d;
          opt.textContent = d;
          filterDriver.appendChild(opt);
        });
        const exists = Array.from(filterDriver.options).some(o => o.value === cur);
        filterDriver.value = exists ? cur : 'all';
      }
      if (filterPlate) {
        const curP = filterPlate.value;
        filterPlate.innerHTML = '<option value="all">Todos los equipos</option>';
        const vehs = (MotoData.getVehicles ? MotoData.getVehicles() : []).filter(v => v.status !== 'sold');
        vehs.forEach(v => {
          const opt = document.createElement('option');
          opt.value = v.plate;
          opt.textContent = `${v.plate}${v.driver && v.driver !== 'Sin conductor' ? ' · ' + v.driver : ''}`;
          filterPlate.appendChild(opt);
        });
        const existsP = Array.from(filterPlate.options).some(o => o.value === curP);
        filterPlate.value = existsP ? curP : 'all';
      }
    }

    function computeCycleProgress(startDateStr, endDateStr, fallbackDays = 30) {
      if (!endDateStr || endDateStr === 'Vigente') {
        return { pct: 0, daysLeft: fallbackDays, band: 'green', label: 'Vigente' };
      }
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const end = new Date(endDateStr + 'T00:00:00');
      if (isNaN(end.getTime())) {
        return { pct: 0, daysLeft: fallbackDays, band: 'green', label: 'Vigente' };
      }
      const msDay = 1000 * 60 * 60 * 24;
      const daysLeft = Math.round((end.getTime() - today.getTime()) / msDay);
      let totalDays = Number(fallbackDays || 30);
      if (startDateStr) {
        const start = new Date(startDateStr + 'T00:00:00');
        if (!isNaN(start.getTime())) {
          const span = Math.round((end.getTime() - start.getTime()) / msDay);
          if (span > 0) totalDays = span;
        }
      }
      totalDays = Math.max(1, totalDays);
      const pct = daysLeft <= 0
        ? 100
        : Math.max(0, Math.min(100, Math.round(((totalDays - daysLeft) / totalDays) * 100)));

      // Regla de semáforo por ciclo: >=95% o vence hoy/vencido => ROJO; >70% y <95% => AMARILLO; <=70% => VERDE
      let band = 'green';
      if (daysLeft <= 0 || pct >= 95) band = 'red';
      else if (pct > 70) band = 'yellow';

      let label = 'Vigente';
      if (daysLeft < 0) label = `Vencido (${Math.abs(daysLeft)}d)`;
      else if (daysLeft === 0) label = 'Vence hoy';
      else label = `${daysLeft}d (${pct}%)`;

      return { pct, daysLeft, band, label };
    }

    function formatShortCOP(val) {
      const n = Number(val || 0);
      const abs = Math.abs(n);
      const sign = n < 0 ? '-' : '';
      if (abs >= 1000000) return `${sign}$${(abs / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
      if (abs >= 1000) return `${sign}$${Math.round(abs / 1000)}k`;
      return `${sign}$${abs.toLocaleString('es-CO')}`;
    }

    function renderSparklineSvg(containerId, values, strokeColor, gradId) {
      const el = document.getElementById(containerId);
      if (!el) return;
      const pts = (Array.isArray(values) && values.length >= 2) ? values : [0, 0, 0, 0];
      const maxV = Math.max(1, ...pts);
      const w = 180;
      const h = 44;
      const padX = 4;
      const padY = 6;
      const stepX = (w - padX * 2) / Math.max(1, pts.length - 1);
      const coords = pts.map((v, i) => [
        padX + i * stepX,
        h - padY - ((v / maxV) * (h - padY * 2))
      ]);
      const linePath = coords.map((c, i) => {
        if (i === 0) return `M ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
        const prev = coords[i - 1];
        const cx = ((prev[0] + c[0]) / 2).toFixed(1);
        return `C ${cx} ${prev[1].toFixed(1)}, ${cx} ${c[1].toFixed(1)}, ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
      }).join(' ');
      const last = coords[coords.length - 1];
      const first = coords[0];
      const areaPath = `${linePath} L ${last[0].toFixed(1)} ${h} L ${first[0].toFixed(1)} ${h} Z`;
      el.innerHTML = `
        <svg viewBox="0 0 ${w} ${h}" class="w-full h-full overflow-visible" preserveAspectRatio="none">
          <defs>
            <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${strokeColor}" stop-opacity="0.26"/>
              <stop offset="100%" stop-color="${strokeColor}" stop-opacity="0.01"/>
            </linearGradient>
          </defs>
          <path d="${areaPath}" fill="url(#${gradId})"/>
          <path d="${linePath}" fill="none" stroke="${strokeColor}" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="3.2" fill="${strokeColor}"/>
        </svg>
      `;
    }

    function renderSemiGaugeSvg(pct, subText, accentColor) {
      const safePct = Math.max(0, Math.min(100, Math.round(pct)));
      const r = 52;
      const cx = 66;
      const cy = 64;
      const circ = Math.PI * r;
      const dash = (safePct / 100) * circ;
      return `
        <svg viewBox="0 0 132 76" class="w-36 h-24">
          <path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="#E4ECE9" stroke-width="11" stroke-linecap="round"/>
          <path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="${accentColor}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${dash.toFixed(1)} ${circ.toFixed(1)}"/>
          <text x="${cx}" y="${cy - 14}" text-anchor="middle" fill="#0F2922" font-size="22" font-weight="800" font-family="Plus Jakarta Sans, sans-serif">${safePct}%</text>
          <text x="${cx}" y="${cy + 2}" text-anchor="middle" fill="#64748B" font-size="11" font-weight="600" font-family="Inter, sans-serif">${escapeHtml(subText)}</text>
        </svg>
      `;
    }

    function renderDashboardAccounts() {
      const accountsList = MotoData.getAccounts ? MotoData.getAccounts() : [];
      const totalBal = accountsList.reduce((s, a) => s + Number(a.balance || 0), 0);
      const totalEl = document.getElementById('kpi-accounts-total');
      if (totalEl) totalEl.textContent = '$ ' + totalBal.toLocaleString('es-CO');
      if (accountsCountEl) accountsCountEl.textContent = `${accountsList.length} cuenta${accountsList.length === 1 ? '' : 's'} activa${accountsList.length === 1 ? '' : 's'}`;
      if (!accountsContainer) return;

      accountsContainer.innerHTML = '';
      if (accountsList.length === 0) {
        accountsContainer.innerHTML = `<a href="#gastos" class="text-xs text-light-primary font-semibold hover:underline">+ Crear primera cuenta</a>`;
        return;
      }

      accountsList.slice(0, 4).forEach(acc => {
        const span = document.createElement('div');
        span.className = 'flex items-center gap-1 min-w-0';
        const shortName = String(acc.name || '').length > 13 ? String(acc.name).slice(0, 12) + '…' : acc.name;
        span.innerHTML = `
          <span class="text-light-on-surface-variant truncate" title="${escapeHtml(acc.name)}">${escapeHtml(shortName)}:</span>
          <span class="font-mono font-bold text-light-on-surface tabular-nums">${formatShortCOP(acc.balance || 0)}</span>
        `;
        accountsContainer.appendChild(span);
      });
    }

    function renderEssentialStockWidget() {
      const widget = document.getElementById('essential-stock-widget');
      if (!widget) return;
      const parts = MotoData.getSpareParts ? MotoData.getSpareParts() : [];
      const essentials = parts.filter(p => p.essential !== false);
      const lowEssentials = essentials.filter(p => Number(p.stock ?? p.qty ?? 0) <= Number(p.minStock ?? p.min ?? 2));

      if (parts.length === 0) {
        widget.innerHTML = `<p class="text-xs text-light-outline py-4 text-center">No hay repuestos registrados en bodega.</p>`;
        return;
      }
      if (essentials.length === 0) {
        widget.innerHTML = `<p class="text-xs text-light-on-surface-variant py-4 text-center">No has marcado repuestos como indispensables. Pulsa <strong>"Escoger indispensables"</strong> arriba para elegir cuáles vigilar.</p>`;
        return;
      }
      if (lowEssentials.length === 0) {
        widget.innerHTML = `
          <div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3">
            <i class="ti ti-circle-check text-[26px] text-emerald-600 shrink-0"></i>
            <div>
              <p class="text-sm font-bold text-emerald-900">Stock indispensable saludable</p>
              <p class="text-xs text-emerald-700">Tus ${essentials.length} repuesto(s) indispensable(s) están por encima del mínimo.</p>
            </div>
          </div>
        `;
        return;
      }

      widget.innerHTML = lowEssentials.slice(0, 5).map(p => {
        const qty = Number(p.stock ?? p.qty ?? 0);
        const min = Math.max(1, Number(p.minStock ?? p.min ?? 2));
        const pct = Math.min(100, Math.round((qty / min) * 100));
        const isZero = qty <= 0;
        const barColor = isZero ? 'bg-rose-600' : 'bg-amber-500';
        const pillCls = isZero ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800';
        return `
          <div class="p-2.5 rounded-lg border ${isZero ? 'bg-rose-50/70 border-rose-200' : 'bg-amber-50/60 border-amber-200'} flex flex-col gap-1.5">
            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0">
                <p class="text-xs font-bold text-light-on-surface truncate">${escapeHtml(p.name)}</p>
                <p class="text-[11px] text-light-outline truncate">${escapeHtml(p.category || 'General')}${p.subcategory ? ' · ' + escapeHtml(p.subcategory) : ''}</p>
              </div>
              <span class="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold shrink-0 ${pillCls}">${qty} / ${min} und.</span>
            </div>
            <div class="w-full h-1.5 rounded-full bg-white/80 overflow-hidden">
              <div class="h-full rounded-full ${barColor}" style="width: ${Math.max(4, pct)}%"></div>
            </div>
          </div>
        `;
      }).join('');
    }

    function renderDashboardReportsWidget() {
      const widget = document.getElementById('dashboard-reports-widget');
      if (!widget) return;
      const selPlate = filterPlate ? filterPlate.value : 'all';
      const reports = MotoData.getEquipmentReports ? MotoData.getEquipmentReports() : [];
      const openReports = reports.filter(r => r.status !== 'closed' && (selPlate === 'all' || String(r.plate || '').toUpperCase() === selPlate.toUpperCase()));
      if (openReports.length === 0) {
        widget.innerHTML = `
          <div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3">
            <i class="ti ti-clipboard-check text-[26px] text-emerald-600 shrink-0"></i>
            <div>
              <p class="text-sm font-bold text-emerald-900">Sin novedades pendientes</p>
              <p class="text-xs text-emerald-700">Todos los reportes de equipos están solucionados y cerrados.</p>
            </div>
          </div>
        `;
        return;
      }
      const sorted = [...openReports].sort((a, b) => {
        const aCrit = (a.items || []).filter(i => !i.solved && i.severity === 'critical').length;
        const bCrit = (b.items || []).filter(i => !i.solved && i.severity === 'critical').length;
        return bCrit - aCrit;
      });
      widget.innerHTML = sorted.slice(0, 4).map(r => {
        const pend = (r.items || []).filter(i => !i.solved);
        const critCnt = pend.filter(i => i.severity === 'critical').length;
        const waitCnt = pend.length - critCnt;
        const firstText = pend[0] ? pend[0].text : 'Pendiente de cierre';
        const cardCls = critCnt > 0 ? 'bg-rose-50/70 border-rose-200' : 'bg-amber-50/60 border-amber-200';
        return `
          <div class="p-2.5 rounded-lg border ${cardCls} flex items-center justify-between gap-2">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-light-primary text-light-on-primary">${escapeHtml(r.code)}</span>
                <span class="font-mono text-xs font-bold text-light-on-surface">${escapeHtml(r.plate)}</span>
              </div>
              <p class="text-xs text-light-on-surface-variant truncate mt-1" title="${escapeHtml(firstText)}">${escapeHtml(firstText)}</p>
            </div>
            <div class="flex flex-col items-end gap-1 shrink-0">
              ${critCnt > 0 ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">🔴 ${critCnt} crítica${critCnt === 1 ? '' : 's'}</span>` : ''}
              ${waitCnt > 0 ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">🟡 ${waitCnt} espera</span>` : ''}
            </div>
          </div>
        `;
      }).join('');
    }

    // Modal selector de repuestos indispensables
    const essentialModal = document.getElementById('essential-parts-modal');
    const essentialListBox = document.getElementById('essential-parts-checklist');
    function toggleEssentialModal(show) {
      if (!essentialModal) return;
      essentialModal.classList.toggle('hidden', !show);
      essentialModal.classList.toggle('flex', show);
      if (show && essentialListBox) {
        const parts = MotoData.getSpareParts ? MotoData.getSpareParts() : [];
        if (parts.length === 0) {
          essentialListBox.innerHTML = '<p class="text-xs text-light-outline py-4 text-center">Primero ingresa repuestos en Mantenimientos → Repuestos en Stock.</p>';
          return;
        }
        essentialListBox.innerHTML = parts.map(p => {
          const isEss = p.essential !== false;
          const key = p.code || p.name;
          return `
            <label class="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-light-outline-variant hover:bg-light-surface-container-low cursor-pointer">
              <div class="flex items-center gap-2.5 min-w-0">
                <input type="checkbox" class="essential-part-cb rounded text-light-primary focus:ring-light-primary" value="${escapeHtml(key)}" ${isEss ? 'checked' : ''}/>
                <div class="min-w-0">
                  <p class="text-xs font-bold text-light-on-surface truncate">${escapeHtml(p.name)}</p>
                  <p class="text-[11px] text-light-outline truncate">${escapeHtml(p.code || '-')} · ${escapeHtml(p.category || 'General')}${p.subcategory ? ' / ' + escapeHtml(p.subcategory) : ''}</p>
                </div>
              </div>
              <span class="font-mono text-xs text-light-on-surface-variant shrink-0">${p.stock ?? 0} und.</span>
            </label>
          `;
        }).join('');
      }
    }
    document.getElementById('btn-open-essential-parts-modal')?.addEventListener('click', () => toggleEssentialModal(true));
    document.getElementById('close-essential-parts-modal')?.addEventListener('click', () => toggleEssentialModal(false));
    document.getElementById('cancel-essential-parts-btn')?.addEventListener('click', () => toggleEssentialModal(false));
    document.getElementById('save-essential-parts-btn')?.addEventListener('click', () => {
      const checked = Array.from(document.querySelectorAll('.essential-part-cb:checked')).map(cb => cb.value);
      const res = MotoData.setEssentialSpareParts ? MotoData.setEssentialSpareParts(checked) : { success: true };
      if (!res || !res.success) {
        alert('⚠️ ' + (res?.message || 'No se pudo guardar la selección.'));
        return;
      }
      toggleEssentialModal(false);
      renderEssentialStockWidget();
    });

    function renderDashboardMaintAndDocs() {
      const selPlate = filterPlate ? filterPlate.value : 'all';
      const docs = (MotoData.getDocuments ? MotoData.getDocuments() : [])
        .filter(d => selPlate === 'all' || String(d.plate || '').toUpperCase() === selPlate.toUpperCase());
      const orders = (MotoData.getMaintenanceOrders ? MotoData.getMaintenanceOrders() : [])
        .filter(o => selPlate === 'all' || String(o.plate || '').toUpperCase() === selPlate.toUpperCase());

      // 1. Vigencia Documental (Semicírculo + Tarjetas Priorizadas con semáforo <=70% verde, 70-95% amarillo, >=95% o vence hoy rojo)
      const docGaugeEl = document.getElementById('doc-gauge-container');
      const docCardsEl = document.getElementById('doc-watchlist-cards');
      const activeDocTab = document.querySelector('#view-dashboard .doc-tab[aria-selected="true"]');
      const activeDocFilter = activeDocTab ? (activeDocTab.dataset.docFilter || 'all') : 'all';
      const filteredDocs = activeDocFilter === 'all'
        ? docs
        : docs.filter(d => String(d.type || '').toLowerCase().includes(activeDocFilter.toLowerCase()));

      const docsEval = filteredDocs.map(d => {
        const cyc = computeCycleProgress(d.expedition || d.createdAt?.slice(0, 10) || '', d.expiry, 365);
        const rank = cyc.band === 'red' ? 0 : (cyc.band === 'yellow' ? 1 : 2);
        return { ...d, cyc, rank };
      }).sort((a, b) => a.rank - b.rank || a.cyc.daysLeft - b.cyc.daysLeft);

      const okDocCnt = docsEval.filter(d => d.cyc.band !== 'red').length;
      const docPct = docsEval.length > 0 ? Math.round((okDocCnt / docsEval.length) * 100) : 100;
      const docGaugeColor = docPct >= 80 ? '#0E9469' : (docPct >= 50 ? '#F59E0B' : '#E11D48');
      const redDocCnt = docsEval.filter(d => d.cyc.band === 'red').length;

      if (docGaugeEl) {
        docGaugeEl.innerHTML = `
          ${renderSemiGaugeSvg(docPct, `${okDocCnt}/${docsEval.length} al día`, docGaugeColor)}
          ${redDocCnt > 0
            ? `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-800 border border-rose-200 text-[11px] font-label font-semibold">🔴 ${redDocCnt} crítico${redDocCnt === 1 ? '' : 's'} (≥95% / vencido)</span>`
            : `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-label font-semibold">✅ Documentación al día</span>`}
        `;
      }
      if (docCardsEl) {
        if (docsEval.length === 0) {
          docCardsEl.innerHTML = `<p class="text-xs text-light-outline py-6 text-center">Sin documentos registrados en esta categoría.</p>`;
        } else {
          docCardsEl.innerHTML = docsEval.slice(0, 4).map(d => {
            const isRed = d.cyc.band === 'red';
            const isYel = d.cyc.band === 'yellow';
            const rowCls = isRed ? 'bg-rose-50 border-rose-200' : (isYel ? 'bg-amber-50 border-amber-200' : 'bg-light-surface-container-low border-light-outline-variant');
            const pillCls = isRed ? 'bg-rose-100 text-rose-800' : (isYel ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800');
            const barCls = isRed ? 'bg-rose-600' : (isYel ? 'bg-amber-500' : 'bg-emerald-600');
            return `
              <div class="px-3 py-2 rounded-lg border ${rowCls} flex flex-col gap-1">
                <div class="flex items-center justify-between gap-2">
                  <div class="min-w-0">
                    <span class="font-mono text-xs font-bold text-light-on-surface">${escapeHtml(d.plate)}</span>
                    <span class="text-[11px] text-light-on-surface-variant ml-1 truncate">· ${escapeHtml(d.type)} (${escapeHtml(d.expiry || '-')})</span>
                  </div>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${pillCls}">${escapeHtml(d.cyc.label)}</span>
                </div>
                <div class="w-full h-1.5 rounded-full bg-white/80 overflow-hidden">
                  <div class="h-full rounded-full ${barCls}" style="width: ${Math.max(4, d.cyc.pct)}%"></div>
                </div>
              </div>
            `;
          }).join('');
        }
      }

      // 2. Salud de Mantenimientos Preventivos (Semicírculo + Barras con semáforo <=70% verde, 70-95% amarillo, >=95% o vence hoy rojo)
      const maintGaugeEl = document.getElementById('maint-gauge-container');
      const maintCardsEl = document.getElementById('maint-preventive-cards');
      const mTypes = MotoData.getMaintenanceTypes ? MotoData.getMaintenanceTypes() : [];
      const prevOrders = orders.filter(o => !String(o.type || '').toLowerCase().includes('correctivo'));
      const prevEval = prevOrders.map(o => {
        const mt = mTypes.find(t => String(t.name || '').toLowerCase() === String(o.serviceName || o.desc || '').toLowerCase());
        const fallbackDays = mt && Number(mt.frequencyDays) > 0 ? Number(mt.frequencyDays) : 30;
        const cyc = computeCycleProgress(o.date || '', o.nextDate || o.date || '', fallbackDays);
        const rank = cyc.band === 'red' ? 0 : (cyc.band === 'yellow' ? 1 : 2);
        return { ...o, cyc, rank };
      }).sort((a, b) => a.rank - b.rank || a.cyc.daysLeft - b.cyc.daysLeft);

      const okPrevCnt = prevEval.filter(o => o.cyc.band !== 'red').length;
      const prevPct = prevEval.length > 0 ? Math.round((okPrevCnt / prevEval.length) * 100) : 100;
      const prevGaugeColor = prevPct >= 80 ? '#0E9469' : (prevPct >= 50 ? '#F59E0B' : '#E11D48');

      if (maintGaugeEl) {
        const redCnt = prevEval.filter(o => o.cyc.band === 'red').length;
        const yelCnt = prevEval.filter(o => o.cyc.band === 'yellow').length;
        maintGaugeEl.innerHTML = `
          ${renderSemiGaugeSvg(prevPct, `${okPrevCnt}/${prevEval.length} al día`, prevGaugeColor)}
          <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-label font-semibold ${redCnt > 0 ? 'bg-rose-50 text-rose-800 border border-rose-200' : (yelCnt > 0 ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-emerald-50 text-emerald-800 border border-emerald-200')}">
            ${redCnt > 0 ? `🔴 ${redCnt} urgente${redCnt === 1 ? '' : 's'} (≥95% / hoy)` : (yelCnt > 0 ? `🟡 ${yelCnt} en alerta (70-95%)` : '✅ Todos los ciclos ≤70%')}
          </span>
        `;
      }
      if (maintCardsEl) {
        if (prevEval.length === 0) {
          maintCardsEl.innerHTML = `<p class="text-xs text-light-outline py-6 text-center">No hay mantenimientos preventivos programados.</p>`;
        } else {
          maintCardsEl.innerHTML = prevEval.slice(0, 4).map(o => {
            const isRed = o.cyc.band === 'red';
            const isYel = o.cyc.band === 'yellow';
            const barCls = isRed ? 'bg-rose-600' : (isYel ? 'bg-amber-500' : 'bg-emerald-600');
            const pillCls = isRed ? 'bg-rose-100 text-rose-800' : (isYel ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800');
            const rowCls = isRed ? 'bg-rose-50/80 border-rose-200' : (isYel ? 'bg-amber-50/70 border-amber-200' : 'bg-light-surface-container-low border-light-outline-variant');
            return `
              <div class="px-3 py-2 rounded-lg border ${rowCls} flex flex-col gap-1">
                <div class="flex items-center justify-between gap-2">
                  <div class="min-w-0">
                    <span class="font-mono text-xs font-bold text-light-on-surface">${escapeHtml(o.plate)}</span>
                    <span class="text-xs text-light-on-surface-variant ml-1 truncate">· ${escapeHtml(o.serviceName || o.desc || 'Preventivo')}</span>
                  </div>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${pillCls}">${escapeHtml(o.cyc.label)}</span>
                </div>
                <div class="w-full h-1.5 rounded-full bg-white/80 overflow-hidden">
                  <div class="h-full rounded-full ${barCls}" style="width: ${Math.max(4, o.cyc.pct)}%"></div>
                </div>
              </div>
            `;
          }).join('');
        }
      }

      // 3. Repuestos Indispensables + Radar de Reportes
      renderEssentialStockWidget();
      renderDashboardReportsWidget();

      // 4. Alertas de Documentos y Mantenimientos en Banner y Sidebar Badges
      const docsWithStatus = docs.map(d => ({
        ...d,
        computed: MotoData.computeDocumentStatus ? MotoData.computeDocumentStatus(d.expiry, d.reminderDays) : { status: d.status || 'valid', statusText: d.statusText || 'Vigente' }
      }));
      const expiredDocs = docsWithStatus.filter(d => d.computed.status === 'expired');
      const expiringDocs = docsWithStatus.filter(d => d.computed.status === 'expiring');
      const validDocsList = docsWithStatus.filter(d => d.computed.status === 'valid');
      const pendingMaint = orders.filter(o => computeMaintenanceStatus(o).needsAttention);

      // Sidebar badges
      const maintBadge = document.getElementById('badge-maint-count');
      const maintBadgeText = document.getElementById('badge-maint-count-text');
      if (maintBadge) {
        if (pendingMaint.length > 0) {
          maintBadge.classList.remove('hidden');
          if (maintBadgeText) maintBadgeText.textContent = pendingMaint.length;
        } else {
          maintBadge.classList.add('hidden');
        }
      }

      const docBadge = document.getElementById('badge-doc-count');
      const docBadgeText = document.getElementById('badge-doc-count-text');
      if (docBadge) {
        const totalAlertDocs = expiredDocs.length + expiringDocs.length;
        if (totalAlertDocs > 0) {
          docBadge.classList.remove('hidden');
          if (docBadgeText) docBadgeText.textContent = totalAlertDocs;
        } else {
          docBadge.classList.add('hidden');
        }
      }

      // Banner de Alerta Crítica (Vencidos) en Dashboard y Documentación
      const alertBannerErr = document.getElementById('alert-banner-error');
      const alertBannerErrText = document.getElementById('alert-banner-error-text');
      if (alertBannerErr) {
        if (expiredDocs.length > 0) {
          alertBannerErr.classList.remove('hidden');
          alertBannerErr.classList.add('flex');
          if (alertBannerErrText) {
            alertBannerErrText.innerHTML = `<strong>Alerta crítica:</strong> ${expiredDocs[0].type} vencido en <span class="font-mono text-mono-md">${expiredDocs[0].plate}</span> (${expiredDocs[0].driver || 'Sin conductor'}). Unidad requiere renovación inmediata.`;
          }
        } else {
          alertBannerErr.classList.add('hidden');
          alertBannerErr.classList.remove('flex');
        }
      }

      const docPageAlert = document.getElementById('doc-alert-error');
      const docPageAlertText = document.getElementById('doc-alert-error-text');
      if (docPageAlert) {
        if (expiredDocs.length > 0) {
          docPageAlert.classList.remove('hidden');
          docPageAlert.classList.add('flex');
          if (docPageAlertText) {
            docPageAlertText.innerHTML = `<strong>Documento vencido (${expiredDocs.length}):</strong> ${expiredDocs[0].type} de <strong>${expiredDocs[0].plate}</strong> venció el ${expiredDocs[0].expiry}.`;
          }
          const renewTopBtn = docPageAlert.querySelector('.renew-doc-btn');
          if (renewTopBtn) {
            renewTopBtn.dataset.plate = expiredDocs[0].plate;
            renewTopBtn.dataset.doc = expiredDocs[0].type;
          }
        } else {
          docPageAlert.classList.add('hidden');
          docPageAlert.classList.remove('flex');
        }
      }

      // Banner de Próximo Vencimiento (Warning)
      const alertBannerWarn = document.getElementById('alert-banner-warning');
      const alertBannerWarnText = document.getElementById('alert-banner-warning-text');
      if (alertBannerWarn) {
        if (expiringDocs.length > 0) {
          alertBannerWarn.classList.remove('hidden');
          alertBannerWarn.classList.add('flex');
          if (alertBannerWarnText) {
            alertBannerWarnText.innerHTML = `<strong>Próximo vencimiento:</strong> El ${expiringDocs[0].type} de <span class="font-mono text-mono-md">${expiringDocs[0].plate}</span> (${expiringDocs[0].driver || ''}) vence el ${expiringDocs[0].expiry}.`;
          }
        } else {
          alertBannerWarn.classList.add('hidden');
          alertBannerWarn.classList.remove('flex');
        }
      }

      // Documentation view KPIs
      const kpiValidCount = document.getElementById('kpi-doc-valid-count');
      const kpiValidPercent = document.getElementById('kpi-doc-valid-percent');
      const kpiExpiringCount = document.getElementById('kpi-doc-expiring-count');
      const kpiExpiredCount = document.getElementById('kpi-doc-expired-count');
      const kpiDocInv = document.getElementById('kpi-doc-investment');

      const totalDocs = docs.length;
      const validDocsCount = validDocsList.length;
      let totalDocCost = 0;
      docs.forEach(d => { totalDocCost += Number(d.cost || 0); });

      if (kpiValidCount) kpiValidCount.textContent = `${validDocsCount} / ${totalDocs}`;
      if (kpiValidPercent) kpiValidPercent.textContent = totalDocs > 0 ? `${Math.round((validDocsCount / totalDocs) * 100)}% al día` : '100% al día';
      if (kpiExpiringCount) kpiExpiringCount.textContent = expiringDocs.length;
      if (kpiExpiredCount) kpiExpiredCount.textContent = expiredDocs.length;
      if (kpiDocInv) kpiDocInv.textContent = '$ ' + totalDocCost.toLocaleString('es-CO');

      // Maintenance view KPIs
      const kpiPrevCount = document.getElementById('kpi-maint-prev-count');
      const kpiCorrCount = document.getElementById('kpi-maint-corr-count');
      const kpiMaintExp = document.getElementById('kpi-maint-expense');
      const kpiMaintOrders = document.getElementById('kpi-maint-orders-count');
      const kpiStockItems = document.getElementById('kpi-stock-items');
      const kpiStockLow = document.getElementById('kpi-stock-low');
      const kpiStockVal = document.getElementById('kpi-stock-val');

      const parts = MotoData.getSpareParts ? MotoData.getSpareParts() : [];
      let totalStockVal = 0;
      let lowStockCount = 0;
      parts.forEach(p => {
        const qty = Number(p.stock ?? 0);
        const price = Number(p.unitPrice ?? p.price ?? 0);
        const minQty = Number(p.minStock ?? p.min ?? 2);
        totalStockVal += qty * price;
        if (qty <= minQty) lowStockCount++;
      });

      let totalMaintExpense = 0;
      orders.forEach(o => { totalMaintExpense += Number(o.cost || 0); });

      const corrCount = orders.filter(o => {
        const st = computeMaintenanceStatus(o);
        return st.isCorrective && st.code === 'workshop';
      }).length;
      const prevExpiredCount = orders.filter(o => {
        const st = computeMaintenanceStatus(o);
        return !st.isCorrective && st.code === 'expired';
      }).length;
      const prevCount = orders.filter(o => {
        const st = computeMaintenanceStatus(o);
        return !st.isCorrective && (st.code === 'expiring' || st.code === 'expired');
      }).length;

      if (kpiPrevCount) kpiPrevCount.textContent = prevCount;
      const kpiPrevBadge = document.getElementById('kpi-maint-prev-badge');
      if (kpiPrevBadge) kpiPrevBadge.textContent = `${prevExpiredCount} vencido${prevExpiredCount === 1 ? '' : 's'}`;
      if (kpiCorrCount) kpiCorrCount.textContent = corrCount;
      const kpiCorrSub = document.getElementById('kpi-maint-corr-sub');
      if (kpiCorrSub) kpiCorrSub.textContent = corrCount > 0 ? `${corrCount} unidad${corrCount === 1 ? '' : 'es'} en taller` : 'Toda la flota operativa';
      if (kpiMaintExp) kpiMaintExp.textContent = '$ ' + totalMaintExpense.toLocaleString('es-CO');
      if (kpiMaintOrders) kpiMaintOrders.textContent = `${orders.length} órdenes`;
      if (kpiStockItems) kpiStockItems.textContent = `${parts.length} ítems`;
      if (kpiStockLow) kpiStockLow.textContent = `${lowStockCount} bajo stock`;
      if (kpiStockVal) kpiStockVal.textContent = `Valorizado en $ ${totalStockVal.toLocaleString('es-CO')}`;
    }

    function renderDashboardCharts(matchedTxs, vehicles) {
      // 1. Gráfico de barras semanal: Ingresos vs Gastos
      const cashflowEl = document.getElementById('cashflow-chart');
      if (cashflowEl) {
        const buckets = [
          { label: 'Sem 1', inc: 0, exp: 0 },
          { label: 'Sem 2', inc: 0, exp: 0 },
          { label: 'Sem 3', inc: 0, exp: 0 },
          { label: 'Sem 4+', inc: 0, exp: 0 }
        ];
        matchedTxs.forEach(t => {
          const isTransf = MotoData.isTransferTx ? MotoData.isTransferTx(t) : (t.type === 'transfer' || t.category === 'Transferencia');
          if (isTransf || t.category === 'Apertura de cuenta') return;
          const day = t.date ? Number((t.date.split('-')[2] || '1')) : 1;
          const idx = day <= 7 ? 0 : (day <= 14 ? 1 : (day <= 21 ? 2 : 3));
          const amt = Number(t.amount || 0);
          if (t.type === 'income') buckets[idx].inc += amt;
          else if (t.type === 'expense') buckets[idx].exp += amt;
        });

        // Sparklines de tarjetas KPI 1 y 2
        renderSparklineSvg('spark-income-svg', buckets.map(b => b.inc), '#0E9469', 'gradIncSpark');
        renderSparklineSvg('spark-expense-svg', buckets.map(b => b.exp), '#E11D48', 'gradExpSpark');

        // Gráfico SVG de Área Suave (Ingresos vs Gastos)
        const maxVal = Math.max(1, ...buckets.flatMap(b => [b.inc, b.exp]));
        const svgW = 640;
        const svgH = 195;
        const padL = 42;
        const padR = 24;
        const padT = 18;
        const padB = 30;
        const plotW = svgW - padL - padR;
        const plotH = svgH - padT - padB;
        const step = plotW / (buckets.length - 1);
        const buildSmooth = (vals) => {
          const pts = vals.map((v, i) => [padL + i * step, padT + plotH - (v / maxVal) * plotH]);
          const line = pts.map((p, i) => {
            if (i === 0) return `M ${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
            const prev = pts[i - 1];
            const cx = ((prev[0] + p[0]) / 2).toFixed(1);
            return `C ${cx} ${prev[1].toFixed(1)}, ${cx} ${p[1].toFixed(1)}, ${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
          }).join(' ');
          const base = padT + plotH;
          const area = `${line} L ${pts[pts.length - 1][0].toFixed(1)} ${base} L ${pts[0][0].toFixed(1)} ${base} Z`;
          return { pts, line, area };
        };
        const incS = buildSmooth(buckets.map(b => b.inc));
        const expS = buildSmooth(buckets.map(b => b.exp));

        cashflowEl.innerHTML = `
          <svg viewBox="0 0 ${svgW} ${svgH}" class="w-full h-[200px] overflow-visible">
            <defs>
              <linearGradient id="areaIncGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#0E9469" stop-opacity="0.22"/>
                <stop offset="100%" stop-color="#0E9469" stop-opacity="0.01"/>
              </linearGradient>
              <linearGradient id="areaExpGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#E11D48" stop-opacity="0.18"/>
                <stop offset="100%" stop-color="#E11D48" stop-opacity="0.01"/>
              </linearGradient>
            </defs>
            ${[0, 0.5, 1].map(f => {
              const y = padT + plotH * (1 - f);
              return `<line x1="${padL}" y1="${y}" x2="${svgW - padR}" y2="${y}" stroke="#E4ECE9" stroke-dasharray="4 4"/>
                      <text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="#64748B" font-size="10" font-family="JetBrains Mono, monospace">${formatShortCOP(maxVal * f)}</text>`;
            }).join('')}
            <path d="${incS.area}" fill="url(#areaIncGrad)"/>
            <path d="${expS.area}" fill="url(#areaExpGrad)"/>
            <path d="${incS.line}" fill="none" stroke="#0E9469" stroke-width="2.6" stroke-linecap="round"/>
            <path d="${expS.line}" fill="none" stroke="#E11D48" stroke-width="2.4" stroke-linecap="round"/>
            ${buckets.map((b, i) => {
              const ip = incS.pts[i];
              const ep = expS.pts[i];
              return `
                <circle cx="${ip[0]}" cy="${ip[1]}" r="4" fill="#0E9469" stroke="#fff" stroke-width="1.5"><title>Ingresos ${b.label}: $${b.inc.toLocaleString('es-CO')}</title></circle>
                <circle cx="${ep[0]}" cy="${ep[1]}" r="3.5" fill="#E11D48" stroke="#fff" stroke-width="1.5"><title>Gastos ${b.label}: $${b.exp.toLocaleString('es-CO')}</title></circle>
                <text x="${ip[0]}" y="${svgH - 8}" text-anchor="middle" fill="#475569" font-size="11" font-weight="600" font-family="Inter, sans-serif">${b.label}</text>
              `;
            }).join('')}
          </svg>
        `;
      }

      // 2. Aro de Distribución de Gastos del Período (Donut SVG)
      const donutEl = document.getElementById('expense-donut-chart');
      const legendEl = document.getElementById('expense-donut-legend');
      const donutBadge = document.getElementById('expense-donut-badge');
      if (donutEl && legendEl) {
        const catTotals = {};
        let totalExpDonut = 0;
        matchedTxs.forEach(t => {
          const isTransf = MotoData.isTransferTx ? MotoData.isTransferTx(t) : (t.type === 'transfer' || t.category === 'Transferencia');
          if (isTransf || t.category === 'Apertura de cuenta' || t.type !== 'expense') return;
          const rawCat = String(t.category || 'Otros / Operativo').trim();
          const low = rawCat.toLowerCase();
          let bucket = 'Otros / Operativo';
          if (low.includes('manten') || low.includes('taller') || low.includes('repuesto')) bucket = 'Taller & Repuestos';
          else if (low.includes('soat') || low.includes('tecno') || low.includes('seguro') || low.includes('impuesto')) bucket = 'SOAT & Pólizas';
          else if (low.includes('admin') || low.includes('aguinaldo') || low.includes('nómina') || low.includes('nomina')) bucket = 'Gastos Administrativos';
          else if (rawCat && rawCat !== 'Operativo') bucket = rawCat;
          const amt = Number(t.amount || 0);
          catTotals[bucket] = (catTotals[bucket] || 0) + amt;
          totalExpDonut += amt;
        });
        const palette = ['#0E9469', '#F59E0B', '#EF4444', '#64748B', '#0284C7', '#8B5CF6'];
        const entries = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
        if (donutBadge) donutBadge.textContent = `${entries.length} categoría${entries.length === 1 ? '' : 's'}`;

        if (entries.length === 0 || totalExpDonut <= 0) {
          donutEl.innerHTML = `<div class="w-40 h-40 rounded-full border-[14px] border-light-surface-container flex flex-col items-center justify-center"><span class="font-headline text-base font-bold text-light-on-surface">$ 0</span><span class="text-[11px] text-light-outline">Sin egresos</span></div>`;
          legendEl.innerHTML = `<p class="text-xs text-light-outline">Sin gastos registrados en el período seleccionado.</p>`;
        } else {
          const r = 54;
          const circ = 2 * Math.PI * r;
          let offset = 0;
          const segs = entries.map(([cat, amt], idx) => {
            const pct = amt / totalExpDonut;
            const len = Math.max(2, pct * circ - 2);
            const seg = `<circle cx="70" cy="70" r="${r}" fill="none" stroke="${palette[idx % palette.length]}" stroke-width="18" stroke-dasharray="${len.toFixed(1)} ${(circ - len).toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}" transform="rotate(-90 70 70)"><title>${escapeHtml(cat)}: $${amt.toLocaleString('es-CO')} (${(pct * 100).toFixed(1)}%)</title></circle>`;
            offset += pct * circ;
            return seg;
          }).join('');
          donutEl.innerHTML = `
            <svg viewBox="0 0 140 140" class="w-40 h-40">
              <circle cx="70" cy="70" r="${r}" fill="none" stroke="#E4ECE9" stroke-width="18"/>
              ${segs}
              <text x="70" y="67" text-anchor="middle" fill="#0F2922" font-size="14" font-weight="800" font-family="Plus Jakarta Sans, sans-serif">${formatShortCOP(totalExpDonut)}</text>
              <text x="70" y="82" text-anchor="middle" fill="#64748B" font-size="10" font-weight="600" font-family="Inter, sans-serif">Total Gastos</text>
            </svg>
          `;
          legendEl.innerHTML = entries.map(([cat, amt], idx) => {
            const pct = ((amt / totalExpDonut) * 100).toFixed(1);
            return `
              <div class="flex items-center justify-between gap-2 text-xs">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="w-3 h-3 rounded-full shrink-0" style="background:${palette[idx % palette.length]}"></span>
                  <span class="font-semibold text-light-on-surface truncate">${escapeHtml(cat)}</span>
                </div>
                <span class="font-mono text-light-on-surface-variant tabular-nums shrink-0">$${amt.toLocaleString('es-CO')} <strong class="text-light-on-surface">(${pct}%)</strong></span>
              </div>
            `;
          }).join('');
        }
      }

      // 3. Rentabilidad Neta por Motocarro (Barras Divergentes: Ingresos vs Gastos + Repuestos)
      const profEl = document.getElementById('profitability-by-unit-chart');
      const profBadge = document.getElementById('profitability-margin-badge');
      if (profEl) {
        const vehMap = {};
        (MotoData.getVehicles ? MotoData.getVehicles() : []).forEach(v => { vehMap[String(v.plate || '').toUpperCase()] = v; });
        const incByUnit = {};
        const expByUnit = {};
        const partsByUnit = {};
        matchedTxs.forEach(t => {
          const isTransf = MotoData.isTransferTx ? MotoData.isTransferTx(t) : (t.type === 'transfer' || t.category === 'Transferencia');
          if (isTransf || t.category === 'Apertura de cuenta') return;
          if (!t.plate || t.plate === 'General' || t.plate === 'General flota' || t.plate === 'Entre cuentas') return;
          const pKey = String(t.plate).trim().toUpperCase();
          if (t.type === 'income') incByUnit[pKey] = (incByUnit[pKey] || 0) + Number(t.amount || 0);
          else if (t.type === 'expense') expByUnit[pKey] = (expByUnit[pKey] || 0) + Number(t.amount || 0);
        });
        // Sumar repuestos consumidos por unidad (respetando filtros de fecha, conductor y equipo)
        const usages = MotoData.getPartUsages ? MotoData.getPartUsages() : [];
        const dFrom = fromInput ? fromInput.value : '';
        const dTo = toInput ? toInput.value : '';
        const drvFilter = filterDriver ? filterDriver.value : 'all';
        const plateFilterVal = filterPlate ? filterPlate.value : 'all';
        usages.forEach(u => {
          const pKey = String(u.plate || '').trim().toUpperCase();
          if (!pKey || pKey === 'GENERAL' || pKey === 'GENERAL FLOTA') return;
          if (plateFilterVal !== 'all' && pKey !== plateFilterVal.toUpperCase()) return;
          if ((dFrom || dTo) && !u.date) return;
          if (dFrom && u.date && u.date < dFrom) return;
          if (dTo && u.date && u.date > dTo) return;
          if (drvFilter && drvFilter !== 'all') {
            const veh = vehMap[pKey];
            if (!veh || String(veh.driver || '').toLowerCase() !== drvFilter.toLowerCase()) return;
          }
          const partVal = Number(u.total !== undefined ? u.total : (Number(u.qty || 1) * Number(u.unitPrice || 0)));
          if (Number.isFinite(partVal) && partVal > 0) {
            expByUnit[pKey] = (expByUnit[pKey] || 0) + partVal;
            partsByUnit[pKey] = (partsByUnit[pKey] || 0) + partVal;
          }
        });

        const allPlates = [...new Set([...Object.keys(incByUnit), ...Object.keys(expByUnit)])];
        const rows = allPlates.map(p => {
          const inc = incByUnit[p] || 0;
          const exp = expByUnit[p] || 0;
          const rep = partsByUnit[p] || 0;
          const net = inc - exp;
          const margin = inc > 0 ? Math.round((net / inc) * 100) : (exp > 0 ? -100 : 0);
          return { plate: p, inc, exp, rep, net, margin };
        }).sort((a, b) => b.net - a.net).slice(0, 6);

        const sumInc = rows.reduce((s, r) => s + r.inc, 0);
        const sumNet = rows.reduce((s, r) => s + r.net, 0);
        const globalMargin = sumInc > 0 ? Math.round((sumNet / sumInc) * 100) : 0;
        if (profBadge) {
          profBadge.textContent = `${globalMargin >= 0 ? '+' : ''}${globalMargin}% margen`;
          profBadge.className = `font-label text-xs font-extrabold px-2.5 py-0.5 rounded-full tabular-nums ${globalMargin >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`;
        }

        if (rows.length === 0) {
          profEl.innerHTML = `<p class="text-xs text-light-outline py-6 text-center">Sin movimientos asociados a motocarros en este período.</p>`;
        } else {
          const maxAbs = Math.max(1, ...rows.map(r => Math.max(Math.abs(r.net), r.inc, r.exp)));
          profEl.innerHTML = rows.map(r => {
            const pctInc = r.inc > 0 ? Math.max(4, Math.round((r.inc / maxAbs) * 100)) : 0;
            const pctExp = r.exp > 0 ? Math.max(4, Math.round((r.exp / maxAbs) * 100)) : 0;
            const isPos = r.net >= 0;
            return `
              <div class="grid grid-cols-12 items-center gap-2 text-xs">
                <div class="col-span-3 min-w-0">
                  <p class="font-mono font-bold text-light-on-surface truncate">${escapeHtml(r.plate)}</p>
                  <p class="text-[10px] font-mono text-light-outline truncate">${r.rep > 0 ? `Rep: ${formatShortCOP(r.rep)}` : 'Sin rep.'}</p>
                </div>
                <div class="col-span-7 flex flex-col gap-0.5">
                  <div class="flex items-center justify-between text-[10px] font-mono">
                    <span class="text-rose-700 font-semibold">${r.exp > 0 ? `-${formatShortCOP(r.exp)}` : '$0'}</span>
                    <span class="text-emerald-700 font-semibold">${r.inc > 0 ? `+${formatShortCOP(r.inc)}` : '$0'}</span>
                  </div>
                  <div class="grid grid-cols-2 items-center h-2.5 bg-light-surface-container rounded-full overflow-hidden">
                    <div class="flex justify-end h-full border-r border-slate-300" title="Gastos + Repuestos: $${r.exp.toLocaleString('es-CO')}">
                      ${pctExp > 0 ? `<div class="h-full bg-rose-500 rounded-l-full" style="width:${pctExp}%"></div>` : ''}
                    </div>
                    <div class="flex justify-start h-full" title="Ingresos: $${r.inc.toLocaleString('es-CO')}">
                      ${pctInc > 0 ? `<div class="h-full bg-emerald-600 rounded-r-full" style="width:${pctInc}%"></div>` : ''}
                    </div>
                  </div>
                </div>
                <div class="col-span-2 text-right">
                  <span class="inline-block px-1.5 py-0.5 rounded text-[11px] font-mono font-bold ${isPos ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}" title="Neto: ${r.net >= 0 ? '+' : ''}$${r.net.toLocaleString('es-CO')}">${r.net >= 0 ? '+' : ''}${formatShortCOP(r.net)}</span>
                </div>
              </div>
            `;
          }).join('');
        }
      }
    }

    function applyDashboardFilters() {
      const acct = filterAccount ? filterAccount.value : 'all';
      const drv = filterDriver ? filterDriver.value : 'all';
      const plateF = filterPlate ? filterPlate.value : 'all';
      const dFrom = fromInput ? fromInput.value : '';
      const dTo = toInput ? toInput.value : '';

      const txs = MotoData.getTransactions ? MotoData.getTransactions() : [];
      const allVehicles = MotoData.getVehicles ? MotoData.getVehicles().filter(v => v.status !== 'sold') : [];
      const vehicles = allVehicles.filter(v => {
        if (plateF !== 'all' && String(v.plate || '').toUpperCase() !== plateF.toUpperCase()) return false;
        if (drv !== 'all' && String(v.driver || '').toLowerCase() !== drv.toLowerCase()) return false;
        return true;
      });

      let incTotal = 0;
      let expTotal = 0;
      let matchCount = 0;
      const matchedTxs = [];

      txs.forEach(t => {
        const okAcct = matchesAccountFilter(t, acct);
        const okDrv = drv === 'all' || (t.driver && t.driver.toLowerCase() === drv.toLowerCase());
        const okPlate = plateF === 'all' || (t.plate && String(t.plate).trim().toUpperCase() === plateF.toUpperCase());
        let okDate = true;
        if ((dFrom || dTo) && !t.date) okDate = false;
        if (dFrom && t.date && t.date < dFrom) okDate = false;
        if (dTo && t.date && t.date > dTo) okDate = false;

        if (okAcct && okDrv && okPlate && okDate) {
          matchedTxs.push(t);
          const isTransf = MotoData.isTransferTx ? MotoData.isTransferTx(t) : (t.type === 'transfer' || t.category === 'Transferencia');
          const isOpening = t.category === 'Apertura de cuenta';
          if (!isTransf && !isOpening) {
            matchCount++;
            if (t.type === 'income') incTotal += Number(t.amount || 0);
            else if (t.type === 'expense') expTotal += Number(t.amount || 0);
          }
        }
      });

      const netBalance = incTotal - expTotal;
      const hasSpecificFilter = acct !== 'all' || drv !== 'all' || plateF !== 'all' || Boolean(dFrom) || Boolean(dTo);

      // Period label
      const periodLbl = document.getElementById('chart-period-label');
      if (periodLbl) {
        periodLbl.textContent = (dFrom || dTo)
          ? `Comparativa del ${dFrom || 'inicio'} al ${dTo || 'hoy'}`
          : 'Comparativa por semana (Todos los movimientos)';
      }

      // Live KPI Cards
      const incEl = document.getElementById('kpi-income');
      const incDeltaEl = document.getElementById('kpi-income-delta');
      const expEl = document.getElementById('kpi-expense');
      const expDeltaEl = document.getElementById('kpi-expense-delta');
      const balEl = document.getElementById('kpi-balance');
      const balStatusEl = document.getElementById('kpi-balance-status');
      const fleetCountEl = document.getElementById('kpi-fleet-count');
      const fleetRateEl = document.getElementById('kpi-fleet-rate');
      const fleetSubEl = document.getElementById('kpi-fleet-sub');

      const operationalTxs = matchedTxs.filter(t => !(MotoData.isTransferTx ? MotoData.isTransferTx(t) : (t.type === 'transfer' || t.category === 'Transferencia')) && t.category !== 'Apertura de cuenta');
      const incCount = operationalTxs.filter(t => t.type === 'income').length;
      const expCount = operationalTxs.filter(t => t.type === 'expense').length;
      if (incEl) incEl.textContent = '$ ' + incTotal.toLocaleString('es-CO');
      if (incDeltaEl) incDeltaEl.textContent = `${incCount} reg.`;
      if (expEl) expEl.textContent = '$ ' + expTotal.toLocaleString('es-CO');
      if (expDeltaEl) expDeltaEl.textContent = `${expCount} egresos`;
      if (balEl) {
        balEl.textContent = (netBalance < 0 ? '-$ ' : '$ ') + Math.abs(netBalance).toLocaleString('es-CO');
        balEl.className = `font-headline text-xl font-extrabold tabular-nums tracking-tight ${netBalance >= 0 ? 'text-emerald-700' : 'text-rose-700'}`;
      }
      if (balStatusEl) {
        balStatusEl.textContent = netBalance >= 0 ? 'Superávit' : 'Déficit';
        balStatusEl.className = `font-label text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${netBalance >= 0 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}`;
      }
      const balBarEl = document.getElementById('kpi-balance-bar');
      if (balBarEl) {
        const sumIO = Math.max(1, incTotal + expTotal);
        const incRatio = Math.round((incTotal / sumIO) * 100);
        balBarEl.innerHTML = `
          <div class="w-full h-2.5 rounded-full bg-light-surface-container overflow-hidden flex">
            <div class="h-full bg-emerald-500 transition-all duration-300" style="width: ${incRatio}%"></div>
            <div class="h-full bg-rose-400 transition-all duration-300" style="width: ${100 - incRatio}%"></div>
          </div>
          <div class="flex items-center justify-between text-[10px] font-mono text-light-outline">
            <span>Ing ${incRatio}%</span><span>Gas ${100 - incRatio}%</span>
          </div>
        `;
      }

      let paidTodayCnt = 0;
      let pendingTodayCnt = 0;
      let restingTodayCnt = 0;
      let workshopCnt = 0;
      let paidTodayAmt = 0;
      let targetTodayAmt = 0;
      vehicles.forEach(v => {
        const ws = MotoData.getVehicleWorkStatus ? MotoData.getVehicleWorkStatus(v) : { code: v.status === 'workshop' ? 'workshop' : 'pending', paidToday: 0, expectedRate: Number(v.dailyRate || 45000) };
        if (ws.code === 'paid') {
          paidTodayCnt++;
          paidTodayAmt += Number(ws.paidToday || ws.expectedRate || 0);
          targetTodayAmt += Number(ws.expectedRate || 0);
        } else if (ws.code === 'pending') {
          pendingTodayCnt++;
          targetTodayAmt += Number(ws.expectedRate || 0);
        } else if (ws.code === 'resting') restingTodayCnt++;
        else if (ws.code === 'workshop') workshopCnt++;
      });

      const activeExpectedToday = paidTodayCnt + pendingTodayCnt;
      const effPct = activeExpectedToday > 0 ? Math.round((paidTodayCnt / activeExpectedToday) * 100) : (vehicles.length > 0 ? 100 : 0);
      const ringEl = document.getElementById('kpi-collection-ring');
      if (ringEl) {
        const r = 22;
        const c = 2 * Math.PI * r;
        const d = (effPct / 100) * c;
        ringEl.innerHTML = `
          <svg viewBox="0 0 56 56" class="w-14 h-14">
            <circle cx="28" cy="28" r="${r}" fill="none" stroke="#E4ECE9" stroke-width="6"/>
            <circle cx="28" cy="28" r="${r}" fill="none" stroke="#0E9469" stroke-width="6" stroke-linecap="round" stroke-dasharray="${d.toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 28 28)"/>
            <text x="28" y="32" text-anchor="middle" fill="#0F2922" font-size="12" font-weight="800" font-family="Plus Jakarta Sans, sans-serif">${effPct}%</text>
          </svg>
        `;
      }
      const colBar = document.getElementById('kpi-collection-bar');
      if (colBar) colBar.style.width = `${effPct}%`;
      const colMeta = document.getElementById('kpi-collection-meta');
      if (colMeta) colMeta.textContent = `${formatShortCOP(paidTodayAmt)} / ${formatShortCOP(targetTodayAmt)} meta hoy`;

      if (fleetCountEl) {
        fleetCountEl.textContent = `${paidTodayCnt} de ${activeExpectedToday}`;
      }
      if (fleetRateEl) {
        let avgRate = 0;
        if (vehicles.length > 0) {
          let sum = 0;
          vehicles.forEach(v => { sum += Number(v.dailyRate || 45000); });
          avgRate = Math.round(sum / vehicles.length);
        }
        fleetRateEl.textContent = `$ ${(avgRate / 1000).toFixed(0)}k/día`;
      }
      if (fleetSubEl) {
        fleetSubEl.textContent = vehicles.length === 0 ? 'Sin motocarros' : 'unidades pagadas hoy';
      }

      if (hasSpecificFilter) {
        if (activeBadge) {
          activeBadge.classList.remove('hidden');
          activeBadge.classList.add('flex');
          const acctText = acct !== 'all' ? `Cuenta: ${acct}` : 'Todas las cuentas';
          const drvText = drv !== 'all' ? `Conductor: ${drv}` : 'Todos los conductores';
          const plateText = plateF !== 'all' ? ` · Equipo: ${plateF}` : '';
          const dateText = (dFrom || dTo) ? ` · Fechas: ${dFrom || '...'} a ${dTo || '...'}` : '';
          if (activeBadgeText) activeBadgeText.textContent = `Filtro: ${acctText} · ${drvText}${plateText}${dateText} (${matchCount} mov.)`;
          if (activeBadgeStats) activeBadgeStats.textContent = `Ingresos: $${incTotal.toLocaleString('es-CO')} | Gastos: $${expTotal.toLocaleString('es-CO')} | Neto: $${netBalance.toLocaleString('es-CO')}`;
        }
      } else {
        if (activeBadge) {
          activeBadge.classList.add('hidden');
          activeBadge.classList.remove('flex');
        }
      }

      renderDashboardCharts(matchedTxs, vehicles);
      renderDashboardAccounts();
      renderDashboardMaintAndDocs();
    }

    if (filterAccount) filterAccount.addEventListener('change', applyDashboardFilters);
    if (filterDriver) filterDriver.addEventListener('change', applyDashboardFilters);
    if (filterPlate) filterPlate.addEventListener('change', applyDashboardFilters);
    if (fromInput) fromInput.addEventListener('change', applyDashboardFilters);
    if (toInput) toInput.addEventListener('change', applyDashboardFilters);

    if (resetFiltersBtn) {
      resetFiltersBtn.addEventListener('click', () => {
        if (filterAccount) filterAccount.value = 'all';
        if (filterDriver) filterDriver.value = 'all';
        if (filterPlate) filterPlate.value = 'all';
        if (fromInput) fromInput.value = '';
        if (toInput) toInput.value = '';
        document.querySelectorAll('.preset-btn').forEach(b => {
          const isAll = b.dataset.preset === 'all';
          b.className = isAll
            ? 'preset-btn px-2.5 py-1 rounded font-label text-label-sm bg-light-secondary-container text-light-on-secondary-container transition-colors'
            : 'preset-btn px-2.5 py-1 rounded font-label text-label-sm bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container transition-colors';
        });
        applyDashboardFilters();
      });
    }

    // Dashboard Document Tabs (Todos / SOAT / Tecno)
    document.querySelectorAll('#view-dashboard .doc-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('#view-dashboard .doc-tab').forEach(t => {
          const active = t === tab;
          t.setAttribute('aria-selected', active ? 'true' : 'false');
          t.className = active
            ? 'doc-tab px-2.5 py-1 rounded font-label text-label-sm bg-light-surface-container-lowest text-light-on-surface font-bold shadow-xs'
            : 'doc-tab px-2.5 py-1 rounded font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface';
        });
        renderDashboardMaintAndDocs();
      });
    });

    document.querySelectorAll('.preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.preset-btn').forEach(b => {
          b.className = b === btn
            ? 'preset-btn px-2.5 py-1 rounded font-label text-label-sm bg-light-secondary-container text-light-on-secondary-container transition-colors'
            : 'preset-btn px-2.5 py-1 rounded font-label text-label-sm bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container transition-colors';
        });
        const preset = btn.dataset.preset;
        const now = new Date();
        const toIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        if (preset === 'all') {
          if (fromInput) fromInput.value = '';
          if (toInput) toInput.value = '';
        } else if (preset === 'today') {
          const t = toIso(now);
          if (fromInput) fromInput.value = t;
          if (toInput) toInput.value = t;
        } else if (preset === '7d') {
          const d7 = new Date(now);
          d7.setDate(d7.getDate() - 6);
          if (fromInput) fromInput.value = toIso(d7);
          if (toInput) toInput.value = toIso(now);
        } else if (preset === 'month') {
          const start = new Date(now.getFullYear(), now.getMonth(), 1);
          if (fromInput) fromInput.value = toIso(start);
          if (toInput) toInput.value = toIso(now);
        } else if (preset === 'prev') {
          const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
          const end = new Date(now.getFullYear(), now.getMonth(), 0);
          if (fromInput) fromInput.value = toIso(start);
          if (toInput) toInput.value = toIso(end);
        }
        applyDashboardFilters();
      });
    });

    populateDashboardDrivers();
    applyDashboardFilters();
    window.addEventListener('motocontrol-render-dashboard', () => {
      populateDashboardDrivers();
      applyDashboardFilters();
    });
    window.addEventListener('motocontrol-data-updated', () => {
      populateDashboardDrivers();
      applyDashboardFilters();
    });
  }

  // =========================================================================
  // 2. FLOTA Y CONDUCTORES (CON RECONOCIMIENTO DE CONDUCTOR CON 2 MOTOCARROS)
  // =========================================================================
  function initFlotaLogic() {
    let currentFilter = 'all';
    const searchInput = document.getElementById('fleet-search');
    const tableBody = document.getElementById('fleet-table-body');
    const countLabel = document.getElementById('fleet-count-label');

    function renderFleetTable() {
      if (!tableBody) return;
      const data = MotoData.data;
      if (!data || !data.vehicles) return;

      const q = (searchInput?.value || '').trim().toLowerCase();
      let visibleCount = 0;

      // Actualizar contadores de pestañas de flota dinámicamente
      const fleetActiveVehs = data.vehicles.filter(v => v.status !== 'sold');
      const soldCount = data.vehicles.filter(v => v.status === 'sold').length;
      const azulCount = fleetActiveVehs.filter(v => !(v.color || '').toLowerCase().includes('salm')).length;
      const salmonCount = fleetActiveVehs.filter(v => (v.color || '').toLowerCase().includes('salm')).length;
      const todosEl = document.getElementById('count-todos');
      const azulEl = document.getElementById('count-azul');
      const salmonEl = document.getElementById('count-salmon');
      const soldEl = document.getElementById('count-sold');
      if (todosEl) todosEl.textContent = fleetActiveVehs.length;
      if (azulEl) azulEl.textContent = azulCount;
      if (salmonEl) salmonEl.textContent = salmonCount;
      if (soldEl) soldEl.textContent = soldCount;

      // Contar motocarros por conductor para detectar turno intercalado (>=2 motocarros)
      const driverVehicleCount = {};
      data.vehicles.forEach(veh => {
        if (veh.driver && veh.driver !== 'Sin conductor' && veh.status !== 'sold') {
          const k = veh.driver.toLowerCase();
          driverVehicleCount[k] = (driverVehicleCount[k] || 0) + 1;
        }
      });

      tableBody.innerHTML = '';
      data.vehicles.forEach(v => {
        const vColor = v.color || 'Azul';
        const isSalmon = vColor.toLowerCase().includes('salm') || vColor.toLowerCase().includes('salmon');
        const isSold = v.status === 'sold';
        const ws = (!isSold && MotoData.getVehicleWorkStatus)
          ? MotoData.getVehicleWorkStatus(v)
          : { code: isSold ? 'sold' : (v.status === 'workshop' ? 'workshop' : (v.status === 'resting' ? 'resting' : 'pending')) };

        let matchesFilter = false;
        if (currentFilter === 'all') matchesFilter = !isSold;
        else if (currentFilter === 'sold') matchesFilter = isSold;
        else if (currentFilter === 'Azul') matchesFilter = !isSalmon && !isSold;
        else if (currentFilter === 'Salmón') matchesFilter = isSalmon && !isSold;
        else if (currentFilter === 'active' || currentFilter === 'route') matchesFilter = !isSold && (ws.code === 'paid' || ws.code === 'pending');
        else if (currentFilter === 'resting') matchesFilter = !isSold && ws.code === 'resting';
        else if (currentFilter === 'unassigned') matchesFilter = !isSold && (ws.code === 'idle' || !v.driver || v.driver === 'Sin conductor');
        else matchesFilter = !isSold && (v.status === currentFilter || ws.code === currentFilter);

        const cedulaStr = v.cedula || '';
        const searchStr = `${v.plate} ${vColor} ${v.model} ${v.driver} ${cedulaStr} ${v.phone}`.toLowerCase();
        const matchesQuery = !q || searchStr.includes(q);

        if (matchesFilter && matchesQuery) {
          visibleCount++;
          const tr = document.createElement('tr');
          tr.className = 'hover:bg-light-surface-container-low transition-colors duration-state-change';
          tr.dataset.status = ws.code;
          tr.dataset.color = vColor;
          tr.dataset.search = searchStr;

          let statusBadge = '';
          if (isSold) {
            statusBadge = '<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-light-surface-container-highest text-light-outline font-label text-label-sm font-semibold">🤝 Vendido</span>';
          } else if (ws.code === 'workshop') {
            statusBadge = '<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm font-semibold">En taller</span>';
          } else if (ws.code === 'resting') {
            statusBadge = '<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-light-surface-container-high text-light-on-surface-variant font-label text-label-sm font-semibold">Descansando</span>';
          } else if (ws.code === 'idle') {
            statusBadge = '<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-light-surface-container-high text-light-on-surface-variant font-label text-label-sm">Sin conductor</span>';
          } else if (ws.code === 'paid') {
            statusBadge = '<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm font-semibold">En ruta · Pago</span>';
          } else {
            statusBadge = '<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm font-semibold">En ruta · Pendiente</span>';
          }

          const colorBadge = isSalmon
            ? '<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFE5DB] text-[#7F4025] border border-[#9C573A]/30 font-label text-label-sm font-semibold">🟠 Salmón</span>'
            : '<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E0F2FE] text-[#0369A1] border border-[#38BDF8]/40 font-label text-label-sm font-semibold">🔵 Azul</span>';

          const cedulaDisplay = (v.driver !== 'Sin conductor' && v.cedula && v.cedula !== '-')
            ? `<p class="font-mono text-body-xs text-light-primary font-semibold">C.C. ${v.cedula}</p>`
            : '';

          // Badge si tiene 2 motocarros asignados
          const isIntercalado = (driverVehicleCount[v.driver?.toLowerCase()] || 0) > 1;
          const multiMotocarroBadge = isIntercalado
            ? '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E0E7FF] text-[#3730A3] border border-[#3730A3]/30 font-label text-[10px] font-semibold mt-0.5">🔄 2 motocarros (Intercalado)</span>'
            : '';

          tr.innerHTML = `
            <td class="px-gutter-md py-3.5">
              <div class="flex items-center gap-2">
                <span class="font-mono text-mono-md text-light-on-surface font-bold whitespace-nowrap">${v.plate}</span>
                ${colorBadge}
              </div>
              <p class="font-body text-body-sm text-light-on-surface-variant">${v.model || 'Bajaj RE'}</p>
              ${v.chassis && v.chassis !== '-' ? `<p class="font-mono text-body-xs text-light-outline">Chasis: ${v.chassis}</p>` : ''}
              ${v.ownerName ? `<p class="font-body text-body-xs text-light-outline">Prop: ${v.ownerName}${v.ownerCedula ? ' · C.C. ' + v.ownerCedula : ''}</p>` : ''}
            </td>
            <td class="px-gutter-md py-3.5">
              <div class="flex flex-col">
                <span class="font-body text-body-md text-light-on-surface font-bold whitespace-nowrap">${v.driver}</span>
                ${cedulaDisplay}
                ${multiMotocarroBadge}
                <p class="font-mono text-body-xs text-light-on-surface-variant tabular-nums">${v.phone || '-'}</p>
                <p class="font-body text-[11px] text-light-outline">Licencia: ${v.license || 'A2'} (${v.venceLicencia || 'Vigente'})</p>
              </div>
            </td>
            <td class="px-gutter-md py-3.5 font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">$ ${(v.dailyRate || 45000).toLocaleString('es-CO')}</td>
            <td class="px-gutter-md py-3.5">
              <p class="font-body text-body-xs text-light-on-surface-variant">SOAT: <span class="font-mono">${v.soatExpiry || 'Vigente'}</span></p>
              <p class="font-body text-body-xs text-light-on-surface-variant">Tecno: <span class="font-mono">${v.tecnoExpiry || 'Vigente'}</span></p>
            </td>
            <td class="px-gutter-md py-3.5">${statusBadge}</td>
            <td class="px-gutter-md py-3.5 text-right whitespace-nowrap">
              ${!isSold ? `
              <button type="button" class="reassign-btn inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-light-primary hover:bg-light-primary/10 font-label text-label-sm font-semibold" data-plate="${v.plate}" data-driver="${v.driver === 'Sin conductor' ? '' : v.driver}" data-cedula="${v.cedula || ''}" data-color="${vColor}">
                <img src="assets/icons/editar.png?v=3" alt="" aria-hidden="true" class="w-4 h-4 mc-icon-img"/>
                <span>Editar</span>
              </button>
              <button type="button" class="delete-vehicle-btn inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-red-600 hover:bg-red-50 font-label text-label-sm font-semibold ml-1" data-plate="${v.plate}">
                <img src="assets/icons/eliminar.png?v=3" alt="" aria-hidden="true" class="w-4 h-4 mc-icon-img"/>
                <span>Eliminar</span>
              </button>
              ` : `
              <span class="text-xs text-light-outline font-body">Vendido a ${v.buyer || 'Particular'}</span>
              `}
            </td>
          `;
          tableBody.appendChild(tr);
        }
      });

      if (visibleCount === 0) {
        tableBody.innerHTML = `
          <tr>
            <td colspan="6" class="px-gutter-md py-12 text-center text-light-on-surface-variant font-body">
              <div class="flex flex-col items-center justify-center gap-2.5">
                <img src="assets/icons/flota.png?v=3" alt="" aria-hidden="true" class="w-20 h-20 mc-icon-img"/>
                <p class="font-headline text-headline-sm text-light-on-surface font-bold">No hay motocarros registrados en la flota</p>
                <p class="text-sm text-light-on-surface-variant max-w-sm">Registra tu primer motocarro indicando su placa, color (Azul o Salmón) y conductor asignado.</p>
                <a href="#form-motocarro" class="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md font-bold hover:bg-light-primary-container shadow-xs mt-2">
                  <i class="ti ti-circle-plus text-[18px]"></i>
                  <span>Registrar Primer Motocarro</span>
                </a>
              </div>
            </td>
          </tr>
        `;
      }

      const activeVehs = data.vehicles.filter(v => v.status !== 'sold');
      const soldVehsCount = data.vehicles.filter(v => v.status === 'sold').length;
      if (countLabel) {
        const denom = currentFilter === 'sold' ? soldVehsCount : activeVehs.length;
        countLabel.textContent = `Mostrando ${visibleCount} de ${denom} motocarros`;
      }

      // Actualizar KPIs de la vista Flota
      let inRoute = 0;
      let inWorkshop = 0;
      let restingCnt = 0;
      let available = 0;
      activeVehs.forEach(v => {
        const ws = MotoData.getVehicleWorkStatus ? MotoData.getVehicleWorkStatus(v) : { code: v.status === 'workshop' ? 'workshop' : 'pending' };
        if (ws.code === 'paid' || ws.code === 'pending') inRoute++;
        else if (ws.code === 'workshop') inWorkshop++;
        else if (ws.code === 'resting') restingCnt++;
        else available++;
      });
      const driversAssigned = new Set(activeVehs.filter(v => v.driver && v.driver !== 'Sin conductor').map(v => v.driver.trim().toLowerCase())).size;

      const kpiTotalEl = document.getElementById('fleet-kpi-total');
      const kpiInRouteEl = document.getElementById('fleet-kpi-in-route');
      const kpiSubEl = document.getElementById('fleet-kpi-sub');
      const kpiDriversEl = document.getElementById('fleet-kpi-drivers');
      const kpiDriversBadgeEl = document.getElementById('fleet-kpi-drivers-badge');
      const kpiDriversSubEl = document.getElementById('fleet-kpi-drivers-sub');
      const kpiRateEl = document.getElementById('fleet-kpi-rate');
      const kpiActiveEl = document.getElementById('fleet-kpi-active');
      const kpiAlertsBadgeEl = document.getElementById('fleet-kpi-alerts-badge');

      if (kpiTotalEl) kpiTotalEl.textContent = activeVehs.length;
      if (kpiInRouteEl) kpiInRouteEl.textContent = `${inRoute} en ruta hoy`;
      if (kpiSubEl) kpiSubEl.textContent = `${restingCnt} descansando · ${inWorkshop} en taller · ${available} sin conductor`;
      if (kpiDriversEl) kpiDriversEl.textContent = driversAssigned;
      if (kpiDriversBadgeEl) kpiDriversBadgeEl.textContent = `${driversAssigned} asignados`;
      if (kpiRateEl) {
        const avgRate = activeVehs.length > 0
          ? Math.round(activeVehs.reduce((sum, v) => sum + (v.dailyRate || 45000), 0) / activeVehs.length)
          : 0;
        kpiRateEl.textContent = `$ ${avgRate.toLocaleString('es-CO')}`;
      }
      if (kpiActiveEl) kpiActiveEl.textContent = `${inRoute} / ${activeVehs.length}`;
      if (kpiAlertsBadgeEl) kpiAlertsBadgeEl.textContent = `${inWorkshop} alertas`;

      tableBody.querySelectorAll('.reassign-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          if (window.AuthManager && !window.AuthManager.can('edit')) {
            alert('No tienes permiso para editar motocarros.');
            return;
          }
          toggleAssignModal(true, btn.dataset.plate, btn.dataset.driver, btn.dataset.cedula);
        });
      });

      // Listeners botones Eliminar motocarro
      tableBody.querySelectorAll('.delete-vehicle-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const plate = btn.dataset.plate;
          if (await showMotoConfirm(`¿Seguro que deseas eliminar el motocarro ${plate} de la flota? Esta acción no se puede deshacer.`, { title: 'Eliminar motocarro' })) {
            const res = window.MotoData.deleteVehicle(plate);
            if (res && res.success) {
              renderFleetTable();
              alert(`Motocarro ${plate} eliminado de la flota.`);
            } else {
              alert('No se pudo eliminar: ' + (res?.message || 'Error desconocido'));
            }
          }
        });
      });

      applyRolePermissions();
    }

    document.querySelectorAll('.status-tab, .filter-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        currentFilter = tab.dataset.statusFilter || tab.dataset.filter || 'all';
        document.querySelectorAll('.status-tab, .filter-tab').forEach(t => {
          const active = t === tab;
          t.setAttribute('aria-selected', active ? 'true' : 'false');
          if (active) {
            t.className = 'status-tab px-3 py-1.5 rounded font-label text-label-md bg-light-secondary-container text-light-on-secondary-container font-bold shadow-xs transition-colors duration-state-change';
          } else {
            t.className = 'status-tab px-3 py-1.5 rounded font-label text-label-md bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change';
          }
        });
        renderFleetTable();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', renderFleetTable);
    }

    // Modal de Asignación / Edición de Conductor
    // Modal de Edición Completa de Motocarro, Conductor y Propietario
    const assignModal = document.getElementById('assign-modal');
    const plateInput = document.getElementById('modal-plate');
    const plateBadge = document.getElementById('modal-plate-badge');
    const driverInput = document.getElementById('modal-driver');
    const cedulaInput = document.getElementById('modal-cedula');
    const sinConductorCheckbox = document.getElementById('modal-sin-conductor');
    const conductorBox = document.getElementById('modal-conductor-box');

    function toggleAssignModal(show, plate = '') {
      if (!assignModal) return;
      if (show) {
        const vehicles = MotoData.getVehicles ? MotoData.getVehicles() : [];
        const v = vehicles.find(veh => veh.plate.toUpperCase() === (plate || '').toUpperCase()) || {};

        if (plateInput) plateInput.value = v.plate || plate || '';
        if (plateBadge) plateBadge.textContent = v.plate || plate || 'MCT-000';

        // Color
        const isSalmon = (v.color || '').toLowerCase().includes('salm');
        const colorAzulRadio = document.getElementById('modal-color-azul');
        const colorSalmonRadio = document.getElementById('modal-color-salmon');
        if (isSalmon && colorSalmonRadio) colorSalmonRadio.checked = true;
        else if (colorAzulRadio) colorAzulRadio.checked = true;

        // Modelo, chasis, km
        const modelInp = document.getElementById('modal-model');
        if (modelInp) modelInp.value = v.model || 'Bajaj RE 4S';
        const chasisInp = document.getElementById('modal-chasis');
        if (chasisInp) chasisInp.value = v.chassis && v.chassis !== '-' ? v.chassis : '';
        const kmInp = document.getElementById('modal-km');
        if (kmInp) kmInp.value = v.km || 0;

        // Propietario
        const ownerNameInp = document.getElementById('modal-owner-name');
        if (ownerNameInp) ownerNameInp.value = v.ownerName || '';
        const ownerCedulaInp = document.getElementById('modal-owner-cedula');
        if (ownerCedulaInp) ownerCedulaInp.value = v.ownerCedula || '';

        // Conductor
        const isSinCond = !v.driver || v.driver === 'Sin conductor';
        if (sinConductorCheckbox) sinConductorCheckbox.checked = isSinCond;
        if (driverInput) driverInput.value = isSinCond ? '' : v.driver;
        if (cedulaInput) cedulaInput.value = (v.cedula && v.cedula !== '-') ? v.cedula : '';
        const phoneInp = document.getElementById('modal-phone');
        if (phoneInp) phoneInp.value = (v.phone && v.phone !== '-') ? v.phone : '';
        const venceLicInp = document.getElementById('modal-license-vence');
        if (venceLicInp) venceLicInp.value = v.venceLicencia || '';

        // Tarifa y estado
        const dailyRateInp = document.getElementById('modal-daily-rate');
        if (dailyRateInp) dailyRateInp.value = v.dailyRate || 50000;
        const statusSel = document.getElementById('modal-status');
        if (statusSel) statusSel.value = v.status || (isSinCond ? 'idle' : 'route');

        if (conductorBox && sinConductorCheckbox) {
          conductorBox.style.opacity = isSinCond ? '0.4' : '1';
          conductorBox.style.pointerEvents = isSinCond ? 'none' : 'auto';
        }

        assignModal.classList.remove('hidden');
        assignModal.classList.add('flex');
      } else {
        assignModal.classList.add('hidden');
        assignModal.classList.remove('flex');
      }
    }

    if (sinConductorCheckbox) {
      sinConductorCheckbox.addEventListener('change', () => {
        const checked = sinConductorCheckbox.checked;
        if (conductorBox) {
          conductorBox.style.opacity = checked ? '0.4' : '1';
          conductorBox.style.pointerEvents = checked ? 'none' : 'auto';
        }
      });
    }

    if (driverInput) {
      driverInput.addEventListener('input', () => {
        const val = driverInput.value.trim();
        const details = MotoData.getDriverDetails ? MotoData.getDriverDetails(val) : null;
        if (details && cedulaInput && details.cedula && details.cedula !== '-') {
          cedulaInput.value = details.cedula;
        }
      });
    }

    ['btn-goto-add-motocarro', 'open-assign-secondary-btn', 'open-assign-modal-btn'].forEach(id => {
      document.getElementById(id)?.addEventListener('click', () => navigateTo('form-motocarro'));
    });
    document.getElementById('close-assign-modal-btn')?.addEventListener('click', () => toggleAssignModal(false));
    document.getElementById('cancel-assign-btn')?.addEventListener('click', () => toggleAssignModal(false));

    const assignForm = document.getElementById('assign-form');
    if (assignForm) {
      assignForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const p = plateInput?.value.trim().toUpperCase() || '';
        if (!p) {
          alert('Placa no identificada.');
          return;
        }

        const isSalmon = document.getElementById('modal-color-salmon')?.checked;
        const colorVal = isSalmon ? 'Salmón' : 'Azul';
        const modelVal = document.getElementById('modal-model')?.value.trim() || 'Bajaj RE 4S';
        const chasisVal = document.getElementById('modal-chasis')?.value.trim().toUpperCase() || '-';
        const kmVal = Number(document.getElementById('modal-km')?.value || 0);
        if (!Number.isFinite(kmVal) || kmVal < 0) {
          alert('El kilometraje debe ser un número mayor o igual a 0.');
          return;
        }

        const ownerNameVal = document.getElementById('modal-owner-name')?.value.trim() || '';
        const ownerCedulaVal = document.getElementById('modal-owner-cedula')?.value.trim() || '';

        const isSinCond = sinConductorCheckbox ? sinConductorCheckbox.checked : false;
        const dVal = (driverInput?.value || '').trim();
        const driverFinal = isSinCond || !dVal ? 'Sin conductor' : dVal;
        const cedulaFinal = isSinCond ? '-' : ((cedulaInput?.value || '').trim() || '-');
        const phoneFinal = isSinCond ? '-' : ((document.getElementById('modal-phone')?.value || '').trim() || '-');
        const venceLicFinal = isSinCond ? '' : (document.getElementById('modal-license-vence')?.value || 'Vigente');

        const dailyRateRaw = document.getElementById('modal-daily-rate')?.value;
        const dailyRateVal = dailyRateRaw !== undefined && dailyRateRaw !== '' ? Number(dailyRateRaw) : 50000;
        if (!Number.isFinite(dailyRateVal) || dailyRateVal <= 0) {
          alert('La tarifa diaria debe ser un número mayor a 0.');
          return;
        }
        let statusVal = document.getElementById('modal-status')?.value || (driverFinal === 'Sin conductor' ? 'idle' : 'route');
        if (driverFinal === 'Sin conductor' && statusVal === 'route') statusVal = 'idle';

        const res = window.MotoData.updateVehicle(p, {
          color: colorVal,
          model: modelVal,
          chassis: chasisVal,
          km: kmVal,
          ownerName: ownerNameVal || (driverFinal !== 'Sin conductor' ? driverFinal : 'Propietario Flota'),
          ownerCedula: ownerCedulaVal || (cedulaFinal !== '-' ? cedulaFinal : ''),
          driver: driverFinal,
          cedula: cedulaFinal,
          phone: phoneFinal,
          venceLicencia: venceLicFinal,
          dailyRate: dailyRateVal,
          status: statusVal,
          statusText: statusVal === 'route' ? 'En ruta' : (statusVal === 'workshop' ? 'En taller' : (statusVal === 'resting' ? 'Descansando' : 'Sin conductor'))
        });
        if (!res || !res.success) {
          alert('⚠️ ' + (res?.message || 'No se pudo actualizar el motocarro.'));
          return;
        }

        toggleAssignModal(false);
        renderFleetTable();
        if (typeof populateDynamicSelects === 'function') populateDynamicSelects();
        alert(`¡Motocarro ${p} actualizado correctamente con todos sus datos!`);
      });
    }

    // Modal Compra de Motocarro
    const buyModal = document.getElementById('buy-motocarro-modal');
    function toggleBuyModal(show) {
      if (!buyModal) return;
      buyModal.classList.toggle('hidden', !show);
      buyModal.classList.toggle('flex', show);
    }

    document.getElementById('btn-open-buy-modal')?.addEventListener('click', () => toggleBuyModal(true));
    document.getElementById('close-buy-modal-btn')?.addEventListener('click', () => toggleBuyModal(false));
    ['cancel-buy-modal-btn', 'cancel-buy-btn'].forEach(id => {
      document.getElementById(id)?.addEventListener('click', () => toggleBuyModal(false));
    });

    const buyForm = document.getElementById('buy-motocarro-form');
    if (buyForm) {
      buyForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const plate = document.getElementById('buy-plate')?.value.trim().toUpperCase() || '';
        if (!plate) {
          alert('Por favor ingresa la placa del motocarro.');
          return;
        }
        const color = (document.querySelector('input[name="buyColor"]:checked')?.value) || (document.getElementById('buy-color')?.value) || 'Azul';
        const model = document.getElementById('buy-model')?.value.trim() || 'Bajaj RE 4S';
        const price = Number(document.getElementById('buy-price')?.value || 0);
        if (!Number.isFinite(price) || price < 0) {
          alert('Por favor ingresa un precio de compra válido (mayor o igual a 0).');
          return;
        }
        const account = document.getElementById('buy-account')?.value || '';
        const supplier = document.getElementById('buy-supplier')?.value.trim() || 'Distribuidor';
        const driver = document.getElementById('buy-driver')?.value.trim() || 'Sin conductor';
        const cedula = document.getElementById('buy-cedula')?.value.trim() || '-';
        const phone = document.getElementById('buy-phone')?.value.trim() || '-';

        const res = MotoData.buyVehicle({
          plate, color, model, price, account, supplier, driver, cedula, phone,
          dailyRate: 45000,
          license: 'A2',
          venceLicencia: ''
        });
        if (!res || !res.success) {
          alert('⚠️ ' + (res?.message || 'No se pudo registrar la compra del motocarro.'));
          return;
        }

        toggleBuyModal(false);
        buyForm.reset();
        renderFleetTable();
        alert(`¡Motocarro ${plate} (${color}) comprado y agregado a la flota con éxito!`);
      });
    }

    // Modal Venta de Motocarro
    const sellModal = document.getElementById('sell-motocarro-modal');
    function toggleSellModal(show) {
      if (!sellModal) return;
      sellModal.classList.toggle('hidden', !show);
      sellModal.classList.toggle('flex', show);
    }

    document.getElementById('btn-open-sell-modal')?.addEventListener('click', () => toggleSellModal(true));
    document.getElementById('close-sell-modal-btn')?.addEventListener('click', () => toggleSellModal(false));
    ['cancel-sell-modal-btn', 'cancel-sell-btn'].forEach(id => {
      document.getElementById(id)?.addEventListener('click', () => toggleSellModal(false));
    });

    setupVehicleAutoFiller({
      driverSelectId: 'sell-filter-driver',
      colorSelectId: 'sell-filter-color',
      plateSelectId: 'sell-plate',
      badgeId: 'sell-auto-badge',
      badgeTextId: 'sell-auto-badge-text'
    });

    const sellForm = document.getElementById('sell-motocarro-form');
    if (sellForm) {
      sellForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const plate = document.getElementById('sell-plate')?.value;
        const price = Number(document.getElementById('sell-price')?.value || 0);
        const buyer = document.getElementById('sell-buyer')?.value.trim() || 'Particular';
        const account = document.getElementById('sell-account')?.value || '';
        const date = document.getElementById('sell-date')?.value || getTodayISO();
        const notes = document.getElementById('sell-notes')?.value.trim() || 'Venta de motocarro';

        if (!plate) {
          alert('Por favor selecciona la placa del motocarro a vender.');
          return;
        }
        if (!Number.isFinite(price) || price <= 0) {
          alert('Por favor ingresa un valor de venta válido mayor a 0.');
          return;
        }

        const res = MotoData.sellVehicle({ plate, price, buyer, account, date, notes });
        if (!res || !res.success) {
          alert('⚠️ ' + (res?.message || 'No se pudo registrar la venta del motocarro.'));
          return;
        }
        toggleSellModal(false);
        sellForm.reset();
        renderFleetTable();
        alert(`¡Motocarro ${plate} marcado como vendido!${account ? ' Ingreso registrado en ' + account + '.' : ''}`);
      });
    }

    renderFleetTable();
    window.addEventListener('motocontrol-data-updated', renderFleetTable);
  }

  // =========================================================================
  // 3. TARIFAS Y CONTROL FINANCIERO
  // =========================================================================
  function initTarifasLogic() {
    let activeType = 'all';
    const accountSelect = document.getElementById('account-filter');
    const txTableBody = document.getElementById('tx-table-body');
    const tariffVehiclesBody = document.getElementById('tariff-vehicles-table-body');
    const tariffFormGrid = document.getElementById('tarifa-form-vehicles-grid');

    function renderTarifasMovements() {
      if (!txTableBody) return;
      const data = MotoData.data;
      if (!data || !data.transactions) return;

      const acct = accountSelect ? accountSelect.value : 'all';
      txTableBody.innerHTML = '';

      let matchCount = 0;
      data.transactions.forEach(t => {
        const isTransf = MotoData.isTransferTx ? MotoData.isTransferTx(t) : (t.type === 'transfer' || t.category === 'Transferencia');
        const matchType = activeType === 'all' || (!isTransf && t.type === activeType);
        const matchAcct = matchesAccountFilter(t, acct);

        if (matchType && matchAcct) {
          matchCount++;
          const tr = document.createElement('tr');
          tr.className = 'hover:bg-light-surface-container-low transition-colors duration-state-change';
          const isInc = t.type === 'income' && !isTransf;
          const amountClass = isTransf ? 'text-light-primary' : (isInc ? 'text-success' : 'text-light-error');
          const prefix = isTransf ? '⇄ ' : (isInc ? '+ ' : '- ');

          tr.innerHTML = `
            <td class="px-gutter-md py-3.5">
              <span class="mc-cell-scroll-sm font-body text-body-md text-light-on-surface" title="${escapeHtml(t.concept)}">${escapeHtml(t.concept)}</span>
              ${t.createdBy ? `<span class="block font-body text-[11px] text-light-outline">Turno: ${escapeHtml(t.createdBy)}</span>` : ''}
            </td>
            <td class="px-gutter-md py-3.5"><span class="font-mono text-mono-md text-light-on-surface font-bold whitespace-nowrap">${escapeHtml(t.plate || 'General')}</span></td>
            <td class="px-gutter-md py-3.5"><span class="font-body text-body-md text-light-on-surface whitespace-nowrap">${escapeHtml(t.account)}</span></td>
            <td class="px-gutter-md py-3.5 text-right font-mono text-mono-md font-semibold ${amountClass} tabular-nums whitespace-nowrap">
              ${prefix}$ ${(t.amount || 0).toLocaleString('es-CO')}
            </td>
          `;
          txTableBody.appendChild(tr);
        }
      });

      if (matchCount === 0) {
        txTableBody.innerHTML = `
          <tr>
            <td colspan="4" class="px-gutter-md py-8 text-center text-light-on-surface-variant font-body">
              <div class="flex flex-col items-center justify-center gap-1">
                <i class="ti ti-cash text-[32px] text-light-outline"></i>
                <p class="text-sm font-semibold text-light-on-surface">No hay recaudos registrados</p>
                <p class="text-xs text-light-on-surface-variant">Usa el botón "Registrar Recaudo / Tarifa" para registrar ingresos de tu flota.</p>
              </div>
            </td>
          </tr>
        `;
      }
    }

    function syncWorkPlanUI() {
      const settings = MotoData.getSettings ? MotoData.getSettings() : {};
      const plan = settings.workPlan || { azulDays: 'even', salmonDays: 'odd', day31Color: 'salmon' };
      const todayBadge = document.getElementById('workplan-today-badge');
      const azulSel = document.getElementById('workplan-azul-days');
      const salmonSel = document.getElementById('workplan-salmon-days');
      const day31Sel = document.getElementById('workplan-day31-color');
      const now = new Date();
      const dayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
      const dayNum = now.getDate();
      let parityLabel = dayNum % 2 === 0 ? 'Día PAR' : 'Día IMPAR';
      if (dayNum === 31) {
        const d31Map = { salmon: 'Día 31 (🟠 Salmón)', azul: 'Día 31 (🔵 Azul)', all: 'Día 31 (Ambos)', none: 'Día 31 (Descanso)' };
        parityLabel = d31Map[plan.day31Color || 'salmon'] || 'Día 31 (Especial)';
      }
      if (todayBadge) todayBadge.textContent = `${dayNames[now.getDay()]} ${dayNum} · ${parityLabel}`;
      if (azulSel) azulSel.value = plan.azulDays || 'even';
      if (salmonSel) salmonSel.value = plan.salmonDays || 'odd';
      if (day31Sel) day31Sel.value = plan.day31Color || 'salmon';
    }

    document.getElementById('workplan-azul-days')?.addEventListener('change', (e) => {
      const settings = MotoData.getSettings ? MotoData.getSettings() : {};
      const plan = { ...(settings.workPlan || {}), azulDays: e.target.value };
      MotoData.saveSettings({ workPlan: plan });
      renderTariffVehiclesTable();
      renderTarifasKPIs();
    });
    document.getElementById('workplan-salmon-days')?.addEventListener('change', (e) => {
      const settings = MotoData.getSettings ? MotoData.getSettings() : {};
      const plan = { ...(settings.workPlan || {}), salmonDays: e.target.value };
      MotoData.saveSettings({ workPlan: plan });
      renderTariffVehiclesTable();
      renderTarifasKPIs();
    });
    document.getElementById('workplan-day31-color')?.addEventListener('change', (e) => {
      const settings = MotoData.getSettings ? MotoData.getSettings() : {};
      const plan = { ...(settings.workPlan || {}), day31Color: e.target.value };
      MotoData.saveSettings({ workPlan: plan });
      renderTariffVehiclesTable();
      renderTarifasKPIs();
    });

    function renderTariffVehiclesTable() {
      syncWorkPlanUI();
      if (!tariffVehiclesBody) return;
      const vehicles = MotoData.getVehicles ? MotoData.getVehicles().filter(v => v.status !== 'sold') : [];
      tariffVehiclesBody.innerHTML = '';

      let paidCnt = 0;
      let pendingCnt = 0;
      let restingCnt = 0;

      if (vehicles.length === 0) {
        const wpPaidEl = document.getElementById('wp-count-paid');
        const wpPendEl = document.getElementById('wp-count-pending');
        const wpRestEl = document.getElementById('wp-count-resting');
        if (wpPaidEl) wpPaidEl.textContent = 'Pago: 0';
        if (wpPendEl) wpPendEl.textContent = 'Pendiente: 0';
        if (wpRestEl) wpRestEl.textContent = 'Descansando: 0';
        tariffVehiclesBody.innerHTML = `
          <tr>
            <td colspan="3" class="px-gutter-md py-8 text-center text-light-on-surface-variant font-body">
              <div class="flex flex-col items-center justify-center gap-1">
                <i class="ti ti-motorbike text-[32px] text-light-outline"></i>
                <p class="text-sm font-semibold text-light-on-surface">Sin motocarros registrados</p>
                <p class="text-xs text-light-on-surface-variant">Registra unidades para configurar su tarifa diaria.</p>
              </div>
            </td>
          </tr>
        `;
        return;
      }

      const todayISO = getTodayISO();
      const yesterdayISO = getYesterdayISO();
      const overdueYesterday = [];

      vehicles.forEach(v => {
        const ws = MotoData.getVehicleWorkStatus ? MotoData.getVehicleWorkStatus(v, todayISO) : { code: 'pending', label: 'Pendiente', paidToday: 0 };
        const wsYest = MotoData.getVehicleWorkStatus ? MotoData.getVehicleWorkStatus(v, yesterdayISO) : { code: 'resting' };
        const owesYesterday = wsYest.code === 'pending';
        if (owesYesterday) {
          overdueYesterday.push({ v, rate: Number(v.dailyRate || 45000) });
        }

        if (ws.code === 'paid') paidCnt++;
        else if (ws.code === 'pending') pendingCnt++;
        else if (ws.code === 'resting') restingCnt++;

        const isSalmon = (v.color || '').toLowerCase().includes('salm');
        const colorDot = isSalmon ? '🟠' : '🔵';

        let badgeHtml = '';
        if (ws.code === 'paid') {
          badgeHtml = `<div class="flex flex-col gap-0.5"><span class="inline-flex w-fit items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-success-container text-on-success-container">Pago</span><span class="font-mono text-[11px] text-success tabular-nums">$ ${ws.paidToday.toLocaleString('es-CO')}</span></div>`;
        } else if (ws.code === 'pending') {
          badgeHtml = `<div class="flex items-center gap-1.5 flex-wrap">
            <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-warning-container text-on-warning-container">Pendiente</span>
            <button type="button" class="quick-pay-btn px-2 py-0.5 rounded-lg bg-light-primary text-light-on-primary text-[11px] font-label font-semibold hover:bg-light-primary-container transition-colors" data-plate="${v.plate}" data-rate="${v.dailyRate || 45000}" data-date="${todayISO}">Cobrar</button>
            <button type="button" class="toggle-rest-btn px-2 py-0.5 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container text-[11px] font-label font-medium transition-colors" data-plate="${v.plate}" data-date="${todayISO}" title="Marcar descanso hoy aunque sea su día de trabajo">Descanso</button>
          </div>`;
        } else if (ws.code === 'resting') {
          badgeHtml = `<div class="flex items-center gap-1.5 flex-wrap">
            <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-light-surface-container text-light-on-surface-variant">${ws.isManualRest ? 'Descansando (Manual)' : 'Descansando'}</span>
            <button type="button" class="quick-pay-btn text-[11px] font-label text-light-primary hover:underline" data-plate="${v.plate}" data-rate="${v.dailyRate || 45000}" data-date="${todayISO}">Registrar</button>
            ${ws.isManualRest ? `<button type="button" class="toggle-rest-btn text-[11px] font-label text-amber-700 hover:underline" data-plate="${v.plate}" data-date="${todayISO}">Quitar descanso</button>` : ''}
          </div>`;
        } else if (ws.code === 'workshop') {
          badgeHtml = `<span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-light-error-container text-light-on-error-container">En taller</span>`;
        } else {
          badgeHtml = `<span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-light-surface-container text-light-outline">Sin conductor</span>`;
        }

        if (owesYesterday) {
          badgeHtml += `<div class="mt-1.5 flex items-center gap-1.5 flex-wrap">
            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-200">⚠️ Debe ayer</span>
            <button type="button" class="quick-pay-btn px-2 py-0.5 rounded-lg bg-rose-600 text-white text-[11px] font-label font-semibold hover:bg-rose-700 transition-colors" data-plate="${v.plate}" data-rate="${v.dailyRate || 45000}" data-date="${yesterdayISO}" data-overdue="1">Cobrar ayer</button>
            <button type="button" class="toggle-rest-btn text-[11px] font-label text-rose-700 hover:underline" data-plate="${v.plate}" data-date="${yesterdayISO}">Descansó ayer</button>
          </div>`;
        }

        const tr = document.createElement('tr');
        tr.className = 'hover:bg-light-surface-container-low transition-colors duration-state-change';
        tr.innerHTML = `
          <td class="px-gutter-md py-3">
            <p class="font-mono text-mono-md text-light-on-surface whitespace-nowrap font-bold">${colorDot} ${v.plate}</p>
            <p class="font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">${v.driver}</p>
          </td>
          <td class="px-gutter-md py-3 font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
            $ ${(v.dailyRate || 45000).toLocaleString('es-CO')}
          </td>
          <td class="px-gutter-md py-3">${badgeHtml}</td>
        `;
        tariffVehiclesBody.appendChild(tr);
      });

      // Actualizar banner de alertas de tarifas pendientes de ayer (Tarifas + Dashboard + Sidebar)
      const overdueSection = document.getElementById('tarifas-overdue-alert');
      const overdueTitle = document.getElementById('tarifas-overdue-title');
      const overdueList = document.getElementById('tarifas-overdue-list');
      const dashOverdue = document.getElementById('dashboard-tarifa-overdue-alert');
      const dashOverdueText = document.getElementById('dashboard-tarifa-overdue-text');
      const tarifasBadge = document.getElementById('badge-tarifas-count');
      const tarifasBadgeText = document.getElementById('badge-tarifas-count-text');

      if (overdueYesterday.length > 0) {
        if (overdueSection) { overdueSection.classList.remove('hidden'); overdueSection.classList.add('flex'); }
        if (overdueTitle) overdueTitle.textContent = `Tarifa pendiente de ayer (${yesterdayISO}) — ${overdueYesterday.length} unidad${overdueYesterday.length === 1 ? '' : 'es'}`;
        if (overdueList) {
          overdueList.innerHTML = overdueYesterday.map(({ v, rate }) => `
            <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-rose-200 shadow-xs">
              <span class="font-mono text-xs font-bold text-rose-900">${escapeHtml(v.plate)}</span>
              <span class="font-body text-xs text-rose-800">${escapeHtml(v.driver || '')} · $ ${rate.toLocaleString('es-CO')}</span>
              <button type="button" class="quick-pay-btn px-2 py-0.5 rounded-lg bg-rose-600 text-white text-[11px] font-label font-semibold hover:bg-rose-700 transition" data-plate="${escapeHtml(v.plate)}" data-rate="${rate}" data-date="${yesterdayISO}" data-overdue="1">Cobrar ayer</button>
              <button type="button" class="toggle-rest-btn px-2 py-0.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 text-[11px] font-label font-medium transition" data-plate="${escapeHtml(v.plate)}" data-date="${yesterdayISO}">Descansó</button>
            </div>
          `).join('');
        }
        if (dashOverdue) { dashOverdue.classList.remove('hidden'); dashOverdue.classList.add('flex'); }
        if (dashOverdueText) {
          const names = overdueYesterday.map(x => `${x.v.plate} (${x.v.driver})`).join(', ');
          dashOverdueText.innerHTML = `<strong>Tarifa pendiente de ayer (${yesterdayISO}):</strong> ${names} trabajó ayer y aún no registra pago.`;
        }
        if (tarifasBadge) { tarifasBadge.classList.remove('hidden'); }
        if (tarifasBadgeText) { tarifasBadgeText.textContent = overdueYesterday.length; }
      } else {
        if (overdueSection) { overdueSection.classList.add('hidden'); overdueSection.classList.remove('flex'); }
        if (dashOverdue) { dashOverdue.classList.add('hidden'); dashOverdue.classList.remove('flex'); }
        if (tarifasBadge) { tarifasBadge.classList.add('hidden'); }
      }

      const wpPaidEl = document.getElementById('wp-count-paid');
      const wpPendEl = document.getElementById('wp-count-pending');
      const wpRestEl = document.getElementById('wp-count-resting');
      if (wpPaidEl) wpPaidEl.textContent = `Pago: ${paidCnt}`;
      if (wpPendEl) wpPendEl.textContent = `Pendiente: ${pendingCnt}`;
      if (wpRestEl) wpRestEl.textContent = `Descansando: ${restingCnt}`;

      const bindTariffRowButtons = (container) => {
        if (!container) return;
        container.querySelectorAll('.quick-pay-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            toggleFinModal(true);
            const typeSel = document.getElementById('fin-tx-type');
            const amtInp = document.getElementById('fin-amount');
            const conceptInp = document.getElementById('fin-concept');
            const dateInp = document.getElementById('fin-date');
            const tariffForInp = document.getElementById('fin-tariff-for-date');
            const targetDate = btn.dataset.date || getTodayISO();
            const isOverdue = btn.dataset.overdue === '1';
            if (typeSel) typeSel.value = 'income';
            syncVehicleCascadeByPlate({
              driverSelectId: 'fin-modal-driver',
              colorSelectId: 'fin-modal-color',
              plateSelectId: 'fin-modal-plate',
              badgeId: 'fin-modal-auto-badge',
              badgeTextId: 'fin-modal-auto-badge-text',
              plate: btn.dataset.plate || ''
            });
            if (amtInp) amtInp.value = btn.dataset.rate || '45000';
            if (dateInp) dateInp.value = targetDate;
            if (tariffForInp) tariffForInp.value = targetDate;
            if (conceptInp) conceptInp.value = isOverdue ? `Tarifa diaria pendiente (${targetDate})` : 'Tarifa diaria';
          });
        });
        container.querySelectorAll('.toggle-rest-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const plate = btn.dataset.plate;
            const dStr = btn.dataset.date || getTodayISO();
            if (MotoData.toggleVehicleRestDay) {
              const res = MotoData.toggleVehicleRestDay(plate, dStr);
              if (res && res.success) {
                renderTariffVehiclesTable();
                showMotoToast(res.isResting
                  ? `${plate} marcado en descanso para el ${dStr}.`
                  : `Descanso manual retirado para ${plate} (${dStr}).`, 'success');
              } else {
                alert('⚠️ ' + (res?.message || 'No se pudo actualizar el estado de descanso.'));
              }
            }
          });
        });
      };

      bindTariffRowButtons(tariffVehiclesBody);
      bindTariffRowButtons(overdueList);

      // Update form-tarifa vehicle checklist
      if (tariffFormGrid) {
        tariffFormGrid.innerHTML = '';
        vehicles.forEach(v => {
          const lbl = document.createElement('label');
          lbl.className = 'flex items-center justify-between gap-gutter-sm p-gutter-sm rounded border border-light-outline-variant bg-light-surface hover:bg-light-surface-container-low cursor-pointer';
          lbl.innerHTML = `
            <span class="flex items-center gap-gutter-sm">
              <input class="tarifa-vehiculo rounded border-light-outline-variant text-light-primary focus:ring-light-primary" type="checkbox" value="${v.plate}" checked/>
              <span class="font-mono text-mono-md text-light-on-surface tabular-nums">${v.plate}</span>
            </span>
            <span class="font-body text-body-sm text-light-on-surface-variant">${v.driver}</span>
          `;
          tariffFormGrid.appendChild(lbl);
        });
      }
      const scEl = document.getElementById('selected-count');
      if (scEl) {
        const checkedCnt = document.querySelectorAll('.tarifa-vehiculo:checked').length;
        scEl.textContent = `${checkedCnt} seleccionado${checkedCnt === 1 ? '' : 's'}`;
      }
    }

    document.querySelectorAll('.tx-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        activeType = tab.dataset.txFilter;
        document.querySelectorAll('.tx-tab').forEach(t => {
          const isActive = t === tab;
          t.setAttribute('aria-selected', isActive ? 'true' : 'false');
          t.className = isActive
            ? 'tx-tab px-2.5 py-1 rounded font-label text-label-sm bg-light-surface-container-lowest text-light-on-surface font-bold'
            : 'tx-tab px-2.5 py-1 rounded font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface';
        });
        renderTarifasMovements();
      });
    });

    if (accountSelect) accountSelect.addEventListener('change', renderTarifasMovements);

    const finModal = document.getElementById('fin-modal');
    function toggleFinModal(show) {
      if (!finModal) return;
      finModal.classList.toggle('hidden', !show);
      finModal.classList.toggle('flex', show);
      if (show) {
        if (typeof populateDynamicSelects === 'function') populateDynamicSelects();
        const finDateInp = document.getElementById('fin-date');
        if (finDateInp) finDateInp.value = getTodayISO();
        const finTariffForInp = document.getElementById('fin-tariff-for-date');
        if (finTariffForInp) finTariffForInp.value = '';
      }
    }

    document.getElementById('edit-tariff-btn')?.addEventListener('click', () => navigateTo('form-tarifa'));
    document.getElementById('open-fin-modal-btn')?.addEventListener('click', () => toggleFinModal(true));
    document.getElementById('close-fin-modal-btn')?.addEventListener('click', () => toggleFinModal(false));
    document.getElementById('cancel-fin-btn')?.addEventListener('click', () => toggleFinModal(false));

    setupVehicleAutoFiller({
      driverSelectId: 'fin-modal-driver',
      colorSelectId: 'fin-modal-color',
      plateSelectId: 'fin-modal-plate',
      badgeId: 'fin-modal-auto-badge',
      badgeTextId: 'fin-modal-auto-badge-text'
    });

    const finForm = document.getElementById('fin-form');
    if (finForm) {
      finForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const txType = document.getElementById('fin-tx-type')?.value || 'income';
        const plate = (document.getElementById('fin-modal-plate') || document.getElementById('modal-tx-plate'))?.value || '';
        const amount = Number((document.getElementById('fin-amount') || finForm.querySelector('input[type="number"]'))?.value || 0);
        const acct = (document.getElementById('fin-tx-account') || finForm.querySelectorAll('select')[1])?.value || '';
        const concept = (document.getElementById('fin-concept') || finForm.querySelector('input[placeholder*="Ej."]'))?.value.trim() || (txType === 'income' ? 'Recaudo tarifa diaria' : 'Gasto operativo');

        if (!acct) {
          alert('Por favor selecciona o crea una cuenta financiera antes de registrar el movimiento.');
          return;
        }
        if (isNaN(amount) || amount <= 0) {
          alert('Por favor ingresa un monto válido mayor a 0.');
          return;
        }
        if (txType === 'income' && !plate) {
          alert('Por favor selecciona la placa del motocarro.');
          return;
        }

        const vehicles = MotoData.getVehicles ? MotoData.getVehicles() : [];
        const v = vehicles.find(veh => veh.plate === plate) || {};

        const txDate = document.getElementById('fin-date')?.value || getTodayISO();
        const tariffForDate = document.getElementById('fin-tariff-for-date')?.value || txDate;
        const txRes = MotoData.addTransaction({
          type: txType,
          account: acct,
          plate: plate || 'General flota',
          driver: v.driver || 'Conductor',
          category: txType === 'income' ? 'Tarifa diaria' : 'Operativo',
          concept: concept,
          amount: amount,
          date: txDate,
          tariffForDate: txType === 'income' ? tariffForDate : ''
        });
        if (!txRes || !txRes.success) {
          alert('⚠️ ' + (txRes?.message || 'No se pudo registrar el movimiento.'));
          return;
        }

        toggleFinModal(false);
        finForm.reset();
        const ftf = document.getElementById('fin-tariff-for-date');
        if (ftf) ftf.value = '';
        renderTarifasMovements();
        renderTariffVehiclesTable();
        renderTarifasKPIs();
        window.dispatchEvent(new CustomEvent('motocontrol-data-updated'));
        alert(`${txType === 'income' ? 'Recaudo' : 'Gasto'} de $ ${amount.toLocaleString('es-CO')} registrado en ${acct}.`);
      });
    }

    function renderTarifasKPIs() {
      const txs = MotoData.getTransactions ? MotoData.getTransactions() : [];
      const vehicles = MotoData.getVehicles ? MotoData.getVehicles().filter(v => v.status !== 'sold') : [];
      const accounts = MotoData.getAccounts ? MotoData.getAccounts() : [];

      let income = 0;
      let incomeCount = 0;
      let expense = 0;
      let expenseCount = 0;

      txs.forEach(t => {
        const isTransf = MotoData.isTransferTx ? MotoData.isTransferTx(t) : (t.type === 'transfer' || t.category === 'Transferencia');
        if (isTransf || t.category === 'Apertura de cuenta') return;
        if (t.type === 'income') {
          income += Number(t.amount || 0);
          incomeCount++;
        } else if (t.type === 'expense') {
          expense += Number(t.amount || 0);
          expenseCount++;
        }
      });
      const balance = accounts.reduce((sum, acc) => sum + Number(acc.balance || 0), 0);
      let paidTodayCnt = 0;
      let pendingTodayCnt = 0;
      vehicles.forEach(v => {
        const ws = MotoData.getVehicleWorkStatus ? MotoData.getVehicleWorkStatus(v) : { code: 'pending' };
        if (ws.code === 'paid') paidTodayCnt++;
        else if (ws.code === 'pending') pendingTodayCnt++;
      });

      const baseRate = vehicles.length > 0 ? (vehicles[0].dailyRate || 45000) : 0;
      const baseRateEl = document.getElementById('kpi-tarifas-base-rate');
      const baseRateBadgeEl = document.getElementById('kpi-tarifas-base-rate-badge');
      if (baseRateEl) baseRateEl.textContent = `$ ${baseRate.toLocaleString('es-CO')}`;
      if (baseRateBadgeEl) baseRateBadgeEl.textContent = vehicles.length > 0 ? 'Estándar' : 'Sin tarifa';

      const incomeEl = document.getElementById('kpi-tarifas-income');
      const incomeBadgeEl = document.getElementById('kpi-tarifas-income-badge');
      const incomeSubEl = document.getElementById('kpi-tarifas-income-sub');
      if (incomeEl) incomeEl.textContent = `$ ${income.toLocaleString('es-CO')}`;
      if (incomeBadgeEl) incomeBadgeEl.textContent = `${incomeCount} recaudos`;
      if (incomeSubEl) incomeSubEl.textContent = `${paidTodayCnt} pago${paidTodayCnt === 1 ? '' : 's'} hoy · ${pendingTodayCnt} pendiente${pendingTodayCnt === 1 ? '' : 's'}`;

      const expenseEl = document.getElementById('kpi-tarifas-expense');
      const expenseBadgeEl = document.getElementById('kpi-tarifas-expense-badge');
      if (expenseEl) expenseEl.textContent = `$ ${expense.toLocaleString('es-CO')}`;
      if (expenseBadgeEl) expenseBadgeEl.textContent = `${expenseCount} registros`;

      const balanceEl = document.getElementById('kpi-tarifas-balance');
      const balanceBadgeEl = document.getElementById('kpi-tarifas-balance-badge');
      if (balanceEl) balanceEl.textContent = `$ ${balance.toLocaleString('es-CO')}`;
      if (balanceBadgeEl) balanceBadgeEl.textContent = `${accounts.length} cuentas`;

      const acctsGrid = document.getElementById('tarifas-accounts-cards-grid');
      if (acctsGrid) {
        acctsGrid.innerHTML = '';
        if (accounts.length === 0) {
          acctsGrid.innerHTML = `
            <div class="col-span-full p-gutter-md rounded bg-light-surface-container-low border border-dashed border-light-outline-variant text-center py-6">
              <p class="font-body text-body-sm text-light-on-surface-variant">No hay cuentas bancarias configuradas</p>
              <a href="#gastos" class="inline-flex items-center gap-1 text-xs text-light-primary font-bold hover:underline mt-1">
                <i class="ti ti-circle-plus text-[14px]"></i>
                <span>Crear cuenta bancaria o digital</span>
              </a>
            </div>
          `;
        } else {
          accounts.forEach(acc => {
            const art = document.createElement('article');
            art.className = 'h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md shadow-xs';
            const iconName = acc.type === 'Digital' ? 'ti-device-mobile' : (acc.type === 'Efectivo' ? 'ti-cash-register' : 'ti-building-bank');
            art.innerHTML = `
              <header class="flex items-start justify-between gap-gutter-sm">
                <div>
                  <h2 class="font-headline text-headline-sm text-light-on-surface font-bold">${escapeHtml(acc.name)}</h2>
                  <p class="font-body text-body-sm text-light-on-surface-variant">${escapeHtml(acc.description || `${acc.type} · ${acc.number || ''}`)}</p>
                </div>
                <span class="w-10 h-10 rounded-xl bg-[#EEF8F4] border border-[#D5ECE3] p-1.5 flex items-center justify-center shrink-0">
                  <img src="assets/icons/cuentas.png?v=3" alt="" aria-hidden="true" class="w-full h-full mc-icon-img"/>
                </span>
              </header>
              <div class="flex items-baseline justify-between gap-gutter-sm">
                <p class="font-headline text-headline-md text-light-on-surface tabular-nums font-bold">$ ${(acc.balance || 0).toLocaleString('es-CO')}</p>
              </div>
            `;
            acctsGrid.appendChild(art);
          });
        }
      }
    }

    renderTarifasMovements();
    renderTariffVehiclesTable();
    renderTarifasKPIs();
    window.addEventListener('motocontrol-data-updated', () => {
      renderTarifasMovements();
      renderTariffVehiclesTable();
      renderTarifasKPIs();
    });
  }

  // =========================================================================
  // 4. MANTENIMIENTOS E INVENTARIO (CON FILTROS Y BÚSQUEDA OPERATIVA)
  // =========================================================================
  function initMantenimientosLogic() {
    function switchMaintTab(target) {
      const panels = {
        orders: document.getElementById('panel-orders'),
        inventory: document.getElementById('panel-inventory'),
        reports: document.getElementById('panel-reports')
      };
      const tabs = {
        orders: document.getElementById('tab-maint-orders'),
        inventory: document.getElementById('tab-maint-inventory'),
        reports: document.getElementById('tab-maint-reports')
      };

      Object.keys(panels).forEach(k => {
        const active = k === target;
        if (panels[k]) {
          panels[k].classList.toggle('hidden', !active);
          panels[k].classList.toggle('flex', active);
        }
        if (tabs[k]) {
          tabs[k].setAttribute('aria-selected', active ? 'true' : 'false');
          tabs[k].className = active
            ? 'main-tab inline-flex items-center gap-2 px-gutter-md py-2 rounded-xl bg-light-secondary-container text-light-on-secondary-container font-label text-label-lg font-bold shadow-xs transition-colors duration-state-change'
            : 'main-tab inline-flex items-center gap-2 px-gutter-md py-2 rounded-xl bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-lg transition-colors duration-state-change';
        }
      });

      if (target === 'inventory') renderStockTable();
      if (target === 'reports') renderReportsTab();
    }

    document.querySelectorAll('.main-tab').forEach(tab => {
      tab.addEventListener('click', () => switchMaintTab(tab.dataset.mainTab));
    });

    let orderFilter = 'all';
    const ordersSearch = document.getElementById('orders-search');
    const ordersTableBody = document.getElementById('orders-table-body');

    function renderOrdersTable() {
      if (!ordersTableBody) return;
      const orders = MotoData.getMaintenanceOrders ? MotoData.getMaintenanceOrders() : [];
      const q = (ordersSearch?.value || '').trim().toLowerCase();

      ordersTableBody.innerHTML = '';
      let visible = 0;

      orders.forEach(o => {
        const orderType = (o.type || 'Preventivo').toLowerCase();
        const searchStr = `${o.plate} ${o.driver || ''} ${o.desc || ''} ${orderType}`.toLowerCase();

        let okType = false;
        if (orderFilter === 'all') okType = true;
        else if (orderFilter === 'Preventivo') okType = orderType.includes('preventivo');
        else if (orderFilter === 'Correctivo') okType = orderType.includes('correctivo');
        else if (orderFilter === 'Aceite') okType = searchStr.includes('aceite');
        else if (orderFilter === 'Frenos') okType = searchStr.includes('frenos');

        const okQ = !q || searchStr.includes(q);

        if (okType && okQ) {
          visible++;
          const tr = document.createElement('tr');
          tr.className = 'hover:bg-light-surface-container-low transition-colors duration-state-change';
          tr.dataset.orderType = o.type;
          tr.dataset.search = searchStr;

          const mState = computeMaintenanceStatus(o);
          const remLabel = Array.isArray(o.reminderDays) && o.reminderDays.length > 0
            ? `🔔 ${o.reminderDays.map(d => d + 'd').join(', ')}`
            : '';

          tr.innerHTML = `
            <td class="px-gutter-md py-3">
              <p class="font-mono text-mono-md text-light-on-surface whitespace-nowrap font-bold">${o.plate}</p>
              <p class="font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">${o.driver || '-'}</p>
            </td>
            <td class="px-gutter-md py-3">
              <span class="font-label text-label-md ${mState.isCorrective ? 'text-warning' : 'text-light-primary'} whitespace-nowrap">${o.type || 'Preventivo'}</span>
            </td>
            <td class="px-gutter-md py-3">
              <p class="mc-cell-scroll font-body text-body-md text-light-on-surface" title="${escapeHtml(o.desc || '-')}">${escapeHtml(o.desc || '-')}${o.reportCode ? ` <span class="inline-flex items-center px-1.5 py-0.5 rounded bg-light-secondary-container text-light-on-secondary-container font-mono text-[10px] font-bold ml-1">${escapeHtml(o.reportCode)}</span>` : ''}</p>
              <p class="mc-cell-scroll font-body text-body-sm text-light-outline" title="${escapeHtml(o.partsUsed || 'Mano de obra y repuestos')}">${escapeHtml(o.partsUsed || 'Mano de obra y repuestos')}${remLabel ? ` · ${escapeHtml(remLabel)}` : ''}</p>
            </td>
            <td class="px-gutter-md py-3">
              <p class="font-body text-body-md text-light-on-surface tabular-nums whitespace-nowrap font-medium">${o.nextDate || o.date || '-'}</p>
              <p class="font-body text-body-xs text-light-outline tabular-nums whitespace-nowrap">${o.nextDate ? `Realizado: ${o.date}` : (o.km ? `${o.km} km` : '-')}</p>
            </td>
            <td class="px-gutter-md py-3 font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap font-semibold">
              $ ${(o.cost || 0).toLocaleString('es-CO')}
            </td>
            <td class="px-gutter-md py-3">
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${mState.badgeClass}">
                ${mState.label}
              </span>
            </td>
            <td class="px-gutter-md py-3 text-right whitespace-nowrap">
              <div class="inline-flex items-center gap-1.5 justify-end">
                <button type="button" class="edit-order-btn inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-label font-semibold text-light-primary hover:bg-light-primary/10 transition" data-id="${o.id}" title="Editar mantenimiento">
                  <img src="assets/icons/editar.png?v=4" alt="" aria-hidden="true" class="w-4 h-4 mc-icon-img"/>
                  <span>Editar</span>
                </button>
                ${mState.isCorrective ? `
                <button type="button" class="complete-order-btn inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-label font-semibold ${mState.code === 'operative' ? 'text-amber-700 hover:bg-amber-50' : 'text-success hover:bg-success-container/60'}" data-id="${o.id}" title="${mState.code === 'operative' ? 'Marcar en taller' : 'Marcar operativo'}">
                  <i class="ti ${mState.code === 'operative' ? 'ti-tool' : 'ti-circle-check'} text-[15px]"></i>
                  <span>${mState.code === 'operative' ? 'A taller' : 'Operativo'}</span>
                </button>` : ''}
                <button type="button" class="delete-order-btn inline-flex items-center p-1 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 transition" data-id="${o.id}" title="Eliminar orden">
                  <img src="assets/icons/eliminar.png?v=4" alt="" aria-hidden="true" class="w-4 h-4 mc-icon-img"/>
                </button>
              </div>
            </td>
          `;
          ordersTableBody.appendChild(tr);
        }
      });

      if (visible === 0) {
        ordersTableBody.innerHTML = `
          <tr>
            <td colspan="7" class="px-gutter-md py-12 text-center text-light-on-surface-variant font-body">
              <div class="flex flex-col items-center justify-center gap-2.5">
                <img src="assets/icons/mantenimientos.png?v=3" alt="" aria-hidden="true" class="w-20 h-20 mc-icon-img"/>
                <p class="font-headline text-headline-sm text-light-on-surface font-bold">No hay órdenes de mantenimiento en taller</p>
                <p class="text-sm text-light-on-surface-variant max-w-sm">Programa órdenes preventivas (cambio de aceite, frenos) o correctivos de taller para tu flota.</p>
                <button type="button" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-light-primary text-light-on-primary font-label text-label-md font-semibold hover:bg-light-primary-container shadow-xs mt-2" onclick="document.getElementById('maint-modal')?.classList.remove('hidden'); document.getElementById('maint-modal')?.classList.add('flex');">
                  <i class="ti ti-circle-plus text-[18px]"></i>
                  <span>Registrar Primer Mantenimiento</span>
                </button>
              </div>
            </td>
          </tr>
        `;
      } else {
        ordersTableBody.querySelectorAll('.edit-order-btn').forEach(btn => {
          btn.addEventListener('click', () => toggleMaintModal(true, btn.dataset.id));
        });
        ordersTableBody.querySelectorAll('.complete-order-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const res = window.MotoData.completeMaintenanceOrder(btn.dataset.id);
            if (res && res.success) {
              renderOrdersTable();
              showMotoToast(res.status === 'done' ? 'Unidad marcada como Operativa.' : 'Unidad marcada En taller.', 'success');
            } else {
              alert('⚠️ ' + (res?.message || 'No se pudo actualizar la orden.'));
            }
          });
        });
        ordersTableBody.querySelectorAll('.delete-order-btn').forEach(btn => {
          btn.addEventListener('click', async () => {
            if (await showMotoConfirm('¿Seguro que deseas eliminar esta orden de mantenimiento?', { title: 'Eliminar mantenimiento' })) {
              const res = window.MotoData.deleteMaintenanceOrder(btn.dataset.id);
              if (res && res.success) {
                renderOrdersTable();
                showMotoToast('Orden de mantenimiento eliminada.', 'success');
              } else {
                alert('⚠️ ' + (res?.message || 'No se pudo eliminar la orden.'));
              }
            }
          });
        });
      }
      applyRolePermissions();
    }

    if (ordersSearch) {
      ordersSearch.addEventListener('input', renderOrdersTable);
      ordersSearch.addEventListener('change', renderOrdersTable);
      ordersSearch.addEventListener('search', renderOrdersTable);
      ordersSearch.addEventListener('keyup', renderOrdersTable);
    }

    document.querySelectorAll('.order-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        orderFilter = btn.dataset.orderFilter;
        document.querySelectorAll('.order-filter-btn').forEach(b => {
          const active = b === btn;
          b.className = active
            ? 'order-filter-btn px-3 py-1.5 rounded font-label text-label-md bg-light-secondary-container text-light-on-secondary-container font-bold shadow-xs'
            : 'order-filter-btn px-3 py-1.5 rounded font-label text-label-md bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container';
        });
        renderOrdersTable();
      });
    });

    // Tabla de Repuestos en Stock (con búsqueda, filtros, edición y subcategorías)
    let stockFilter = 'all';
    const stockSearchInput = document.getElementById('stock-search');

    function renderStockTable() {
      const stockBody = document.getElementById('stock-table-body');
      if (!stockBody) return;
      const parts = MotoData.getSpareParts ? MotoData.getSpareParts() : [];
      const stockAllEl = document.getElementById('count-stock-all');
      const stockLowEl = document.getElementById('count-stock-low');
      const stockLowTabEl = document.getElementById('badge-stock-low-tab');
      const lowCount = parts.filter(p => (p.stock ?? p.qty ?? 0) <= (p.minStock ?? p.min ?? 2)).length;
      if (stockAllEl) stockAllEl.textContent = parts.length;
      if (stockLowEl) stockLowEl.textContent = lowCount;
      if (stockLowTabEl) stockLowTabEl.textContent = lowCount;

      const q = (stockSearchInput?.value || '').trim().toLowerCase();
      const filtered = parts.filter(p => {
        const minQty = p.minStock !== undefined ? p.minStock : (p.min !== undefined ? p.min : 2);
        const qty = p.stock !== undefined ? p.stock : (p.qty || 0);
        const isLow = qty <= minQty;
        if (stockFilter === 'low' && !isLow) return false;
        if (stockFilter === 'ok' && isLow) return false;
        if (q) {
          const hay = `${p.code || ''} ${p.name || ''} ${p.category || ''} ${p.subcategory || ''} ${p.supplier || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      stockBody.innerHTML = '';
      if (parts.length === 0) {
        stockBody.innerHTML = `
          <tr>
            <td colspan="7" class="px-gutter-md py-12 text-center text-light-on-surface-variant font-body">
              <div class="flex flex-col items-center justify-center gap-2.5">
                <img src="assets/icons/repuestos.png?v=3" alt="" aria-hidden="true" class="w-20 h-20 mc-icon-img"/>
                <p class="font-headline text-headline-sm text-light-on-surface font-bold">Inventario de repuestos vacío</p>
                <p class="text-sm text-light-on-surface-variant max-w-sm">Ingresa aceites, bandas, filtros o repuestos para controlar las existencias de tu flota.</p>
                <button type="button" class="btn-open-spare-modal inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md font-bold hover:bg-light-primary-container shadow-xs mt-2">
                  <i class="ti ti-package-import text-[18px]"></i>
                  <span>Ingresar Primer Repuesto</span>
                </button>
              </div>
            </td>
          </tr>
        `;
        stockBody.querySelectorAll('.btn-open-spare-modal').forEach(b => {
          b.addEventListener('click', () => togglePartModal(true, null));
        });
        applyRolePermissions();
        return;
      }
      if (filtered.length === 0) {
        stockBody.innerHTML = `
          <tr>
            <td colspan="7" class="px-gutter-md py-10 text-center text-light-on-surface-variant font-body text-sm">
              No se encontraron repuestos que coincidan con el filtro actual.
            </td>
          </tr>
        `;
        return;
      }
      filtered.forEach(p => {
        const minQty = p.minStock !== undefined ? p.minStock : (p.min !== undefined ? p.min : 2);
        const qty = p.stock !== undefined ? p.stock : (p.qty || 0);
        const isLow = qty <= minQty;
        const unitPrice = p.unitPrice !== undefined ? p.unitPrice : (p.price || 0);
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-light-surface-container-low transition-colors duration-state-change';
        tr.innerHTML = `
          <td class="px-gutter-md py-3"><span class="font-mono text-mono-md text-light-outline">${escapeHtml(p.code || '-')}</span></td>
          <td class="px-gutter-md py-3">
            <p class="font-body font-semibold text-light-on-surface">${escapeHtml(p.name)}</p>
            ${p.supplier ? `<p class="font-body text-[11px] text-light-outline">${escapeHtml(p.supplier)}</p>` : ''}
          </td>
          <td class="px-gutter-md py-3">
            <div class="flex flex-wrap items-center gap-1">
              <span class="font-label text-label-sm px-2 py-0.5 rounded bg-light-surface-container text-light-on-surface">${escapeHtml(p.category || 'General')}</span>
              ${p.subcategory ? `<span class="font-label text-[11px] px-2 py-0.5 rounded bg-light-secondary-container/60 text-light-on-secondary-container">${escapeHtml(p.subcategory)}</span>` : ''}
            </div>
          </td>
          <td class="px-gutter-md py-3 font-mono text-mono-md ${isLow ? 'text-light-error font-bold' : 'text-light-on-surface'} tabular-nums">${qty} und.</td>
          <td class="px-gutter-md py-3 font-mono text-mono-md text-light-outline tabular-nums">${minQty} und.</td>
          <td class="px-gutter-md py-3 font-mono text-mono-md text-light-on-surface tabular-nums">$ ${unitPrice.toLocaleString('es-CO')}</td>
          <td class="px-gutter-md py-3 text-right whitespace-nowrap">
            <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${isLow ? 'bg-light-error-container text-light-on-error-container' : 'bg-success-container text-on-success-container'}">
              ${isLow ? 'Bajo stock' : 'Disponible'}
            </span>
            <button type="button" class="btn-edit-part text-light-primary hover:text-light-primary-container ml-2 inline-flex items-center p-1 rounded hover:bg-light-secondary-container/40 transition" data-code="${escapeHtml(p.code || '')}" data-name="${escapeHtml(p.name || '')}" title="Editar repuesto / número de parte">
              <i class="ti ti-pencil text-[16px]"></i>
            </button>
            <button type="button" class="btn-del-part text-red-500 hover:text-red-700 ml-1 inline-flex items-center p-1 rounded hover:bg-red-50 transition" data-code="${escapeHtml(p.code || '')}" data-name="${escapeHtml(p.name || '')}" title="Eliminar repuesto">
              <i class="ti ti-trash text-[16px]"></i>
            </button>
          </td>
        `;
        stockBody.appendChild(tr);
      });

      // Listeners de editar repuesto
      stockBody.querySelectorAll('.btn-edit-part').forEach(btn => {
        btn.addEventListener('click', () => {
          const key = (btn.dataset.code || btn.dataset.name || '').toLowerCase();
          const allParts = MotoData.getSpareParts ? MotoData.getSpareParts() : [];
          const found = allParts.find(p => (p.code || '').toLowerCase() === key || (p.name || '').toLowerCase() === key);
          if (found) togglePartModal(true, found);
        });
      });

      // Listeners de eliminar repuesto
      stockBody.querySelectorAll('.btn-del-part').forEach(btn => {
        btn.addEventListener('click', async () => {
          const name = btn.dataset.name;
          const code = btn.dataset.code;
          if (await showMotoConfirm(`¿Seguro que deseas eliminar el repuesto "${name}" del inventario? Si fue ingresado como compra, su gasto también se revertirá automáticamente de la cuenta.`, { title: 'Eliminar repuesto' })) {
            const res = window.MotoData.deleteSparePart(code || name);
            if (res && res.success) {
              renderStockTable();
              const extra = res.removedTransactionsCount > 0
                ? `\nSe revirtió automáticamente ${res.removedTransactionsCount} egreso(s) de compra y se recalculó el saldo de tus cuentas.`
                : '';
              alert(`Repuesto "${name}" eliminado del inventario.${extra}`);
            } else {
              alert('No se pudo eliminar el repuesto: ' + (res?.message || 'Error'));
            }
          }
        });
      });
      applyRolePermissions();
    }

    if (stockSearchInput) {
      stockSearchInput.addEventListener('input', renderStockTable);
      stockSearchInput.addEventListener('search', renderStockTable);
    }
    document.querySelectorAll('.stock-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        stockFilter = btn.dataset.stockFilter || 'all';
        document.querySelectorAll('.stock-filter-btn').forEach(b => {
          const active = b === btn;
          b.className = active
            ? 'stock-filter-btn px-3 py-1.5 rounded font-label text-label-md bg-light-secondary-container text-light-on-secondary-container font-bold'
            : 'stock-filter-btn px-3 py-1.5 rounded font-label text-label-md bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container';
        });
        renderStockTable();
      });
    });

    // Tabla e ingreso de Uso / Descuento Directo de Repuestos
    function renderUsageTable() {
      const usageBody = document.getElementById('usage-table-body');
      if (!usageBody) return;
      const usages = MotoData.getPartUsages ? MotoData.getPartUsages() : [];
      usageBody.innerHTML = '';

      if (usages.length === 0) {
        usageBody.innerHTML = `
          <tr>
            <td colspan="6" class="px-gutter-md py-10 text-center text-light-on-surface-variant font-body">
              <div class="flex flex-col items-center justify-center gap-2.5">
                <img src="assets/icons/motor.png?v=3" alt="" aria-hidden="true" class="w-16 h-16 mc-icon-img"/>
                <p class="font-headline text-body-md text-light-on-surface font-semibold">Aún no se han registrado consumos de repuestos</p>
                <p class="font-body text-body-sm text-light-outline">Selecciona un motocarro y un repuesto del inventario para descontarlo del stock.</p>
              </div>
            </td>
          </tr>
        `;
        return;
      }

      usages.forEach(u => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-light-surface-container-low transition-colors duration-state-change';
        tr.innerHTML = `
          <td class="px-gutter-md py-3"><span class="font-mono text-mono-md font-bold text-light-on-surface whitespace-nowrap">${u.plate || '-'}</span></td>
          <td class="px-gutter-md py-3"><span class="mc-cell-scroll font-body text-body-md text-light-on-surface" title="${escapeHtml(u.partName || u.partCode || '-')}">${escapeHtml(u.partName || u.partCode || '-')}</span></td>
          <td class="px-gutter-md py-3"><span class="mc-cell-scroll font-label text-label-sm px-2 py-0.5 rounded bg-light-surface-container text-light-on-surface-variant" title="${escapeHtml(u.service || 'Mantenimiento')}">${escapeHtml(u.service || 'Mantenimiento')}</span></td>
          <td class="px-gutter-md py-3 font-mono text-mono-md tabular-nums whitespace-nowrap">${u.qty || 1} und.</td>
          <td class="px-gutter-md py-3 font-body text-body-sm text-light-outline tabular-nums whitespace-nowrap">${u.date || '-'}</td>
          <td class="px-gutter-md py-3 text-right font-mono text-mono-md font-semibold text-light-on-surface tabular-nums whitespace-nowrap">$ ${(u.total || 0).toLocaleString('es-CO')}</td>
        `;
        usageBody.appendChild(tr);
      });
    }

    const partUsageForm = document.getElementById('part-usage-form');
    if (partUsageForm) {
      partUsageForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const plate = document.getElementById('usage-plate')?.value || '';
        const partKey = document.getElementById('usage-part')?.value || '';
        const qtyRaw = Number(document.getElementById('usage-qty')?.value);
        const qty = Number.isFinite(qtyRaw) ? Math.floor(qtyRaw) : 0;
        if (qty <= 0) {
          alert('Por favor ingresa una cantidad válida mayor a 0.');
          return;
        }

        if (!plate) {
          alert('Por favor selecciona la placa del motocarro.');
          return;
        }
        if (!partKey) {
          alert('Por favor selecciona un repuesto del inventario.');
          return;
        }

        const parts = MotoData.getSpareParts ? MotoData.getSpareParts() : [];
        const partObj = parts.find(p => (p.code || p.name) === partKey) || {};
        const availStock = Number(partObj.stock ?? 0);
        if (partObj.name && availStock <= 0) {
          alert(`El repuesto "${partObj.name}" tiene stock en 0. Ingresa más unidades en Inventario.`);
          return;
        }
        if (partObj.name && qty > availStock) {
          alert(`Solo hay ${availStock} unidad(es) disponible(s) de "${partObj.name}".`);
          return;
        }

        const res = MotoData.addPartUsage({
          plate: plate,
          partCode: partObj.code || partKey,
          partName: partObj.name || partKey,
          service: partObj.category || 'Consumo taller',
          qty: qty,
          unitPrice: Number(partObj.unitPrice ?? partObj.price ?? 0),
          date: getTodayISO()
        });

        if (res && res.success) {
          partUsageForm.reset();
          const qtyInput = document.getElementById('usage-qty');
          if (qtyInput) qtyInput.value = '1';
          if (typeof populateDynamicSelects === 'function') populateDynamicSelects();
          renderUsageTable();
          renderStockTable();
          alert(`Uso de ${qty} und. de "${partObj.name || partKey}" descontado para el motocarro ${plate}.`);
        } else {
          alert('⚠️ ' + (res?.message || 'No se pudo registrar el uso del repuesto.'));
        }
      });
    }

    // Modal Ingresar / Editar Repuesto + Categorías y Subcategorías dinámicas
    const partModal = document.getElementById('spare-part-modal');
    const spCatSelect = document.getElementById('sp-category');
    const spSubcatSelect = document.getElementById('sp-subcategory');
    const spNewCatBox = document.getElementById('sp-new-cat-box');
    const spNewCatInput = document.getElementById('sp-new-cat-input');
    const spNewSubcatBox = document.getElementById('sp-new-subcat-box');
    const spNewSubcatInput = document.getElementById('sp-new-subcat-input');

    function populateSparePartCategoriesUI(selectedCat = '', selectedSubcat = '') {
      if (!spCatSelect) return;
      const map = MotoData.getSparePartCategories ? MotoData.getSparePartCategories() : {};
      const cats = Object.keys(map);
      // Asegurar que categorías heredadas (ej. "Motor", "Eléctrico") también se preserven al editar
      if (selectedCat && !cats.some(c => c.toLowerCase() === selectedCat.toLowerCase())) {
        cats.unshift(selectedCat);
      }
      const prevCat = selectedCat || spCatSelect.value || cats[0] || '';
      spCatSelect.innerHTML = '';
      cats.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = c;
        spCatSelect.appendChild(opt);
      });
      const matchedCat = cats.find(c => c.toLowerCase() === prevCat.toLowerCase()) || cats[0] || '';
      if (matchedCat) spCatSelect.value = matchedCat;
      populateSparePartSubcategoriesUI(matchedCat, selectedSubcat);
    }

    function populateSparePartSubcategoriesUI(catName, selectedSubcat = '') {
      if (!spSubcatSelect) return;
      const map = MotoData.getSparePartCategories ? MotoData.getSparePartCategories() : {};
      const key = Object.keys(map).find(k => k.toLowerCase() === String(catName || '').toLowerCase());
      const subs = key ? [...map[key]] : [];
      if (selectedSubcat && !subs.some(s => s.toLowerCase() === selectedSubcat.toLowerCase())) {
        subs.unshift(selectedSubcat);
      }
      spSubcatSelect.innerHTML = '<option value="">-- Sin subcategoría --</option>';
      subs.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s;
        opt.textContent = s;
        spSubcatSelect.appendChild(opt);
      });
      if (selectedSubcat) {
        const m = subs.find(s => s.toLowerCase() === selectedSubcat.toLowerCase());
        spSubcatSelect.value = m || selectedSubcat;
      }
    }

    spCatSelect?.addEventListener('change', () => {
      populateSparePartSubcategoriesUI(spCatSelect.value, '');
    });

    document.getElementById('btn-toggle-new-sp-cat')?.addEventListener('click', () => {
      if (!spNewCatBox) return;
      const hidden = spNewCatBox.classList.contains('hidden');
      spNewCatBox.classList.toggle('hidden', !hidden);
      spNewCatBox.classList.toggle('flex', hidden);
      if (hidden) spNewCatInput?.focus();
    });

    document.getElementById('btn-save-new-sp-cat')?.addEventListener('click', () => {
      const val = (spNewCatInput?.value || '').trim();
      if (!val) {
        alert('Escribe el nombre de la nueva categoría.');
        spNewCatInput?.focus();
        return;
      }
      const res = MotoData.addSparePartCategory ? MotoData.addSparePartCategory(val, '') : { success: true, category: val };
      if (!res || !res.success) {
        alert('⚠️ ' + (res?.message || 'No se pudo agregar la categoría.'));
        return;
      }
      if (spNewCatInput) spNewCatInput.value = '';
      spNewCatBox?.classList.add('hidden');
      spNewCatBox?.classList.remove('flex');
      populateSparePartCategoriesUI(res.category || val, '');
    });

    document.getElementById('btn-toggle-new-sp-subcat')?.addEventListener('click', () => {
      if (!spNewSubcatBox) return;
      const hidden = spNewSubcatBox.classList.contains('hidden');
      spNewSubcatBox.classList.toggle('hidden', !hidden);
      spNewSubcatBox.classList.toggle('flex', hidden);
      if (hidden) spNewSubcatInput?.focus();
    });

    document.getElementById('btn-save-new-sp-subcat')?.addEventListener('click', () => {
      const cat = spCatSelect?.value || '';
      const val = (spNewSubcatInput?.value || '').trim();
      if (!cat) {
        alert('Selecciona primero una categoría.');
        return;
      }
      if (!val) {
        alert('Escribe el nombre de la nueva subcategoría (ej. Luces, Sensores, Arranque).');
        spNewSubcatInput?.focus();
        return;
      }
      const res = MotoData.addSparePartCategory ? MotoData.addSparePartCategory(cat, val) : { success: true, category: cat, subcategory: val };
      if (!res || !res.success) {
        alert('⚠️ ' + (res?.message || 'No se pudo agregar la subcategoría.'));
        return;
      }
      if (spNewSubcatInput) spNewSubcatInput.value = '';
      spNewSubcatBox?.classList.add('hidden');
      spNewSubcatBox?.classList.remove('flex');
      populateSparePartCategoriesUI(res.category || cat, res.subcategory || val);
    });

    function togglePartModal(show, editPart = null) {
      if (!partModal) return;
      partModal.classList.toggle('hidden', !show);
      partModal.classList.toggle('flex', show);
      if (show) {
        if (typeof populateDynamicSelects === 'function') populateDynamicSelects();
        const editKeyInp = document.getElementById('sp-edit-key');
        const titleEl = document.getElementById('sp-modal-title');
        const subEl = document.getElementById('sp-modal-subtitle');
        const originWrap = document.getElementById('sp-origin-wrap');
        const qtyLabel = document.getElementById('sp-qty-label');
        const submitBtn = document.getElementById('sp-submit-btn');
        const accountBox = document.getElementById('sp-account-container');
        const noticeBox = document.getElementById('sp-initial-notice');

        spNewCatBox?.classList.add('hidden');
        spNewCatBox?.classList.remove('flex');
        spNewSubcatBox?.classList.add('hidden');
        spNewSubcatBox?.classList.remove('flex');

        if (editPart) {
          if (editKeyInp) editKeyInp.value = editPart.code || editPart.name || '';
          if (titleEl) titleEl.textContent = 'Editar Repuesto';
          if (subEl) subEl.textContent = 'Actualiza número de parte, categoría, subcategoría, stock o costo';
          if (originWrap) originWrap.classList.add('hidden');
          if (accountBox) accountBox.classList.add('hidden');
          if (noticeBox) noticeBox.classList.add('hidden');
          if (qtyLabel) qtyLabel.textContent = 'Stock actual *';
          if (submitBtn) submitBtn.textContent = 'Guardar Cambios';

          const nameInp = document.getElementById('sp-name');
          const codeInp = document.getElementById('sp-code');
          const supInp = document.getElementById('sp-supplier');
          const qtyInp = document.getElementById('sp-qty');
          const priceInp = document.getElementById('sp-price');
          const minInp = document.getElementById('sp-min-stock');
          if (nameInp) nameInp.value = editPart.name || '';
          if (codeInp) codeInp.value = editPart.code || '';
          if (supInp) supInp.value = editPart.supplier || '';
          if (qtyInp) qtyInp.value = editPart.stock !== undefined ? editPart.stock : (editPart.qty || 0);
          if (priceInp) priceInp.value = editPart.unitPrice !== undefined ? editPart.unitPrice : (editPart.price || 0);
          if (minInp) minInp.value = editPart.minStock !== undefined ? editPart.minStock : (editPart.min || 1);
          populateSparePartCategoriesUI(editPart.category || '', editPart.subcategory || '');
        } else {
          if (editKeyInp) editKeyInp.value = '';
          if (partForm) partForm.reset();
          const spIni = document.getElementById('sp-tipo-inicial');
          if (spIni) spIni.checked = true;
          if (titleEl) titleEl.textContent = 'Ingresar Repuesto a Stock';
          if (subEl) subEl.textContent = 'Alta de inventario y registro de egreso contable';
          if (originWrap) originWrap.classList.remove('hidden');
          if (qtyLabel) qtyLabel.textContent = 'Cantidad a ingresar *';
          if (submitBtn) submitBtn.textContent = 'Guardar en Inventario';
          populateSparePartCategoriesUI('', '');
          updateSpAccountState();
        }
      }
    }

    function updateSpAccountState() {
      const editKey = document.getElementById('sp-edit-key')?.value || '';
      if (editKey) return;
      const isCompra = document.getElementById('sp-tipo-compra')?.checked;
      const accountBox = document.getElementById('sp-account-container');
      const noticeBox = document.getElementById('sp-initial-notice');
      if (accountBox) accountBox.classList.toggle('hidden', !isCompra);
      if (noticeBox) noticeBox.classList.toggle('hidden', isCompra);
    }

    document.getElementById('sp-tipo-inicial')?.addEventListener('change', updateSpAccountState);
    document.getElementById('sp-tipo-compra')?.addEventListener('change', updateSpAccountState);

    // Conectar los botones que abren el modal de repuestos
    document.querySelectorAll('#open-part-modal-btn, .btn-open-spare-modal').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        togglePartModal(true, null);
      });
    });
    ['close-spare-part-modal-btn', 'close-part-modal-btn'].forEach(id => {
      document.getElementById(id)?.addEventListener('click', () => togglePartModal(false));
    });
    ['cancel-spare-part-btn', 'cancel-part-btn'].forEach(id => {
      document.getElementById(id)?.addEventListener('click', () => togglePartModal(false));
    });

    const partForm = document.getElementById('spare-part-form');
    if (partForm) {
      partForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const editKey = (document.getElementById('sp-edit-key')?.value || '').trim();
        const rawCode = (document.getElementById('sp-code') || document.getElementById('part-code'))?.value.trim() || '';
        const name = (document.getElementById('sp-name') || document.getElementById('part-name'))?.value.trim();
        if (!name) {
          alert('Por favor ingresa el nombre del repuesto.');
          return;
        }

        const category = (document.getElementById('sp-category') || document.getElementById('part-category'))?.value || 'Sistema Eléctrico';
        const subcategory = document.getElementById('sp-subcategory')?.value || '';
        const supplier = document.getElementById('sp-supplier')?.value.trim() || '';
        const qty = Number((document.getElementById('sp-qty') || document.getElementById('part-stock'))?.value || 0);
        const minStock = Number((document.getElementById('sp-min-stock') || document.getElementById('part-min'))?.value || 0);
        const unitPrice = Number((document.getElementById('sp-price') || document.getElementById('part-price'))?.value || 0);

        if (editKey) {
          if (!Number.isFinite(qty) || qty < 0) {
            alert('El stock no puede ser negativo.');
            return;
          }
          if (!Number.isFinite(minStock) || minStock < 0) {
            alert('El stock mínimo no puede ser negativo.');
            return;
          }
          if (!Number.isFinite(unitPrice) || unitPrice < 0) {
            alert('El precio unitario no puede ser negativo.');
            return;
          }
          const res = window.MotoData.updateSparePart(editKey, {
            code: rawCode,
            name,
            category,
            subcategory,
            supplier,
            stock: qty,
            minStock,
            unitPrice
          });
          if (!res || !res.success) {
            alert('⚠️ ' + (res?.message || 'No se pudo actualizar el repuesto.'));
            return;
          }
          togglePartModal(false);
          partForm.reset();
          renderStockTable();
          alert(`¡Repuesto "${name}" actualizado correctamente!`);
          return;
        }

        if (!Number.isFinite(qty) || qty <= 0) {
          alert('Por favor ingresa una cantidad válida mayor a 0.');
          return;
        }
        if (!Number.isFinite(minStock) || minStock < 0) {
          alert('El stock mínimo no puede ser negativo.');
          return;
        }
        if (!Number.isFinite(unitPrice) || unitPrice < 0) {
          alert('El precio unitario no puede ser negativo.');
          return;
        }

        const isCompra = document.getElementById('sp-tipo-compra')?.checked;
        const account = isCompra ? (document.getElementById('sp-account')?.value || '') : '';

        if (isCompra && !account) {
          alert('Por favor selecciona la cuenta de la cual se descontará el dinero de la compra.');
          return;
        }

        const res = window.MotoData.addSparePart({
          code: rawCode,
          name,
          category,
          subcategory,
          supplier: supplier || (isCompra ? 'Proveedor' : 'Inventario Inicial'),
          qty,
          unitPrice,
          minStock,
          account,
          isInitial: !isCompra
        });
        if (!res || !res.success) {
          alert('⚠️ ' + (res?.message || 'No se pudo registrar el repuesto.'));
          return;
        }

        togglePartModal(false);
        partForm.reset();
        const spIni = document.getElementById('sp-tipo-inicial');
        if (spIni) spIni.checked = true;
        updateSpAccountState();
        renderStockTable();
        alert(isCompra 
          ? `¡Repuesto "${name}" registrado en stock y egreso de $${(qty * unitPrice).toLocaleString('es-CO')} descontado de "${account}"!`
          : `¡Repuesto "${name}" agregado como Inventario Inicial (${qty} und.) sin descontar de ninguna cuenta!`
        );
      });
    }

    // Modal Nuevo / Editar Tipo de Mantenimiento
    const maintTypeModal = document.getElementById('new-maint-type-modal');

    document.getElementById('btn-open-new-maint-type')?.addEventListener('click', () => toggleMaintTypeModal(true, null));
    document.getElementById('close-maint-type-modal-btn')?.addEventListener('click', () => toggleMaintTypeModal(false));
    document.getElementById('cancel-maint-type-btn')?.addEventListener('click', () => toggleMaintTypeModal(false));

    // Botones rápidos de días (chips) en Nuevo Tipo de Mantenimiento
    document.querySelectorAll('.mt-chip-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const daysInput = document.getElementById('mt-freq-days');
        const ctrlSelect = document.getElementById('mt-control-type');
        if (daysInput && btn.dataset.days) daysInput.value = btn.dataset.days;
        if (ctrlSelect) ctrlSelect.value = 'dias';
      });
    });

    const mtClassSel = document.getElementById('mt-classification');
    const mtCtrlSel = document.getElementById('mt-control-type');
    const mtFreqWrap = document.getElementById('mt-freq-row-wrap');
    const mtNoCtrlNote = document.getElementById('mt-no-control-note');

    function syncMaintTypeControlUI(fromClassChange = false) {
      const isCorr = String(mtClassSel?.value || '').toLowerCase().includes('correctivo');
      if (fromClassChange && mtCtrlSel) {
        mtCtrlSel.value = isCorr ? 'none' : 'dias';
      }
      const noControl = isCorr || (mtCtrlSel?.value === 'none');
      if (mtFreqWrap) mtFreqWrap.classList.toggle('hidden', noControl);
      if (mtNoCtrlNote) mtNoCtrlNote.classList.toggle('hidden', !noControl);
    }

    mtClassSel?.addEventListener('change', () => syncMaintTypeControlUI(true));
    mtCtrlSel?.addEventListener('change', () => syncMaintTypeControlUI(false));
    syncMaintTypeControlUI(false);

    function toggleMaintTypeModal(show, editTypeObj = null) {
      if (!maintTypeModal) return;
      const idInp = document.getElementById('mt-edit-id');
      const titleEl = document.getElementById('mt-modal-title');
      const subEl = document.getElementById('mt-modal-subtitle');
      const submitBtn = document.getElementById('mt-submit-btn');
      const nameInp = document.getElementById('mt-name');
      const laborInp = document.getElementById('mt-labor');
      const descInp = document.getElementById('mt-desc');
      const daysInp = document.getElementById('mt-freq-days');
      const kmInp = document.getElementById('mt-freq');

      if (show) {
        if (editTypeObj) {
          if (idInp) idInp.value = editTypeObj.id || '';
          if (titleEl) titleEl.textContent = 'Editar Tipo de Mantenimiento';
          if (subEl) subEl.textContent = 'Corrige nombre, clasificación, tiempos o descripción del servicio';
          if (submitBtn) submitBtn.textContent = 'Guardar Cambios';
          if (nameInp) nameInp.value = editTypeObj.name || '';
          if (mtClassSel) mtClassSel.value = editTypeObj.classification || 'Preventivo';
          const isCorr = String(editTypeObj.classification || '').toLowerCase().includes('correctivo');
          if (mtCtrlSel) mtCtrlSel.value = isCorr ? 'none' : (editTypeObj.controlType || 'dias');
          if (daysInp) daysInp.value = isCorr ? 0 : (editTypeObj.frequencyDays || 30);
          if (kmInp) kmInp.value = isCorr ? 0 : (editTypeObj.frequencyKm || 3000);
          if (laborInp) laborInp.value = Number(editTypeObj.estLabor || 0);
          if (descInp) descInp.value = editTypeObj.desc || '';
          syncMaintTypeControlUI(false);
        } else {
          if (idInp) idInp.value = '';
          if (titleEl) titleEl.textContent = 'Nuevo Tipo de Mantenimiento';
          if (subEl) subEl.textContent = 'Configura un servicio preventivo o correctivo para tu flota';
          if (submitBtn) submitBtn.textContent = 'Crear Tipo de Servicio';
          maintTypeForm?.reset();
          syncMaintTypeControlUI(true);
        }
      }
      maintTypeModal.classList.toggle('hidden', !show);
      maintTypeModal.classList.toggle('flex', show);
    }

    const maintTypeForm = document.getElementById('new-maint-type-form');
    if (maintTypeForm) {
      maintTypeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const editId = document.getElementById('mt-edit-id')?.value.trim() || '';
        const name = document.getElementById('mt-name')?.value.trim();
        if (!name) {
          alert('⚠️ Por favor ingresa el nombre del tipo de mantenimiento.');
          return;
        }
        const classification = document.getElementById('mt-classification')?.value || 'Preventivo';
        const isCorr = classification.toLowerCase().includes('correctivo');
        const controlType = isCorr ? 'none' : (document.getElementById('mt-control-type')?.value || 'dias');
        const frequencyDays = (isCorr || controlType === 'none') ? 0 : Number(document.getElementById('mt-freq-days')?.value || 30);
        const frequencyKm = (isCorr || controlType === 'none') ? 0 : Number(document.getElementById('mt-freq')?.value || 3000);
        const estLabor = Number(document.getElementById('mt-labor')?.value || 0);
        const desc = document.getElementById('mt-desc')?.value.trim();

        const res = editId
          ? MotoData.updateMaintenanceType(editId, { name, classification, controlType, frequencyDays, frequencyKm, estLabor, desc })
          : MotoData.addMaintenanceType({ name, classification, controlType, frequencyDays, frequencyKm, estLabor, desc });
        if (!res || !res.success) {
          alert('⚠️ ' + (res?.message || 'No se pudo guardar el tipo de mantenimiento.'));
          return;
        }
        toggleMaintTypeModal(false);
        maintTypeForm.reset();
        syncMaintTypeControlUI(true);
        const ctrlMsg = controlType === 'none'
          ? 'Correctivo — sin tiempo de control'
          : (controlType === 'dias' ? `${frequencyDays} días` : `${frequencyKm} km`);
        alert(editId
          ? `Servicio "${name}" actualizado exitosamente (${ctrlMsg}).`
          : `¡Nuevo tipo de mantenimiento "${name}" configurado exitosamente (${ctrlMsg})!`);
        window.dispatchEvent(new CustomEvent('motocontrol-data-updated'));
      });
    }

    // Modal Configuración de Frecuencias de Mantenimiento (Días / Km)
    const intervalsModal = document.getElementById('intervals-config-modal');
    const intervalsList = document.getElementById('intervals-types-list');

    function toggleIntervalsModal(show) {
      if (!intervalsModal) return;
      if (show) {
        renderIntervalsConfigList();
        intervalsModal.classList.remove('hidden');
        intervalsModal.classList.add('flex');
      } else {
        intervalsModal.classList.add('hidden');
        intervalsModal.classList.remove('flex');
      }
    }

    function renderIntervalsConfigList() {
      if (!intervalsList) return;
      const allTypes = MotoData.getMaintenanceTypes ? MotoData.getMaintenanceTypes() : [];
      const prevTypes = allTypes.filter(t => !String(t.classification || '').toLowerCase().includes('correctivo') && t.controlType !== 'none');
      const corrTypes = allTypes.filter(t => String(t.classification || '').toLowerCase().includes('correctivo') || t.controlType === 'none');
      intervalsList.innerHTML = '';

      if (allTypes.length === 0) {
        intervalsList.innerHTML = '<div class="p-4 text-center text-sm text-light-on-surface-variant font-body">No hay tipos de mantenimiento configurados.</div>';
        return;
      }

      prevTypes.forEach(t => {
        const item = document.createElement('div');
        item.className = 'p-3.5 bg-light-surface flex flex-col gap-2.5 hover:bg-light-surface-container-low transition-colors';
        item.dataset.typeId = t.id;

        const isDays = (t.controlType || 'dias') === 'dias';

        item.innerHTML = `
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 class="font-label text-label-md font-bold text-light-on-surface">${escapeHtml(t.name)}</h4>
              <p class="font-body text-body-xs text-light-on-surface-variant">${escapeHtml(t.desc || '')}</p>
            </div>
            <div class="inline-flex items-center gap-1.5">
              <span class="text-xs px-2.5 py-0.5 rounded font-label font-semibold bg-success-container text-on-success-container">Preventivo</span>
              <button type="button" class="btn-edit-mtype inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-label font-semibold text-light-primary hover:bg-light-primary/10 transition" data-id="${escapeHtml(t.id)}">
                <img src="assets/icons/editar.png?v=8" alt="" aria-hidden="true" class="w-3.5 h-3.5 mc-icon-img"/> Editar
              </button>
              <button type="button" class="btn-del-mtype inline-flex items-center p-1 rounded-lg text-red-500 hover:bg-red-50 transition" data-id="${escapeHtml(t.id)}" data-name="${escapeHtml(t.name)}" title="Eliminar tipo de servicio">
                <img src="assets/icons/eliminar.png?v=8" alt="" aria-hidden="true" class="w-3.5 h-3.5 mc-icon-img"/>
              </button>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center pt-2 border-t border-light-outline-variant/60">
            <div class="sm:col-span-4 flex items-center gap-2">
              <label class="text-xs font-semibold text-light-on-surface whitespace-nowrap">Controlar por:</label>
              <select class="type-ctrl-select w-full rounded border border-light-outline-variant bg-light-surface text-xs px-2 py-1.5 font-label focus:border-light-primary">
                <option value="dias" ${isDays ? 'selected' : ''}>📅 Por Días</option>
                <option value="km" ${!isDays ? 'selected' : ''}>⚡ Por Kilómetros (Km)</option>
              </select>
            </div>
            <div class="sm:col-span-4 flex items-center gap-1.5">
              <label class="text-xs font-semibold text-light-primary whitespace-nowrap">Días:</label>
              <input type="number" min="1" max="730" value="${t.frequencyDays || 30}" class="type-days-input w-24 rounded border-2 border-light-primary bg-light-surface px-2.5 py-1 text-xs font-mono font-bold text-light-on-surface focus:ring-1 focus:ring-light-primary" />
              <span class="text-xs text-light-outline">días</span>
            </div>
            <div class="sm:col-span-4 flex items-center gap-1.5">
              <label class="text-xs text-light-outline whitespace-nowrap">O en Km:</label>
              <input type="number" min="100" max="100000" step="500" value="${t.frequencyKm || 3000}" class="type-km-input w-28 rounded border border-light-outline-variant bg-light-surface px-2.5 py-1 text-xs font-mono text-light-on-surface" />
              <span class="text-xs text-light-outline">km</span>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-1.5 pt-1">
            <span class="text-[11px] text-light-on-surface-variant font-medium">Ajustes directos:</span>
            <button type="button" class="chip-interval-day px-2 py-0.5 rounded text-[11px] font-label font-semibold border border-light-outline-variant hover:bg-light-secondary-container/40" data-val="25">25 d</button>
            <button type="button" class="chip-interval-day px-2 py-0.5 rounded text-[11px] font-label font-semibold border border-light-outline-variant hover:bg-light-secondary-container/40" data-val="30">30 d (Aceite)</button>
            <button type="button" class="chip-interval-day px-2 py-0.5 rounded text-[11px] font-label font-semibold border border-light-outline-variant hover:bg-light-secondary-container/40" data-val="60">60 d (Frenos)</button>
            <button type="button" class="chip-interval-day px-2 py-0.5 rounded text-[11px] font-label font-semibold border border-light-outline-variant hover:bg-light-secondary-container/40" data-val="90">90 d (General)</button>
            <button type="button" class="chip-interval-day px-2 py-0.5 rounded text-[11px] font-label font-semibold border border-light-outline-variant hover:bg-light-secondary-container/40" data-val="180">180 d (Cadena)</button>
            <button type="button" class="chip-interval-day px-2 py-0.5 rounded text-[11px] font-label font-bold border border-light-primary text-light-primary hover:bg-light-primary/10" data-val="365">365 d (1 año / Llantas)</button>
          </div>
        `;

        item.querySelectorAll('.chip-interval-day').forEach(chip => {
          chip.addEventListener('click', () => {
            const daysInput = item.querySelector('.type-days-input');
            const ctrlSelect = item.querySelector('.type-ctrl-select');
            if (daysInput && chip.dataset.val) daysInput.value = chip.dataset.val;
            if (ctrlSelect) ctrlSelect.value = 'dias';
          });
        });

        intervalsList.appendChild(item);
      });

      if (corrTypes.length > 0) {
        const header = document.createElement('div');
        header.className = 'px-3.5 py-2 bg-amber-50/80 text-xs font-label font-bold text-amber-900 flex items-center justify-between';
        header.innerHTML = `<span>Servicios Correctivos (${corrTypes.length}) — Sin tiempo de control</span><span class="font-normal text-[11px]">Fallas imprevistas</span>`;
        intervalsList.appendChild(header);

        corrTypes.forEach(t => {
          const item = document.createElement('div');
          item.className = 'p-3 bg-white flex flex-wrap items-center justify-between gap-2 hover:bg-light-surface-container-low transition-colors';
          item.innerHTML = `
            <div>
              <h4 class="font-label text-label-md font-bold text-light-on-surface">${escapeHtml(t.name)}</h4>
              <p class="font-body text-body-xs text-light-on-surface-variant">${escapeHtml(t.desc || 'Correctivo sin tiempo de control')}</p>
            </div>
            <div class="inline-flex items-center gap-1.5">
              <span class="text-xs px-2.5 py-0.5 rounded font-label font-semibold bg-warning-container text-on-warning-container">Correctivo · No aplica</span>
              <button type="button" class="btn-edit-mtype inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-label font-semibold text-light-primary hover:bg-light-primary/10 transition" data-id="${escapeHtml(t.id)}">
                <img src="assets/icons/editar.png?v=8" alt="" aria-hidden="true" class="w-3.5 h-3.5 mc-icon-img"/> Editar
              </button>
              <button type="button" class="btn-del-mtype inline-flex items-center p-1 rounded-lg text-red-500 hover:bg-red-50 transition" data-id="${escapeHtml(t.id)}" data-name="${escapeHtml(t.name)}" title="Eliminar tipo de servicio">
                <img src="assets/icons/eliminar.png?v=8" alt="" aria-hidden="true" class="w-3.5 h-3.5 mc-icon-img"/>
              </button>
            </div>
          `;
          intervalsList.appendChild(item);
        });
      }

      intervalsList.querySelectorAll('.btn-edit-mtype').forEach(btn => {
        btn.addEventListener('click', () => {
          const found = allTypes.find(x => x.id === btn.dataset.id);
          if (found) {
            toggleIntervalsModal(false);
            toggleMaintTypeModal(true, found);
          }
        });
      });

      intervalsList.querySelectorAll('.btn-del-mtype').forEach(btn => {
        btn.addEventListener('click', async () => {
          const name = btn.dataset.name || 'este servicio';
          if (!(await showMotoConfirm(`¿Seguro que deseas eliminar el tipo de mantenimiento "${name}"?`, { title: 'Eliminar tipo de servicio' }))) return;
          const res = MotoData.deleteMaintenanceType ? MotoData.deleteMaintenanceType(btn.dataset.id) : { success: false, message: 'No disponible.' };
          if (!res.success) { alert('⚠️ ' + res.message); return; }
          renderIntervalsConfigList();
          window.dispatchEvent(new CustomEvent('motocontrol-data-updated'));
          showMotoToast(`Servicio "${name}" eliminado correctamente.`, 'success');
        });
      });
    }

    document.getElementById('btn-open-intervals-config')?.addEventListener('click', () => toggleIntervalsModal(true));
    document.getElementById('btn-open-intervals-from-form')?.addEventListener('click', () => toggleIntervalsModal(true));
    document.getElementById('close-intervals-modal-btn')?.addEventListener('click', () => toggleIntervalsModal(false));

    document.getElementById('btn-add-type-from-intervals')?.addEventListener('click', () => {
      toggleIntervalsModal(false);
      toggleMaintTypeModal(true);
    });

    document.getElementById('btn-save-all-intervals')?.addEventListener('click', () => {
      if (!intervalsList) return;
      const items = intervalsList.querySelectorAll('[data-type-id]');
      let failedMsg = '';
      items.forEach(item => {
        if (failedMsg) return;
        const id = item.dataset.typeId;
        const ctrl = item.querySelector('.type-ctrl-select')?.value || 'dias';
        const days = Number(item.querySelector('.type-days-input')?.value || 30);
        const km = Number(item.querySelector('.type-km-input')?.value || 3000);
        const res = MotoData.updateMaintenanceType(id, {
          controlType: ctrl,
          frequencyDays: days,
          frequencyKm: km
        });
        if (!res || !res.success) failedMsg = res?.message || 'No tienes permiso para editar frecuencias.';
      });
      if (failedMsg) {
        alert('⚠️ ' + failedMsg);
        return;
      }
      toggleIntervalsModal(false);
      alert('✅ ¡Frecuencias de mantenimiento actualizadas con éxito!');
      window.dispatchEvent(new CustomEvent('motocontrol-data-updated'));
    });

    // Modal Mantenimiento con auto-carga de placa por conductor y color + Modo Edición
    const maintModal = document.getElementById('maint-modal');
    const maintModalTypeSel = document.getElementById('maint-modal-type');
    const maintModalStatusWrap = document.getElementById('maint-modal-status-wrap');
    const maintModalRemindersWrap = document.getElementById('maint-modal-reminders-wrap');
    const syncMaintModalStatusVisibility = () => {
      if (!maintModalTypeSel) return;
      const isCorr = String(maintModalTypeSel.value || '').toLowerCase().includes('correctivo');
      if (maintModalStatusWrap) maintModalStatusWrap.classList.toggle('hidden', !isCorr);
      if (maintModalRemindersWrap) maintModalRemindersWrap.classList.toggle('hidden', isCorr);
    };
    if (maintModalTypeSel) {
      maintModalTypeSel.addEventListener('change', syncMaintModalStatusVisibility);
    }

    function toggleMaintModal(show, editOrderId = '') {
      if (!maintModal) return;
      if (show) {
        if (typeof populateDynamicSelects === 'function') populateDynamicSelects();
        const idInp = document.getElementById('maint-modal-id');
        const titleEl = document.getElementById('maint-modal-title');
        const submitBtn = document.getElementById('submit-maint-modal-btn');
        const descInp = document.getElementById('maint-modal-desc');
        const dateInp = document.getElementById('maint-modal-date');
        const costInp = document.getElementById('maint-modal-cost');
        const statusSel = document.getElementById('maint-modal-status');

        const orders = MotoData.getMaintenanceOrders ? MotoData.getMaintenanceOrders() : [];
        const existing = editOrderId ? orders.find(o => o.id === editOrderId) : null;

        if (existing) {
          if (idInp) idInp.value = existing.id;
          if (titleEl) titleEl.textContent = 'Editar mantenimiento';
          if (submitBtn) submitBtn.textContent = 'Guardar cambios';
          if (maintModalTypeSel) maintModalTypeSel.value = existing.type || 'Preventivo';
          if (descInp) descInp.value = existing.desc || '';
          if (dateInp) dateInp.value = existing.nextDate || existing.date || getTodayISO();
          if (costInp) costInp.value = Number(existing.cost || 0);
          if (statusSel) statusSel.value = existing.status === 'done' ? 'done' : 'workshop';
          setReminderDays('maint-modal-reminders-group', existing.reminderDays || [15, 7, 1]);
          syncVehicleCascadeByPlate({
            driverSelectId: 'maint-modal-driver',
            colorSelectId: 'maint-modal-color',
            plateSelectId: 'maint-modal-plate',
            badgeId: 'maint-modal-auto-badge',
            plate: existing.plate
          });
        } else {
          if (idInp) idInp.value = '';
          if (titleEl) titleEl.textContent = 'Programar mantenimiento';
          if (submitBtn) submitBtn.textContent = 'Guardar orden';
          if (maintModalTypeSel) maintModalTypeSel.value = 'Preventivo';
          if (descInp) descInp.value = '';
          if (dateInp) dateInp.value = getTodayISO();
          if (costInp) costInp.value = 0;
          if (statusSel) statusSel.value = 'done';
          setReminderDays('maint-modal-reminders-group', [15, 7, 1]);
        }
        syncMaintModalStatusVisibility();
      }
      maintModal.classList.toggle('hidden', !show);
      maintModal.classList.toggle('flex', show);
    }

    document.getElementById('open-maint-modal-btn')?.addEventListener('click', () => toggleMaintModal(true));
    document.getElementById('close-maint-modal-btn')?.addEventListener('click', () => toggleMaintModal(false));
    document.getElementById('cancel-maint-btn')?.addEventListener('click', () => toggleMaintModal(false));

    setupVehicleAutoFiller({
      driverSelectId: 'maint-modal-driver',
      colorSelectId: 'maint-modal-color',
      plateSelectId: 'maint-modal-plate',
      badgeId: 'maint-modal-auto-badge'
    });

    const maintForm = document.getElementById('maint-form');
    if (maintForm) {
      maintForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const editId = document.getElementById('maint-modal-id')?.value || '';
        const plate = document.getElementById('maint-modal-plate')?.value;
        const type = document.getElementById('maint-modal-type')?.value || 'Preventivo';
        const desc = (document.getElementById('maint-modal-desc') || maintForm.querySelector('input[type="text"]'))?.value.trim() || `Mantenimiento ${type.toLowerCase()}`;
        const dateVal = document.getElementById('maint-modal-date')?.value || getTodayISO();
        const cost = Number((document.getElementById('maint-modal-cost') || maintForm.querySelector('input[type="number"]'))?.value || 0);
        const isCorrective = String(type).toLowerCase().includes('correctivo');
        const statusVal = isCorrective
          ? (document.getElementById('maint-modal-status')?.value || 'done')
          : 'valid';
        const reminderDays = getReminderDays('maint-modal-reminders-group', [15, 7, 1]);

        if (!plate) {
          alert('⚠️ Por favor selecciona la placa del motocarro.');
          return;
        }
        if (!Number.isFinite(cost) || cost < 0) {
          alert('⚠️ El costo estimado debe ser un número mayor o igual a 0.');
          return;
        }

        const vehicles = MotoData.getVehicles ? MotoData.getVehicles() : [];
        const v = vehicles.find(veh => veh.plate === plate) || {};

        let res = null;
        if (editId && MotoData.updateMaintenanceOrder) {
          res = MotoData.updateMaintenanceOrder(editId, {
            plate: plate,
            driver: v.driver || 'Conductor',
            cost: cost,
            desc: desc,
            type: type,
            nextDate: isCorrective ? '' : dateVal,
            date: isCorrective ? dateVal : (MotoData.getMaintenanceOrders().find(o => o.id === editId)?.date || getTodayISO()),
            status: statusVal,
            reminderDays: reminderDays
          });
        } else {
          res = MotoData.addMaintenanceOrder({
            plate: plate,
            driver: v.driver || 'Conductor',
            cost: cost,
            desc: desc,
            type: type,
            date: getTodayISO(),
            nextDate: isCorrective ? '' : dateVal,
            status: statusVal,
            reminderDays: reminderDays
          });
        }
        if (!res || !res.success) {
          alert('⚠️ ' + (res?.message || 'No se pudo guardar la orden de mantenimiento.'));
          return;
        }

        toggleMaintModal(false);
        maintForm.reset();
        renderOrdersTable();
        alert(editId ? `Mantenimiento de ${plate} actualizado con éxito.` : `Orden de mantenimiento guardada para ${plate}.`);
      });
    }

    // =========================================================================
    // PESTAÑA 3: REPORTES DE NOVEDADES POR EQUIPO (CHECKLIST + CÓDIGO + CIERRE)
    // =========================================================================
    let reportStatusFilter = 'all';
    const reportsPlateFilter = document.getElementById('reports-plate-filter');
    const reportsListContainer = document.getElementById('reports-list-container');

    function populateReportsPlateSelects() {
      const vehicles = (MotoData.getVehicles ? MotoData.getVehicles() : []).filter(v => v.status !== 'sold');
      if (reportsPlateFilter) {
        const prev = reportsPlateFilter.value || 'all';
        reportsPlateFilter.innerHTML = '<option value="all">Todos los equipos</option>';
        vehicles.forEach(v => {
          const opt = document.createElement('option');
          opt.value = v.plate;
          opt.textContent = `${v.plate}${v.driver && v.driver !== 'Sin conductor' ? ' · ' + v.driver : ''}`;
          reportsPlateFilter.appendChild(opt);
        });
        reportsPlateFilter.value = Array.from(reportsPlateFilter.options).some(o => o.value === prev) ? prev : 'all';
      }
      const repPlateSel = document.getElementById('rep-plate');
      if (repPlateSel) {
        const prevM = repPlateSel.value || '';
        repPlateSel.innerHTML = '<option value="">-- Seleccionar Motocarro --</option>';
        vehicles.forEach(v => {
          const opt = document.createElement('option');
          opt.value = v.plate;
          opt.textContent = `${v.plate} (${v.color || 'Azul'}${v.driver && v.driver !== 'Sin conductor' ? ' — ' + v.driver : ''})`;
          repPlateSel.appendChild(opt);
        });
        if (prevM && Array.from(repPlateSel.options).some(o => o.value === prevM)) repPlateSel.value = prevM;
      }
    }

    function renderReportsTab() {
      populateReportsPlateSelects();
      const reports = MotoData.getEquipmentReports ? MotoData.getEquipmentReports() : [];
      const openReports = reports.filter(r => r.status !== 'closed');
      const criticalReports = openReports.filter(r => (r.items || []).some(it => !it.solved && it.severity === 'critical'));

      const allEl = document.getElementById('count-reports-all');
      const openEl = document.getElementById('count-reports-open');
      const critEl = document.getElementById('count-reports-critical');
      const badgeTab = document.getElementById('badge-open-reports-tab');
      if (allEl) allEl.textContent = reports.length;
      if (openEl) openEl.textContent = openReports.length;
      if (critEl) critEl.textContent = criticalReports.length;
      if (badgeTab) {
        badgeTab.textContent = openReports.length;
        badgeTab.classList.toggle('hidden', openReports.length === 0);
      }

      if (!reportsListContainer) return;
      const plateVal = reportsPlateFilter ? reportsPlateFilter.value : 'all';
      const filtered = reports.filter(r => {
        if (plateVal !== 'all' && String(r.plate || '').toUpperCase() !== plateVal.toUpperCase()) return false;
        if (reportStatusFilter === 'open') return r.status !== 'closed';
        if (reportStatusFilter === 'closed') return r.status === 'closed';
        if (reportStatusFilter === 'critical') return r.status !== 'closed' && (r.items || []).some(it => !it.solved && it.severity === 'critical');
        return true;
      });

      reportsListContainer.innerHTML = '';
      if (filtered.length === 0) {
        reportsListContainer.innerHTML = `
          <div class="bg-light-surface-container-lowest border border-dashed border-light-outline-variant rounded-md p-10 text-center flex flex-col items-center gap-2">
            <i class="ti ti-clipboard-check text-[42px] text-light-outline"></i>
            <p class="font-headline text-headline-sm text-light-on-surface font-bold">No hay reportes de novedades en esta vista</p>
            <p class="text-sm text-light-on-surface-variant max-w-md">Crea un reporte cuando un conductor o mecánico detecte novedades críticas o pendientes en algún motocarro.</p>
          </div>
        `;
        return;
      }

      filtered.forEach(r => {
        const items = Array.isArray(r.items) ? r.items : [];
        const solvedCnt = items.filter(it => it.solved).length;
        const pendingCnt = items.length - solvedCnt;
        const hasCriticalPending = items.some(it => !it.solved && it.severity === 'critical');
        const isClosed = r.status === 'closed';

        const statusBadge = isClosed
          ? '<span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">✅ Cerrado</span>'
          : (hasCriticalPending
            ? '<span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800">🔴 Crítico abierto</span>'
            : '<span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">🟡 Pendiente</span>');

        const card = document.createElement('article');
        card.className = 'bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-3 shadow-xs';
        card.innerHTML = `
          <header class="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant pb-2.5">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono text-sm font-bold px-2.5 py-0.5 rounded bg-light-primary text-light-on-primary">${escapeHtml(r.code)}</span>
              <span class="font-mono text-sm font-bold text-light-on-surface">${escapeHtml(r.plate)}</span>
              <span class="text-xs text-light-on-surface-variant">· ${escapeHtml(r.driver || 'Sin conductor')}</span>
              <span class="text-xs font-mono text-light-outline">· ${escapeHtml(r.date || '-')}</span>
              ${statusBadge}
              ${r.parentReportCode ? `<span class="text-[11px] font-mono px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">Pendiente de ${escapeHtml(r.parentReportCode)}</span>` : ''}
              ${r.followUpReportCode ? `<span class="text-[11px] font-mono px-2 py-0.5 rounded bg-light-secondary-container text-light-on-secondary-container">Generó ${escapeHtml(r.followUpReportCode)}</span>` : ''}
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-xs font-label font-semibold text-light-on-surface-variant mr-1">${solvedCnt}/${items.length} solucionadas</span>
              ${Number(r.photoCount || 0) > 0 ? `
                <button type="button" class="btn-view-report-photos inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-label font-bold bg-light-surface-container text-light-on-surface hover:bg-light-surface-variant transition" data-id="${escapeHtml(r.id)}" data-code="${escapeHtml(r.code)}" title="Ver fotos adjuntas">
                  <i class="ti ti-photo text-[14px] text-light-primary"></i><span>Fotos (${Number(r.photoCount)})</span>
                </button>
              ` : ''}
              ${!isClosed ? `
                <button type="button" class="btn-attend-report inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-label font-bold bg-light-secondary-container text-light-on-secondary-container hover:bg-light-surface-variant transition" data-id="${escapeHtml(r.id)}" data-plate="${escapeHtml(r.plate)}" title="Registrar mantenimiento correctivo asociado a este reporte">
                  <i class="ti ti-tool text-[14px]"></i><span>Atender Correctivo</span>
                </button>
                <button type="button" class="btn-close-report inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-label font-bold bg-light-primary text-light-on-primary hover:bg-light-primary-container transition" data-id="${escapeHtml(r.id)}" data-code="${escapeHtml(r.code)}" data-pending="${pendingCnt}" title="Cerrar orden de reporte (si quedan pendientes genera nueva orden)">
                  <i class="ti ti-circle-check text-[14px]"></i><span>Cerrar Orden</span>
                </button>
              ` : ''}
              <button type="button" class="btn-delete-report delete-order-btn inline-flex items-center p-1 rounded text-red-500 hover:text-red-700 hover:bg-red-50 transition" data-id="${escapeHtml(r.id)}" data-code="${escapeHtml(r.code)}" title="Eliminar reporte">
                <i class="ti ti-trash text-[16px]"></i>
              </button>
            </div>
          </header>
          <div class="flex flex-col gap-1.5">
            ${items.map(it => {
              const rowCls = it.solved
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : (it.severity === 'critical'
                  ? 'bg-red-50 border-red-200 text-red-900'
                  : 'bg-amber-50 border-amber-200 text-amber-900');
              const sevTag = it.solved
                ? '<span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-200/70 text-emerald-900 shrink-0">Solucionada</span>'
                : (it.severity === 'critical'
                  ? '<span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-red-200/80 text-red-900 shrink-0">Crítica</span>'
                  : '<span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-200/80 text-amber-900 shrink-0">Puede esperar</span>');
              return `
                <label class="flex items-center justify-between gap-2 px-3 py-2 rounded border ${rowCls} cursor-pointer">
                  <div class="flex items-center gap-2.5 min-w-0">
                    <input type="checkbox" class="rep-item-check rounded text-light-primary focus:ring-light-primary shrink-0" data-report-id="${escapeHtml(r.id)}" data-item-id="${escapeHtml(it.id)}" ${it.solved ? 'checked' : ''} ${isClosed ? 'disabled' : ''}/>
                    <span class="mc-cell-scroll text-sm font-medium ${it.solved ? 'line-through opacity-80' : ''}" title="${escapeHtml(it.text)}">${escapeHtml(it.text)}</span>
                  </div>
                  ${sevTag}
                </label>
              `;
            }).join('')}
          </div>
          ${r.notes || (r.linkedOrderIds && r.linkedOrderIds.length > 0) ? `
          <footer class="flex flex-wrap items-center justify-between gap-2 text-xs text-light-outline pt-1 border-t border-light-outline-variant/60">
            <span>${r.notes ? escapeHtml(r.notes) : ''}</span>
            ${r.linkedOrderIds && r.linkedOrderIds.length > 0 ? `<span class="font-mono text-light-primary font-semibold">Órdenes correctivas asociadas: ${r.linkedOrderIds.length}</span>` : ''}
          </footer>` : ''}
        `;
        reportsListContainer.appendChild(card);
      });

      reportsListContainer.querySelectorAll('.rep-item-check').forEach(cb => {
        cb.addEventListener('change', () => {
          const res = MotoData.toggleReportItemSolved(cb.dataset.reportId, cb.dataset.itemId);
          if (!res || !res.success) {
            alert('⚠️ ' + (res?.message || 'No se pudo actualizar la novedad.'));
          }
          renderReportsTab();
        });
      });

      reportsListContainer.querySelectorAll('.btn-attend-report').forEach(btn => {
        btn.addEventListener('click', () => {
          const repId = btn.dataset.id;
          const plate = btn.dataset.plate;
          navigateTo('form-mantenimiento');
          setTimeout(() => {
            const placaSel = document.getElementById('mant-motocarro');
            const clsSel = document.getElementById('mant-clasificacion');
            if (placaSel && plate) {
              placaSel.value = plate;
              placaSel.dispatchEvent(new Event('change'));
            }
            if (clsSel) {
              clsSel.value = 'Correctivo';
              clsSel.dispatchEvent(new Event('change'));
            }
            setTimeout(() => {
              const repSel = document.getElementById('mant-corrective-report');
              if (repSel && repId) {
                repSel.value = repId;
                repSel.dispatchEvent(new Event('change'));
              }
            }, 60);
          }, 50);
        });
      });

      reportsListContainer.querySelectorAll('.btn-close-report').forEach(btn => {
        btn.addEventListener('click', async () => {
          const repId = btn.dataset.id;
          const code = btn.dataset.code;
          const pending = Number(btn.dataset.pending || 0);
          const msg = pending > 0
            ? `El reporte ${code} todavía tiene ${pending} novedad(es) sin solucionar.\n\nAl cerrar esta orden, se generará automáticamente una nueva orden de pendiente con esas ${pending} novedad(es). ¿Deseas continuar?`
            : `Todas las novedades de ${code} están solucionadas. ¿Confirmas cerrar esta orden de reporte?`;
          if (await showMotoConfirm(msg, { title: `Cerrar reporte ${code}` })) {
            const res = MotoData.closeEquipmentReport(repId, { createPendingFollowUp: true });
            if (res && res.success) {
              renderReportsTab();
              if (res.followUpReport) {
                alert(`✅ Reporte ${code} cerrado.\nSe generó automáticamente la orden pendiente ${res.followUpReport.code} con ${res.pendingCount} novedad(es) faltante(s).`);
              } else {
                alert(`✅ Reporte ${code} cerrado al 100% solucionado.`);
              }
            } else {
              alert('⚠️ ' + (res?.message || 'No se pudo cerrar el reporte.'));
            }
          }
        });
      });

      reportsListContainer.querySelectorAll('.btn-view-report-photos').forEach(btn => {
        btn.addEventListener('click', () => openReportPhotosLightbox(btn.dataset.id, btn.dataset.code));
      });

      reportsListContainer.querySelectorAll('.btn-delete-report').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (await showMotoConfirm(`¿Seguro que deseas eliminar el reporte ${btn.dataset.code}?`, { title: 'Eliminar reporte' })) {
            const res = MotoData.deleteEquipmentReport(btn.dataset.id);
            if (res && res.success) renderReportsTab();
            else alert('⚠️ ' + (res?.message || 'No se pudo eliminar el reporte.'));
          }
        });
      });
      applyRolePermissions();
    }

    if (reportsPlateFilter) reportsPlateFilter.addEventListener('change', renderReportsTab);
    document.querySelectorAll('.report-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        reportStatusFilter = btn.dataset.reportFilter || 'all';
        document.querySelectorAll('.report-filter-btn').forEach(b => {
          const active = b === btn;
          b.className = active
            ? 'report-filter-btn px-3 py-1.5 rounded font-label text-label-md bg-light-secondary-container text-light-on-secondary-container font-bold'
            : 'report-filter-btn px-3 py-1.5 rounded font-label text-label-md bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container';
        });
        renderReportsTab();
      });
    });

    // Modal Nuevo Reporte de Novedades + Compresión automática de fotos
    const reportModal = document.getElementById('equipment-report-modal');
    const reportForm = document.getElementById('equipment-report-form');
    const repPhotosInput = document.getElementById('rep-photos-input');
    const repPhotosPreview = document.getElementById('rep-photos-preview');
    const repPhotosSizeInfo = document.getElementById('rep-photos-size-info');
    let draftReportItems = [];
    let draftReportPhotos = [];

    function compressReportPhotoFile(file, maxDim = 800, quality = 0.55) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
        reader.onload = () => {
          const img = new Image();
          img.onerror = () => reject(new Error('Formato de imagen no soportado.'));
          img.onload = () => {
            let w = img.width;
            let h = img.height;
            if (w > maxDim || h > maxDim) {
              if (w >= h) {
                h = Math.round((h * maxDim) / w);
                w = maxDim;
              } else {
                w = Math.round((w * maxDim) / h);
                h = maxDim;
              }
            }
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);
            const dataUrl = canvas.toDataURL('image/jpeg', quality);
            const sizeKb = Math.max(1, Math.round((dataUrl.length * 0.75) / 1024));
            resolve({ dataUrl, name: file.name || 'evidencia.jpg', sizeKb });
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      });
    }

    function renderDraftReportPhotos() {
      if (!repPhotosPreview) return;
      const totalKb = draftReportPhotos.reduce((s, p) => s + (p.sizeKb || 0), 0);
      if (repPhotosSizeInfo) {
        repPhotosSizeInfo.textContent = `${draftReportPhotos.length} / 4 fotos${totalKb > 0 ? ` (~${totalKb} KB)` : ''}`;
      }
      if (draftReportPhotos.length === 0) {
        repPhotosPreview.classList.add('hidden');
        repPhotosPreview.innerHTML = '';
        return;
      }
      repPhotosPreview.classList.remove('hidden');
      repPhotosPreview.innerHTML = draftReportPhotos.map((p, idx) => `
        <div class="relative rounded overflow-hidden border border-light-outline-variant bg-black/5 aspect-square">
          <img src="${p.dataUrl}" alt="${escapeHtml(p.name)}" class="w-full h-full object-cover"/>
          <span class="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/70 text-white text-[10px] font-mono">${p.sizeKb} KB</span>
          <button type="button" class="btn-rm-draft-photo absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center shadow" data-idx="${idx}">✕</button>
        </div>
      `).join('');
      repPhotosPreview.querySelectorAll('.btn-rm-draft-photo').forEach(b => {
        b.addEventListener('click', () => {
          draftReportPhotos.splice(Number(b.dataset.idx), 1);
          renderDraftReportPhotos();
        });
      });
    }

    repPhotosInput?.addEventListener('change', async () => {
      const files = Array.from(repPhotosInput.files || []);
      if (files.length === 0) return;
      const remaining = 4 - draftReportPhotos.length;
      if (remaining <= 0) {
        alert('Máximo 4 fotos por reporte para mantener la base rápida y liviana.');
        repPhotosInput.value = '';
        return;
      }
      for (const f of files.slice(0, remaining)) {
        try {
          const compressed = await compressReportPhotoFile(f, 800, 0.55);
          draftReportPhotos.push(compressed);
        } catch (err) {
          console.warn('Error compressing photo:', err);
        }
      }
      repPhotosInput.value = '';
      renderDraftReportPhotos();
    });

    const lightboxModal = document.getElementById('report-photos-lightbox');
    const lightboxGrid = document.getElementById('lightbox-photos-grid');
    const lightboxTitle = document.getElementById('lightbox-title');
    document.getElementById('close-lightbox-btn')?.addEventListener('click', () => {
      lightboxModal?.classList.add('hidden');
      lightboxModal?.classList.remove('flex');
    });
    lightboxModal?.addEventListener('click', (e) => {
      if (e.target === lightboxModal) {
        lightboxModal.classList.add('hidden');
        lightboxModal.classList.remove('flex');
      }
    });

    async function openReportPhotosLightbox(reportId, code) {
      if (!lightboxModal || !lightboxGrid) return;
      if (lightboxTitle) lightboxTitle.textContent = `Fotos de evidencia · ${code || ''}`;
      lightboxGrid.innerHTML = '<p class="col-span-full text-center text-sm text-light-on-surface-variant py-8">Cargando fotos...</p>';
      lightboxModal.classList.remove('hidden');
      lightboxModal.classList.add('flex');
      const photos = MotoData.getReportPhotos ? await MotoData.getReportPhotos(reportId) : [];
      if (!photos || photos.length === 0) {
        lightboxGrid.innerHTML = '<p class="col-span-full text-center text-sm text-light-outline py-8">No se encontraron fotos guardadas para este reporte.</p>';
        return;
      }
      lightboxGrid.innerHTML = photos.map(p => `
        <div class="flex flex-col gap-1 border border-light-outline-variant rounded overflow-hidden bg-light-surface">
          <a href="${p.dataUrl}" target="_blank" rel="noopener noreferrer">
            <img src="${p.dataUrl}" alt="${escapeHtml(p.name || 'Evidencia')}" class="w-full max-h-80 object-contain bg-black/5"/>
          </a>
          <div class="px-2.5 py-1.5 flex items-center justify-between text-[11px] text-light-outline">
            <span class="truncate">${escapeHtml(p.name || 'foto.jpg')}</span>
            <span class="font-mono shrink-0">${p.sizeKb || 0} KB</span>
          </div>
        </div>
      `).join('');
    }

    function renderDraftReportItems() {
      const box = document.getElementById('rep-draft-items-list');
      if (!box) return;
      if (draftReportItems.length === 0) {
        box.innerHTML = '<p class="text-xs text-light-outline italic">Aún no has agregado novedades a la lista.</p>';
        return;
      }
      box.innerHTML = draftReportItems.map((it, i) => `
        <div class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded border text-xs ${it.severity === 'critical' ? 'bg-red-50 border-red-200 text-red-900' : 'bg-amber-50 border-amber-200 text-amber-900'}">
          <span class="font-medium">${it.severity === 'critical' ? '🔴' : '🟡'} ${escapeHtml(it.text)}</span>
          <button type="button" class="btn-rm-draft-item text-red-600 hover:text-red-800 font-bold px-1" data-idx="${i}">✕</button>
        </div>
      `).join('');
      box.querySelectorAll('.btn-rm-draft-item').forEach(b => {
        b.addEventListener('click', () => {
          draftReportItems.splice(Number(b.dataset.idx), 1);
          renderDraftReportItems();
        });
      });
    }

    function toggleReportModal(show) {
      if (!reportModal) return;
      reportModal.classList.toggle('hidden', !show);
      reportModal.classList.toggle('flex', show);
      if (show) {
        populateReportsPlateSelects();
        const dInp = document.getElementById('rep-date');
        if (dInp && !dInp.value) dInp.value = getTodayISO();
        draftReportItems = [];
        draftReportPhotos = [];
        renderDraftReportItems();
        renderDraftReportPhotos();
      }
    }

    document.getElementById('open-report-modal-btn')?.addEventListener('click', () => toggleReportModal(true));
    document.getElementById('close-report-modal-btn')?.addEventListener('click', () => toggleReportModal(false));
    document.getElementById('cancel-report-modal-btn')?.addEventListener('click', () => toggleReportModal(false));

    document.getElementById('btn-add-rep-item')?.addEventListener('click', () => {
      const txtInp = document.getElementById('rep-item-text');
      const sevSel = document.getElementById('rep-item-severity');
      const text = (txtInp?.value || '').trim();
      if (!text) {
        alert('Escribe la novedad detectada antes de agregarla.');
        txtInp?.focus();
        return;
      }
      draftReportItems.push({ text, severity: sevSel?.value === 'critical' ? 'critical' : 'normal' });
      if (txtInp) txtInp.value = '';
      renderDraftReportItems();
      txtInp?.focus();
    });

    if (reportForm) {
      reportForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const plate = document.getElementById('rep-plate')?.value || '';
        const date = document.getElementById('rep-date')?.value || getTodayISO();
        const notes = document.getElementById('rep-notes')?.value.trim() || '';
        const pendingTxt = (document.getElementById('rep-item-text')?.value || '').trim();
        if (pendingTxt) {
          const sevSel = document.getElementById('rep-item-severity');
          draftReportItems.push({ text: pendingTxt, severity: sevSel?.value === 'critical' ? 'critical' : 'normal' });
        }
        if (!plate) {
          alert('Selecciona el equipo (motocarro) para el reporte.');
          return;
        }
        if (draftReportItems.length === 0) {
          alert('Agrega al menos una novedad al reporte.');
          return;
        }
        const res = MotoData.addEquipmentReport({
          plate,
          date,
          items: draftReportItems,
          notes,
          photoCount: draftReportPhotos.length
        });
        if (!res || !res.success) {
          alert('⚠️ ' + (res?.message || 'No se pudo guardar el reporte.'));
          return;
        }
        if (draftReportPhotos.length > 0 && MotoData.saveReportPhotos) {
          await MotoData.saveReportPhotos(res.report.id, draftReportPhotos);
        }
        reportForm.reset();
        draftReportItems = [];
        draftReportPhotos = [];
        toggleReportModal(false);
        renderReportsTab();
        alert(`✅ Reporte ${res.report.code} creado para ${plate} con ${res.report.items.length} novedad(es)${res.report.photoCount > 0 ? ` y ${res.report.photoCount} foto(s) comprimida(s)` : ''}.`);
      });
    }

    renderOrdersTable();
    renderStockTable();
    renderUsageTable();
    renderReportsTab();
    window.addEventListener('motocontrol-data-updated', () => {
      renderOrdersTable();
      renderStockTable();
      renderUsageTable();
      renderReportsTab();
    });
  }

  // =========================================================================
  // 5. CONTROL DE DOCUMENTACIÓN LEGAL (CON CÉDULAS DE CONDUCTOR)
  // =========================================================================
  function initDocumentacionLogic() {
    let typeFilter = 'all';
    const searchInput = document.getElementById('doc-search');
    const stateSelect = document.getElementById('doc-state-filter');
    const countLabel = document.getElementById('doc-count-label');
    const tableBody = document.getElementById('docs-table-body');

    function renderDocsTable() {
      if (!tableBody) return;
      const docs = MotoData.getDocuments ? MotoData.getDocuments() : [];
      const vehicles = MotoData.getVehicles ? MotoData.getVehicles() : [];
      const vehMap = {};
      vehicles.forEach(v => { vehMap[v.plate] = v; });

      const q = (searchInput?.value || '').trim().toLowerCase();
      const st = stateSelect ? stateSelect.value : 'all';
      let visible = 0;

      tableBody.innerHTML = '';
      docs.forEach(doc => {
        const v = vehMap[doc.plate] || {};
        const driverName = doc.driver || v.driver || 'Sin conductor';
        const driverCedula = doc.cedula || v.cedula || '-';
        const vColor = v.color || 'Azul';
        const isSalmon = vColor.toLowerCase().includes('salm') || vColor.toLowerCase().includes('salmon');
        const colorBadge = isSalmon
          ? '<span class="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] bg-[#FFE5DB] text-[#7F4025] font-semibold border border-[#9C573A]/20">🟠 Salmón</span>'
          : '<span class="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] bg-[#E0F2FE] text-[#0369A1] font-semibold border border-[#38BDF8]/30">🔵 Azul</span>';

        const cedulaDisplay = (driverName !== 'Sin conductor' && driverCedula && driverCedula !== '-')
          ? `<p class="font-mono text-body-xs text-light-primary font-semibold whitespace-nowrap">C.C. ${driverCedula}</p>`
          : '';

        let okType = false;
        if (typeFilter === 'all') {
          okType = true;
        } else if (typeFilter === 'SOAT') {
          okType = (doc.type || '').toUpperCase() === 'SOAT';
        } else if (typeFilter === 'Tecnomecánica') {
          okType = (doc.type || '').toLowerCase().includes('tecno');
        } else if (typeFilter === 'Impuesto') {
          const t = (doc.type || '').toLowerCase();
          okType = t.includes('impuesto') || t.includes('derechos') || t.includes('gobernación') || t.includes('alcaldía') || t.includes('rodamiento');
        } else {
          okType = doc.type === typeFilter;
        }

        const computed = (MotoData.computeDocumentStatus && doc.expiry)
          ? MotoData.computeDocumentStatus(doc.expiry, doc.reminderDays)
          : { status: doc.status || 'valid', statusText: doc.statusText || 'Vigente' };
        let docState = computed.status || 'valid';
        const docStatusText = computed.statusText || 'Por vencer';
        if (docState === 'expiring') docState = 'soon';
        const okState = st === 'all' || docState === st;
        const searchTarget = `${doc.plate} ${driverName} ${driverCedula} ${doc.type} ${doc.entity || ''} ${doc.number || ''}`.toLowerCase();
        const okQ = !q || searchTarget.includes(q);

        if (okType && okState && okQ) {
          visible++;
          const tr = document.createElement('tr');
          tr.className = 'hover:bg-light-surface-container-low transition-colors duration-state-change';
          tr.dataset.docState = docState;
          tr.dataset.docType = doc.type;
          tr.dataset.search = searchTarget;

          let badgeHtml = '';
          if (docState === 'expired') {
            badgeHtml = '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm font-semibold">Vencido</span>';
          } else if (docState === 'soon' || docState === 'expiring') {
            badgeHtml = `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm font-semibold">${docStatusText}</span>`;
          } else {
            badgeHtml = '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm font-semibold">Vigente</span>';
          }

          tr.innerHTML = `
            <td class="px-gutter-md py-3">
              <div class="flex items-center gap-1.5">
                <span class="font-mono text-mono-md text-light-on-surface font-bold whitespace-nowrap">${doc.plate}</span>
                ${colorBadge}
              </div>
              <p class="font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">${driverName}</p>
              ${cedulaDisplay}
            </td>
            <td class="px-gutter-md py-3">
              <span class="font-label text-label-md text-light-on-surface whitespace-nowrap">${doc.type}</span>
            </td>
            <td class="px-gutter-md py-3">
              <p class="font-body text-body-md text-light-on-surface whitespace-nowrap">${doc.entity || 'Entidad autorizada'}</p>
              <p class="font-mono text-mono-md text-light-outline whitespace-nowrap">${doc.number || '-'}</p>
            </td>
            <td class="px-gutter-md py-3">
              <span class="font-body text-body-md text-light-on-surface tabular-nums whitespace-nowrap">${doc.expiry || '-'}</span>
            </td>
            <td class="px-gutter-md py-3">${badgeHtml}</td>
            <td class="px-gutter-md py-3 text-right">
              <div class="inline-flex items-center gap-2 justify-end">
                <button class="renew-doc-btn inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-label text-label-sm font-semibold text-light-primary hover:bg-light-primary/10 whitespace-nowrap transition" data-id="${doc.id}" data-doc="${doc.type}" data-plate="${doc.plate}" type="button">
                  <img src="assets/icons/editar.png?v=4" alt="" aria-hidden="true" class="w-4 h-4 mc-icon-img"/>
                  <span>${docState === 'expired' ? 'Renovar' : 'Editar'}</span>
                </button>
                <button class="delete-doc-btn inline-flex items-center p-1 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 transition" data-id="${doc.id}" data-doc="${doc.type}" data-plate="${doc.plate}" type="button" title="Eliminar documento">
                  <img src="assets/icons/eliminar.png?v=4" alt="" aria-hidden="true" class="w-4 h-4 mc-icon-img"/>
                </button>
              </div>
            </td>
          `;
          tableBody.appendChild(tr);
        }
      });

      if (visible === 0) {
        tableBody.innerHTML = `
          <tr>
            <td colspan="6" class="px-gutter-md py-12 text-center text-light-on-surface-variant font-body">
              <div class="flex flex-col items-center justify-center gap-2.5">
                <img src="assets/icons/documentacion.png?v=3" alt="" aria-hidden="true" class="w-20 h-20 mc-icon-img"/>
                <p class="font-headline text-headline-sm text-light-on-surface font-bold">No hay pólizas ni certificados registrados</p>
                <p class="text-sm text-light-on-surface-variant max-w-sm">Registra la vigencia del SOAT y Tecnomecánica CDA de tus motocarros para recibir alertas automáticas.</p>
                <a href="#form-soat" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-light-primary text-light-on-primary font-label text-label-md font-semibold hover:bg-light-primary-container shadow-xs mt-2">
                  <i class="ti ti-file-plus text-[18px]"></i>
                  <span>Registrar Primer Documento</span>
                </a>
              </div>
            </td>
          </tr>
        `;
      }

      if (countLabel) {
        countLabel.textContent = `Mostrando ${visible} registro${visible === 1 ? '' : 's'} documental${visible === 1 ? '' : 'es'}`;
      }

      tableBody.querySelectorAll('.renew-doc-btn').forEach(btn => {
        btn.addEventListener('click', () => toggleDocModal(true, btn.dataset.plate, btn.dataset.doc, btn.dataset.id || ''));
      });

      tableBody.querySelectorAll('.delete-doc-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (await showMotoConfirm(`¿Seguro que deseas eliminar el documento ${btn.dataset.doc} del motocarro ${btn.dataset.plate}?`, { title: 'Eliminar documento' })) {
            const res = window.MotoData.deleteDocument(btn.dataset.id);
            if (res && res.success) {
              renderDocsTable();
              showMotoToast(`Documento ${btn.dataset.doc} de ${btn.dataset.plate} eliminado.`, 'success');
            } else alert('⚠️ ' + (res?.message || 'No se pudo eliminar el documento.'));
          }
        });
      });
      applyRolePermissions();
    }

    if (searchInput) searchInput.addEventListener('input', renderDocsTable);
    if (stateSelect) stateSelect.addEventListener('change', renderDocsTable);

    document.querySelectorAll('.doc-type-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        typeFilter = tab.dataset.typeFilter;
        document.querySelectorAll('.doc-type-tab').forEach(t => {
          const active = t === tab;
          t.setAttribute('aria-selected', active ? 'true' : 'false');
          t.className = active
            ? 'doc-type-tab px-3 py-1 rounded font-label text-label-sm bg-light-surface-container-lowest text-light-on-surface font-bold'
            : 'doc-type-tab px-3 py-1 rounded font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface';
        });
        renderDocsTable();
      });
    });

    const docModal = document.getElementById('doc-modal');
    const modalPlate = document.getElementById('modal-doc-plate');
    const modalDoc = document.getElementById('modal-doc-type');

    function toggleDocModal(show, plate = '', docType = '', docId = '') {
      if (!docModal) return;
      if (show) {
        if (typeof populateDynamicSelects === 'function') populateDynamicSelects();
        const docs = MotoData.getDocuments ? MotoData.getDocuments() : [];
        const existing = docId
          ? docs.find(d => d.id === docId)
          : docs.find(d => (d.plate || '').toUpperCase() === (plate || '').toUpperCase() && (d.type || '').toLowerCase() === (docType || '').toLowerCase());

        const idInp = document.getElementById('modal-doc-id');
        const titleEl = document.getElementById('doc-modal-title');
        const entityInp = document.getElementById('modal-doc-entity');
        const numInp = document.getElementById('modal-doc-number');
        const expedInp = document.getElementById('modal-doc-expedicion');
        const expInp = document.getElementById('modal-doc-expiry');
        const costInp = document.getElementById('modal-doc-cost');
        const acctSel = document.getElementById('modal-doc-account');

        if (existing) {
          if (idInp) idInp.value = existing.id || '';
          if (titleEl) titleEl.textContent = `Editar / Actualizar ${existing.type || 'Documento'}`;
          if (modalDoc) modalDoc.value = existing.type || docType || 'SOAT';
          if (entityInp) entityInp.value = existing.entity || '';
          if (numInp) numInp.value = existing.number || '';
          if (expedInp) expedInp.value = existing.expedition || '';
          if (expInp) expInp.value = existing.expiry || '';
          if (costInp) costInp.value = Number(existing.cost || 0);
          if (acctSel) acctSel.value = existing.account || '';
          setReminderDays('doc-modal-reminders-group', existing.reminderDays || [30, 15, 7]);
          syncVehicleCascadeByPlate({
            driverSelectId: 'doc-modal-driver',
            colorSelectId: 'doc-modal-color',
            plateSelectId: 'modal-doc-plate',
            badgeId: 'doc-modal-auto-badge',
            plate: existing.plate || plate
          });
        } else {
          if (idInp) idInp.value = '';
          if (titleEl) titleEl.textContent = 'Registrar renovación';
          if (docType && modalDoc) modalDoc.value = docType;
          if (entityInp) entityInp.value = '';
          if (numInp) numInp.value = '';
          if (expedInp) expedInp.value = getTodayISO();
          if (expInp) expInp.value = '';
          if (costInp) costInp.value = 0;
          if (acctSel) acctSel.value = '';
          setReminderDays('doc-modal-reminders-group', [30, 15, 7]);
          if (plate) {
            syncVehicleCascadeByPlate({
              driverSelectId: 'doc-modal-driver',
              colorSelectId: 'doc-modal-color',
              plateSelectId: 'modal-doc-plate',
              badgeId: 'doc-modal-auto-badge',
              plate: plate
            });
          }
        }
        docModal.classList.remove('hidden');
        docModal.classList.add('flex');
      } else {
        docModal.classList.add('hidden');
        docModal.classList.remove('flex');
      }
    }

    document.getElementById('open-doc-modal-btn')?.addEventListener('click', () => navigateTo('form-soat'));
    document.getElementById('close-doc-modal-btn')?.addEventListener('click', () => toggleDocModal(false));
    document.getElementById('cancel-doc-btn')?.addEventListener('click', () => toggleDocModal(false));

    setupVehicleAutoFiller({
      driverSelectId: 'doc-modal-driver',
      colorSelectId: 'doc-modal-color',
      plateSelectId: 'modal-doc-plate',
      badgeId: 'doc-modal-auto-badge'
    });

    const docModalForm = document.getElementById('doc-modal-form');
    if (docModalForm) {
      docModalForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const editId = document.getElementById('modal-doc-id')?.value || '';
        const plate = modalPlate?.value || '';
        const type = modalDoc?.value || 'SOAT';
        const entityInputVal = document.getElementById('modal-doc-entity')?.value.trim() || '';
        const number = document.getElementById('modal-doc-number')?.value.trim() || `POL-${Date.now().toString().slice(-6)}`;
        const expedition = document.getElementById('modal-doc-expedicion')?.value || '';
        const expiry = document.getElementById('modal-doc-expiry')?.value || '';
        const cost = Number(document.getElementById('modal-doc-cost')?.value || 0);
        const account = document.getElementById('modal-doc-account')?.value || '';
        const reminderDays = getReminderDays('doc-modal-reminders-group', [30, 15, 7]);

        if (!plate) {
          alert('⚠️ Por favor selecciona la placa del motocarro.');
          return;
        }
        if (!expiry) {
          alert('⚠️ Por favor selecciona la fecha de vencimiento.');
          return;
        }

        if (!Number.isFinite(cost) || cost < 0) {
          alert('⚠️ El costo debe ser un número mayor o igual a 0.');
          return;
        }

        const vehicles = MotoData.getVehicles ? MotoData.getVehicles() : [];
        const v = vehicles.find(veh => veh.plate === plate) || {};
        const entityName = entityInputVal || (type === 'SOAT' ? 'Aseguradora SOAT' : (type.includes('Tecno') ? 'CDA Autorizado' : 'Tránsito / Gobernación'));

        let docRes = null;
        if (editId && MotoData.updateDocumentById) {
          docRes = MotoData.updateDocumentById(editId, {
            plate: plate,
            type: type,
            expedition: expedition,
            expiry: expiry,
            number: number,
            entity: entityName,
            cost: cost,
            account: account,
            reminderDays: reminderDays
          });
        } else if (MotoData.quickUpdateDocumentByPlate) {
          docRes = MotoData.quickUpdateDocumentByPlate(plate, {
            type: type,
            expedition: expedition,
            expiry: expiry,
            number: number,
            entity: entityName,
            cost: cost,
            account: account,
            reminderDays: reminderDays
          });
        } else {
          docRes = MotoData.addDocument({
            plate: plate,
            driver: v.driver || 'Conductor asignado',
            cedula: v.cedula || '-',
            type: type,
            entity: entityName,
            number: number,
            expedition: expedition,
            expiry: expiry,
            cost: cost,
            account: account,
            reminderDays: reminderDays
          });
        }
        if (docRes && docRes.success === false) {
          alert('⚠️ ' + (docRes.message || 'No se pudo actualizar el documento.'));
          return;
        }

        if (!editId && cost > 0 && account) {
          const txRes = MotoData.addTransaction({
            type: 'expense',
            account: account,
            plate: plate,
            driver: v.driver || 'Conductor asignado',
            category: 'SOAT / Tecnomecánica',
            concept: `Renovación ${type} ${plate} (${number})`,
            amount: cost,
            date: getTodayISO(),
            sourceType: 'document',
            sourceId: (docRes && docRes.id) || ''
          });
          if (txRes && txRes.success === false) {
            alert('⚠️ Documento guardado, pero no se pudo registrar el egreso: ' + txRes.message);
          }
        }

        docModalForm.reset();
        toggleDocModal(false);
        renderDocsTable();
        alert(`Documento ${type} de ${plate} guardado con éxito.`);
      });
    }

    // =========================================================================
    // MODAL ALERTAS AUTOMÁTICAS POR CORREO (ENVÍO REAL VÍA FORMSUBMIT AJAX)
    // =========================================================================
    const emailModal = document.getElementById('email-alerts-modal');
    const alertEmailsInput = document.getElementById('alert-emails-input');
    const chkSoat = document.getElementById('chk-alert-soat');
    const chkTaxes = document.getElementById('chk-alert-taxes');
    const chkOil = document.getElementById('chk-alert-oil');
    const chkTarifas = document.getElementById('chk-alert-tarifas');
    const btnTestEmail = document.getElementById('btn-test-email');
    const emailAlertsForm = document.getElementById('email-alerts-form');

    function collectActiveFleetAlerts(opts = {}) {
      const wantSoat = opts.alertSoat !== false;
      const wantTaxes = opts.alertTaxes !== false;
      const wantOil = opts.alertOil !== false;
      const wantTarifas = opts.alertTarifas !== false;

      const docs = MotoData.getDocuments ? MotoData.getDocuments() : [];
      const orders = MotoData.getMaintenanceOrders ? MotoData.getMaintenanceOrders() : [];
      const vehicles = MotoData.getVehicles ? MotoData.getVehicles().filter(v => v.status !== 'sold') : [];
      const yesterdayISO = getYesterdayISO();

      const docLines = [];
      const taxLines = [];
      docs.forEach(d => {
        const comp = MotoData.computeDocumentStatus ? MotoData.computeDocumentStatus(d.expiry, d.reminderDays) : { status: d.status || 'valid', statusText: d.statusText || 'Vigente' };
        if (comp.status === 'expired' || comp.status === 'expiring') {
          const tLower = String(d.type || '').toLowerCase();
          const line = `${d.plate} (${d.driver || 'Sin conductor'}) - ${d.type}: ${comp.statusText} (Vence: ${d.expiry})`;
          if (tLower.includes('impuesto') || tLower.includes('tránsito') || tLower.includes('transito')) {
            if (wantTaxes) taxLines.push(line);
          } else {
            if (wantSoat) docLines.push(line);
          }
        }
      });

      const maintLines = [];
      if (wantOil) {
        orders.forEach(o => {
          const st = computeMaintenanceStatus(o);
          if (!st.isCorrective && (st.code === 'expired' || st.code === 'expiring')) {
            maintLines.push(`${o.plate} (${o.driver || '-'}) - ${o.desc || o.serviceName || 'Preventivo'}: ${st.label} (Fecha: ${o.nextDate || o.date || '-'})`);
          }
        });
      }

      const tarifaLines = [];
      if (wantTarifas && MotoData.getVehicleWorkStatus) {
        vehicles.forEach(v => {
          const wsY = MotoData.getVehicleWorkStatus(v, yesterdayISO);
          if (wsY && wsY.code === 'pending') {
            tarifaLines.push(`${v.plate} (${v.driver || '-'}) - Tarifa pendiente del ${yesterdayISO}: $ ${Number(v.dailyRate || 45000).toLocaleString('es-CO')}`);
          }
        });
      }

      const totalCount = docLines.length + taxLines.length + maintLines.length + tarifaLines.length;
      return { docLines, taxLines, maintLines, tarifaLines, totalCount };
    }

    async function sendRealFleetEmail({ emailsStr, isTest = false, settings = {} }) {
      const emailList = String(emailsStr || '')
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const invalid = emailList.filter(e => !emailRegex.test(e));
      if (emailList.length === 0) {
        return { success: false, message: 'Ingresa al menos un correo electrónico válido.' };
      }
      if (invalid.length > 0) {
        return { success: false, message: `Correo(s) con formato inválido: ${invalid.join(', ')}` };
      }

      const primaryEmail = emailList[0];
      const ccEmails = emailList.slice(1).join(',');
      const alerts = collectActiveFleetAlerts(settings);
      const todayISO = getTodayISO();

      const payload = {
        _subject: isTest
          ? `MotoControl — Correo de Prueba y Resumen de Alertas (${todayISO})`
          : `MotoControl — ${alerts.totalCount} Alerta${alerts.totalCount === 1 ? '' : 's'} Activa${alerts.totalCount === 1 ? '' : 's'} de Flota (${todayISO})`,
        _template: 'table',
        _captcha: 'false',
        Sistema: 'MotoControl — Gestión de Flota de Motocarros',
        Fecha_Reporte: todayISO,
        Tipo_Envio: isTest ? 'Correo de prueba manual' : 'Resumen automático diario de alertas',
        SOAT_y_Tecnomecanica: alerts.docLines.length > 0 ? alerts.docLines.join(' | ') : 'Sin documentos vencidos ni próximos a vencer',
        Impuestos: alerts.taxLines.length > 0 ? alerts.taxLines.join(' | ') : 'Sin impuestos próximos a vencer',
        Mantenimientos_Preventivos: alerts.maintLines.length > 0 ? alerts.maintLines.join(' | ') : 'Todos los preventivos al día',
        Tarifas_Pendientes_Ayer: alerts.tarifaLines.length > 0 ? alerts.tarifaLines.join(' | ') : 'Sin tarifas pendientes de ayer'
      };
      if (ccEmails) payload._cc = ccEmails;

      try {
        const resp = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(primaryEmail)}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(payload)
        });
        const data = await resp.json().catch(() => ({}));
        const msgLower = String(data.message || '').toLowerCase();

        if (msgLower.includes('activate') || msgLower.includes('confirm')) {
          return {
            success: true,
            needsActivation: true,
            message: `Activación pendiente para ${primaryEmail}:\n\nFormSubmit acaba de enviarte un correo de confirmación (revisa Recibidos o Spam). Haz clic en "Activate Form" una sola vez y vuelve a pulsar "Enviar Correo de Prueba".`
          };
        }

        if (!resp.ok || data.success === 'false' || data.success === false) {
          return {
            success: false,
            message: `No se pudo enviar el correo: ${data.message || `Error HTTP ${resp.status}`}. Verifica que el sitio esté abierto desde https:// (GitHub Pages) y con conexión a internet.`
          };
        }

        return {
          success: true,
          needsActivation: false,
          totalAlerts: alerts.totalCount,
          message: `Correo enviado realmente a ${emailList.join(', ')}.\n\nResumen incluido: ${alerts.totalCount} alerta${alerts.totalCount === 1 ? '' : 's'} activa${alerts.totalCount === 1 ? '' : 's'} (SOAT/Tecno: ${alerts.docLines.length}, Impuestos: ${alerts.taxLines.length}, Preventivos: ${alerts.maintLines.length}, Tarifas ayer: ${alerts.tarifaLines.length}).`
        };
      } catch (err) {
        return {
          success: false,
          message: `Error de red al enviar correo: ${err?.message || 'Sin conexión o bloqueado por el navegador.'}`
        };
      }
    }

    function openEmailAlertsModal() {
      if (!emailModal) return;
      const settings = MotoData.getSettings ? MotoData.getSettings() : {};
      if (alertEmailsInput) {
        alertEmailsInput.value = settings.alertEmails || '';
      }
      if (chkSoat) chkSoat.checked = settings.alertSoat !== false;
      if (chkTaxes) chkTaxes.checked = settings.alertTaxes !== false;
      if (chkOil) chkOil.checked = settings.alertOil !== false;
      if (chkTarifas) chkTarifas.checked = settings.alertTarifas !== false;
      emailModal.classList.remove('hidden');
      emailModal.classList.add('flex');
    }

    function closeEmailAlertsModal() {
      if (!emailModal) return;
      emailModal.classList.add('hidden');
      emailModal.classList.remove('flex');
    }

    document.getElementById('btn-open-email-alerts-modal')?.addEventListener('click', openEmailAlertsModal);
    document.getElementById('close-email-modal-btn')?.addEventListener('click', closeEmailAlertsModal);
    document.getElementById('cancel-email-modal-btn')?.addEventListener('click', closeEmailAlertsModal);

    if (emailAlertsForm) {
      emailAlertsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const emails = (alertEmailsInput?.value || '').trim();
        const newSettings = {
          alertEmails: emails,
          emailAlertsEnabled: Boolean(emails),
          alertSoat: chkSoat ? chkSoat.checked : true,
          alertTaxes: chkTaxes ? chkTaxes.checked : true,
          alertOil: chkOil ? chkOil.checked : true,
          alertTarifas: chkTarifas ? chkTarifas.checked : true
        };
        MotoData.saveSettings(newSettings);
        closeEmailAlertsModal();
        alert(emails
          ? `Notificaciones por correo activadas para:\n${emails}\n\nSe enviará un resumen diario automático cuando haya alertas activas.`
          : 'Configuración de alertas guardada.');
      });
    }

    if (btnTestEmail) {
      btnTestEmail.addEventListener('click', async () => {
        const emails = (alertEmailsInput?.value || '').trim();
        if (!emails) {
          alert('⚠️ Por favor ingresa al menos un correo electrónico para enviar la prueba.');
          return;
        }
        btnTestEmail.disabled = true;
        btnTestEmail.innerHTML = '<i class="ti ti-refresh text-[16px] animate-spin"></i> <span>Enviando...</span>';
        const res = await sendRealFleetEmail({
          emailsStr: emails,
          isTest: true,
          settings: {
            alertSoat: chkSoat ? chkSoat.checked : true,
            alertTaxes: chkTaxes ? chkTaxes.checked : true,
            alertOil: chkOil ? chkOil.checked : true,
            alertTarifas: chkTarifas ? chkTarifas.checked : true
          }
        });
        btnTestEmail.disabled = false;
        btnTestEmail.innerHTML = '<i class="ti ti-send text-[16px]"></i> <span>Enviar Correo de Prueba</span>';
        if (res.success) {
          showMotoToast(res.message, res.needsActivation ? 'warning' : 'success');
        } else {
          showMotoToast(res.message, 'error');
        }
      });
    }

    // Envío automático diario (máximo 1 vez al día si hay alertas activas)
    let _autoEmailAttempted = false;
    async function maybeAutoSendDailyAlerts() {
      if (_autoEmailAttempted) return;
      if (window.location.protocol !== 'https:') return;
      const settings = MotoData.getSettings ? MotoData.getSettings() : {};
      if (!settings.emailAlertsEnabled || !settings.alertEmails) return;
      const todayISO = getTodayISO();
      if (settings.lastAutoEmailDate === todayISO) return;
      const alerts = collectActiveFleetAlerts(settings);
      if (alerts.totalCount === 0) return;

      _autoEmailAttempted = true;
      const res = await sendRealFleetEmail({ emailsStr: settings.alertEmails, isTest: false, settings });
      if (res.success && !res.needsActivation) {
        MotoData.saveSettings({ lastAutoEmailDate: todayISO });
      }
    }
    setTimeout(maybeAutoSendDailyAlerts, 4500);

    renderDocsTable();
    window.addEventListener('motocontrol-data-updated', renderDocsTable);
  }

  // =========================================================================
  // 6. GASTOS Y CUENTAS (CON FILTROS OPERATIVOS POR CUENTA, CATEGORÍA Y FECHAS)
  // =========================================================================
  function initGastosLogic() {
    const acctFilter = document.getElementById('filter-account');
    const catFilter = document.getElementById('filter-category');
    const dateFrom = document.getElementById('filter-date-from');
    const dateTo = document.getElementById('filter-date-to');
    const clearBtn = document.getElementById('btn-clear-gastos-filters');
    const countEl = document.getElementById('ledger-count');
    const ledgerBody = document.getElementById('ledger-body');

    document.getElementById('btn-goto-transfer')?.addEventListener('click', () => {
      navigateTo('form-movimiento');
      const transfRadio = document.querySelector('input[name="movTipo"][value="Transferencia"]') || document.querySelector('input[name="tipo-movimiento"][value="Transferencia"]');
      if (transfRadio) {
        transfRadio.checked = true;
        transfRadio.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });

    function renderLedgerTable() {
      if (!ledgerBody) return;
      const txs = MotoData.getTransactions ? MotoData.getTransactions() : [];
      const a = acctFilter ? acctFilter.value.toLowerCase() : 'all';
      const c = catFilter ? catFilter.value.toLowerCase() : 'all';
      const dFrom = dateFrom ? dateFrom.value : '';
      const dTo = dateTo ? dateTo.value : '';

      ledgerBody.innerHTML = '';
      let visible = 0;

      txs.forEach(t => {
        const isTransf = MotoData.isTransferTx ? MotoData.isTransferTx(t) : (t.type === 'transfer' || t.category === 'Transferencia');
        const rowCat = (isTransf ? 'Transferencia' : (t.category || (t.type === 'income' ? 'Ingreso' : 'Gasto'))).toLowerCase();
        const rowDate = t.date || '';

        const okAccount = matchesAccountFilter(t, a);
        const okCat = c === 'all' || rowCat.includes(c);
        let okDate = true;
        if ((dFrom || dTo) && !rowDate) okDate = false;
        if (dFrom && rowDate && rowDate < dFrom) okDate = false;
        if (dTo && rowDate && rowDate > dTo) okDate = false;

        if (okAccount && okCat && okDate) {
          visible++;
          const tr = document.createElement('tr');
          tr.className = 'hover:bg-light-surface-container-low transition-colors duration-state-change';
          tr.dataset.account = t.account;
          tr.dataset.category = t.category;
          tr.dataset.date = t.date;
          const isInc = t.type === 'income' && !isTransf;
          const badgeClass = isTransf
            ? 'bg-light-secondary-container text-light-on-secondary-container font-semibold'
            : (isInc ? 'bg-success-container text-on-success-container' : 'bg-light-surface-container text-light-on-surface-variant');
          const badgeText = isTransf ? '⇄ Transferencia' : (t.category || (isInc ? 'Ingreso' : 'Operativo'));
          const amtColor = isTransf ? 'text-light-primary' : (isInc ? 'text-success' : 'text-light-error');
          const amtPrefix = isTransf ? '⇄ ' : (isInc ? '+ ' : '- ');

          tr.innerHTML = `
            <td class="px-gutter-md py-3">
              <span class="font-body text-body-sm text-light-outline tabular-nums whitespace-nowrap">${escapeHtml(t.date || '-')}</span>
            </td>
            <td class="px-gutter-md py-3">
              <p class="mc-cell-scroll font-body text-body-md text-light-on-surface" title="${escapeHtml(t.concept || '-')}">${escapeHtml(t.concept || '-')}</p>
              ${t.createdBy ? `<p class="font-body text-[11px] text-light-outline whitespace-nowrap">Turno: ${escapeHtml(t.createdBy)}</p>` : ''}
            </td>
            <td class="px-gutter-md py-3">
              <span class="font-label text-label-sm px-2 py-0.5 rounded ${badgeClass}">${escapeHtml(badgeText)}</span>
            </td>
            <td class="px-gutter-md py-3">
              <p class="font-mono text-mono-md text-light-on-surface whitespace-nowrap">${escapeHtml(t.plate || 'General')}</p>
              ${t.driver && t.driver !== '-' ? `<p class="font-body text-body-xs text-light-outline whitespace-nowrap">${escapeHtml(t.driver)}</p>` : ''}
            </td>
            <td class="px-gutter-md py-3">
              <span class="font-body text-body-sm text-light-on-surface whitespace-nowrap">${escapeHtml(t.account || '-')}</span>
            </td>
            <td class="px-gutter-md py-3 text-right">
              <span class="font-mono text-mono-md font-semibold ${amtColor} tabular-nums whitespace-nowrap">
                ${amtPrefix}$ ${(t.amount || 0).toLocaleString('es-CO')}
              </span>
            </td>
            <td class="px-gutter-md py-3 text-right whitespace-nowrap">
              <div class="inline-flex items-center gap-1 justify-end">
                ${(!window.AuthManager || window.AuthManager.can('edit')) ? `
                <button type="button" class="edit-tx-btn inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-label font-semibold text-light-primary hover:bg-light-primary/10 transition" data-id="${escapeHtml(t.id)}" title="Editar movimiento">
                  <img src="assets/icons/editar.png?v=6" alt="" aria-hidden="true" class="w-4 h-4 mc-icon-img"/>
                  <span>Editar</span>
                </button>` : ''}
                <button type="button" class="delete-tx-btn inline-flex items-center p-1 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 transition" data-id="${escapeHtml(t.id)}" title="Eliminar movimiento">
                  <img src="assets/icons/eliminar.png?v=6" alt="" aria-hidden="true" class="w-4 h-4 mc-icon-img"/>
                </button>
              </div>
            </td>
          `;
          ledgerBody.appendChild(tr);
        }
      });

      if (visible === 0) {
        ledgerBody.innerHTML = `
          <tr>
            <td colspan="7" class="px-gutter-md py-12 text-center text-light-on-surface-variant font-body">
              <div class="flex flex-col items-center justify-center gap-2.5">
                <img src="assets/icons/gastos.png?v=3" alt="" aria-hidden="true" class="w-20 h-20 mc-icon-img"/>
                <p class="font-headline text-headline-sm text-light-on-surface font-bold">No hay movimientos en el libro contable</p>
                <p class="text-sm text-light-on-surface-variant max-w-sm">Registra ingresos por tarifas diarias o gastos de taller, repuestos y pólizas para llevar el control financiero.</p>
                <a href="#form-movimiento" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-light-primary text-light-on-primary font-label text-label-md font-semibold hover:bg-light-primary-container shadow-xs mt-2">
                  <i class="ti ti-circle-plus text-[18px]"></i>
                  <span>Registrar Primer Movimiento</span>
                </a>
              </div>
            </td>
          </tr>
        `;
      } else {
        ledgerBody.querySelectorAll('.edit-tx-btn').forEach(btn => {
          btn.addEventListener('click', () => openEditTxModal(btn.dataset.id));
        });
        ledgerBody.querySelectorAll('.delete-tx-btn').forEach(btn => {
          btn.addEventListener('click', async () => {
            if (await showMotoConfirm('¿Seguro que deseas eliminar este movimiento contable? El saldo de la cuenta se recalculará automáticamente.', { title: 'Eliminar movimiento' })) {
              const res = window.MotoData.deleteTransaction(btn.dataset.id);
              if (res && res.success) {
                renderLedgerTable();
                if (typeof renderAccountsCards === 'function') renderAccountsCards();
                showMotoToast('Movimiento eliminado y saldo recalculado.', 'success');
              } else {
                alert('⚠️ ' + (res?.message || 'No se pudo eliminar el movimiento.'));
              }
            }
          });
        });
      }

      if (countEl) countEl.textContent = `Mostrando ${visible} movimiento${visible === 1 ? '' : 's'}`;
      applyRolePermissions();
    }

    if (acctFilter) acctFilter.addEventListener('change', renderLedgerTable);
    if (catFilter) catFilter.addEventListener('change', renderLedgerTable);
    if (dateFrom) dateFrom.addEventListener('change', renderLedgerTable);
    if (dateTo) dateTo.addEventListener('change', renderLedgerTable);

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (acctFilter) acctFilter.value = 'all';
        if (catFilter) catFilter.value = 'all';
        if (dateFrom) dateFrom.value = '';
        if (dateTo) dateTo.value = '';
        renderLedgerTable();
      });
    }

    // Renderizado dinámico de tarjetas de cuentas activas
    function renderAccountsCards() {
      const grid = document.getElementById('accounts-cards-grid');
      if (!grid) return;
      const accountsList = MotoData.getAccounts ? MotoData.getAccounts() : [];
      const txs = MotoData.getTransactions ? MotoData.getTransactions() : [];

      grid.innerHTML = '';

      if (accountsList.length === 0) {
        grid.innerHTML = `
          <div class="md:col-span-3 p-gutter-lg rounded-md border border-dashed border-light-outline-variant bg-light-surface-container-lowest text-center py-10">
            <div class="flex flex-col items-center justify-center gap-2.5 max-w-md mx-auto">
              <img src="assets/icons/cuentas.png?v=3" alt="" aria-hidden="true" class="w-16 h-16 mc-icon-img"/>
              <p class="font-headline text-headline-sm text-light-on-surface font-bold">No tienes cuentas de dinero configuradas</p>
              <p class="text-sm text-light-on-surface-variant">Crea tus cuentas de Bancolombia, Nequi, Daviplata o Caja Efectivo para registrar y conciliar tus fondos.</p>
              <button type="button" class="btn-create-first-account inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md font-bold hover:bg-light-primary-container shadow-xs mt-2" onclick="document.getElementById('new-account-modal')?.classList.remove('hidden'); document.getElementById('new-account-modal')?.classList.add('flex'); document.getElementById('acct-name')?.focus();">
                <i class="ti ti-building-bank text-[18px]"></i>
                <span>Crear Primera Cuenta</span>
              </button>
            </div>
          </div>
        `;
        applyRolePermissions();
        return;
      }

      accountsList.forEach(acc => {
        let inc = 0;
        let exp = 0;
        const accLower = String(acc.name || '').trim().toLowerCase();
        txs.forEach(t => {
          const amt = Number(t.amount || 0);
          const isTransf = MotoData.isTransferTx ? MotoData.isTransferTx(t) : (t.type === 'transfer' || t.category === 'Transferencia');
          if (isTransf) {
            if (String(t.toAccount || '').trim().toLowerCase() === accLower) inc += amt;
            if (String(t.fromAccount || '').trim().toLowerCase() === accLower) exp += amt;
          } else if (String(t.account || '').trim().toLowerCase() === accLower) {
            if (t.type === 'income') inc += amt;
            else if (t.type === 'expense') exp += amt;
          }
        });

        const iconName = acc.type === 'Digital' ? 'ti-device-mobile' : (acc.type === 'Efectivo' ? 'ti-cash-register' : 'ti-building-bank');
        const card = document.createElement('article');
        card.className = 'h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md shadow-xs';
        card.innerHTML = `
          <header class="flex items-start justify-between gap-gutter-sm">
            <div>
              <h3 class="font-headline text-headline-sm text-light-on-surface font-bold">${escapeHtml(acc.name)}</h3>
              <p class="font-body text-body-sm text-light-on-surface-variant">${escapeHtml(acc.description || `${acc.type} · ${acc.number || ''}`)}</p>
            </div>
            <span class="w-11 h-11 rounded-xl bg-[#EEF8F4] border border-[#D5ECE3] p-1.5 flex items-center justify-center shrink-0">
              <img src="assets/icons/cuentas.png?v=3" alt="" aria-hidden="true" class="w-full h-full mc-icon-img"/>
            </span>
          </header>
          <div>
            <p class="font-headline text-headline-md text-light-on-surface tabular-nums font-bold">$ ${(acc.balance || 0).toLocaleString('es-CO')}</p>
          </div>
          <footer class="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm">
            <span class="font-body text-body-sm text-success tabular-nums font-medium">+$ ${inc.toLocaleString('es-CO')}</span>
            <span class="font-body text-body-sm text-light-error tabular-nums font-medium">-$ ${exp.toLocaleString('es-CO')}</span>
          </footer>
          <div class="pt-2 flex items-center justify-end gap-2">
            <button type="button" class="btn-edit-account inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-[#EEF8F4] text-light-primary border border-[#CBE7DB] hover:bg-[#DEF3EA] transition" data-account-name="${escapeHtml(acc.name)}">
              <img src="assets/icons/editar.png?v=6" alt="" aria-hidden="true" class="w-3.5 h-3.5 mc-icon-img"/> Editar cuenta
            </button>
            <button type="button" class="btn-delete-account inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition" data-account-name="${escapeHtml(acc.name)}">
              <img src="assets/icons/eliminar.png?v=6" alt="" aria-hidden="true" class="w-3.5 h-3.5 mc-icon-img"/> Eliminar cuenta
            </button>
          </div>
        `;
        grid.appendChild(card);
      });

      // Listeners de botones Editar cuenta
      grid.querySelectorAll('.btn-edit-account').forEach(btn => {
        btn.addEventListener('click', () => {
          const accName = btn.dataset.accountName;
          const accObj = accountsList.find(a => a.name.toLowerCase() === String(accName || '').toLowerCase());
          if (accObj) toggleNewAccountModal(true, accObj);
        });
      });

      // Listeners de botones Eliminar cuenta
      grid.querySelectorAll('.btn-delete-account').forEach(btn => {
        btn.addEventListener('click', async () => {
          const accName = btn.dataset.accountName;
          if (await showMotoConfirm(`¿Seguro que deseas eliminar la cuenta "${accName}"? Esta acción no se puede deshacer.`, { title: 'Eliminar cuenta' })) {
            const res = window.MotoData.deleteAccount(accName);
            if (res && res.success) {
              renderAccountsCards();
              if (typeof populateDynamicSelects === 'function') populateDynamicSelects();
              alert(`Cuenta "${accName}" eliminada.`);
            } else {
              alert('No se pudo eliminar la cuenta: ' + (res?.message || 'Error desconocido'));
            }
          }
        });
      });
      applyRolePermissions();
    }

    // Modal para Crear / Editar Cuenta Bancaria / Billetera / Caja
    const newAccountModal = document.getElementById('new-account-modal');
    function toggleNewAccountModal(show, editAcc = null) {
      if (!newAccountModal) return;
      const origInp = document.getElementById('acct-edit-original-name');
      const titleEl = document.getElementById('account-modal-title');
      const subEl = document.getElementById('account-modal-subtitle');
      const submitBtn = document.getElementById('acct-submit-btn');
      const balWrap = document.getElementById('acct-balance-wrap');
      const nameInp = document.getElementById('acct-name');
      const typeSel = document.getElementById('acct-type');
      const bankInp = document.getElementById('acct-bank');
      const numInp = document.getElementById('acct-number');
      const balInp = document.getElementById('acct-balance');
      const descInp = document.getElementById('acct-desc');

      if (show) {
        if (editAcc) {
          if (origInp) origInp.value = editAcc.name || '';
          if (titleEl) titleEl.textContent = `Editar Cuenta: ${editAcc.name}`;
          if (subEl) subEl.textContent = 'Actualiza nombre, banco, número de cuenta o descripción sin perder movimientos';
          if (submitBtn) submitBtn.textContent = 'Guardar Cambios';
          if (balWrap) balWrap.classList.add('hidden');
          if (nameInp) nameInp.value = editAcc.name || '';
          if (typeSel) typeSel.value = editAcc.type || 'Bancaria';
          if (bankInp) bankInp.value = editAcc.bank || '';
          if (numInp) numInp.value = (editAcc.number && editAcc.number !== 'Sin número') ? editAcc.number : '';
          if (descInp) descInp.value = editAcc.description || '';
        } else {
          if (origInp) origInp.value = '';
          if (titleEl) titleEl.textContent = 'Crear Nueva Cuenta';
          if (subEl) subEl.textContent = 'Alta de cuenta bancaria, billetera virtual o caja de efectivo';
          if (submitBtn) submitBtn.textContent = 'Crear Cuenta';
          if (balWrap) balWrap.classList.remove('hidden');
          if (nameInp) nameInp.value = '';
          if (typeSel) typeSel.value = 'Bancaria';
          if (bankInp) bankInp.value = '';
          if (numInp) numInp.value = '';
          if (balInp) balInp.value = 0;
          if (descInp) descInp.value = '';
        }
      }

      newAccountModal.classList.toggle('hidden', !show);
      newAccountModal.classList.toggle('flex', show);
      if (show) {
        nameInp?.focus();
      }
    }

    document.getElementById('open-account-modal-btn')?.addEventListener('click', (e) => {
      e.preventDefault();
      toggleNewAccountModal(true, null);
    });
    document.getElementById('close-account-modal-btn')?.addEventListener('click', () => toggleNewAccountModal(false));
    document.getElementById('cancel-account-modal-btn')?.addEventListener('click', () => toggleNewAccountModal(false));

    const newAccountForm = document.getElementById('new-account-form');
    if (newAccountForm) {
      newAccountForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const originalName = document.getElementById('acct-edit-original-name')?.value.trim() || '';
        const name = document.getElementById('acct-name')?.value.trim();
        const type = document.getElementById('acct-type')?.value;
        const bank = document.getElementById('acct-bank')?.value.trim();
        const number = document.getElementById('acct-number')?.value.trim();
        const balance = Number(document.getElementById('acct-balance')?.value || 0);
        const desc = document.getElementById('acct-desc')?.value.trim();

        if (!name) {
          alert('⚠️ Por favor ingresa el nombre de la cuenta.');
          return;
        }

        if (originalName && MotoData.updateAccount) {
          const res = MotoData.updateAccount(originalName, { name, type, bank, number, description: desc });
          if (!res.success) {
            alert('⚠️ ' + res.message);
            return;
          }
          toggleNewAccountModal(false);
          newAccountForm.reset();
          renderAccountsCards();
          populateDynamicSelects();
          renderLedgerTable();
          alert(`¡Cuenta "${name}" actualizada correctamente!`);
          return;
        }

        if (!Number.isFinite(balance) || balance < 0) {
          alert('⚠️ El saldo inicial debe ser un número mayor o igual a 0.');
          return;
        }

        if (MotoData.addAccount) {
          const res = MotoData.addAccount({ name, type, bank, number, balance, description: desc });
          if (!res.success) {
            alert('⚠️ ' + res.message);
            return;
          }
        }

        toggleNewAccountModal(false);
        newAccountForm.reset();
        renderAccountsCards();
        populateDynamicSelects();
        renderLedgerTable();
        alert(`¡Cuenta "${name}" agregada exitosamente con saldo inicial de $ ${balance.toLocaleString('es-CO')}!`);
      });
    }

    // --- Modal Editar Movimiento Contable (Admin / Permiso Edición) ---
    const editTxModal = document.getElementById('edit-tx-modal');
    const editTxTypeSel = document.getElementById('edit-tx-type');
    const editTxSingleWrap = document.getElementById('edit-tx-single-acct-wrap');
    const editTxTransferWrap = document.getElementById('edit-tx-transfer-accts-wrap');
    const editTxCatSel = document.getElementById('edit-tx-category');

    function populateCatDropdown(selectEl, kind, preferredValue = '') {
      if (!selectEl) return;
      const cats = (MotoData.getCategories)
        ? MotoData.getCategories(kind === 'income' ? 'income' : 'expense')
        : (kind === 'income'
          ? ['Recaudo tarifa diaria', 'Abono deuda / Cuota', 'Venta de motocarro', 'Ingreso adicional / Otros', 'Apertura de cuenta']
          : ['Combustible / Tanqueo', 'Mantenimiento / Taller', 'Compra de repuestos', 'SOAT / Tecnomecánica', 'Gasto administrativo']);
      selectEl.innerHTML = '';
      cats.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = c;
        selectEl.appendChild(opt);
      });
      if (preferredValue) {
        const match = cats.find(c => c.toLowerCase() === preferredValue.toLowerCase());
        if (match) {
          selectEl.value = match;
        } else {
          const customOpt = document.createElement('option');
          customOpt.value = preferredValue;
          customOpt.textContent = preferredValue;
          selectEl.appendChild(customOpt);
          selectEl.value = preferredValue;
        }
      }
    }

    function syncEditTxTypeUI(preferredCategory = '') {
      const tVal = editTxTypeSel?.value || 'expense';
      const isTransf = tVal === 'transfer';
      if (editTxSingleWrap) editTxSingleWrap.classList.toggle('hidden', isTransf);
      if (editTxTransferWrap) {
        editTxTransferWrap.classList.toggle('hidden', !isTransf);
        editTxTransferWrap.classList.toggle('grid', isTransf);
      }
      if (!isTransf) {
        populateCatDropdown(editTxCatSel, tVal === 'income' ? 'income' : 'expense', preferredCategory);
      }
    }

    editTxTypeSel?.addEventListener('change', () => syncEditTxTypeUI(''));

    function openEditTxModal(txId) {
      if (!editTxModal) return;
      if (window.AuthManager && !window.AuthManager.can('edit')) {
        alert('⚠️ Solo el Administrador o usuarios con permiso de edición pueden editar movimientos.');
        return;
      }
      const txs = MotoData.getTransactions ? MotoData.getTransactions() : [];
      const tx = txs.find(t => t.id === txId);
      if (!tx) return;

      const accounts = MotoData.getAccounts ? MotoData.getAccounts() : [];
      const vehicles = MotoData.getVehicles ? MotoData.getVehicles() : [];

      const fillAcctSelect = (sel, val) => {
        if (!sel) return;
        sel.innerHTML = '';
        accounts.forEach(a => {
          const o = document.createElement('option');
          o.value = a.name;
          o.textContent = `${a.name} (${a.type || 'Cuenta'})`;
          sel.appendChild(o);
        });
        if (val) {
          const found = accounts.find(a => a.name.toLowerCase() === String(val).toLowerCase());
          if (found) sel.value = found.name;
        }
      };

      const isTransf = MotoData.isTransferTx ? MotoData.isTransferTx(tx) : (tx.type === 'transfer' || tx.category === 'Transferencia');
      document.getElementById('edit-tx-id').value = tx.id;
      if (editTxTypeSel) editTxTypeSel.value = isTransf ? 'transfer' : (tx.type === 'income' ? 'income' : 'expense');
      const dateInp = document.getElementById('edit-tx-date');
      if (dateInp) dateInp.value = tx.date || getTodayISO();
      const amtInp = document.getElementById('edit-tx-amount');
      if (amtInp) amtInp.value = Number(tx.amount || 0);
      const conceptInp = document.getElementById('edit-tx-concept');
      if (conceptInp) conceptInp.value = tx.concept || '';

      fillAcctSelect(document.getElementById('edit-tx-account'), tx.account);
      fillAcctSelect(document.getElementById('edit-tx-from-account'), tx.fromAccount);
      fillAcctSelect(document.getElementById('edit-tx-to-account'), tx.toAccount);

      const plateSel = document.getElementById('edit-tx-plate');
      if (plateSel) {
        plateSel.innerHTML = '<option value="General">General / Flota</option><option value="Entre cuentas">Entre cuentas</option>';
        vehicles.forEach(v => {
          const o = document.createElement('option');
          o.value = v.plate;
          o.textContent = `${v.plate} (${v.color || 'Azul'} — ${v.driver || 'Sin conductor'})`;
          plateSel.appendChild(o);
        });
        plateSel.value = tx.plate || 'General';
      }

      syncEditTxTypeUI(tx.category || '');
      editTxModal.classList.remove('hidden');
      editTxModal.classList.add('flex');
    }

    function closeEditTxModal() {
      if (!editTxModal) return;
      editTxModal.classList.add('hidden');
      editTxModal.classList.remove('flex');
    }

    document.getElementById('close-edit-tx-modal-btn')?.addEventListener('click', closeEditTxModal);
    document.getElementById('cancel-edit-tx-btn')?.addEventListener('click', closeEditTxModal);

    document.getElementById('edit-tx-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('edit-tx-id')?.value;
      const type = document.getElementById('edit-tx-type')?.value || 'expense';
      const date = document.getElementById('edit-tx-date')?.value || getTodayISO();
      const amount = Number(document.getElementById('edit-tx-amount')?.value || 0);
      const concept = document.getElementById('edit-tx-concept')?.value.trim() || '';
      const plate = document.getElementById('edit-tx-plate')?.value || 'General';
      const vehicles = MotoData.getVehicles ? MotoData.getVehicles() : [];
      const matchedVeh = vehicles.find(v => v.plate === plate);

      const payload = {
        type,
        date,
        amount,
        concept,
        plate,
        driver: matchedVeh ? (matchedVeh.driver || '') : ''
      };

      if (type === 'transfer') {
        payload.fromAccount = document.getElementById('edit-tx-from-account')?.value || '';
        payload.toAccount = document.getElementById('edit-tx-to-account')?.value || '';
      } else {
        payload.account = document.getElementById('edit-tx-account')?.value || '';
        payload.category = document.getElementById('edit-tx-category')?.value || '';
      }

      const res = MotoData.updateTransaction ? MotoData.updateTransaction(id, payload) : { success: false, message: 'Función no disponible.' };
      if (!res.success) {
        alert('⚠️ ' + res.message);
        return;
      }
      closeEditTxModal();
      renderLedgerTable();
      renderAccountsCards();
      window.dispatchEvent(new CustomEvent('motocontrol-data-updated'));
      alert('Movimiento actualizado y saldos recalculados correctamente.');
    });

    // --- Modal de Gestión de Categorías Independientes (Gastos vs. Ingresos) ---
    const catModal = document.getElementById('categories-modal');
    const catListBody = document.getElementById('categories-list-body');
    let activeCatKind = 'expense';

    function refreshFilterCategoryDropdown() {
      const fCat = document.getElementById('filter-category');
      if (!fCat || !MotoData.getCategories) return;
      const cur = fCat.value || 'all';
      const expCats = MotoData.getCategories('expense');
      const incCats = MotoData.getCategories('income');
      fCat.innerHTML = '<option value="all">Todas las categorías</option>';
      const gExp = document.createElement('optgroup');
      gExp.label = '💸 Gastos / Egresos';
      expCats.forEach(c => {
        const o = document.createElement('option');
        o.value = c;
        o.textContent = c;
        gExp.appendChild(o);
      });
      fCat.appendChild(gExp);
      const gInc = document.createElement('optgroup');
      gInc.label = '💰 Ingresos';
      incCats.forEach(c => {
        const o = document.createElement('option');
        o.value = c;
        o.textContent = c;
        gInc.appendChild(o);
      });
      fCat.appendChild(gInc);
      const tOpt = document.createElement('option');
      tOpt.value = 'Transferencia';
      tOpt.textContent = '⇄ Transferencias entre cuentas';
      fCat.appendChild(tOpt);
      if (Array.from(fCat.options).some(o => o.value === cur)) fCat.value = cur;
    }

    function renderCategoriesModalList() {
      if (!catListBody || !MotoData.getCategories) return;
      const list = MotoData.getCategories(activeCatKind);
      catListBody.innerHTML = '';
      list.forEach(catName => {
        const row = document.createElement('div');
        row.className = 'flex items-center justify-between gap-2 px-3.5 py-2.5 bg-white hover:bg-light-surface-container-low transition-colors';
        row.innerHTML = `
          <span class="font-body text-body-md text-light-on-surface font-medium truncate">${escapeHtml(catName)}</span>
          <div class="inline-flex items-center gap-1 shrink-0">
            <button type="button" class="btn-rename-cat inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-label font-semibold text-light-primary hover:bg-light-primary/10 transition" data-cat="${escapeHtml(catName)}">
              <img src="assets/icons/editar.png?v=6" alt="" aria-hidden="true" class="w-3.5 h-3.5 mc-icon-img"/> Editar
            </button>
            <button type="button" class="btn-del-cat inline-flex items-center p-1 rounded-lg text-red-500 hover:bg-red-50 transition" data-cat="${escapeHtml(catName)}" title="Eliminar categoría">
              <img src="assets/icons/eliminar.png?v=6" alt="" aria-hidden="true" class="w-3.5 h-3.5 mc-icon-img"/>
            </button>
          </div>
        `;
        catListBody.appendChild(row);
      });

      catListBody.querySelectorAll('.btn-rename-cat').forEach(btn => {
        btn.addEventListener('click', async () => {
          const oldName = btn.dataset.cat;
          const newName = await showMotoPrompt(`Editar nombre de la categoría (${activeCatKind === 'income' ? 'Ingresos' : 'Gastos'}):`, oldName, {
            title: 'Editar categoría',
            confirmText: 'Guardar'
          });
          if (!newName || newName.trim() === oldName) return;
          const res = MotoData.renameCategory(activeCatKind, oldName, newName.trim());
          if (!res.success) { alert('⚠️ ' + res.message); return; }
          renderCategoriesModalList();
          refreshFilterCategoryDropdown();
          window.dispatchEvent(new CustomEvent('motocontrol-categories-updated'));
          showMotoToast(`Categoría actualizada a "${newName.trim()}".`, 'success');
        });
      });

      catListBody.querySelectorAll('.btn-del-cat').forEach(btn => {
        btn.addEventListener('click', async () => {
          const name = btn.dataset.cat;
          if (!(await showMotoConfirm(`¿Seguro que deseas eliminar la categoría "${name}"?`, { title: 'Eliminar categoría' }))) return;
          const res = MotoData.deleteCategory(activeCatKind, name);
          if (!res.success) { alert('⚠️ ' + res.message); return; }
          renderCategoriesModalList();
          refreshFilterCategoryDropdown();
          window.dispatchEvent(new CustomEvent('motocontrol-categories-updated'));
          showMotoToast(`Categoría "${name}" eliminada.`, 'success');
        });
      });
    }

    function openCategoriesModal(kind = null) {
      if (!catModal) return;
      if (kind === 'income' || kind === 'expense') activeCatKind = kind;
      document.querySelectorAll('.cat-kind-tab').forEach(t => {
        const active = t.dataset.catKind === activeCatKind;
        t.className = active
          ? 'cat-kind-tab flex-1 py-2 rounded-lg font-label text-label-md bg-white text-light-on-surface font-bold shadow-xs transition'
          : 'cat-kind-tab flex-1 py-2 rounded-lg font-label text-label-md text-light-on-surface-variant hover:text-light-on-surface font-medium transition';
      });
      renderCategoriesModalList();
      catModal.classList.remove('hidden');
      catModal.classList.add('flex');
    }

    function closeCategoriesModal() {
      if (!catModal) return;
      catModal.classList.add('hidden');
      catModal.classList.remove('flex');
    }

    document.querySelectorAll('.btn-open-categories-modal').forEach(btn => {
      btn.addEventListener('click', () => {
        const tipoRadio = document.querySelector('input[name="movTipo"]:checked') || document.querySelector('input[name="tipo-movimiento"]:checked');
        const defaultKind = (tipoRadio && tipoRadio.value.toLowerCase().includes('ingreso')) ? 'income' : 'expense';
        openCategoriesModal(defaultKind);
      });
    });
    document.getElementById('close-categories-modal-btn')?.addEventListener('click', closeCategoriesModal);
    document.getElementById('done-categories-modal-btn')?.addEventListener('click', closeCategoriesModal);

    document.querySelectorAll('.cat-kind-tab').forEach(tab => {
      tab.addEventListener('click', () => openCategoriesModal(tab.dataset.catKind));
    });

    document.getElementById('add-category-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = document.getElementById('new-category-name');
      const val = inp?.value.trim() || '';
      if (!val) { alert('⚠️ Escribe el nombre de la nueva categoría.'); return; }
      const res = MotoData.addCategory(activeCatKind, val);
      if (!res.success) { alert('⚠️ ' + res.message); return; }
      if (inp) inp.value = '';
      renderCategoriesModalList();
      refreshFilterCategoryDropdown();
      window.dispatchEvent(new CustomEvent('motocontrol-categories-updated'));
      showMotoToast(`Categoría "${val}" agregada a ${activeCatKind === 'income' ? 'Ingresos' : 'Gastos'}.`, 'success');
    });

    refreshFilterCategoryDropdown();
    renderAccountsCards();
    renderLedgerTable();
    window.addEventListener('motocontrol-data-updated', () => {
      refreshFilterCategoryDropdown();
      renderAccountsCards();
      renderLedgerTable();
    });
  }

  // =========================================================================
  // 7. FORMULARIOS DE REGISTRO Y OPERACIÓN
  // =========================================================================
  function initFormsLogic() {
    // Formulario Motocarro y Conductor
    const formMoto = document.getElementById('motocarro-form') || document.getElementById('form-motocarro');
    const sinConductorToggle = document.getElementById('sin-conductor-toggle');
    const conductorFields = document.getElementById('conductor-fields');
    const nombreConductor = document.getElementById('nombre-conductor');
    const cedula = document.getElementById('cedula');
    const telefono = document.getElementById('telefono');
    const intercaladoBadge = document.getElementById('conductor-intercalado-badge');
    const intercaladoBadgeText = document.getElementById('conductor-intercalado-badge-text');

    if (sinConductorToggle) {
      sinConductorToggle.addEventListener('change', () => {
        const disabled = sinConductorToggle.checked;
        if (conductorFields) conductorFields.classList.toggle('opacity-50', disabled);
        [nombreConductor, cedula, telefono].forEach(input => {
          if (input) {
            input.disabled = disabled;
            if (disabled) input.removeAttribute('required');
            else input.setAttribute('required', '');
          }
        });
        if (disabled && intercaladoBadge) {
          intercaladoBadge.classList.add('hidden');
          intercaladoBadge.classList.remove('flex');
        }
      });
    }

    // Detección automática al escribir o seleccionar un conductor existente (turno intercalado)
    if (nombreConductor) {
      nombreConductor.addEventListener('input', () => {
        const val = nombreConductor.value.trim();
        const details = MotoData.getDriverDetails ? MotoData.getDriverDetails(val) : null;
        const existingVehicles = MotoData.getDriverVehicles ? MotoData.getDriverVehicles(val) : [];

        if (details) {
          if (cedula && details.cedula && details.cedula !== '-') cedula.value = details.cedula;
          if (telefono && details.phone && details.phone !== '-') telefono.value = details.phone;
        }

        if (existingVehicles.length > 0) {
          if (intercaladoBadge) {
            intercaladoBadge.classList.remove('hidden');
            intercaladoBadge.classList.add('flex');
            if (intercaladoBadgeText) {
              const plates = existingVehicles.map(v => `${v.plate} (${v.color})`).join(', ');
              intercaladoBadgeText.textContent = `Conductor activo en ${plates}. Se asociará para turno intercalado (1 día sí y 1 día no).`;
            }
          }
        } else {
          if (intercaladoBadge) {
            intercaladoBadge.classList.add('hidden');
            intercaladoBadge.classList.remove('flex');
          }
        }
      });
    }

    // Botones rápidos de tarifa diaria sugerida
    document.querySelectorAll('.chip-tarifa-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const inp = document.getElementById('tarifa-asignada');
        if (inp && btn.dataset.val) inp.value = btn.dataset.val;
      });
    });

    // Conexión checkbox: El conductor es el mismo propietario
    const mismoPropietarioToggle = document.getElementById('mismo-propietario-toggle');
    if (mismoPropietarioToggle) {
      mismoPropietarioToggle.addEventListener('change', () => {
        if (mismoPropietarioToggle.checked) {
          const propNombre = document.getElementById('propietario-nombre');
          const propCedula = document.getElementById('propietario-cedula');
          if (nombreConductor && propNombre && nombreConductor.value) propNombre.value = nombreConductor.value;
          if (cedula && propCedula && cedula.value) propCedula.value = cedula.value;
        }
      });
    }

    if (formMoto) {
      let isSubmitting = false;

      const handleMotoSubmit = (e) => {
        if (e) {
          e.preventDefault();
          e.stopPropagation();
        }

        if (isSubmitting) return;

        const placaInput = document.getElementById('placa');
        const placa = (placaInput?.value || '').toUpperCase().trim();
        if (!placa) {
          alert('⚠️ Por favor ingresa la Placa del motocarro en la Sección 1 (por ejemplo: MCT-912).');
          if (placaInput) {
            placaInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
            placaInput.focus();
            placaInput.classList.add('border-red-500', 'ring-2', 'ring-red-500');
            setTimeout(() => {
              placaInput.classList.remove('border-red-500', 'ring-2', 'ring-red-500');
            }, 4000);
          }
          return;
        }

        const isSinConductor = Boolean(sinConductorToggle?.checked) || !(nombreConductor?.value || '').trim();
        const nombreConductorVal = isSinConductor ? 'Sin conductor' : (nombreConductor?.value || '').trim();

        const tarifaInput = document.getElementById('tarifa-asignada');
        const tarifaRaw = (tarifaInput?.value || '').trim();
        const tarifa = tarifaRaw === '' ? NaN : Number(tarifaRaw);
        if (!Number.isFinite(tarifa) || tarifa <= 0) {
          alert('⚠️ Por favor ingresa un valor válido para la tarifa diaria (mayor a 0).');
          if (tarifaInput) {
            tarifaInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
            tarifaInput.focus();
          }
          return;
        }

        const existingVeh = MotoData.findVehicle ? MotoData.findVehicle({ plate: placa }) : null;
        if (existingVeh && existingVeh.status !== 'sold') {
          alert(`⚠️ Ya existe un motocarro activo con la placa ${placa}. Si deseas editarlo, puedes ir a la vista Flota.`);
          if (placaInput) {
            placaInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
            placaInput.focus();
          }
          return;
        }

        isSubmitting = true;
        setTimeout(() => { isSubmitting = false; }, 1000);

        const colorRadio = document.querySelector('input[name="colorVehiculo"]:checked') || document.querySelector('input[name="color-motocarro"]:checked');
        const color = colorRadio ? colorRadio.value : 'Azul';
        const modelo = (document.getElementById('marca-modelo') || document.getElementById('modelo'))?.value.trim() || 'Bajaj RE 4S';
        const anio = document.getElementById('anio')?.value || '2025';
        const chasisVal = (document.getElementById('chasis')?.value || '').trim().toUpperCase() || '-';
        const propNombreVal = (document.getElementById('propietario-nombre')?.value || '').trim();
        const propCedulaVal = (document.getElementById('propietario-cedula')?.value || '').trim();

        const cc = isSinConductor ? '-' : (cedula?.value.trim() || '-');
        const tel = isSinConductor ? '-' : (telefono?.value.trim() || '-');
        const lic = document.getElementById('licencia')?.value || 'A2';
        const venceLic = document.getElementById('vence-licencia')?.value || '';
        const cuenta = document.getElementById('cuenta-recaudo')?.value || '';
        const kmVal = Number(document.getElementById('kilometraje')?.value || 0);

        try {
          const addRes = window.MotoData.addVehicle({
            plate: placa,
            color: color,
            model: `${modelo} (${anio})`,
            chassis: chasisVal,
            ownerName: propNombreVal || (nombreConductorVal !== 'Sin conductor' ? nombreConductorVal : 'Propietario Flota'),
            ownerCedula: propCedulaVal || (cc !== '-' ? cc : ''),
            driver: nombreConductorVal,
            cedula: cc,
            phone: tel,
            license: lic,
            venceLicencia: venceLic || 'Vigente',
            dailyRate: tarifa,
            account: cuenta,
            status: isSinConductor ? 'idle' : 'route',
            statusText: isSinConductor ? 'Sin conductor' : 'En ruta',
            soatExpiry: 'Vigente',
            tecnoExpiry: 'Vigente',
            km: kmVal
          });
          if (!addRes || !addRes.success) {
            alert('⚠️ ' + (addRes?.message || 'No se pudo registrar el motocarro.'));
            return;
          }

          // In-page feedback banner si está disponible
          const feedbackSuccess = document.getElementById('feedback-success');
          const feedbackTitle = document.getElementById('feedback-title');
          const feedbackDetail = document.getElementById('feedback-detail');
          if (feedbackSuccess && feedbackTitle && feedbackDetail) {
            feedbackTitle.textContent = `¡Motocarro ${placa} guardado con éxito!`;
            feedbackDetail.textContent = `Asignado a ${nombreConductorVal} con tarifa de $${tarifa.toLocaleString('es-CO')}/día (${color}).`;
            feedbackSuccess.classList.remove('hidden');
          }

          formMoto.reset();
          alert(`¡Motocarro ${placa} color ${color} con tarifa de $${tarifa.toLocaleString('es-CO')}/día y conductor ${nombreConductorVal} guardado exitosamente!`);
          
          navigateTo('flota');
          if (typeof populateDynamicSelects === 'function') populateDynamicSelects();
          if (typeof renderFleetTable === 'function') renderFleetTable();
        } catch (err) {
          console.error('Error al guardar motocarro:', err);
          alert('❌ Ocurrió un error al guardar el motocarro: ' + (err.message || err));
        }
      };

      formMoto.addEventListener('submit', handleMotoSubmit);

      const btnSave = document.getElementById('btn-save-motocarro');
      if (btnSave) {
        btnSave.addEventListener('click', (e) => {
          handleMotoSubmit(e);
        });
      }
    }

    // Formulario Configurar Tarifa (CON CÁLCULO PARA TURNO INTERCALADO 1 DÍA SÍ, 1 DÍA NO)
    const valorDiario = document.getElementById('valor-diario');
    const valorDominical = document.getElementById('valor-dominical');
    const proyeccion = document.getElementById('proyeccion-semanal');
    const proyMes = document.getElementById('proyeccion-mensual');
    const proyDet = document.getElementById('proyeccion-detalle');
    const selectedCount = document.getElementById('selected-count');

    function updateProjection() {
      const diario = Number(valorDiario?.value || 0);
      const dom = Number(valorDominical?.value || 0);

      // Turno intercalado: 1 día sí y 1 día no
      // Promedio semanal de 3.5 días laborados (3 ordinarios + 1 domingo alterno quincenal)
      const semanal = Math.round(diario * 3 + dom * 0.5);
      // Promedio mensual de 15 días laborados (13 ordinarios + 2 domingos)
      const mensual = Math.round(diario * 13 + dom * 2);

      if (proyeccion) proyeccion.textContent = '$ ' + semanal.toLocaleString('es-CO');
      if (proyMes) proyMes.textContent = `Est. mensual: $ ${mensual.toLocaleString('es-CO')} (15 turnos)`;
      if (proyDet) proyDet.textContent = `Turno intercalado: 3 ordinarios ($${(diario*3).toLocaleString('es-CO')}) + 1 domingo alterno ($${Math.round(dom*0.5).toLocaleString('es-CO')})`;
    }

    function updateTarifaCount() {
      const checkboxes = document.querySelectorAll('.tarifa-vehiculo');
      const count = Array.from(checkboxes).filter(c => c.checked).length;
      if (selectedCount) selectedCount.textContent = `${count} seleccionado${count === 1 ? '' : 's'}`;
    }

    const tarifaDriverFilter = document.getElementById('tarifa-filter-driver');
    const tarifaColorFilter = document.getElementById('tarifa-filter-color');
    const tarifaPlateText = document.getElementById('tarifa-loaded-plate-text');
    const tarifaPlateBadge = document.getElementById('tarifa-loaded-plate-badge');
    const tarifaGrid = document.getElementById('tarifa-form-vehicles-grid');

    function updateTarifaVehicleMatch() {
      const dVal = (tarifaDriverFilter?.value || '').trim().toLowerCase();
      const cVal = (tarifaColorFilter?.value || '').trim().toLowerCase();
      const vehs = (MotoData.getVehicles ? MotoData.getVehicles() : []).filter(v => v.status !== 'sold');
      const matched = vehs.filter(v => {
        const okD = !dVal || (v.driver || '').toLowerCase() === dVal;
        const okC = !cVal || (v.color || '').toLowerCase().includes(cVal.replace('ó', 'o')) || (v.color || '').toLowerCase() === cVal;
        return okD && okC;
      });
      if (tarifaPlateText) {
        if (matched.length === 1) {
          tarifaPlateText.textContent = `${matched[0].plate} (${matched[0].color || 'Azul'})`;
        } else if (matched.length > 1 && (dVal || cVal)) {
          tarifaPlateText.textContent = `${matched.map(m => m.plate).join(', ')}`;
        } else if (!dVal && !cVal) {
          tarifaPlateText.textContent = '- Escoja conductor y color -';
        } else {
          tarifaPlateText.textContent = 'Sin coincidencia';
        }
      }
      if (tarifaPlateBadge) {
        tarifaPlateBadge.textContent = matched.length > 0 && (dVal || cVal) ? `${matched.length} und.` : '';
      }
      if (dVal || cVal) {
        const matchedSet = new Set(matched.map(m => m.plate));
        document.querySelectorAll('.tarifa-vehiculo').forEach(cb => {
          cb.checked = matchedSet.has(cb.value);
        });
        updateTarifaCount();
      }
    }

    if (tarifaDriverFilter) tarifaDriverFilter.addEventListener('change', updateTarifaVehicleMatch);
    if (tarifaColorFilter) tarifaColorFilter.addEventListener('change', updateTarifaVehicleMatch);
    if (tarifaGrid) {
      tarifaGrid.addEventListener('change', (e) => {
        if (e.target && e.target.classList.contains('tarifa-vehiculo')) {
          updateTarifaCount();
        }
      });
    }

    if (valorDiario) valorDiario.addEventListener('input', updateProjection);
    if (valorDominical) valorDominical.addEventListener('input', updateProjection);

    const formTarifa = document.getElementById('tarifa-form') || document.getElementById('form-tarifa');
    if (formTarifa) {
      let isSubmittingTarifa = false;
      const handleTarifaSubmit = (e) => {
        if (e) {
          e.preventDefault();
          e.stopPropagation();
        }
        if (isSubmittingTarifa) return;

        const nom = document.getElementById('nombre-tarifa')?.value.trim() || 'Tarifa Personalizada';
        const val = Number(valorDiario?.value || 0);
        const valDom = Number(document.getElementById('valor-dominical')?.value || 0);
        if (!Number.isFinite(val) || val <= 0) {
          alert('⚠️ Por favor ingresa un valor diario válido mayor a 0 para la tarifa.');
          valorDiario?.focus();
          valorDiario?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
        if (!Number.isFinite(valDom) || valDom < 0) {
          alert('⚠️ El valor dominical debe ser mayor o igual a 0.');
          return;
        }

        const checkedVehs = document.querySelectorAll('#tarifa-form-vehicles-grid input[type="checkbox"]:checked');
        if (checkedVehs.length === 0) {
          alert('⚠️ Selecciona al menos un motocarro para aplicar la tarifa.');
          return;
        }

        isSubmittingTarifa = true;
        setTimeout(() => { isSubmittingTarifa = false; }, 1000);

        // Actualizar tarifa asignada en los motocarros seleccionados
        let updatedCount = 0;
        let failedMsg = '';
        checkedVehs.forEach(cb => {
          if (failedMsg) return;
          const pl = cb.value;
          if (pl && MotoData.updateVehicle) {
            const uRes = MotoData.updateVehicle(pl, { dailyRate: val, sundayRate: valDom, rateName: nom });
            if (uRes && uRes.success) updatedCount++;
            else failedMsg = uRes?.message || 'No tienes permiso para modificar tarifas.';
          }
        });
        if (failedMsg) {
          alert('⚠️ ' + failedMsg);
          return;
        }

        alert(`¡Tarifa "${nom}" ($${val.toLocaleString('es-CO')}/día en esquema intercalado) guardada exitosamente! Se actualizó la tarifa de ${updatedCount} motocarro(s).`);
        navigateTo('tarifas');
      };

      formTarifa.addEventListener('submit', handleTarifaSubmit);
      document.getElementById('btn-save-tarifa')?.addEventListener('click', handleTarifaSubmit);
    }

    updateProjection();

    // Formulario Mantenimiento y Repuestos
    setupVehicleAutoFiller({
      driverSelectId: 'mant-filter-driver',
      colorSelectId: 'mant-filter-color',
      plateSelectId: 'mant-motocarro',
      badgeId: 'mant-auto-badge',
      badgeTextId: 'mant-auto-badge-text'
    });

    // Formulario Mantenimiento y Repuestos (Con Cálculo Dinámico de Intervalos en Días / Km y Repuestos)
    const mantServiceSelect = document.getElementById('mant-service-type');
    const mantFechaInput = document.getElementById('mant-fecha');
    const mantNextDateInput = document.getElementById('mant-next-date');
    const mantNextInfo = document.getElementById('mant-next-info');
    const mantManoObra = document.getElementById('mano-obra');
    const mantPlacaSelect = document.getElementById('mant-motocarro');
    const repuestoEquipoInput = document.getElementById('repuesto-equipo');
    const totalOrdenEl = document.getElementById('total-orden');
    const partsTbodyEl = document.getElementById('parts-tbody');
    let orderParts = [];

    function syncMantEquipo() {
      if (repuestoEquipoInput && mantPlacaSelect) {
        repuestoEquipoInput.value = mantPlacaSelect.value || 'Sin placa';
      }
    }

    function renderOrderParts() {
      const labor = Number(mantManoObra?.value || 0);
      let partsTotal = 0;
      orderParts.forEach(p => { partsTotal += p.qty * p.unitPrice; });
      if (totalOrdenEl) {
        totalOrdenEl.textContent = '$ ' + (labor + partsTotal).toLocaleString('es-CO');
      }
      if (!partsTbodyEl) return;
      partsTbodyEl.innerHTML = '';
      if (orderParts.length === 0) {
        partsTbodyEl.innerHTML = `
          <tr>
            <td colspan="5" class="px-gutter-sm py-4 text-center font-body text-body-sm text-light-outline">
              Ningún repuesto agregado aún. Opcionalmente elige uno arriba y pulsa "Agregar repuesto".
            </td>
          </tr>
        `;
        return;
      }
      orderParts.forEach((p, idx) => {
        const sub = p.qty * p.unitPrice;
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td class="px-gutter-sm py-2 font-body text-body-sm text-light-on-surface font-medium">${p.partName}</td>
          <td class="px-gutter-sm py-2 font-mono text-mono-md text-light-on-surface-variant">${p.plate || '-'}</td>
          <td class="px-gutter-sm py-2 font-mono text-mono-md text-right tabular-nums">${p.qty}</td>
          <td class="px-gutter-sm py-2 font-mono text-mono-md text-right tabular-nums">$ ${sub.toLocaleString('es-CO')}</td>
          <td class="px-gutter-sm py-2 text-right">
            <button type="button" class="remove-order-part-btn text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50" data-idx="${idx}" title="Quitar repuesto">
              <i class="ti ti-x text-[16px]"></i>
            </button>
          </td>
        `;
        partsTbodyEl.appendChild(tr);
      });
      partsTbodyEl.querySelectorAll('.remove-order-part-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          orderParts.splice(Number(btn.dataset.idx), 1);
          renderOrderParts();
        });
      });
    }

    ['change', 'input'].forEach(ev => {
      mantPlacaSelect?.addEventListener(ev, syncMantEquipo);
    });
    document.getElementById('mant-filter-driver')?.addEventListener('change', () => setTimeout(syncMantEquipo, 20));
    document.getElementById('mant-filter-color')?.addEventListener('change', () => setTimeout(syncMantEquipo, 20));
    mantManoObra?.addEventListener('input', renderOrderParts);

    document.getElementById('btn-add-order-part')?.addEventListener('click', () => {
      const partKey = document.getElementById('repuesto-select')?.value || '';
      const qtyRaw = Number(document.getElementById('repuesto-cantidad')?.value);
      const qty = Number.isFinite(qtyRaw) ? Math.floor(qtyRaw) : 0;
      const plate = mantPlacaSelect?.value || '';
      if (!partKey) {
        alert('Selecciona un repuesto del inventario antes de agregarlo.');
        return;
      }
      if (qty <= 0) {
        alert('Ingresa una cantidad válida mayor a 0.');
        return;
      }
      const parts = MotoData.getSpareParts ? MotoData.getSpareParts() : [];
      const partObj = parts.find(p => (p.code || p.name) === partKey) || {};
      const alreadyAddedQty = orderParts.filter(op => op.partCode === (partObj.code || partKey)).reduce((s, op) => s + op.qty, 0);
      const avail = Number(partObj.stock ?? 0);
      if (partObj.name && (qty + alreadyAddedQty) > avail) {
        alert(`Stock insuficiente para "${partObj.name}". Disponible: ${avail} und.`);
        return;
      }
      const existingItem = orderParts.find(op => op.partCode === (partObj.code || partKey));
      if (existingItem) {
        existingItem.qty += qty;
      } else {
        orderParts.push({
          partCode: partObj.code || partKey,
          partName: partObj.name || partKey,
          service: partObj.category || 'Repuesto',
          plate: plate || 'General',
          qty: qty,
          unitPrice: Number(partObj.unitPrice ?? partObj.price ?? 0)
        });
      }
      syncMantEquipo();
      renderOrderParts();
    });

    syncMantEquipo();
    renderOrderParts();

    const mantPrevSearch = document.getElementById('mant-prev-search');
    const mantPrevCount = document.getElementById('mant-prev-count');
    const mantPrevBlock = document.getElementById('mant-preventive-block');
    const mantCorrBlock = document.getElementById('mant-corrective-block');
    const mantCorrSysSelect = document.getElementById('mant-corrective-system');
    const mantNewCorrSysBox = document.getElementById('mant-new-corr-sys-box');
    const mantNewCorrSysInput = document.getElementById('mant-new-corr-sys-input');
    const mantCorrWorkInput = document.getElementById('mant-corrective-work');

    function normalizeSearchText(str) {
      return String(str || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
    }

    function matchesPreventiveQuery(serviceName, rawQuery) {
      const q = normalizeSearchText(rawQuery);
      if (!q) return true;
      const hay = normalizeSearchText(serviceName);
      if (hay.includes(q)) return true;
      const stop = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'a', 'en', 'y', 'por', 'para']);
      const tokens = q.split(/\s+/).filter(w => w && !stop.has(w));
      if (tokens.length === 0) return true;
      return tokens.every(tok => hay.includes(tok));
    }

    function populateCorrectiveSystemsUI(selectedSys = '') {
      if (!mantCorrSysSelect) return;
      const systems = MotoData.getCorrectiveSystems ? MotoData.getCorrectiveSystems() : ['Motor', 'Transmisión y Embrague', 'Sistema Eléctrico', 'Frenos'];
      const prev = selectedSys || mantCorrSysSelect.value || systems[0] || '';
      mantCorrSysSelect.innerHTML = '';
      systems.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s;
        opt.textContent = s;
        mantCorrSysSelect.appendChild(opt);
      });
      const match = systems.find(s => s.toLowerCase() === prev.toLowerCase());
      if (match) mantCorrSysSelect.value = match;
    }

    document.getElementById('btn-toggle-new-corr-sys')?.addEventListener('click', () => {
      if (!mantNewCorrSysBox) return;
      const hidden = mantNewCorrSysBox.classList.contains('hidden');
      mantNewCorrSysBox.classList.toggle('hidden', !hidden);
      mantNewCorrSysBox.classList.toggle('flex', hidden);
      if (hidden) mantNewCorrSysInput?.focus();
    });

    document.getElementById('btn-save-new-corr-sys')?.addEventListener('click', () => {
      const val = (mantNewCorrSysInput?.value || '').trim();
      if (!val) {
        alert('Escribe el nombre del nuevo sistema.');
        mantNewCorrSysInput?.focus();
        return;
      }
      const res = MotoData.addCorrectiveSystem ? MotoData.addCorrectiveSystem(val) : { success: true, system: val };
      if (!res || !res.success) {
        alert('⚠️ ' + (res?.message || 'No se pudo agregar el sistema.'));
        return;
      }
      if (mantNewCorrSysInput) mantNewCorrSysInput.value = '';
      mantNewCorrSysBox?.classList.add('hidden');
      mantNewCorrSysBox?.classList.remove('flex');
      populateCorrectiveSystemsUI(res.system || val);
    });

    function populateMantServiceOptions() {
      if (!mantServiceSelect) return;
      const types = MotoData.getMaintenanceTypes ? MotoData.getMaintenanceTypes() : [];
      const preventiveTypes = types.filter(t => !(String(t.classification || '').toLowerCase().includes('correctivo') || t.controlType === 'none'));
      const query = mantPrevSearch ? mantPrevSearch.value : '';
      const filtered = preventiveTypes.filter(t => matchesPreventiveQuery(t.name, query));
      const currentVal = mantServiceSelect.value;
      mantServiceSelect.innerHTML = '';

      if (filtered.length === 0) {
        const emptyOpt = document.createElement('option');
        emptyOpt.value = '';
        emptyOpt.textContent = query.trim()
          ? `Sin preventivos que coincidan con "${query.trim()}"`
          : '-- No hay mantenimientos preventivos configurados --';
        mantServiceSelect.appendChild(emptyOpt);
      } else {
        filtered.forEach(t => {
          const opt = document.createElement('option');
          opt.value = t.id;
          const isDays = (t.controlType || 'dias') === 'dias';
          const freqText = isDays ? `Cada ${t.frequencyDays || 30} días` : `Cada ${t.frequencyKm || 3000} km`;
          opt.textContent = `${t.name} (${freqText})`;
          opt.dataset.days = t.frequencyDays || 30;
          opt.dataset.km = t.frequencyKm || 3000;
          opt.dataset.control = t.controlType || 'dias';
          opt.dataset.labor = t.estLabor || 0;
          opt.dataset.name = t.name;
          opt.dataset.class = 'Preventivo';
          mantServiceSelect.appendChild(opt);
        });
      }

      if (mantPrevCount) {
        if (query.trim()) {
          mantPrevCount.textContent = `${filtered.length} resultado${filtered.length === 1 ? '' : 's'}`;
          mantPrevCount.classList.remove('hidden');
        } else {
          mantPrevCount.classList.add('hidden');
        }
      }

      if (currentVal && Array.from(mantServiceSelect.options).some(o => o.value === currentVal)) {
        mantServiceSelect.value = currentVal;
      }
      calcNextMaintenanceDate();
    }

    if (mantPrevSearch) {
      mantPrevSearch.addEventListener('input', populateMantServiceOptions);
      mantPrevSearch.addEventListener('search', populateMantServiceOptions);
    }

    function calcNextMaintenanceDate() {
      if (!mantServiceSelect || !mantNextDateInput) return;
      const opt = mantServiceSelect.options[mantServiceSelect.selectedIndex];
      if (!opt) return;

      const days = Number(opt.dataset.days || 0);
      const control = opt.dataset.control || 'dias';
      const labor = Number(opt.dataset.labor || 0);
      const isCorr = String(opt.dataset.class || '').toLowerCase().includes('correctivo') || control === 'none';

      if (mantManoObra && (!mantManoObra.value || mantManoObra.value == '0') && labor > 0) {
        mantManoObra.value = labor;
        renderOrderParts();
      }

      if (isCorr) {
        mantNextDateInput.value = '';
        if (mantNextInfo) {
          mantNextInfo.textContent = 'Correctivo — No aplica tiempo de control ni próxima fecha.';
        }
        return;
      }

      const safeDays = days > 0 ? days : 30;
      const execDateStr = mantFechaInput?.value || getTodayISO();
      const execDate = new Date(execDateStr + 'T12:00:00');
      execDate.setDate(execDate.getDate() + safeDays);

      const nextIso = `${execDate.getFullYear()}-${String(execDate.getMonth() + 1).padStart(2, '0')}-${String(execDate.getDate()).padStart(2, '0')}`;
      mantNextDateInput.value = nextIso;

      if (mantNextInfo) {
        if (control === 'dias') {
          mantNextInfo.textContent = `Ciclo por días: ${safeDays} días. Próximo vencimiento calculado: ${nextIso}`;
        } else {
          mantNextInfo.textContent = `Ciclo por odómetro: cada ${opt.dataset.km || 3000} km (Aprox. ${safeDays} días: ${nextIso})`;
        }
      }
    }

    if (mantFechaInput) {
      if (!mantFechaInput.value) {
        mantFechaInput.value = getTodayISO();
      }
      mantFechaInput.addEventListener('change', calcNextMaintenanceDate);
    }

    const mantCorrReportSel = document.getElementById('mant-corrective-report');
    const mantCorrReportItemsWrap = document.getElementById('mant-corrective-report-items-wrap');
    const mantCorrReportItemsBox = document.getElementById('mant-corrective-report-items');
    const mantCloseReportChk = document.getElementById('mant-close-report-on-save');

    function populateCorrectiveReportsForPlate() {
      if (!mantCorrReportSel) return;
      const plate = String(document.getElementById('mant-motocarro')?.value || '').trim().toUpperCase();
      const reports = (MotoData.getEquipmentReports ? MotoData.getEquipmentReports() : [])
        .filter(r => r.status !== 'closed' && (!plate || String(r.plate || '').toUpperCase() === plate));
      const prev = mantCorrReportSel.value || '';
      mantCorrReportSel.innerHTML = '<option value="">-- Sin reporte asociado --</option>';
      reports.forEach(r => {
        const pend = (r.items || []).filter(it => !it.solved).length;
        const opt = document.createElement('option');
        opt.value = r.id;
        opt.dataset.code = r.code;
        opt.textContent = `${r.code} (${r.plate}) — ${pend} novedad(es) pendiente(s)`;
        mantCorrReportSel.appendChild(opt);
      });
      if (prev && Array.from(mantCorrReportSel.options).some(o => o.value === prev)) {
        mantCorrReportSel.value = prev;
      }
      renderSelectedCorrectiveReportItems();
    }

    function renderSelectedCorrectiveReportItems() {
      if (!mantCorrReportItemsWrap || !mantCorrReportItemsBox || !mantCorrReportSel) return;
      const repId = mantCorrReportSel.value;
      if (!repId) {
        mantCorrReportItemsWrap.classList.add('hidden');
        mantCorrReportItemsWrap.classList.remove('flex');
        mantCorrReportItemsBox.innerHTML = '';
        return;
      }
      const rep = (MotoData.getEquipmentReports ? MotoData.getEquipmentReports() : []).find(r => r.id === repId);
      const pendingItems = rep ? (rep.items || []).filter(it => !it.solved) : [];
      if (pendingItems.length === 0) {
        mantCorrReportItemsWrap.classList.add('hidden');
        mantCorrReportItemsWrap.classList.remove('flex');
        return;
      }
      mantCorrReportItemsWrap.classList.remove('hidden');
      mantCorrReportItemsWrap.classList.add('flex');
      mantCorrReportItemsBox.innerHTML = pendingItems.map(it => `
        <label class="flex items-center gap-2 px-2.5 py-1.5 rounded border text-xs cursor-pointer ${it.severity === 'critical' ? 'bg-red-50 border-red-200 text-red-900' : 'bg-amber-50 border-amber-200 text-amber-900'}">
          <input type="checkbox" class="mant-solve-rep-item rounded text-light-primary focus:ring-light-primary" value="${escapeHtml(it.id)}" checked/>
          <span>${it.severity === 'critical' ? '🔴' : '🟡'} ${escapeHtml(it.text)}</span>
        </label>
      `).join('');
    }

    mantCorrReportSel?.addEventListener('change', renderSelectedCorrectiveReportItems);
    document.getElementById('mant-motocarro')?.addEventListener('change', populateCorrectiveReportsForPlate);

    const mantClassSel = document.getElementById('mant-clasificacion');
    const mantCorrStatusWrap = document.getElementById('mant-corrective-status-wrap');
    const mantNextScheduleBox = document.getElementById('mant-next-schedule-box');
    const mantRemindersWrap = document.getElementById('mant-reminders-wrap');
    const syncFormMantStatusVisibility = () => {
      if (!mantClassSel) return;
      const isCorr = String(mantClassSel.value || '').toLowerCase().includes('correctivo');
      if (mantPrevBlock) {
        mantPrevBlock.classList.toggle('hidden', isCorr);
        mantPrevBlock.classList.toggle('flex', !isCorr);
      }
      if (mantCorrBlock) {
        mantCorrBlock.classList.toggle('hidden', !isCorr);
        mantCorrBlock.classList.toggle('flex', isCorr);
      }
      if (mantCorrStatusWrap) mantCorrStatusWrap.classList.toggle('hidden', !isCorr);
      if (mantNextScheduleBox) mantNextScheduleBox.classList.toggle('hidden', isCorr);
      if (mantRemindersWrap) mantRemindersWrap.classList.toggle('hidden', isCorr);
      if (isCorr) {
        populateCorrectiveSystemsUI();
        populateCorrectiveReportsForPlate();
        if (mantNextDateInput) mantNextDateInput.value = '';
      } else {
        calcNextMaintenanceDate();
      }
    };

    if (mantServiceSelect) {
      mantServiceSelect.addEventListener('change', () => {
        calcNextMaintenanceDate();
      });
    }

    populateMantServiceOptions();
    populateCorrectiveSystemsUI();
    window.addEventListener('motocontrol-data-updated', () => {
      populateMantServiceOptions();
      populateCorrectiveSystemsUI();
    });

    if (mantClassSel) {
      mantClassSel.addEventListener('change', syncFormMantStatusVisibility);
      syncFormMantStatusVisibility();
    }

    const formMantenimiento = document.getElementById('mant-form') || document.getElementById('form-mantenimiento');
    if (formMantenimiento) {
      let isSubmittingMant = false;
      const handleMantSubmit = (e) => {
        if (e) {
          e.preventDefault();
          e.stopPropagation();
        }
        if (isSubmittingMant) return;

        const vehicles = MotoData.getVehicles ? MotoData.getVehicles() : [];
        const activeVehicles = vehicles.filter(v => v.status !== 'sold');

        if (activeVehicles.length === 0) {
          alert('⚠️ Primero debes registrar al menos un motocarro en la flota para programar mantenimientos.');
          navigateTo('form-motocarro');
          return;
        }

        const placaSelect = document.getElementById('mant-motocarro') || document.getElementById('maint-motocarro');
        let placa = (placaSelect?.value || '').trim().toUpperCase();
        if (!placa && activeVehicles.length > 0) {
          placa = activeVehicles[0].plate;
          if (placaSelect) placaSelect.value = placa;
        }

        if (!placa) {
          alert('⚠️ Por favor selecciona la placa del motocarro.');
          placaSelect?.focus();
          placaSelect?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }

        const fechaInput = mantFechaInput;
        const fecha = (fechaInput?.value || '').trim() || getTodayISO();
        if (fechaInput && !fechaInput.value) fechaInput.value = fecha;

        const tipo = (document.getElementById('mant-clasificacion') || document.getElementById('tipo-mantenimiento'))?.value || 'Preventivo';
        const isCorr = String(tipo).toLowerCase().includes('correctivo');
        let serviceName = 'Mantenimiento Preventivo';
        let correctiveSystem = '';
        const descInput = document.getElementById('proximo-preventivo') || document.getElementById('descripcion-trabajo');
        let desc = '';

        if (isCorr) {
          correctiveSystem = (mantCorrSysSelect?.value || '').trim() || 'General';
          const corrWork = (mantCorrWorkInput?.value || '').trim();
          if (!corrWork) {
            alert('⚠️ Por favor describe qué trabajo o reparación correctiva se realizó (ej. Cambio de volante de inercia en el motor).');
            mantCorrWorkInput?.focus();
            mantCorrWorkInput?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
          }
          serviceName = `${correctiveSystem}: ${corrWork}`;
          const extraNotes = (descInput?.value || '').trim();
          desc = extraNotes ? `${corrWork} — ${extraNotes}` : corrWork;
        } else {
          const opt = mantServiceSelect?.options[mantServiceSelect.selectedIndex];
          if (!opt || !opt.value) {
            alert('⚠️ Por favor selecciona un mantenimiento preventivo de la lista.');
            mantServiceSelect?.focus();
            return;
          }
          serviceName = opt.dataset.name || opt.text || 'Mantenimiento Preventivo';
          desc = descInput?.value.trim() || serviceName;
        }

        const costoInput = (document.getElementById('mano-obra') || document.getElementById('costo-estimado'));
        const laborCost = Number(costoInput?.value || 0);
        if (!Number.isFinite(laborCost) || laborCost < 0) {
          alert('⚠️ El costo de mano de obra debe ser un número mayor o igual a 0.');
          return;
        }
        const partsTotal = orderParts.reduce((s, p) => s + (p.qty * p.unitPrice), 0);
        const totalCost = laborCost + partsTotal;
        const cuenta = document.getElementById('cuenta-pago')?.value || '';
        const nextDate = mantNextDateInput?.value || '';
        const km = Number(document.getElementById('mant-km')?.value || 0);
        const partsSummary = orderParts.length > 0
          ? orderParts.map(p => `${p.partName} (x${p.qty})`).join(', ')
          : 'Sin repuestos adicionales';

        isSubmittingMant = true;
        setTimeout(() => { isSubmittingMant = false; }, 1000);

        const v = vehicles.find(veh => veh.plate === placa) || {};

        try {
          const mantStatus = isCorr
            ? (document.getElementById('mant-corrective-status')?.value || 'done')
            : 'valid';
          const mantReminderDays = getReminderDays('mant-reminders-group', [15, 7, 1]);
          const linkedRepId = isCorr && mantCorrReportSel ? mantCorrReportSel.value : '';
          const linkedRepCode = linkedRepId ? (mantCorrReportSel.options[mantCorrReportSel.selectedIndex]?.dataset.code || '') : '';
          const orderRes = MotoData.addMaintenanceOrder({
            plate: placa,
            driver: v.driver || 'Conductor asignado',
            type: tipo,
            system: correctiveSystem,
            reportId: linkedRepId,
            reportCode: linkedRepCode,
            serviceName: serviceName,
            partsUsed: partsSummary,
            desc: desc,
            cost: totalCost,
            laborCost: laborCost,
            partsCost: partsTotal,
            date: fecha,
            nextDate: isCorr ? '' : nextDate,
            km: km,
            status: mantStatus,
            reminderDays: mantReminderDays
          });
          if (!orderRes || !orderRes.success) {
            alert('⚠️ ' + (orderRes?.message || 'No se pudo registrar la orden de mantenimiento.'));
            return;
          }

          let followUpMsg = '';
          if (linkedRepId && MotoData.linkOrderToReport) {
            const solvedIds = Array.from(document.querySelectorAll('.mant-solve-rep-item:checked')).map(cb => cb.value);
            const closeRep = Boolean(mantCloseReportChk && mantCloseReportChk.checked);
            const linkRes = MotoData.linkOrderToReport(linkedRepId, orderRes.id, solvedIds, closeRep);
            if (linkRes && linkRes.followUpReport) {
              followUpMsg = `\n📋 Reporte ${linkedRepCode} cerrado; se generó la orden pendiente ${linkRes.followUpReport.code} con ${linkRes.pendingCount} novedad(es) restante(s).`;
            } else if (closeRep && linkRes && linkRes.success) {
              followUpMsg = `\n✅ Reporte ${linkedRepCode} cerrado al 100%.`;
            }
          }

          orderParts.forEach(p => {
            if (MotoData.addPartUsage) {
              MotoData.addPartUsage({
                orderId: orderRes.id || '',
                plate: placa,
                partCode: p.partCode,
                partName: p.partName,
                service: serviceName,
                qty: p.qty,
                unitPrice: p.unitPrice,
                date: fecha
              });
            }
          });

          // Solo descontar mano de obra de la cuenta bancaria: los repuestos ya fueron pagados al comprar stock
          if (laborCost > 0 && cuenta) {
            MotoData.addTransaction({
              type: 'expense',
              account: cuenta,
              plate: placa,
              category: 'Mantenimiento',
              concept: `${tipo} (Mano de obra): ${serviceName} - ${placa}`,
              amount: laborCost,
              date: fecha,
              sourceType: 'maintenanceOrder',
              sourceId: orderRes.id || ''
            });
          }

          formMantenimiento.reset();
          if (mantFechaInput) mantFechaInput.value = getTodayISO();
          if (mantPrevSearch) mantPrevSearch.value = '';
          populateMantServiceOptions();
          syncFormMantStatusVisibility();
          orderParts = [];
          renderOrderParts();
          alert(`¡Orden de mantenimiento para ${placa} (${serviceName}) guardada exitosamente!${partsTotal > 0 ? '\n(Los repuestos se descontaron del inventario sin duplicar el cobro en caja.)' : ''}${followUpMsg}`);
          navigateTo('mantenimientos');
          if (typeof renderMaintenanceTable === 'function') renderMaintenanceTable();
        } catch (err) {
          console.error('Error al guardar mantenimiento:', err);
          alert('❌ Error al guardar orden de mantenimiento: ' + (err.message || err));
        }
      };

      formMantenimiento.addEventListener('submit', handleMantSubmit);
      document.getElementById('btn-save-mant')?.addEventListener('click', handleMantSubmit);
    }

    // Formulario SOAT / Tecnomecánica
    setupVehicleAutoFiller({
      driverSelectId: 'doc-filter-driver',
      colorSelectId: 'doc-filter-color',
      plateSelectId: 'doc-motocarro',
      badgeId: 'doc-auto-badge',
      badgeTextId: 'doc-auto-badge-text'
    });

    const docForm = document.getElementById('doc-form');
    if (docForm) {
      let isSubmittingDoc = false;
      const handleDocSubmit = (e) => {
        if (e) {
          e.preventDefault();
          e.stopPropagation();
        }
        if (isSubmittingDoc) return;

        const vehicles = MotoData.getVehicles ? MotoData.getVehicles() : [];
        const activeVehicles = vehicles.filter(v => v.status !== 'sold');

        if (activeVehicles.length === 0) {
          alert('⚠️ Primero debes registrar al menos un motocarro en la flota para asignarle documentos (SOAT / Tecnomecánica / Impuestos).');
          navigateTo('form-motocarro');
          return;
        }

        const placaSelect = document.getElementById('doc-motocarro');
        let placa = (placaSelect?.value || '').trim().toUpperCase();
        if (!placa && activeVehicles.length > 0) {
          placa = activeVehicles[0].plate;
          if (placaSelect) placaSelect.value = placa;
        }

        if (!placa) {
          alert('⚠️ Por favor selecciona la placa del motocarro.');
          placaSelect?.focus();
          placaSelect?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }

        const tipo = document.getElementById('doc-tipo')?.value || 'SOAT';
        const venceInput = document.getElementById('doc-vencimiento');
        const vence = (venceInput?.value || '').trim();
        if (!vence) {
          alert('⚠️ Por favor ingresa la fecha de vencimiento del documento.');
          venceInput?.focus();
          venceInput?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }

        const val = Number(document.getElementById('doc-valor')?.value || 0);
        if (!Number.isFinite(val) || val < 0) {
          alert('⚠️ El valor del documento debe ser mayor o igual a 0.');
          return;
        }
        const cuenta = document.getElementById('doc-cuenta')?.value || '';
        const numero = document.getElementById('doc-numero')?.value.trim() || `POL-${Date.now().toString().slice(-6)}`;
        const entidad = document.getElementById('doc-entidad')?.value.trim() || (tipo === 'SOAT' ? 'Aseguradora SOAT' : 'CDA / Tránsito');

        isSubmittingDoc = true;
        setTimeout(() => { isSubmittingDoc = false; }, 1000);

        const v = vehicles.find(veh => veh.plate === placa) || {};

        try {
          const docExpedition = document.getElementById('doc-expedicion')?.value || '';
          const docReminderDays = getReminderDays('doc-reminders-group', [30, 15, 7]);
          let docRes = null;
          if (MotoData.quickUpdateDocumentByPlate) {
            docRes = MotoData.quickUpdateDocumentByPlate(placa, {
              type: tipo,
              expedition: docExpedition,
              expiry: vence,
              number: numero,
              entity: entidad,
              cost: val,
              account: cuenta,
              reminderDays: docReminderDays
            });
          } else {
            docRes = MotoData.addDocument({
              plate: placa,
              driver: v.driver || 'Conductor asignado',
              expedition: docExpedition,
              reminderDays: docReminderDays,
              cedula: v.cedula || '-',
              type: tipo,
              entity: entidad,
              number: numero,
              cost: val,
              expiry: vence
            });
          }
          if (docRes && docRes.success === false) {
            alert('⚠️ ' + docRes.message);
            return;
          }

          if (val > 0 && cuenta) {
            MotoData.addTransaction({
              type: 'expense',
              account: cuenta,
              plate: placa,
              driver: v.driver || 'Conductor asignado',
              category: 'SOAT / Tecnomecánica',
              concept: `Renovación ${tipo} ${placa} (${numero})`,
              amount: val,
              date: MotoData.getTodayLocalISO ? MotoData.getTodayLocalISO() : new Date().toISOString().split('T')[0],
              sourceType: 'document',
              sourceId: (docRes && docRes.id) || ''
            });
          }

          docForm.reset();
          alert(`¡Documento ${tipo} para el motocarro ${placa} guardado exitosamente con vencimiento ${vence}!`);
          navigateTo('documentacion');
          if (typeof renderDocumentsTable === 'function') renderDocumentsTable();
        } catch (err) {
          console.error('Error al guardar documento:', err);
          alert('❌ Error al guardar el documento: ' + (err.message || err));
        }
      };

      docForm.addEventListener('submit', handleDocSubmit);
      document.getElementById('btn-save-doc')?.addEventListener('click', handleDocSubmit);
    }

    // Formulario Gasto o Movimiento
    setupVehicleAutoFiller({
      driverSelectId: 'mov-filter-driver',
      colorSelectId: 'mov-filter-color',
      plateSelectId: 'mov-motocarro',
      badgeId: 'mov-auto-badge',
      badgeTextId: 'mov-auto-badge-text'
    });

    const cuentaDestinoWrap = document.getElementById('cuenta-destino-wrap');
    const movCategoriaWrap = document.getElementById('mov-categoria-wrap');
    const movCategoriaSel = document.getElementById('mov-categoria');
    function updateMovTipoUI() {
      const tipoRadio = document.querySelector('input[name="movTipo"]:checked') || document.querySelector('input[name="tipo-movimiento"]:checked');
      const tipoVal = tipoRadio ? tipoRadio.value.toLowerCase() : 'gasto';
      const isTransf = tipoVal.includes('transferencia');
      const isIncome = tipoVal.includes('ingreso');
      if (cuentaDestinoWrap) {
        cuentaDestinoWrap.classList.toggle('hidden', !isTransf);
        cuentaDestinoWrap.classList.toggle('flex', isTransf);
      }
      if (movCategoriaWrap) {
        movCategoriaWrap.classList.toggle('hidden', isTransf);
        movCategoriaWrap.classList.toggle('flex', !isTransf);
      }
      if (!isTransf && movCategoriaSel) {
        const kind = isIncome ? 'income' : 'expense';
        const cats = (MotoData.getCategories)
          ? MotoData.getCategories(kind)
          : (isIncome
            ? ['Recaudo tarifa diaria', 'Abono deuda / Cuota', 'Venta de motocarro', 'Ingreso adicional / Otros', 'Apertura de cuenta']
            : ['Combustible / Tanqueo', 'Mantenimiento / Taller', 'Compra de repuestos', 'SOAT / Tecnomecánica', 'Gasto administrativo']);
        const prev = movCategoriaSel.value;
        movCategoriaSel.innerHTML = '';
        cats.forEach(c => {
          const opt = document.createElement('option');
          opt.value = c;
          opt.textContent = c;
          movCategoriaSel.appendChild(opt);
        });
        if (cats.includes(prev)) movCategoriaSel.value = prev;
      }
    }
    document.querySelectorAll('input[name="movTipo"], input[name="tipo-movimiento"]').forEach(r => {
      r.addEventListener('change', updateMovTipoUI);
    });
    window.addEventListener('motocontrol-categories-updated', updateMovTipoUI);
    window.addEventListener('motocontrol-data-updated', updateMovTipoUI);
    updateMovTipoUI();

    const formMovimiento = document.getElementById('mov-form') || document.getElementById('form-movimiento');
    if (formMovimiento) {
      let isSubmittingMov = false;
      const handleMovSubmit = (e) => {
        if (e) {
          e.preventDefault();
          e.stopPropagation();
        }
        if (isSubmittingMov) return;

        const tipoRadio = document.querySelector('input[name="movTipo"]:checked') || document.querySelector('input[name="tipo-movimiento"]:checked');
        const tipoVal = tipoRadio ? tipoRadio.value.toLowerCase() : 'gasto';
        const esIngreso = tipoVal.includes('ingreso');
        const esTransferencia = tipoVal.includes('transferencia');

        const cuenta = document.getElementById('mov-cuenta')?.value || '';
        const cuentaDestino = document.getElementById('mov-cuenta-destino')?.value || '';
        const categoria = document.getElementById('mov-categoria')?.value || 'Operativo';
        const placa = document.getElementById('mov-motocarro')?.value || (esTransferencia ? 'Entre cuentas' : 'General flota');
        const montoInput = document.getElementById('mov-monto');
        const monto = Number(montoInput?.value || 0);

        if (!cuenta) {
          alert('⚠️ Por favor selecciona o crea una cuenta de dinero primero.');
          return;
        }
        if (esTransferencia && (!cuentaDestino || cuentaDestino === cuenta)) {
          alert('⚠️ Selecciona una cuenta destino distinta a la cuenta origen.');
          return;
        }
        if (isNaN(monto) || monto <= 0) {
          alert('⚠️ Por favor ingresa un monto válido mayor a 0.');
          montoInput?.focus();
          montoInput?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }

        const concepto = (document.getElementById('mov-descripcion') || document.getElementById('mov-concepto'))?.value.trim() || (esTransferencia ? `Traspaso ${cuenta} → ${cuentaDestino}` : 'Movimiento de caja');
        const fecha = document.getElementById('mov-fecha')?.value || (MotoData.getTodayLocalISO ? MotoData.getTodayLocalISO() : new Date().toISOString().split('T')[0]);

        isSubmittingMov = true;
        setTimeout(() => { isSubmittingMov = false; }, 1000);

        const vehicles = MotoData.getVehicles ? MotoData.getVehicles() : [];
        const v = vehicles.find(veh => veh.plate === placa) || {};

        try {
          if (esTransferencia) {
            const res = MotoData.transferBetweenAccounts({
              fromAccount: cuenta,
              toAccount: cuentaDestino,
              amount: monto,
              plate: placa,
              concept: concepto,
              date: fecha
            });
            if (!res || !res.success) {
              alert('❌ ' + (res?.message || 'No se pudo completar la transferencia.'));
              return;
            }
            alert(`¡Transferencia de $${monto.toLocaleString('es-CO')} de ${cuenta} hacia ${cuentaDestino} registrada sin afectar tus gastos ni ingresos!`);
          } else {
            const txRes = MotoData.addTransaction({
              type: esIngreso ? 'income' : 'expense',
              account: cuenta,
              category: categoria,
              plate: placa,
              driver: v.driver || 'Conductor',
              concept: concepto,
              amount: monto,
              date: fecha
            });
            if (!txRes || !txRes.success) {
              alert('❌ ' + (txRes?.message || 'No se pudo registrar el movimiento.'));
              return;
            }
            alert(`¡Movimiento de ${esIngreso ? 'ingreso' : 'egreso'} por $${monto.toLocaleString('es-CO')} en ${cuenta} registrado con éxito!`);
          }

          formMovimiento.reset();
          updateMovTipoUI();
          navigateTo('gastos');
          if (typeof renderFinanceContext === 'function') renderFinanceContext();
        } catch (err) {
          console.error('Error al registrar movimiento:', err);
          alert('❌ Error al registrar el movimiento: ' + (err.message || err));
        }
      };

      formMovimiento.addEventListener('submit', handleMovSubmit);
      document.getElementById('btn-save-mov')?.addEventListener('click', handleMovSubmit);
    }
  }

  // =========================================================================
  // ARRANQUE DE LA APLICACIÓN
  // =========================================================================
  function initApp() {
    MotoData.init();
    initAuthLogic();
    populateDynamicSelects();

    initDashboardLogic();
    initFlotaLogic();
    initTarifasLogic();
    initMantenimientosLogic();
    initDocumentacionLogic();
    initGastosLogic();
    initFormsLogic();

    const initialRoute = window.location.hash.replace('#', '') || 'dashboard';
    navigateTo(initialRoute);
    applyRolePermissions();
    window.addEventListener('motocontrol-data-updated', () => setTimeout(applyRolePermissions, 0));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})();
