function requestJson(url) {
  if (typeof fetch === "function") {
    return fetch(url, { cache: "no-store" }).then((response) => {
      if (!response.ok) {
        throw new Error("Config request failed");
      }

      return response.json();
    });
  }

  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("GET", url, true);
    request.responseType = "json";
    request.setRequestHeader("Cache-Control", "no-store");
    request.onload = () => {
      if (request.status < 200 || request.status >= 300) {
        reject(new Error("Config request failed"));
        return;
      }

      resolve(
        request.response ||
          (request.responseText ? JSON.parse(request.responseText) : null)
      );
    };
    request.onerror = () => reject(new Error("Config request failed"));
    request.send();
  });
}

export function requestPublicConfig() {
  return requestJson("/api/config");
}
