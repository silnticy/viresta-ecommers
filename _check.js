const {PrismaClient}=require("@prisma/client");
const db=new PrismaClient();
(async()=>{
  console.log(JSON.stringify({banners:await db.banner.count(),products:await db.product.count(),categories:await db.category.count()}));
  console.log(JSON.stringify(await db.banner.findMany()));
  console.log(JSON.stringify((await db.product.findMany({take:2,select:{name:true,isActive:true,image:true}}))));
})().catch(e=>{console.error(e.message);process.exit(1)}).finally(()=>db.$disconnect());
