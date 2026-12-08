import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../../middleware/auth.js";
import { wallet, walletSummary, lookupRecipient, topup, transfers, transfer, ledger } from "./wallet.controller.js";
const r = Router(); r.use(authenticate);
r.get("/wallet", wallet); r.get("/wallet/summary", walletSummary); r.get("/recipients/lookup", lookupRecipient);
r.post("/wallet/topup", topup); r.post("/transfers", transfer); r.get("/transfers", transfers); r.get("/transfers/:id", transfer); r.get("/ledger", ledger);
export default r;
