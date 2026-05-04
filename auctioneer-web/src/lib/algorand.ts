import { PeraWalletConnect } from "@perawallet/connect";
import * as algosdk from "algosdk";

export const peraWallet = typeof window !== "undefined" ? new PeraWalletConnect() : null;

const ALGOD_SERVER = "https://testnet-api.algonode.cloud";
const ALGOD_PORT = "";
const ALGOD_TOKEN = "";

// Use Algodv2 class from namespace
export const algodClient = new algosdk.Algodv2(ALGOD_TOKEN, ALGOD_SERVER, ALGOD_PORT);

export const getIndexerClient = () => {
  return new algosdk.Indexer("", "https://testnet-idx.algonode.cloud", "");
};
