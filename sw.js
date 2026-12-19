// Lets the installed app open without a connection.
// Every file is fetched fresh first; the saved copy is used only when the network fails.
const CACHE = "nse-evening-v1"
self.addEventListener("install", () => self.skipWaiting())
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()))
self.addEventListener("fetch", (e) => {
  const req = e.request
  const url = new URL(req.url)
  if (req.method !== "GET" || url.origin !== self.location.origin) return
  url.search = "" // the list is asked for with a changing "?t=", save it under one name
  const key = url.toString()
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone()
          e.waitUntil(caches.open(CACHE).then((c) => c.put(key, copy)))
        }
        return res
      })
      .catch(() => caches.open(CACHE).then((c) => c.match(key)).then((hit) => hit || Response.error()))
  )
})
