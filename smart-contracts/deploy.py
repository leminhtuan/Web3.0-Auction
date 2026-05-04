from algosdk.v2client import algod
from algosdk import account, mnemonic, transaction
import base64
import os

# Connect to Algorand Testnet via AlgoNode (Free public API)
ALGOD_ADDRESS = "https://testnet-api.algonode.cloud"
ALGOD_TOKEN = ""

def get_client():
    return algod.AlgodClient(ALGOD_TOKEN, ALGOD_ADDRESS)

def deploy_app(client, creator_private_key, approval_program, clear_program, global_schema, local_schema):
    # Compile programs
    approval_compiled = compile_program(client, approval_program)
    clear_compiled = compile_program(client, clear_program)

    # Create transaction
    sp = client.suggested_params()
    txn = transaction.ApplicationCreateTxn(
        sender=account.address_from_private_key(creator_private_key),
        sp=sp,
        on_complete=transaction.OnComplete.NoOpOC,
        approval_program=approval_compiled,
        clear_program=clear_compiled,
        global_schema=global_schema,
        local_schema=local_schema
    )

    # Sign and send
    signed_txn = txn.sign(creator_private_key)
    tx_id = client.send_transaction(signed_txn)
    
    # Wait for confirmation
    result = transaction.wait_for_confirmation(client, tx_id, 4)
    app_id = result['application-index']
    print(f"Deployed Application ID: {app_id}")
    return app_id

def compile_program(client, source_code):
    compile_response = client.compile(source_code)
    return base64.b64decode(compile_response['result'])

if __name__ == "__main__":
    # NOTE: To run this, provide a testnet account mnemonic below.
    # You can get one from the Pera Wallet or Algorand Dispenser.
    TESTNET_MNEMONIC = os.getenv("TESTNET_MNEMONIC", "")
    
    if not TESTNET_MNEMONIC:
        print("Please set TESTNET_MNEMONIC in your environment variables to deploy.")
        exit(1)

    private_key = mnemonic.to_private_key(TESTNET_MNEMONIC)
    client = get_client()

    with open("auction_approval.teal", "r") as f:
        approval_teal = f.read()

    with open("auction_clear_state.teal", "r") as f:
        clear_teal = f.read()

    # Define State Schema (Matches our PyTeal state)
    # Global state has: 8 integers, 2 byteslices
    global_schema = transaction.StateSchema(num_uints=8, num_byte_slices=2)
    local_schema = transaction.StateSchema(num_uints=0, num_byte_slices=0)

    print("Deploying Smart Contract to Algorand Testnet...")
    app_id = deploy_app(client, private_key, approval_teal, clear_teal, global_schema, local_schema)
