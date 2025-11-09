// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint32, externalEuint32} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

contract NebulaSpinFHE is ZamaEthereumConfig {
    struct SpinRecord {
        uint256 id;
        address player;
        euint32 encryptedResult;
        bytes32 spinHash;
        string resultCID;
        uint256 timestamp;
    }

    event TicketCommitted(uint256 indexed id, address indexed player, bytes32 commit);
    event OutcomeRecorded(uint256 indexed id, address indexed player, bytes32 resultHash, string resultCID);
    event PointsUpdated(address indexed player);
    event BadgeClaimed(address indexed player, uint256 indexed badgeId, uint32 cost);

    uint256 public nextSpinId = 1;

    mapping(uint256 => SpinRecord) public spins;
    mapping(address => uint256[]) public spinIdsByPlayer;
    mapping(address => uint256) public lastSpinAt;
    mapping(address => euint32) private _scores;
    mapping(address => mapping(uint256 => bool)) private _redeemed;

    struct BadgeInfo {
        uint32 cost;
        bool exists;
    }
    mapping(uint256 => BadgeInfo) private _badges;

    uint256 public constant COOLDOWN_SECONDS = 3;

    constructor() {
        _badges[1] = BadgeInfo({cost: 1, exists: true});
        _badges[2] = BadgeInfo({cost: 10, exists: true});
        _badges[3] = BadgeInfo({cost: 30, exists: true});
        _badges[4] = BadgeInfo({cost: 100, exists: true});
    }

    function submitSpin(
        externalEuint32 encryptedOutcomeExt,
        bytes calldata outcomeProof,
        bytes32 clientCommit,
        string calldata resultCID,
        externalEuint32 encryptedGainExt,
        bytes calldata gainProof
    ) external returns (uint256 ticketId) {
        require(block.timestamp >= lastSpinAt[msg.sender] + COOLDOWN_SECONDS, "Rate limited");

        euint32 encryptedOutcome = FHE.fromExternal(encryptedOutcomeExt, outcomeProof);
        euint32 encryptedGain = FHE.fromExternal(encryptedGainExt, gainProof);

        ticketId = nextSpinId++;
        spins[ticketId] = SpinRecord({
            id: ticketId,
            player: msg.sender,
            encryptedResult: encryptedOutcome,
            spinHash: clientCommit,
            resultCID: resultCID,
            timestamp: block.timestamp
        });

        FHE.allowThis(encryptedOutcome);
        FHE.allow(encryptedOutcome, msg.sender);

        _scores[msg.sender] = FHE.add(_scores[msg.sender], encryptedGain);
        FHE.allowThis(_scores[msg.sender]);
        FHE.allow(_scores[msg.sender], msg.sender);

        lastSpinAt[msg.sender] = block.timestamp;
        spinIdsByPlayer[msg.sender].push(ticketId);

        emit TicketCommitted(ticketId, msg.sender, clientCommit);
        emit OutcomeRecorded(ticketId, msg.sender, keccak256(bytes(resultCID)), resultCID);
        emit PointsUpdated(msg.sender);
    }

    function getEncryptedOutcome(uint256 ticketId) external view returns (euint32) {
        return spins[ticketId].encryptedResult;
    }

    function lastTicketOf(address player) external view returns (uint256) {
        uint256[] storage list = spinIdsByPlayer[player];
        if (list.length == 0) return 0;
        return list[list.length - 1];
    }

    function authorizeOutcomeViewer(uint256 ticketId, address viewer) external {
        SpinRecord storage r = spins[ticketId];
        require(r.player == msg.sender, "Not owner");
        require(viewer != address(0), "Invalid viewer");
        FHE.allow(r.encryptedResult, viewer);
    }

    // Encrypted Points API
    function getEncryptedPoints(address player) external view returns (euint32) {
        return _scores[player];
    }

    function authorizePointsViewer(address viewer) external {
        require(viewer != address(0), "Invalid viewer");
        FHE.allow(_scores[msg.sender], viewer);
    }

    // Badge API
    function getBadgeDetails(uint256 badgeId) external view returns (uint32 cost, bool exists) {
        BadgeInfo memory b = _badges[badgeId];
        return (b.cost, b.exists);
    }

    function isBadgeRedeemed(address player, uint256 badgeId) external view returns (bool) {
        return _redeemed[player][badgeId];
    }

    function claimBadge(uint256 badgeId) external {
        BadgeInfo memory b = _badges[badgeId];
        require(b.exists, "Badge not found");
        require(!_redeemed[msg.sender][badgeId], "Already redeemed");

        euint32 cost = FHE.asEuint32(b.cost);
        _scores[msg.sender] = FHE.sub(_scores[msg.sender], cost);
        FHE.allowThis(_scores[msg.sender]);
        FHE.allow(_scores[msg.sender], msg.sender);

        _redeemed[msg.sender][badgeId] = true;
        emit BadgeClaimed(msg.sender, badgeId, b.cost);
    }
}



