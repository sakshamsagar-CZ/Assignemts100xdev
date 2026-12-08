import crypto from "node:crypto";
import prisma from "../../config/db.js";

export async function fundWallet(userId, paise){
  return prisma.$transaction(async tx=>{
    const w=await tx.wallet.findUnique({where:{userId}});if(!w)throw Object.assign(new Error("Wallet not found"),{status:404});if(w.status!=="ACTIVE")throw Object.assign(new Error("Wallet is not active"),{status:403,code:"WALLET_NOT_ACTIVE"});
    const clearing=await tx.ledgerAccount.upsert({where:{id:"00000000-0000-4000-8000-000000000001"},create:{id:"00000000-0000-4000-8000-000000000001",accountType:"PLATFORM_CLEARING"},update:{}});
    const account=await tx.ledgerAccount.upsert({where:{walletId:w.id},create:{walletId:w.id,accountType:"WALLET"},update:{}});
    const t=await tx.transaction.create({data:{reference:`PF${crypto.randomBytes(8).toString("hex").toUpperCase()}`,type:"TOP_UP",status:"SUCCESS",amountPaise:BigInt(paise),receiverWalletId:w.id}});
    await tx.wallet.update({where:{id:w.id},data:{balancePaise:{increment:BigInt(paise)}}});
    await tx.ledgerEntry.createMany({data:[{transactionId:t.id,accountId:clearing.id,entryType:"DEBIT",amountPaise:BigInt(paise)},{transactionId:t.id,accountId:account.id,entryType:"CREDIT",amountPaise:BigInt(paise)}]});
    return {...t,balancePaise:(w.balancePaise+BigInt(paise)).toString()};
  },{isolationLevel:"Serializable"});
}

export async function sendMoney(userId,{recipient,amountPaise,key},retryCount=0){
  const normalized=recipient.trim().toLowerCase(),hash=crypto.createHash("sha256").update(JSON.stringify({recipient:normalized,amountPaise})).digest("hex");
  try{return await prisma.$transaction(async tx=>{
    const old=await tx.idempotencyRecord.findUnique({where:{userId_key:{userId,key}},include:{transaction:true}});
    if(old){if(old.requestHash!==hash)throw Object.assign(new Error("Idempotency key reused with a different request"),{status:409,code:"IDEMPOTENCY_CONFLICT"});return old.transaction;}
    const sender=await tx.wallet.findUnique({where:{userId}}),target=await tx.user.findFirst({where:{OR:[{email:normalized},{phone:recipient}]},include:{wallet:true}});
    if(!sender||!target?.wallet)throw Object.assign(new Error("Recipient not found"),{status:404,code:"RECIPIENT_NOT_FOUND"});if(sender.id===target.wallet.id)throw Object.assign(new Error("Self transfer is not allowed"),{status:400,code:"SELF_TRANSFER"});if(sender.status!=="ACTIVE"||target.wallet.status!=="ACTIVE")throw Object.assign(new Error("Both wallets must be active"),{status:403,code:"WALLET_NOT_ACTIVE"});
    const locked=await tx.$queryRaw`SELECT "balancePaise" FROM "Wallet" WHERE id = ${sender.id}::uuid FOR UPDATE`;if(!locked[0]||locked[0].balancePaise<BigInt(amountPaise))throw Object.assign(new Error("Insufficient balance"),{status:400,code:"INSUFFICIENT_BALANCE"});
    const [sa,ra]=await Promise.all([tx.ledgerAccount.upsert({where:{walletId:sender.id},create:{walletId:sender.id,accountType:"WALLET"},update:{}}),tx.ledgerAccount.upsert({where:{walletId:target.wallet.id},create:{walletId:target.wallet.id,accountType:"WALLET"},update:{}})]);
    const t=await tx.transaction.create({data:{reference:`PF${crypto.randomBytes(8).toString("hex").toUpperCase()}`,type:"TRANSFER",status:"SUCCESS",amountPaise:BigInt(amountPaise),senderWalletId:sender.id,receiverWalletId:target.wallet.id}});
    await tx.wallet.update({where:{id:sender.id},data:{balancePaise:{decrement:BigInt(amountPaise)}}});await tx.wallet.update({where:{id:target.wallet.id},data:{balancePaise:{increment:BigInt(amountPaise)}}});
    await tx.ledgerEntry.createMany({data:[{transactionId:t.id,accountId:sa.id,entryType:"DEBIT",amountPaise:BigInt(amountPaise)},{transactionId:t.id,accountId:ra.id,entryType:"CREDIT",amountPaise:BigInt(amountPaise)}]});await tx.idempotencyRecord.create({data:{userId,key,requestHash:hash,transactionId:t.id}});return t;
  },{isolationLevel:"Serializable"});}catch(e){
    const writeConflict=e.code==="P2034"||e.code==="40001"||e.meta?.driverAdapterError?.cause?.kind==="TransactionWriteConflict";
    if(writeConflict&&retryCount<3){await new Promise(resolve=>setTimeout(resolve,25*(retryCount+1)));return sendMoney(userId,{recipient,amountPaise,key},retryCount+1);}
    if(e.code==="P2002"){const old=await prisma.idempotencyRecord.findUnique({where:{userId_key:{userId,key}},include:{transaction:true}});if(old?.requestHash===hash)return old.transaction;if(old)throw Object.assign(new Error("Idempotency key reused with a different request"),{status:409,code:"IDEMPOTENCY_CONFLICT"});}throw e;
  }
}
