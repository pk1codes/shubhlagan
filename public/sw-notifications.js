/* Custom Service Worker notification & future push handler for Shubh Lagan */

self.addEventListener('notificationclick', function (event) {
  event.notification.close();

  var targetPath =
    (event.notification &&
      event.notification.data &&
      typeof event.notification.data.url === 'string' &&
      event.notification.data.url) ||
    '/?tab=connections';

  var targetUrl = new URL(targetPath, self.location.origin).href;

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then(function (clientList) {
        for (var i = 0; i < clientList.length; i++) {
          var client = clientList[i];
          if (client.url && client.url.indexOf(self.location.origin) === 0 && 'focus' in client) {
            try {
              client.postMessage({ type: 'OPEN_CONNECTIONS', url: targetPath });
            } catch (err) {
              // Ignore messaging errors on suspended tabs
            }
            return client.focus().then(function (focusedClient) {
              if (focusedClient && 'navigate' in focusedClient && focusedClient.url !== targetUrl) {
                return focusedClient.navigate(targetUrl).catch(function () {
                  return focusedClient;
                });
              }
              return focusedClient;
            });
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl);
        }
        return undefined;
      })
  );
});

/* Extensible push hook for future Phase-B FCM Web Push upgrade */
self.addEventListener('push', function (event) {
  if (!event.data) return;
  var payload = {};
  try {
    payload = event.data.json() || {};
  } catch (err) {
    payload = { body: event.data.text() };
  }

  var title = typeof payload.title === 'string' && payload.title ? payload.title : 'Shubh Lagan';
  var body =
    typeof payload.body === 'string' && payload.body
      ? payload.body
      : 'You have a new connection update.';
  var url = typeof payload.url === 'string' && payload.url ? payload.url : '/?tab=connections';

  event.waitUntil(
    self.registration.showNotification(title, {
      body: body,
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      tag: typeof payload.tag === 'string' ? payload.tag : 'shubh-lagan-connection',
      data: { url: url },
    })
  );
});
