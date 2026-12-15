/*
 * A-PRO Home Service Web Push client.
 * No login is required to subscribe a device. Call enable() only from a user click.
 * Configure window.APRO_HOME_SERVICE_PUSH_CONFIG before loading this file:
 * { supabaseUrl, supabaseAnonKey, vapidPublicKey }
 */
(function (window, navigator) {
  'use strict';

  function config() {
    const c = window.APRO_HOME_SERVICE_PUSH_CONFIG || {};
    if (!c.supabaseUrl || !c.supabaseAnonKey || !c.vapidPublicKey) {
      throw new Error('Konfigurasi notifikasi A-PRO belum lengkap.');
    }
    return c;
  }

  function base64UrlToBytes(value) {
    const padding = '='.repeat((4 - value.length % 4) % 4);
    const base64 = (value + padding).replace(/-/g, '+').replace(/_/g, '/');
    const raw = window.atob(base64);
    return Uint8Array.from(raw, c => c.charCodeAt(0));
  }

  function restHeaders(c) {
    return {
      'Content-Type': 'application/json',
      apikey: c.supabaseAnonKey,
      Authorization: 'Bearer ' + c.supabaseAnonKey
    };
  }

  async function rpc(name, body, c) {
    const response = await fetch(c.supabaseUrl.replace(/\/$/, '') + '/rest/v1/rpc/' + name, {
      method: 'POST', headers: restHeaders(c), body: JSON.stringify(body)
    });
    if (!response.ok) throw new Error('Gagal menyimpan pengaturan notifikasi (' + response.status + ').');
  }

  async function enable() {
    const c = config();
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      throw new Error('Perangkat/browser ini belum mendukung Web Push.');
    }
    if (!window.isSecureContext) throw new Error('Notifikasi memerlukan koneksi HTTPS.');

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') throw new Error('Izin notifikasi belum diberikan.');

    const scope = '/Laboratorium_A-PRO/';
    const registration = await navigator.serviceWorker.register(scope + 'service-worker.js', { scope });
    await navigator.serviceWorker.ready;
    let subscription = await registration.pushManager.getSubscription();
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: base64UrlToBytes(c.vapidPublicKey)
      });
    }

    const json = subscription.toJSON();
    if (!json.endpoint || !json.keys || !json.keys.p256dh || !json.keys.auth) {
      throw new Error('Data langganan push perangkat tidak lengkap.');
    }
    await rpc('apro_save_web_push_subscription', {
      p_endpoint: json.endpoint,
      p_p256dh: json.keys.p256dh,
      p_auth_key: json.keys.auth
    }, c);
    return { enabled: true, message: 'Notifikasi booking Home Service berhasil diaktifkan pada perangkat ini.' };
  }

  async function disable() {
    const c = config();
    const registration = await navigator.serviceWorker.getRegistration('/Laboratorium_A-PRO/');
    if (!registration) return { enabled: false };
    const subscription = await registration.pushManager.getSubscription();
    if (!subscription) return { enabled: false };
    const endpoint = subscription.endpoint;
    await subscription.unsubscribe();
    await rpc('apro_delete_web_push_subscription', { p_endpoint: endpoint }, c);
    return { enabled: false, message: 'Notifikasi booking dinonaktifkan pada perangkat ini.' };
  }

  function updateBadge(target, count) {
    const element = typeof target === 'string' ? document.querySelector(target) : target;
    if (!element) return;
    const n = Math.max(0, Number(count) || 0);
    element.textContent = n > 0 ? String(n) : '';
    element.hidden = n === 0;
    element.setAttribute('aria-hidden', n === 0 ? 'true' : 'false');
  }

  window.AProHomeServicePush = { enable, disable, updateBadge };
})(window, navigator);
