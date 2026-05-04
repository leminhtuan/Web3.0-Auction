from pyteal import *

def approval_program():
    # Global State Keys
    seller_key = Bytes("seller")
    nft_id_key = Bytes("nft_id")
    start_time_key = Bytes("start_time")
    end_time_key = Bytes("end_time")
    reserve_price_key = Bytes("reserve_price")
    min_bid_inc_key = Bytes("min_bid_inc")
    highest_bidder_key = Bytes("highest_bidder")
    highest_bid_key = Bytes("highest_bid")

    @Subroutine(TealType.none)
    def setup_auction():
        # Setup auction with NFT ID, start, end, reserve, and min_bid
        return Seq(
            Assert(Txn.sender() == App.globalGet(seller_key)),
            Assert(App.globalGet(nft_id_key) == Int(0)), # Ensure not already setup
            App.globalPut(nft_id_key, Txn.application_args[1]),
            App.globalPut(start_time_key, Btoi(Txn.application_args[2])),
            App.globalPut(end_time_key, Btoi(Txn.application_args[3])),
            App.globalPut(reserve_price_key, Btoi(Txn.application_args[4])),
            App.globalPut(min_bid_inc_key, Btoi(Txn.application_args[5])),
            App.globalPut(highest_bid_key, Int(0)),
            App.globalPut(highest_bidder_key, Bytes("")),
        )

    @Subroutine(TealType.none)
    def place_bid():
        # Simulates a bid (since ALGOs are not locked per user request)
        # Argument 1: bid amount
        bid_amount = Btoi(Txn.application_args[1])
        current_highest = App.globalGet(highest_bid_key)
        min_increment = App.globalGet(min_bid_inc_key)
        
        return Seq(
            # Validate auction is active
            Assert(Global.latest_timestamp() >= App.globalGet(start_time_key)),
            Assert(Global.latest_timestamp() <= App.globalGet(end_time_key)),
            
            # Validate bid amount
            Assert(bid_amount > current_highest),
            Assert(bid_amount >= App.globalGet(reserve_price_key)),
            Assert(bid_amount >= current_highest + min_increment),
            
            # Update state
            App.globalPut(highest_bid_key, bid_amount),
            App.globalPut(highest_bidder_key, Txn.sender()),
        )

    @Subroutine(TealType.none)
    def claim_asset():
        # Allow the highest bidder to claim the NFT
        return Seq(
            Assert(Global.latest_timestamp() > App.globalGet(end_time_key)),
            # If no bids, seller can claim back
            If(App.globalGet(highest_bid_key) == Int(0))
            .Then(Assert(Txn.sender() == App.globalGet(seller_key)))
            .Else(Assert(Txn.sender() == App.globalGet(highest_bidder_key))),
            
            # Send the NFT to the caller
            InnerTxnBuilder.Begin(),
            InnerTxnBuilder.SetFields(
                {
                    TxnField.type_enum: TxnType.AssetTransfer,
                    TxnField.xfer_asset: App.globalGet(nft_id_key),
                    TxnField.asset_receiver: Txn.sender(),
                    TxnField.asset_amount: Int(1),
                }
            ),
            InnerTxnBuilder.Submit(),
        )

    on_create = Seq(
        App.globalPut(seller_key, Txn.sender()),
        App.globalPut(nft_id_key, Int(0)),
        App.globalPut(start_time_key, Int(0)),
        App.globalPut(end_time_key, Int(0)),
        App.globalPut(reserve_price_key, Int(0)),
        App.globalPut(min_bid_inc_key, Int(0)),
        App.globalPut(highest_bid_key, Int(0)),
        App.globalPut(highest_bidder_key, Bytes("")),
        Approve()
    )

    on_call_method = Txn.application_args[0]
    
    on_call = Cond(
        [on_call_method == Bytes("setup"), setup_auction()],
        [on_call_method == Bytes("bid"), place_bid()],
        [on_call_method == Bytes("claim"), claim_asset()],
    )

    program = Cond(
        [Txn.application_id() == Int(0), on_create],
        [Txn.on_completion() == OnComplete.NoOp, Seq(on_call, Approve())],
        [
            Txn.on_completion() == OnComplete.DeleteApplication,
            Assert(Txn.sender() == App.globalGet(seller_key)),
            Approve()
        ],
        [
            Txn.on_completion() == OnComplete.UpdateApplication,
            Assert(Txn.sender() == App.globalGet(seller_key)),
            Approve()
        ],
        [Txn.on_completion() == OnComplete.OptIn, Approve()],
        [Txn.on_completion() == OnComplete.CloseOut, Approve()],
        [Txn.on_completion() == OnComplete.ClearState, Approve()],
    )

    return program

def clear_state_program():
    return Approve()

if __name__ == "__main__":
    with open("auction_approval.teal", "w") as f:
        compiled = compileTeal(approval_program(), mode=Mode.Application, version=5)
        f.write(compiled)

    with open("auction_clear_state.teal", "w") as f:
        compiled = compileTeal(clear_state_program(), mode=Mode.Application, version=5)
        f.write(compiled)
    
    print("Compiled TEAL successfully.")
