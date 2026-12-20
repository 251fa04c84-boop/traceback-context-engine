'use strict';

class CustomUiBridgeError extends Error {
  constructor(message) {
    super(message);
    this.name = 'CustomUiBridgeError';
  }
}

function loadOfficialForgeBridge() {
  return require('@forge/bridge');
}

function createBridgeClient(options = {}) {
  let sdk = options.forgeBridge || null;
  let sdkError = null;

  function resolveSdk() {
    if (sdkError) {
      throw sdkError;
    }
    if (!sdk) {
      try {
        sdk = loadOfficialForgeBridge();
      } catch (err) {
        sdkError = err;
        throw err;
      }
    }
    return sdk;
  }

  function isAvailable() {
    try {
      const resolved = resolveSdk();
      return Boolean(resolved && typeof resolved.invoke === 'function');
    } catch {
      return false;
    }
  }

  async function getContext() {
    const resolved = resolveSdk();
    if (!resolved?.view || typeof resolved.view.getContext !== 'function') {
      throw new CustomUiBridgeError(
        'Official @forge/bridge view.getContext() API is unavailable outside an Atlassian host frame.'
      );
    }
    return resolved.view.getContext();
  }

  async function invoke(functionKey, payload, metadata) {
    if (typeof functionKey !== 'string' || !functionKey.trim()) {
      throw new CustomUiBridgeError('functionKey must be a non-empty string.');
    }
    if (payload && typeof payload === 'object' && Object.values(payload).some((v) => typeof v === 'function')) {
      throw new CustomUiBridgeError('Passing functions in resolver payload is not supported.');
    }
    const resolved = resolveSdk();
    if (!resolved || typeof resolved.invoke !== 'function') {
      throw new CustomUiBridgeError(
        'Official @forge/bridge invoke() API is unavailable outside an Atlassian host frame.'
      );
    }
    return resolved.invoke(functionKey, payload, metadata);
  }

  async function openUrl(url) {
    if (typeof url !== 'string' || !url.trim()) {
      throw new CustomUiBridgeError('A valid target URL is required.');
    }
    const resolved = resolveSdk();
    if (!resolved?.router || typeof resolved.router.open !== 'function') {
      throw new CustomUiBridgeError(
        'Official @forge/bridge router.open() API is unavailable outside an Atlassian host frame.'
      );
    }
    return resolved.router.open(url);
  }

  async function enableTheme() {
    try {
      const resolved = resolveSdk();
      if (resolved?.view?.theme && typeof resolved.view.theme.enable === 'function') {
        await resolved.view.theme.enable();
        return true;
      }
    } catch {
      return false;
    }
    return false;
  }

  return {
    isAvailable,
    getContext,
    invoke,
    openUrl,
    enableTheme
  };
}

module.exports = {
  CustomUiBridgeError,
  createBridgeClient
};
