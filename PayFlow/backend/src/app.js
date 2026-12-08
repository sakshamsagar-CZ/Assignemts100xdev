
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import authRoutes from "./modules/auth/auth.routes.js";
import walletRoutes from "./modules/wallet/wallet.routes.js";
import { authenticate, adminOnly } from "./middleware/auth.js";
import prisma from "./config/db.js";

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

// Request parsing
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "PayFlow API is running",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api", walletRoutes);
app.get("/api/users/me", authenticate, async (req,res,next)=>{ try { const user=await prisma.user.findUnique({where:{id:req.auth.userId},select:{id:true,name:true,email:true,phone:true,role:true,createdAt:true,wallet:{select:{id:true,balancePaise:true,status:true}}}}); if(!user)return res.status(404).json({success:false,message:"User not found"});res.json({success:true,data:JSON.parse(JSON.stringify(user,(_,v)=>typeof v==="bigint"?v.toString():v))}); }catch(e){next(e)} });
app.get("/api/admin/users", authenticate, adminOnly, async (req,res,next)=>{try{const data=await prisma.user.findMany({select:{id:true,name:true,email:true,phone:true,role:true,createdAt:true,wallet:{select:{id:true,balancePaise:true,status:true}}},orderBy:{createdAt:"desc"},take:100});res.json({success:true,data:JSON.parse(JSON.stringify(data,(_,v)=>typeof v==="bigint"?v.toString():v))});}catch(e){next(e)}});
app.get("/api/admin/transactions", authenticate, adminOnly, async (req,res,next)=>{try{const data=await prisma.transaction.findMany({orderBy:{createdAt:"desc"},take:100});res.json({success:true,data:JSON.parse(JSON.stringify(data,(_,v)=>typeof v==="bigint"?v.toString():v))});}catch(e){next(e)}});
app.get("/api/admin/audit-logs", authenticate, adminOnly, async (req,res,next)=>{try{const data=await prisma.auditLog.findMany({orderBy:{createdAt:"desc"},take:50,include:{actor:{select:{name:true,email:true}}}});res.json({success:true,data});}catch(e){next(e)}});
app.patch("/api/admin/wallets/:id/status", authenticate, adminOnly, async(req,res,next)=>{try{const {status}=req.body;if(!["ACTIVE","FROZEN","CLOSED"].includes(status))return res.status(400).json({success:false,message:"Invalid wallet status"});const data=await prisma.$transaction(async tx=>{const wallet=await tx.wallet.update({where:{id:req.params.id},data:{status}});await tx.auditLog.create({data:{actorUserId:req.auth.userId,action:"WALLET_STATUS_CHANGED",entityType:"Wallet",entityId:wallet.id,metadata:{status}}});return wallet});res.json({success:true,data:JSON.parse(JSON.stringify(data,(_,v)=>typeof v==="bigint"?v.toString():v))});}catch(e){next(e)}});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
  });
});

// Centralized error handler
app.use((err, req, res, next) => {
  if (process.env.NODE_ENV !== "production") console.error(err);

  res.status(err.status || 500).json({
    success: false,
    code: err.code || "INTERNAL_ERROR",
    message:
      process.env.NODE_ENV === "development"
        ? err.message
        : "Internal server error",
  });
});

export default app;
