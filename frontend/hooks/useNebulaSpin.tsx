"use client";

import { ethers } from "ethers";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FhevmInstance } from "@/fhevm/fhevmTypes";
import { FhevmDecryptionSignature } from "@/fhevm/FhevmDecryptionSignature";
import { GenericStringStorage } from "@/fhevm/GenericStringStorage";
import { NebulaSpinABI } from "@/abi/NebulaSpinABI";
import { NebulaSpinAddresses } from "@/abi/NebulaSpinAddresses";
import { encodeTriple, decodeNumber } from "@/utils/symbols";

export type ClearValueType = {
  handle: string;
  clear: string | bigint | boolean;
};

function getNebulaByChainId(chainId: number | undefined) {
  const abi = NebulaSpinABI.abi;
  if (!chainId) return { abi };
  const entry = NebulaSpinAddresses[chainId.toString() as keyof typeof NebulaSpinAddresses];
  if (!entry || entry.address === ethers.ZeroAddress) return { abi, chainId };
  return {
    abi,
    address: entry.address as `0x${string}`,
    chainId: entry.chainId,
    chainName: entry.chainName
  };
}

export const useNebulaSpin = (parameters: {
  instance: FhevmInstance | undefined;
  fhevmDecryptionSignatureStorage: GenericStringStorage;
  ethersSigner: ethers.JsonRpcSigner | undefined;
  ethersReadonlyProvider: ethers.ContractRunner | undefined;
  chainId: number | undefined;
}) => {
  const {
    instance,
    fhevmDecryptionSignatureStorage,
    ethersSigner,
    ethersReadonlyProvider,
    chainId
  } = parameters;

  const [latestTicketId, setLatestTicketId] = useState<number | undefined>(undefined);
  const [encryptedHandle, setEncryptedHandle] = useState<string | undefined>(undefined);
  const [clearResult, setClearResult] = useState<ClearValueType | undefined>(undefined);
  const [scoreHandle, setScoreHandle] = useState<string | undefined>(undefined);
  const [clearScore, setClearScore] = useState<ClearValueType | undefined>(undefined);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [isDecrypting, setIsDecrypting] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");

  const nebulaRef = useRef<ReturnType<typeof getNebulaByChainId> | undefined>(undefined);
  const latestTicketIdRef = useRef<number | undefined>(undefined);
  const isSpinningRef = useRef<boolean>(false);
  const isDecryptingRef = useRef<boolean>(false);
  const clearResultRef = useRef<ClearValueType | undefined>(undefined);

  const nebula = useMemo(() => {
    const c = getNebulaByChainId(chainId);
    nebulaRef.current = c;
    if (!c.address) {
      setMessage(`NebulaSpinFHE not deployed for chainId=${chainId}`);
    }
    return c;
  }, [chainId]);

  const canQuery = useMemo(() => {
    return nebula.address && ethersReadonlyProvider;
  }, [nebula.address, ethersReadonlyProvider]);

  const refreshLatest = useCallback(async () => {
    if (!nebula.address || !ethersReadonlyProvider || !ethersSigner) {
      setLatestTicketId(undefined);
      setEncryptedHandle(undefined);
      setScoreHandle(undefined);
      return;
    }
    const sp = new ethers.Contract(nebula.address, nebula.abi, ethersReadonlyProvider);
    const id: bigint = await sp.lastTicketOf(await ethersSigner.getAddress());
    latestTicketIdRef.current = Number(id);
    setLatestTicketId(Number(id));
    if (id > 0n) {
      const handle: string = await sp.getEncryptedOutcome(id);
      setEncryptedHandle(handle);
    } else {
      setEncryptedHandle(undefined);
    }
    const sh: string = await sp.getEncryptedPoints(await ethersSigner.getAddress());
    setScoreHandle(sh);
  }, [nebula.address, nebula.abi, ethersReadonlyProvider, ethersSigner]);

  useEffect(() => {
    refreshLatest();
  }, [refreshLatest]);

  const canDecrypt = useMemo(() => {
    return (
      nebula.address &&
      instance &&
      ethersSigner &&
      encryptedHandle &&
      encryptedHandle !== ethers.ZeroHash &&
      !isDecrypting
    );
  }, [nebula.address, instance, ethersSigner, encryptedHandle, isDecrypting]);

  const decryptLatest = useCallback(async () => {
    if (!nebula.address || !instance || !ethersSigner || !encryptedHandle) {
      return;
    }
    if (encryptedHandle === ethers.ZeroHash) {
      setClearResult({ handle: encryptedHandle, clear: BigInt(0) });
      clearResultRef.current = { handle: encryptedHandle, clear: BigInt(0) };
      setMessage("Handle is zero; treat as 0");
      return;
    }
    if (encryptedHandle === clearResultRef.current?.handle) {
      setMessage("Already decrypted");
      return;
    }
    isDecryptingRef.current = true;
    setIsDecrypting(true);
    setMessage("Decrypting... 请在钱包中签名授权一次解密");
    try {
      const { publicKey, privateKey } = instance.generateKeypair();
      const sig = await FhevmDecryptionSignature.new(
        instance,
        [nebula.address as `0x${string}`],
        publicKey,
        privateKey,
        ethersSigner
      );
      if (!sig) {
        setMessage("Unable to build decryption signature");
        return;
      }
      const res = await instance.userDecrypt(
        [{ handle: encryptedHandle, contractAddress: nebula.address }],
        sig.privateKey,
        sig.publicKey,
        sig.signature,
        sig.contractAddresses,
        sig.userAddress,
        sig.startTimestamp,
        sig.durationDays
      );
      setClearResult({ handle: encryptedHandle, clear: res[encryptedHandle] });
      clearResultRef.current = { handle: encryptedHandle, clear: res[encryptedHandle] };
      setMessage("Decrypted!");
    } finally {
      isDecryptingRef.current = false;
      setIsDecrypting(false);
    }
  }, [nebula.address, instance, ethersSigner, encryptedHandle, fhevmDecryptionSignatureStorage]);

  const canSpin = useMemo(() => {
    return nebula.address && instance && ethersSigner && !isSpinning;
  }, [nebula.address, instance, ethersSigner, isSpinning]);

  const spin = useCallback(async (symbols: [string, string, string]) => {
    if (!canSpin || !nebula.address || !instance || !ethersSigner) return;
    isSpinningRef.current = true;
    setIsSpinning(true);
    setMessage("🛰️ 加密并上链中...");
    try {
      const resultNumber = encodeTriple(symbols);
      
      const commitNonce = BigInt(Date.now());
      const user = await ethersSigner.getAddress();
      const clientCommit = ethers.solidityPackedKeccak256(
        ["uint256", "address", "uint256"],
        [BigInt(resultNumber), user as `0x${string}`, commitNonce]
      );

      const [a, b, c] = symbols;
      const delta = a === b && b === c ? 100 : (a === b || a === c || b === c) ? 10 : 1;

      const inputRes = instance.createEncryptedInput(nebula.address, user as `0x${string}`);
      inputRes.add32(resultNumber);
      const encRes = await inputRes.encrypt();

      const inputDelta = instance.createEncryptedInput(nebula.address, user as `0x${string}`);
      inputDelta.add32(delta);
      const encDelta = await inputDelta.encrypt();

      const resultCID = `ipfs://nebula-${Date.now()}-${resultNumber}`;

      const contract = new ethers.Contract(nebula.address, nebula.abi, ethersSigner);
      setMessage("🚀 发送交易到链上...");
      const tx = await contract.submitSpin(
        encRes.handles[0],
        encRes.inputProof,
        clientCommit,
        resultCID,
        encDelta.handles[0],
        encDelta.inputProof
      );
      setMessage("⏳ 等待交易确认...");
      await tx.wait();
      setMessage("✅ 提交成功!");
      await refreshLatest();
    } catch (e: unknown) {
      console.error("submitSpin failed:", e);
      setMessage(`❌ 提交失败: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      isSpinningRef.current = false;
      setIsSpinning(false);
    }
  }, [canSpin, nebula.address, instance, ethersSigner, refreshLatest]);

  const isDeployed = useMemo(() => {
    return Boolean(nebula.address && nebula.address !== ethers.ZeroAddress);
  }, [nebula.address]);

  const decryptedResult = useMemo(() => {
    if (!clearResult?.clear) return undefined;
    const n = Number(clearResult.clear as bigint | number);
    return decodeNumber(n);
  }, [clearResult]);

  const decryptScore = useCallback(async () => {
    if (!nebula.address || !instance || !ethersSigner || !scoreHandle) return;
    if (scoreHandle === ethers.ZeroHash) {
      setClearScore({ handle: scoreHandle, clear: BigInt(0) });
      setMessage("Score handle is zero; score = 0");
      return;
    }
    isDecryptingRef.current = true;
    setIsDecrypting(true);
    setMessage("Decrypting score... 请在钱包中签名授权一次解密");
    try {
      const { publicKey, privateKey } = instance.generateKeypair();
      const sig = await FhevmDecryptionSignature.new(
        instance,
        [nebula.address as `0x${string}`],
        publicKey,
        privateKey,
        ethersSigner
      );
      if (!sig) return;
      const res = await instance.userDecrypt(
        [{ handle: scoreHandle, contractAddress: nebula.address }],
        sig.privateKey,
        sig.publicKey,
        sig.signature,
        sig.contractAddresses,
        sig.userAddress,
        sig.startTimestamp,
        sig.durationDays
      );
      setClearScore({ handle: scoreHandle, clear: res[scoreHandle] });
    } finally {
      isDecryptingRef.current = false;
      setIsDecrypting(false);
    }
  }, [nebula.address, instance, ethersSigner, scoreHandle, fhevmDecryptionSignatureStorage]);

  return {
    contractAddress: nebula.address,
    latestTicketId,
    encryptedHandle,
    clearResult: clearResult?.clear,
    decryptedResult,
    isDeployed,
    scoreHandle,
    clearScore: clearScore?.clear,
    isSpinning,
    isDecrypting,
    canSpin,
    canDecrypt,
    message,
    spin,
    decryptResult: decryptLatest,
    decryptScore,
    refreshLatest
  };
};



