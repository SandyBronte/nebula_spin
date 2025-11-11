export const NebulaSpinABI = {
  "abi": [
    {
      "anonymous": false,
      "inputs": [
        { "indexed": true, "internalType": "uint256", "name": "id", "type": "uint256" },
        { "indexed": true, "internalType": "address", "name": "player", "type": "address" },
        { "indexed": false, "internalType": "bytes32", "name": "commit", "type": "bytes32" }
      ],
      "name": "TicketCommitted",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        { "indexed": true, "internalType": "uint256", "name": "id", "type": "uint256" },
        { "indexed": true, "internalType": "address", "name": "player", "type": "address" },
        { "indexed": false, "internalType": "bytes32", "name": "resultHash", "type": "bytes32" },
        { "indexed": false, "internalType": "string", "name": "resultCID", "type": "string" }
      ],
      "name": "OutcomeRecorded",
      "type": "event"
    },
    {
      "inputs": [
        { "internalType": "externalEuint32", "name": "encryptedOutcomeExt", "type": "bytes32" },
        { "internalType": "bytes", "name": "outcomeProof", "type": "bytes" },
        { "internalType": "bytes32", "name": "clientCommit", "type": "bytes32" },
        { "internalType": "string", "name": "resultCID", "type": "string" },
        { "internalType": "externalEuint32", "name": "encryptedGainExt", "type": "bytes32" },
        { "internalType": "bytes", "name": "gainProof", "type": "bytes" }
      ],
      "name": "submitSpin",
      "outputs": [
        { "internalType": "uint256", "name": "ticketId", "type": "uint256" }
      ],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        { "internalType": "uint256", "name": "badgeId", "type": "uint256" }
      ],
      "name": "getBadgeDetails",
      "outputs": [
        { "internalType": "uint32", "name": "cost", "type": "uint32" },
        { "internalType": "bool", "name": "exists", "type": "bool" }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        { "internalType": "address", "name": "player", "type": "address" },
        { "internalType": "uint256", "name": "badgeId", "type": "uint256" }
      ],
      "name": "isBadgeRedeemed",
      "outputs": [
        { "internalType": "bool", "name": "", "type": "bool" }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        { "internalType": "uint256", "name": "badgeId", "type": "uint256" }
      ],
      "name": "claimBadge",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        { "internalType": "uint256", "name": "ticketId", "type": "uint256" }
      ],
      "name": "getEncryptedOutcome",
      "outputs": [
        { "internalType": "euint32", "name": "", "type": "bytes32" }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        { "internalType": "address", "name": "player", "type": "address" }
      ],
      "name": "lastTicketOf",
      "outputs": [
        { "internalType": "uint256", "name": "", "type": "uint256" }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        { "internalType": "address", "name": "player", "type": "address" }
      ],
      "name": "getEncryptedPoints",
      "outputs": [
        { "internalType": "euint32", "name": "", "type": "bytes32" }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        { "internalType": "uint256", "name": "ticketId", "type": "uint256" },
        { "internalType": "address", "name": "viewer", "type": "address" }
      ],
      "name": "authorizeOutcomeViewer",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        { "internalType": "address", "name": "viewer", "type": "address" }
      ],
      "name": "authorizePointsViewer",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    }
  ]
} as const;



