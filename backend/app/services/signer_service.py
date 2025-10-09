# backend/app/services/signer_service.py
from eth_account import Account
from eth_account.messages import encode_defunct
from web3 import Web3
import os
from app.schemas.pydantic_models import AIReport

def sign_report(report: AIReport, wallet_address: str) -> str:
    """
    Generate an EIP-712 signature for the mintArt function.
    Matches contract's keccak256(abi.encodePacked(to, ipfsCid, authenticityScore)).
    
    Args:
        report: AIReport object containing cid, score, etc.
        wallet_address: The address of the user minting the NFT (to).
    
    Returns:
        Hex-encoded signature (65 bytes).
    """
    w3 = Web3()
    # Ensure score is an integer (0-100)
    authenticity_score = int(report.score)
    # Match contract's keccak256(abi.encodePacked(to, ipfsCid, authenticityScore))
    message = w3.solidity_keccak(
        ['address', 'string', 'uint256'],
        [wallet_address, report.cid, authenticity_score]
    )
    message_hash = encode_defunct(hexstr=message.hex())
    private_key = os.getenv('TRUSTED_SIGNER_PRIVATE_KEY')
    if not private_key:
        raise ValueError("TRUSTED_SIGNER_PRIVATE_KEY not set in environment")
    signed = Account.sign_message(message_hash, private_key)
    return signed.signature.hex()