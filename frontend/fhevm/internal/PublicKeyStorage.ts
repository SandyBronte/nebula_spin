async function _get<T>(key: string): Promise<T | undefined> {
  try {
    const v = localStorage.getItem(key);
    if (!v) return undefined;
    return JSON.parse(v) as T;
  } catch {
    return undefined;
  }
}

async function _set<T>(key: string, value: T): Promise<void> {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export async function publicKeyStorageGet(address: `0x${string}`) {
  const pub = await _get<{ publicKey: string; publicParams: string }>(`fhevm:pubkey:${address}`);
  if (pub) return pub;
  return { publicKey: "", publicParams: "" };
}

export async function publicKeyStorageSet(address: `0x${string}`, publicKey: string, publicParams: string) {
  await _set(`fhevm:pubkey:${address}`, { publicKey, publicParams });
}



