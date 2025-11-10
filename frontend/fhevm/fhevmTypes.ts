export type FhevmInstance = {
  createEncryptedInput: (contract: string, user: `0x${string}`) => {
    add32: (value: number | bigint) => void;
    encrypt: () => Promise<{ handles: string[]; inputProof: string }>;
  };
  userDecrypt: (
    items: { handle: string; contractAddress: string }[],
    privateKey: string,
    publicKey: string,
    signature: string,
    contractAddresses: string[],
    userAddress: string,
    startTimestamp: number,
    durationDays: number
  ) => Promise<Record<string, string | bigint | boolean>>;
  getPublicKey: () => string;
  getPublicParams: (size: number) => string;
  generateKeypair: () => { publicKey: string; privateKey: string };
  createEIP712: (
    publicKey: string | `0x${string}`,
    contracts: `0x${string}`[],
    startTimestamp: number,
    durationDays: number
  ) => any;
};

// SDK 0.3.0: type rename compatibility
export type UserDecryptResults = Record<string, unknown>;
export type DecryptedResults = UserDecryptResults;


